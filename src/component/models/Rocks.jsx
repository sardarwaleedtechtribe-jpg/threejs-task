import { useGLTF } from "@react-three/drei";
import { useRef, Suspense, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const MODEL_PATH = "/rocks/fantasy_ruin_rocks/scene.gltf";

/* -------------------------------- */
/*  Single Rock with Glow + Hover    */
/* -------------------------------- */
function RockMesh({ nodeName, glow = true, onHover, ...props }) {
  const { nodes } = useGLTF(MODEL_PATH);

  const groupRef = useRef();
  const meshRef = useRef();

  const node = nodes[nodeName];
  if (!node) {
    console.warn(`Node '${nodeName}' not found`);
    return null;
  }

  /* Clone material to avoid shared state */
  useEffect(() => {
    if (!meshRef.current) return;
    meshRef.current.material = node.material.clone();

    if (glow) {
      meshRef.current.material.emissive.set("#6affff");
      meshRef.current.material.emissiveIntensity = 2.5;
    }
  }, [glow, node.material]);

  /* Animation loop */
  useFrame(({ clock }) => {
    if (!meshRef.current) return;

    // Glow animation
    if (glow) {
      meshRef.current.material.emissiveIntensity =
        2.5 + Math.sin(clock.elapsedTime * 10) * 0.48;
    }

    // Smooth Y-axis rotation (0 to 360 degrees and back)
    const rotationSpeed = 0.125; // Adjust speed as needed (lower = slower)
    const rotationRange = Math.PI * 2; // 360 degrees in radians
    const time = clock.elapsedTime * rotationSpeed;

    // Smooth oscillation between 0 and 360 degrees
    const rotationY = (Math.sin(time) * 0.5 + 0.5) * rotationRange;

    // Apply rotation to the group
    meshRef.current.parent.rotation.z = rotationY;
  });

  return (
    <group ref={groupRef} {...props}>
      <mesh
        ref={meshRef}
        geometry={node.geometry} 
        castShadow
        receiveShadow
        onPointerOver={(e) => {
          e.stopPropagation();
          const worldPos = new THREE.Vector3();
          const box = new THREE.Box3().setFromObject(e.object);
          box.getCenter(worldPos);
          if (onHover) onHover(worldPos);
          console.log("Hovered rock (center):", nodeName, worldPos);
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          if (onHover) onHover(null);
        }}
      />
    </group>
  );
}

/* -------------------------------- */
/*  Individual Rocks                 */
/* -------------------------------- */
export function Rock1(props) {
  return <RockMesh nodeName="R_Rock_1_low_TD_Checker_0" {...props} />;
}

export function Rock2(props) {
  return <RockMesh nodeName="R_Rock_2_low_TD_Checker_0" {...props} />;
}

export function Rock3(props) {
  return <RockMesh nodeName="R_Rock_3_low_TD_Checker_0" {...props} />;
}

/* -------------------------------- */
/*  Group of Rocks                   */
/* -------------------------------- */
export function Rocks(props) {
  const rockG = useRef();

  useFrame(({ clock }) => {
    if (!rockG.current) return;
    rockG.current.rotation.y = clock.elapsedTime * 0.025;
  });

  const radius = 9;

  const angle1 = 0;
  const angle2 = (Math.PI * 2) / 3;
  const angle3 = (Math.PI * 4) / 3;

  const pos1 = [Math.cos(angle1) * radius, 0, Math.sin(angle1) * radius];
  const pos2 = [Math.cos(angle2) * radius, 0, Math.sin(angle2) * radius];
  const pos3 = [Math.cos(angle3) * radius, 0, Math.sin(angle3) * radius];

  return (
    <Suspense fallback={null}>
      <group ref={rockG} {...props} position={[0, 0.25, -2.5]} scale={0.65}>
        <Rock1 position={pos1} scale={0.41} rotation={[Math.PI * 0.5, 0, 0]} onHover={props.onHover} />
        <Rock2 position={pos2} scale={1} rotation={[-Math.PI * 0.5, 0, 0]} onHover={props.onHover} />
        <Rock3 position={pos3} scale={0.9} rotation={[-Math.PI * 0.5, 0, 0]} onHover={props.onHover} />
      </group>
    </Suspense>
  );
}

/* -------------------------------- */
/*  Preload                          */
/* -------------------------------- */
useGLTF.preload(MODEL_PATH);
