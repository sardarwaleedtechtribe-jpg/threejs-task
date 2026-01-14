import { useGLTF, useTexture, useAnimations } from "@react-three/drei";
import { useEffect, useRef } from "react";
import * as THREE from "three";

export default function Bee(props) {
  const group = useRef();

  // 🔹 Load scene + animations
  const { scene, animations } = useGLTF("/fly/bee/scene.glb");
  const { actions } = useAnimations(animations, group);

  // 🔹 Load textures
  const textures = useTexture({
    map: "/fly/bee/textures/material_0_diffuse.png",
    normalMap: "/fly/bee/textures/material_0_normal.png",
    aoMap: "/fly/bee/textures/material_0_occlusion.png",
  });

  // 🔹 Apply textures
  useEffect(() => {
    scene.traverse((child) => {
      if (child.isMesh) {
        child.material.map = textures.map;
        child.material.normalMap = textures.normalMap;
        child.material.aoMap = textures.aoMap;

        child.material.map.flipY = false;
        child.material.normalMap.flipY = false;
        child.material.aoMap.flipY = false;

        child.material.needsUpdate = true;
      }
    });
  }, [scene, textures]);

  // 🔹 Play animation
  useEffect(() => {
    if (!actions) return;

    scene.traverse((child) => {
    console.log(child);
  });

    const firstAction = actions[Object.keys(actions)[0]];
    firstAction?.reset().fadeIn(0.3).play();

    return () => {
      firstAction?.fadeOut(0.3);
    };
  }, [actions]);

  return (
    <primitive
      ref={group}
      object={scene}
      {...props}
    />
  );
}

useGLTF.preload("/fly/bee/scene.glb");
