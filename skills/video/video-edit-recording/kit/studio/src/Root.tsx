import { Composition } from "remotion";
import { Short, defaultShortProps, type ShortProps } from "./Short";

const FPS = 30;

export const Root: React.FC = () => (
  <Composition
    id="Short"
    component={Short}
    width={1080}
    height={1920}
    fps={FPS}
    durationInFrames={150}
    defaultProps={defaultShortProps}
    calculateMetadata={({ props }: { props: ShortProps }) => ({
      durationInFrames: Math.max(1, Math.round(props.durationInSeconds * FPS)),
    })}
  />
);
