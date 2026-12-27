// A recorded vertical video, 1080x1920 at 30 fps: title above the head, captions between chin and chest,
// inserts below or at the sides. Every number a video changes is a prop in edit.json.
import { AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile, useVideoConfig } from "remotion";
import { Captions, type Word } from "./Captions";
import { fontFamily } from "./font";

export type Insert = {
  src: string; // relative to public/
  startSec: number;
  endSec: number;
  position: "bottom" | "left" | "right" | "full";
  fit?: "cover" | "contain"; // contain for a screenshot that must be read whole
};

export type ShortProps = {
  videoSrc: string; // relative to public/
  durationInSeconds: number;
  title: string;
  titleUntilSec?: number; // left out: the title stays for the whole video
  accentColor: string;
  captions: Word[];
  captionBottomPx: number; // set it once per framing, so the caption sits between chin and chest
  wordsPerGroup: number;
  inserts: Insert[];
};

export const defaultShortProps: ShortProps = {
  videoSrc: "",
  durationInSeconds: 5,
  title: "",
  accentColor: "#FFD24A",
  captions: [],
  captionBottomPx: 640,
  wordsPerGroup: 3,
  inserts: [],
};

const insertBox = (position: Insert["position"]): React.CSSProperties => {
  if (position === "bottom") return { left: 90, right: 90, bottom: 400, height: 220 };
  if (position === "full") return { left: 40, right: 40, top: 480, bottom: 760 }; // between title and captions
  return { [position]: 40, top: 1000, width: 440, height: 500 };
};

const InsertMedia: React.FC<{ insert: Insert }> = ({ insert }) => {
  const style: React.CSSProperties = { width: "100%", height: "100%", objectFit: insert.fit ?? "cover" };
  const src = staticFile(insert.src);
  return /\.(mp4|mov|webm)$/i.test(insert.src) ? (
    <OffthreadVideo muted src={src} style={style} />
  ) : (
    <Img src={src} style={style} />
  );
};

export const Short: React.FC<ShortProps> = (props) => {
  const { fps, durationInFrames } = useVideoConfig();
  const frames = (seconds: number) => Math.max(1, Math.round(seconds * fps));
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {props.videoSrc ? (
        <OffthreadVideo src={staticFile(props.videoSrc)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      ) : null}

      {props.title ? (
        <Sequence durationInFrames={props.titleUntilSec ? frames(props.titleUntilSec) : durationInFrames} layout="none">
          <div
            style={{
              position: "absolute", top: 260, left: 70, right: 70, textAlign: "center", textWrap: "balance", whiteSpace: "pre-line",
              fontFamily, fontWeight: 800, fontSize: 84, lineHeight: 1.08, color: "#fff",
              WebkitTextStroke: "14px #000", paintOrder: "stroke fill",
            }}
          >
            {props.title}
          </div>
        </Sequence>
      ) : null}

      {props.inserts.map((insert) => (
        <Sequence
          key={`${insert.src}-${insert.startSec}`}
          from={Math.round(insert.startSec * fps)}
          durationInFrames={frames(insert.endSec - insert.startSec)}
          layout="none"
        >
          <div style={{ position: "absolute", ...insertBox(insert.position), borderRadius: 28, overflow: "hidden", backgroundColor: "#000" }}>
            <InsertMedia insert={insert} />
          </div>
        </Sequence>
      ))}

      <Captions
        words={props.captions}
        perGroup={props.wordsPerGroup}
        bottomPx={props.captionBottomPx}
        fontFamily={fontFamily}
        accentColor={props.accentColor}
      />
    </AbsoluteFill>
  );
};
