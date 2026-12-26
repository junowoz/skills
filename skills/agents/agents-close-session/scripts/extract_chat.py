#!/usr/bin/env python3
"""Extract the readable text of an agent session so it can be read in parts.

Usage:
  python3 -I extract_chat.py <transcript> <out_dir> [parts]

Reads Claude Code (.jsonl), Codex CLI (.jsonl) and Gemini CLI (.json) transcripts. Writes
<out_dir>/part1.txt ... partN.txt (default 6) with the person's messages, the agent's replies,
the briefs given to helper agents and the reports they returned. Tool output is left out: it is
what makes a transcript too big to read. Exit code 1 when no message was recognised.
"""
import json
import os
import sys

KEEP_TOOL_INPUT = {"Agent", "Task", "AskUserQuestion"}
MAX_MESSAGE = 12000


def join_text(content):
    """Text of a string, or of a list of parts that carry a "text" field."""
    if isinstance(content, str):
        return content
    if not isinstance(content, list):
        return ""
    return "\n".join(p.get("text") or "" for p in content if isinstance(p, dict) and p.get("text"))


def claude_text(kind, content):
    if isinstance(content, str):
        return content
    parts, agent_results = [], ("Subagent hand-back", "User has answered")
    for p in content if isinstance(content, list) else []:
        if not isinstance(p, dict):
            continue
        if p.get("type") == "text":
            parts.append(p.get("text", ""))
        elif p.get("type") == "tool_use" and p.get("name") in KEEP_TOOL_INPUT:
            parts.append(f"[TOOL {p['name']}] " + json.dumps(p.get("input"), ensure_ascii=False)[:1500])
        elif p.get("type") == "tool_result" and kind == "user":
            text = join_text(p.get("content"))
            if any(mark in text for mark in agent_results):
                parts.append("[RESULT] " + text[:6000])
    return "\n".join(x for x in parts if x.strip())


def from_line(o):
    """Return (role, time, text) for one .jsonl record, or None."""
    if o.get("type") in ("user", "assistant") and "message" in o:  # Claude Code
        if o.get("isSidechain"):
            return None
        text = claude_text(o["type"], (o.get("message") or {}).get("content"))
        if o["type"] == "user" and "task-notification" in text and len(text) < 3000:
            return None  # background pings carry nothing of their own
        return o["type"], o.get("timestamp"), text
    payload = o.get("payload")
    if o.get("type") == "response_item" and isinstance(payload, dict):  # Codex CLI
        if payload.get("type") == "message" and payload.get("role") in ("user", "assistant"):
            return payload["role"], o.get("timestamp"), join_text(payload.get("content"))
    return None


def read(path):
    with open(path, encoding="utf-8", errors="replace") as f:
        raw = f.read()
    try:
        whole = json.loads(raw)
    except ValueError:
        whole = None
    if isinstance(whole, dict) and isinstance(whole.get("messages"), list):  # Gemini CLI
        for m in whole["messages"]:
            if m.get("type") in ("user", "gemini"):
                role = "user" if m["type"] == "user" else "assistant"
                yield role, m.get("timestamp"), join_text(m.get("content"))
        return
    for line in raw.splitlines():
        try:
            o = json.loads(line)
        except ValueError:
            continue
        found = from_line(o) if isinstance(o, dict) else None
        if found:
            yield found


def main():
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    src, out_dir = sys.argv[1], sys.argv[2]
    parts = max(1, int(sys.argv[3])) if len(sys.argv) > 3 else 6
    blocks = [
        f"\n===== {role.upper()} {(when or '')[:16]} =====\n{text[:MAX_MESSAGE]}"
        for role, when, text in read(src)
        if text.strip()
    ]
    if not blocks:
        sys.exit("0 messages recognised. The transcript format may have changed: read the file directly.")
    os.makedirs(out_dir, exist_ok=True)
    step = -(-len(blocks) // parts)
    total = 0
    for i in range(parts):
        chunk = "".join(blocks[i * step : (i + 1) * step])
        total += len(chunk)
        with open(os.path.join(out_dir, f"part{i + 1}.txt"), "w", encoding="utf-8") as f:
            f.write(chunk)
    print(f"{len(blocks)} messages, {total} characters, {parts} parts in {out_dir}")


if __name__ == "__main__":
    main()
