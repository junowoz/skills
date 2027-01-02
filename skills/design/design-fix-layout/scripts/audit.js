/*
 * design-fix-layout audit. Paste into a page (devtools, an in-app browser JS tool, or
 * Playwright `page.addScriptTag({ path })`) and call:
 *
 *   gridAudit("header")   // a bar
 *   gridAudit("main")     // blocks and edges
 *   gridAudit()           // whole document
 *
 * Returns { viewport, overflowX, rows, blocks, edges, skipped, issues }. `skipped` counts the controls in overlays.
 * Every issue names the rule from SKILL.md, the elements and the numbers.
 */
(function () {
  const CONTROL_SELECTOR = [
    "button",
    "a[href]",
    "input:not([type=hidden])",
    "select",
    "textarea",
    "[role=radiogroup]",
    "[role=tablist]",
    "[role=combobox]",
    "[role=note]",
    "[data-composite]",
  ].join(",");
  // Inner parts of these count through their container. Mark other groups that
  // share one outer height (a pill with text + button) with `data-composite`, or
  // pass `options.composite`.
  const BASE_COMPOSITE = "[role=radiogroup],[role=tablist],[data-composite],[data-slot=input-group]";
  let COMPOSITE_SELECTOR = BASE_COMPOSITE;
  // Overlays (dev tools, toasts, popovers, dialogs) are not part of the layout.
  const OVERLAY_SELECTOR = "[data-radix-popper-content-wrapper],[role=dialog],[role=menu],[data-sonner-toaster],nextjs-portal";
  const inOverlay = (el, root) => {
    if (el.closest(OVERLAY_SELECTOR) && !root.closest?.(OVERLAY_SELECTOR)) return true;
    for (let p = el; p && p !== root; p = p.parentElement) {
      if (getComputedStyle(p).position === "fixed" && !isShell(p)) return true;
    }
    return false;
  };
  // Many apps hold the whole page in one fixed box, so that only its inside scrolls. That box is the page and not
  // something over it: it holds the main content, or it fills the window with nothing behind it.
  const MAIN_SELECTOR = "main,[role=main]";
  let shells = new Map();
  const isShell = (el) => {
    if (!shells.has(el)) shells.set(el, findShell(el));
    return shells.get(el);
  };
  const findShell = (el) => {
    if (el.matches(MAIN_SELECTOR) || el.querySelector(MAIN_SELECTOR)) return true;
    const r = el.getBoundingClientRect();
    if (r.width < innerWidth * 0.9 || r.height < innerHeight * 0.9) return false;
    return ![...document.body.querySelectorAll(`${CONTROL_SELECTOR},h1,h2,h3,p,img`)].some((other) => {
      if (el.contains(other) || !visible(other) || other.closest(OVERLAY_SELECTOR)) return false;
      for (let p = other; p; p = p.parentElement) if (getComputedStyle(p).position === "fixed") return false;
      return true;
    });
  };

  const round = (n) => Math.round(n);
  const visible = (el) => {
    const r = el.getBoundingClientRect();
    // 1x1 boxes are visually hidden text (sr-only), not layout.
    if (r.width <= 1 || r.height <= 1) return false;
    const s = getComputedStyle(el);
    return s.visibility !== "hidden" && s.display !== "none" && Number(s.opacity) > 0.01;
  };
  const label = (el) =>
    (
      el.getAttribute("aria-label") ||
      el.textContent.trim() ||
      el.getAttribute("data-slot") ||
      el.tagName.toLowerCase()
    )
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 28);
  const box = (el) => {
    const r = el.getBoundingClientRect();
    return {
      label: label(el),
      left: round(r.left),
      right: round(r.right),
      top: round(r.top),
      bottom: round(r.bottom),
      width: round(r.width),
      height: round(r.height),
    };
  };

  const ownBox = (el) => {
    const s = getComputedStyle(el);
    const fill = s.backgroundColor !== "rgba(0, 0, 0, 0)" && s.backgroundColor !== "transparent";
    const border = parseFloat(s.borderTopWidth) > 0 && s.borderTopStyle !== "none";
    return fill || border || s.boxShadow !== "none";
  };

  // A control has a box of its own (fill, border or shadow) or is a form field.
  // Inline text links have none and follow the text line, not the row height.
  const hasBox = (el) => {
    if (el.matches("input,select,textarea,[role=combobox],[data-composite],[role=radiogroup],[role=tablist]")) return true;
    const s = getComputedStyle(el);
    const fill = s.backgroundColor !== "rgba(0, 0, 0, 0)" && s.backgroundColor !== "transparent";
    const border = parseFloat(s.borderTopWidth) > 0 && s.borderTopStyle !== "none";
    const icon = el.querySelector("svg") && el.textContent.trim().length === 0;
    if (fill || border || s.boxShadow !== "none" || icon) return true;
    // A boxless inline link is text; a boxless block or flex control (ghost button) still has a row height.
    return s.display !== "inline" && el.getBoundingClientRect().height >= 28;
  };

  // Inside a horizontal scroller (tab lists, wide tables) content may extend
  // past the edge on purpose; the scroller itself is what has to fit.
  const inScroller = (el, root) => {
    for (let p = el.parentElement; p && p !== root.parentElement; p = p.parentElement) {
      const ox = getComputedStyle(p).overflowX;
      if (ox === "auto" || ox === "scroll" || ox === "hidden" || ox === "clip") return true;
    }
    return false;
  };
  // Live regions (result counts, status lines) are announcements, not loose labels.
  const LIVE_SELECTOR = "[role=status],[role=alert],[aria-live]";

  function groupRows(items) {
    // Same row = vertical centres within 8 px.
    const rows = [];
    for (const item of items.sort((a, b) => a.top - b.top)) {
      const centre = item.top + item.height / 2;
      const row = rows.find((r) => Math.abs(r.centre - centre) <= 8);
      if (row) row.items.push(item);
      else rows.push({ centre, items: [item] });
    }
    return rows.filter((r) => r.items.length > 1);
  }

  function auditRows(root, tolerance, issues) {
    const controls = [...root.querySelectorAll(CONTROL_SELECTOR)]
      .filter(visible)
      .filter((el) => !el.parentElement?.closest(COMPOSITE_SELECTOR))
      .filter((el) => !inOverlay(el, root))
      .filter(hasBox)
      .map(box);
    const rows = groupRows(controls).map((row) => {
      const heights = [...new Set(row.items.map((i) => i.height))];
      const tops = [...new Set(row.items.map((i) => i.top))];
      const spread = (xs) => Math.max(...xs) - Math.min(...xs);
      if (spread(heights) > tolerance)
        issues.push({
          rule: "1 One row, one height",
          elements: row.items.map((i) => `${i.label}=${i.height}`).join(", "),
          measured: heights.join(" vs "),
        });
      else if (spread(tops) > tolerance)
        issues.push({
          rule: "1 One row, one height (tops)",
          elements: row.items.map((i) => `${i.label}@${i.top}`).join(", "),
          measured: tops.join(" vs "),
        });
      return { top: Math.min(...row.items.map((i) => i.top)), items: row.items };
    });
    // Rule 2: text nodes sitting in a control row without a container.
    for (const row of rows) {
      const rowTop = Math.min(...row.items.map((i) => i.top));
      const rowBottom = Math.max(...row.items.map((i) => i.bottom));
      const parent = commonParent(root, row);
      if (!parent) continue;
      for (const child of parent.querySelectorAll("span,p,small")) {
        if (!visible(child) || child.closest(CONTROL_SELECTOR)) continue;
        if (child.querySelector(CONTROL_SELECTOR)) continue;
        if (child.closest(COMPOSITE_SELECTOR) || child.closest(LIVE_SELECTOR)) continue;
        const b = box(child);
        const inRow = b.top >= rowTop - 2 && b.bottom <= rowBottom + 2;
        const rowHeight = rowBottom - rowTop;
        if (!inRow || child.textContent.trim().length <= 2) continue;
        // Contained = the text or an ancestor below the row parent has a box of
        // its own. Padding bare text to the row height (line-height trick) does
        // not count: it still reads as loose text.
        let contained = false;
        for (let p = child; p && p !== parent; p = p.parentElement) {
          if (ownBox(p)) { contained = true; break; }
        }
        if (!contained)
          issues.push({
            rule: "2 Nothing floats",
            elements: b.label,
            measured: `text ${b.height}px in a ${rowHeight}px row, no container`,
          });
      }
    }
    return rows;
  }

  function commonParent(root, row) {
    const els = row.items
      .map((i) => [...root.querySelectorAll(CONTROL_SELECTOR)].find((e) => label(e) === i.label))
      .filter(Boolean);
    if (els.length < 2) return null;
    let p = els[0].parentElement;
    while (p && !els.every((e) => p.contains(e))) p = p.parentElement;
    return p;
  }

  // Blocks share a row when they overlap vertically by at least half of the
  // shorter one. Centres do not work here: side-by-side blocks of different
  // heights (form beside a summary) have far-apart centres.
  function groupBlockRows(items) {
    const rows = [];
    for (const item of items.sort((a, b) => a.top - b.top)) {
      const row = rows.find((r) =>
        r.items.some((o) => {
          const overlap = Math.min(o.bottom, item.bottom) - Math.max(o.top, item.top);
          return overlap >= 0.5 * Math.min(o.height, item.height);
        }),
      );
      if (row) row.items.push(item);
      else rows.push({ items: [item] });
    }
    return rows;
  }

  function auditBlocks(root, tolerance, gapRatio, issues) {
    const blocks = [];
    for (const container of [root, ...root.querySelectorAll("*")]) {
      if (!visible(container)) continue;
      const s = getComputedStyle(container);
      if (s.display !== "grid" && s.display !== "flex") continue;
      const kids = [...container.children].filter(visible).map((el) => ({ el, b: box(el) }));
      // Rule 4 runs first: a grid with a single child is the most common case
      // (a card that spans 8 of 12 columns with nothing beside it).
      if (s.display === "grid" && kids.length >= 1) {
        const c = container.getBoundingClientRect();
        const inner = c.width - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight);
        if (inner > 600) {
          const rowsInGrid = groupBlockRows(kids.map((k) => ({ ...k.b })));
          const singles = rowsInGrid.filter((r) => r.items.length === 1).map((r) => ({ b: r.items[0] }));
          for (const k of singles) {
            const empty = 1 - k.b.width / inner;
            if (k.b.height >= 120 && empty > gapRatio)
              issues.push({ rule: "4 No gap without a reason", elements: k.b.label, measured: `${Math.round(empty * 100)}% of the row empty (${k.b.width} of ${Math.round(inner)}px)` });
          }
        }
      }
      if (kids.length < 2) continue;
      // Only blocks laid out side by side (same row) and big enough to be panels.
      const sameRow = groupBlockRows(kids.map((k) => ({ ...k.b, el: k.el }))).filter((r) => r.items.length > 1);
      for (const row of sameRow) {
        const panels = row.items.filter((i) => i.height >= 120 && i.width >= 160);
        if (panels.length < 2) continue;
        const tops = panels.map((p) => p.top);
        const bottoms = panels.map((p) => p.bottom);
        const spread = (xs) => Math.max(...xs) - Math.min(...xs);
        blocks.push({ container: label(container), panels });
        if (spread(tops) > 2 * tolerance)
          issues.push({ rule: "3 Shared edges (tops)", elements: panels.map((p) => p.label).join(" | "), measured: tops.join(" vs ") });
        if (spread(bottoms) > 2 * tolerance)
          issues.push({ rule: "3 Shared edges (bottoms)", elements: panels.map((p) => p.label).join(" | "), measured: bottoms.join(" vs ") });
      }
    }
    return blocks;
  }

  // Rule 9 (narrow columns): a label/value row (flex, space-between) whose short
  // text wraps. It means the column is too narrow for the pair, a defect that no
  // edge or height check sees.
  function auditWrappedPairs(root, issues) {
    for (const row of root.querySelectorAll("*")) {
      if (!visible(row) || inOverlay(row, root)) continue;
      const s = getComputedStyle(row);
      if (s.display !== "flex" || s.justifyContent !== "space-between" || s.flexDirection.startsWith("column")) continue;
      const kids = [...row.children].filter(visible);
      if (kids.length < 2) continue;
      for (const kid of kids) {
        const text = kid.textContent.trim();
        if (!text || text.length > 60) continue;
        // Only a leaf text run can "wrap": a block with stacked children, or a
        // segmented control, has several lines by design.
        if (kid.matches(COMPOSITE_SELECTOR) || kid.querySelector(COMPOSITE_SELECTOR)) continue;
        const stacked = [...kid.querySelectorAll("*")].some((d) => {
          const ds = getComputedStyle(d).display;
          return visible(d) && (ds === "block" || ds === "flex" || ds === "grid" || ds === "list-item");
        });
        if (stacked) continue;
        // Count rendered text lines (distinct line tops), not box height:
        // padding makes a one-line button look like two lines.
        const range = document.createRange();
        range.selectNodeContents(kid);
        // Group line tops with a 4 px tolerance: inline icons and badges sit a
        // few pixels off the text baseline on the same line.
        const tops = [];
        for (const r of [...range.getClientRects()].filter((r) => r.width > 1 && r.height > 1)) {
          if (!tops.some((t) => Math.abs(t - r.top) <= 4)) tops.push(r.top);
        }
        tops.size = tops.length;
        if (tops.length > 1)
          issues.push({
            rule: "9 It fits (label/value wraps)",
            elements: label(row),
            measured: `"${text.slice(0, 24)}" takes ${tops.size} lines in a ${Math.round(row.getBoundingClientRect().width)}px row`,
          });
      }
    }
  }

  // A choice or a tab whose words do not fit says nothing: "This ..." can be this month or this year.
  // Long names are often cut on purpose, so only native selects and short labels of controls count.
  function auditCutLabels(root, issues) {
    const ruler = document.createElement("canvas").getContext("2d");
    for (const el of root.querySelectorAll("select,button,[role=tab],[role=radio]")) {
      if (!visible(el) || inOverlay(el, root)) continue;
      let text = el.textContent.trim().replace(/\s+/g, " ");
      let cut = false;
      if (el.tagName === "SELECT") {
        if (el.multiple || el.size > 1) continue;
        const s = getComputedStyle(el);
        text = (el.selectedOptions[0]?.textContent ?? "").trim();
        ruler.font = `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
        ruler.letterSpacing = s.letterSpacing === "normal" ? "0px" : s.letterSpacing;
        const room = el.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight);
        cut = ruler.measureText(text).width > room + 1;
      } else if (text.length <= 24) {
        cut = [el, ...el.querySelectorAll("*")].some(
          (n) => getComputedStyle(n).textOverflow === "ellipsis" && n.scrollWidth > n.clientWidth + 1,
        );
      }
      if (cut && text)
        issues.push({ rule: "5 Nothing touches or leaks (cut label)", elements: label(el).slice(0, 28), measured: `"${text.slice(0, 24)}" does not fit in ${Math.round(el.getBoundingClientRect().width)}px` });
    }
  }

  function auditEdges(root, tolerance, issues) {
    const rootBox = root === document.documentElement ? null : box(root);
    const vw = document.documentElement.clientWidth;
    const heads = [...root.querySelectorAll("h1,h2")].filter(visible).map(box);
    const lefts = [...new Set(heads.map((h) => h.left))];
    const edges = { headingLefts: lefts };
    // Rule 5: elements leaking past the viewport or the root.
    const limitRight = rootBox ? rootBox.right : vw;
    const limitLeft = rootBox ? rootBox.left : 0;
    const leaking = new Set();
    for (const el of root.querySelectorAll("*")) {
      if (!visible(el)) continue;
      const b = el.getBoundingClientRect();
      if (b.right > limitRight + tolerance || b.left < limitLeft - tolerance) {
        if (inOverlay(el, root) || inScroller(el, root)) continue;
        leaking.add(el);
        // Report only the outermost leaking element: its children leak with it.
        if (el.parentElement && leaking.has(el.parentElement)) continue;
        issues.push({ rule: "5 Nothing touches or leaks", elements: label(el), measured: `${round(b.left)}–${round(b.right)} outside ${round(limitLeft)}–${round(limitRight)}` });
        if (issues.length > 200) break;
      }
    }
    return edges;
  }

  window.gridAudit = function gridAudit(rootSelector, options = {}) {
    const tolerance = options.tolerance ?? 1;
    if (options.composite) COMPOSITE_SELECTOR = `${BASE_COMPOSITE},${options.composite}`;
    else COMPOSITE_SELECTOR = BASE_COMPOSITE;
    const gapRatio = options.gapRatio ?? 0.25;
    const root = rootSelector ? document.querySelector(rootSelector) : document.documentElement;
    if (!root) return { error: `no element for ${rootSelector}` };
    shells = new Map();
    const issues = [];
    const skipped = [...root.querySelectorAll(CONTROL_SELECTOR)].filter((el) => visible(el) && inOverlay(el, root)).length;
    const overflowX = document.documentElement.scrollWidth > document.documentElement.clientWidth;
    if (overflowX)
      issues.push({
        rule: "9 It fits on a phone (x-scroll)",
        elements: "document",
        measured: `${document.documentElement.scrollWidth} > ${document.documentElement.clientWidth}`,
      });
    const rows = auditRows(root, tolerance, issues);
    const blocks = auditBlocks(root, tolerance, gapRatio, issues);
    auditWrappedPairs(root, issues);
    auditCutLabels(root, issues);
    const edges = auditEdges(root, 2, issues);
    return {
      viewport: { width: innerWidth, height: innerHeight },
      overflowX,
      rows: rows.map((r) => ({ top: r.top, items: r.items.map((i) => `${i.label} ${i.height}@${i.top}`) })),
      blocks: blocks.map((b) => ({ container: b.container, panels: b.panels.map((p) => `${p.label} ${p.top}–${p.bottom}`) })),
      edges,
      skipped,
      issues,
    };
  };
})();
