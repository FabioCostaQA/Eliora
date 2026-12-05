import { Composition, Folder } from "remotion";
import { Prospeccao } from "./Prospeccao";
import { FPS, TOTAL } from "./theme";

export const RemotionRoot: React.FC = () => {
  return (
    <Folder name="Eliora-prospeccao">
      <Composition
        id="Vertical"
        component={Prospeccao}
        durationInFrames={TOTAL}
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={{ comAudio: true }}
      />
      <Composition
        id="Quadrado"
        component={Prospeccao}
        durationInFrames={TOTAL}
        fps={FPS}
        width={1080}
        height={1080}
        defaultProps={{ comAudio: true }}
      />
      <Composition
        id="Horizontal"
        component={Prospeccao}
        durationInFrames={TOTAL}
        fps={FPS}
        width={1920}
        height={1080}
        defaultProps={{ comAudio: true }}
      />
    </Folder>
  );
};
