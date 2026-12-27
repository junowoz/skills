const $ = (id) => document.getElementById(id);
const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && e.target.classList.add("seen")), { threshold: 0.3 });
document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
const invoices = Array.from({ length: 12 }, (_, i) => ({ id: 1000 + i, total: 120 + i * 35 }));
$("rows").innerHTML = invoices.map((r, i) => `<tr style="animation-delay:${i * 80}ms"><td>#${r.id}</td><td>$${r.total}</td></tr>`).join("");
const goal = invoices.reduce((s, r) => s + r.total, 0);
let n = 0; const t = setInterval(() => { n = Math.min(goal, n + goal / 60); $("total").textContent = "$" + Math.round(n); if (n >= goal) clearInterval(t); }, 16);
const palette = $("palette"); let last;
const commands = { "New invoice": () => toast("Invoice created"), "Export": () => toast("Export started") };
$("list").innerHTML = Object.keys(commands).map((c) => `<li><button>${c}</button></li>`).join("");
function open() { last = document.activeElement; palette.hidden = false; requestAnimationFrame(() => palette.classList.add("open")); setTimeout(() => $("q").focus(), 400); }
let after = null;
function close(then) { after = then; palette.classList.remove("open"); }
palette.addEventListener("transitionend", (e) => { if (e.propertyName !== "opacity" || palette.classList.contains("open")) return; palette.hidden = true; last?.focus(); after?.(); after = null; });
$("open").onclick = open;
$("list").onclick = (e) => { const c = e.target.textContent; if (commands[c]) close(commands[c]); };
addEventListener("keydown", (e) => { if ((e.ctrlKey || e.metaKey) && e.key === "k") { e.preventDefault(); palette.hidden ? open() : close(); } if (e.key === "Escape" && !palette.hidden) close(); });
function toast(m) { $("toast").textContent = m; $("toast").classList.add("show"); setTimeout(() => $("toast").classList.remove("show"), 2500); }
