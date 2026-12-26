// Word-by-word captions: one to three words at a time, the spoken one in the accent color.
import { useMemo } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";

export type Word = { text: string; startMs: number; endMs: number };

type Props = {
  words: Word[];
  perGroup: number;
  bottomPx: number;
  fontFamily: string;
  accentColor: string;
};

const MAX_CHARS = 18; // a longer group would wrap at this size
const PAUSE_MS = 350; // a pause this long starts a new group
const LINGER_MS = 300; // how long the last group stays after its last word

export function groupWords(words: Word[], perGroup: number): Word[][] {
  const groups: Word[][] = [];
  for (const word of words) {
    const group = groups.at(-1);
    const last = group?.at(-1);
    const fits =
      group !== undefined &&
      last !== undefined &&
      group.length < perGroup &&
      [...group, word].map((w) => w.text).join(" ").length <= MAX_CHARS &&
      word.startMs - last.endMs < PAUSE_MS &&
      !/[.?!]$/.test(last.text);
    if (fits) group.push(word);
    else groups.push([word]);
  }
  return groups;
}

export const Captions: React.FC<Props> = ({ words, perGroup, bottomPx, fontFamily, accentColor }) => {
  const { fps } = useVideoConfig();
  const now = (useCurrentFrame() / fps) * 1000;
  const groups = useMemo(() => groupWords(words, perGroup), [words, perGroup]);

  const index = groups.findLastIndex((g) => g[0].startMs <= now);
  const group = groups[index];
  if (!group || now > group[group.length - 1].endMs + LINGER_MS) return null;
  const spoken = group.findLastIndex((w) => w.startMs <= now);

  return (
    <div
      style={{
        position: "absolute", left: 70, right: 70, bottom: bottomPx, textAlign: "center",
        fontFamily, fontWeight: 800, fontSize: 78, lineHeight: 1.1, color: "#fff",
        WebkitTextStroke: "12px #000", paintOrder: "stroke fill",
      }}
    >
      {group.map((w, i) => (
        <span key={w.startMs} style={{ color: i === spoken ? accentColor : undefined }}>
          {i > 0 ? " " : ""}
          {w.text}
        </span>
      ))}
    </div>
  );
};
