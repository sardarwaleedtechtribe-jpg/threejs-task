import { EffectComposer, Bloom } from "@react-three/postprocessing";

export default function GlowEffects() {
  return (
    <EffectComposer>
      <Bloom
        intensity={1.5}
        luminanceThreshold={0.5}
        luminanceSmoothing={0.2}
        mipmapBlur
        radius={0.3}
        layers={[1]} //  ONLY edges glow
      />
    </EffectComposer>
  );
}
