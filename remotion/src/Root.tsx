import { Composition } from "remotion";
import { MyComposition } from "./Composition";
import AiTeluguFarmersRemocn, {
  meta as aiTeluguFarmersMeta,
} from "./videos/11-ai-telugu-farmers";
import NandyalDeeniIjtemaRemocn, {
  meta as nandyalDeeniIjtemaMeta,
} from "./videos/12-nandyal-deeni-ijtema";
import NandyalDeeniIjtemaReal, {
  meta as nandyalDeeniIjtemaRealMeta,
} from "./videos/12-nandyal-deeni-ijtema-real";
import YagantiTempleReal, {
  meta as yagantiTempleRealMeta,
} from "./videos/13-banaganapalle-yaganti-temple";
import Ap3000EbusesRemocn, {
  meta as ap3000EbusesMeta,
} from "./videos/20-ap-3000-ebuses";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id={ap3000EbusesMeta.id}
        component={Ap3000EbusesRemocn}
        durationInFrames={ap3000EbusesMeta.durationInFrames}
        fps={ap3000EbusesMeta.fps}
        width={ap3000EbusesMeta.width}
        height={ap3000EbusesMeta.height}
      />
      <Composition
        id={yagantiTempleRealMeta.id}
        component={YagantiTempleReal}
        durationInFrames={yagantiTempleRealMeta.durationInFrames}
        fps={yagantiTempleRealMeta.fps}
        width={yagantiTempleRealMeta.width}
        height={yagantiTempleRealMeta.height}
      />
      <MyComposition />
      <Composition
        id="11-ai-telugu-farmers"
        component={AiTeluguFarmersRemocn}
        {...aiTeluguFarmersMeta}
      />
      <Composition
        id="12-nandyal-deeni-ijtema"
        component={NandyalDeeniIjtemaRemocn}
        {...nandyalDeeniIjtemaMeta}
      />
      <Composition
        id="12-nandyal-deeni-ijtema-real"
        component={NandyalDeeniIjtemaReal}
        {...nandyalDeeniIjtemaRealMeta}
      />
    </>
  );
};
