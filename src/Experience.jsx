import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { PresentationControls } from "@react-three/drei";
import { Perf } from "r3f-perf";
import { useControls } from "leva";
import { useEffect, useRef, useState } from "react";
import SceneEnvironment from "./component/skyBox/SceneEnvironment.jsx";
import GroundModel from "./component/models/GroundModel.jsx";
import SceneLights from "./component/envirnmnrtLight/SceneLights.jsx";
import Glass from "./component/Prism/Glass.jsx";
import GlowEffects from "./component/Prism/GlowEffects.jsx";
import StormLightning from "./component/StormLightning/StormLightning.jsx";
import Circularparticles from "./component/sparkles/Circularparticles.jsx";
import { useHelper, TransformControls, PivotControls } from "@react-three/drei";
import { Rocks } from "./component/models/Rocks.jsx";
import { Rock3 } from "./component/models/Rock3.jsx";
import Waves from "./component/waves/waves.jsx";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
// import Bee from "./component/Bee/BeeModel/Bee.jsx";
import BeeGlowing from "./component/Bee/BeeGlowController/BeeGlowing.jsx";
// import Aurora_borealis from "./component/Aurora/Aurora_borealis.jsx";
// import FlowingLane from "./component/Aurora/FlowingLane.jsx";
import { VolumetricAurora } from "./component/Aurora/Aurora.jsx";
export default function Experience() {
  // Inside Aurora_borealis component
  const auroraGroup = useRef();

  const groupRef = useRef();
  const [strikeTarget, setStrikeTarget] = useState(null);

  const { position, scale, rotation } = useControls("Glass Controls",
    { position: { value: { x: 0, y: 0, z: 0 }, step: 0.1, label: "Position" },
      scale: { value: { x: 1, y: 1, z: 1 }, min: 0.1,max: 5,step: 0.1,label: "Scale", },
      rotation: { value: { x: 0, y: 0.75, z: 0 },step: 0.1,label: "Rotation (radians)", },},
    { collapsed: true });

  const {layers,baseWaveAmp,baseWaveFreq,waveSpeed,waveAmpFalloff,waveFreqStep,timeStep,} = useControls(
    "Aurora Controls",
    { layers: { value: 6, min: 1, max: 12, step: 1 },
      baseWaveAmp: { value: 1.0, min: 0, max: 3, step: 0.01 },
      baseWaveFreq: { value: 0.25, min: 0.01, max: 2, step: 0.01 },
      waveSpeed: { value: 0.6, min: 0, max: 3, step: 0.01 },
      waveAmpFalloff: { value: 0.12, min: 0, max: 1, step: 0.01 },
      waveFreqStep: { value: 0.03, min: 0, max: 0.5, step: 0.01 },
      timeStep: { value: 0.35, min: 0, max: 2, step: 0.01 },
    },{ collapsed: true });

  const cube = useRef();
  const directionalLight = useRef();
  // useHelper(directionalLight, THREE.DirectionalLightHelper, 1);

  // Apply tone mapping to the scene
  const scene = useThree((state) => state.scene);
  const camera = useThree((state) => state.camera);
  const gl = useThree((state) => state.gl);

  const { toneMappingExposure } = useControls(
    "Tone Mapping",
    {
      toneMappingExposure: { value: 1, min: 0.1, max: 4, step: 0.1 },
    },
    { collapsed: true }
  );

  useEffect(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = toneMappingExposure;

    // Enable layer 1 for bloom objects (antenna)
    camera.layers.enable(1);
  }, [gl, camera, toneMappingExposure]);


  return (
    <>
      {/* <color args={["black"]} attach="background" /> */}
      
      {/* <Perf position="top-left" /> */}

      {/* <CinematicCamera /> */}

 
      
        {/* Add your scene objects here */}
      <SceneEnvironment />  
      {/* Scene Lights */}
        <SceneLights />


      
        {/* Ground Model */}
      <GroundModel /> 

      {/* Transform Controls for Glass */}
      <Glass        // ref={cube}
        position={[position.x, position.y, position.z]}
        scale={[scale.x, scale.y, scale.z]}
        rotation={[rotation.x, rotation.y, rotation.z]}
      />
      <GlowEffects />


      <Rocks 
        position={[0, 0, 0]} 
        scale={0.075} 
        onHover={(pos) => setStrikeTarget(pos)}
      />
 

      <StormLightning 
        start={new THREE.Vector3(0, 1.5, -3)} 
        end={strikeTarget} 
      />



      {/* particles and rock */}
      <Rock3 position={[3, 0, 2]} scale={1}/> 
      <Circularparticles/>

      <BeeGlowing />
      
      {/* Sky Waves Model */}
      <group ref={auroraGroup} position={[-50, 0, -320]} scale={[10,5,1]}>
        <VolumetricAurora
          layers={layers}
          baseWaveAmp={baseWaveAmp}
          baseWaveFreq={baseWaveFreq}
          waveSpeed={waveSpeed}
          waveAmpFalloff={waveAmpFalloff}
          waveFreqStep={waveFreqStep}
          timeStep={timeStep}
        />
      </group>
    </>
  );
}
