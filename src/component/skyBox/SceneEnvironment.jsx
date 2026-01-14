import { Environment, useGLTF } from "@react-three/drei";
import { useControls } from "leva";

export default function SceneEnvironment() {
  const envControls = useControls(
    "Environment",
    {
      intensity: { value: 1, min: 0, max: 5, step: 0.1 },
      backgroundBlur: { value: 0, min: 0, max: 1, step: 0.01 },
      backgroundIntensity: { value: 1, min: 0, max: 3, step: 0.1 },
      resolution: { value: 1024, min: 128, max: 4096, step: 128 },
      envMapIntensity: { value: 1, min: 0, max: 5, step: 0.1 },
    },
    { collapsed: true }
  );
 
  return (
    <Environment
      background
      intensity={envControls.intensity}
      resolution={envControls.resolution}
      near={1}
      far={1000}
      blur={envControls.backgroundBlur}
      backgroundIntensity={envControls.backgroundIntensity}
    >
      <primitive
        object={useGLTF("/environmentMaps/8/scene.glb").scene}
        scale={10}
        rotation={[0, Math.PI, 0]}
      />
    </Environment>
  );
}
