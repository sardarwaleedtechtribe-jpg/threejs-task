import { useGLTF, useAnimations } from "@react-three/drei";
import { useRef, useEffect, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { SkeletonUtils } from "three-stdlib";

export default function Bee(props) {
  const group = useRef();
  const { scene, animations } = useGLTF("/fly/bee/demon_bee.glb");
  
  // Clone the scene for each instance
  const clonedScene = useMemo(() => {
    const clone = SkeletonUtils.clone(scene);
    return clone;
  }, [scene]);

  const { actions } = useAnimations(animations, group);

  const leftGlowRef = useRef();
  const rightGlowRef = useRef();
  const leftLightRef = useRef();

  // Play animation
  useEffect(() => {
    if (!actions) return;
    const first = Object.values(actions)[0];
    first?.play();
    return () => first?.stop(); // Cleanup animation on unmount
  }, [actions]);

  // Set up glow and light
  useEffect(() => {
    if (!clonedScene) return;

    const headBone = clonedScene.getObjectByName("head_Jnt4_28");
    const leftTip = clonedScene.getObjectByName("l_antenna_jnt0515_8");
    const rightTip = clonedScene.getObjectByName("r_antenna_jnt0520_13");

    if (!headBone || !leftTip || !rightTip) {
      console.warn("Head or antenna bones not found");
      return;
    }

    // Create glow geometry and material
    const glowGeo = new THREE.SphereGeometry(0.015, 16, 16);
    const glowMat = new THREE.MeshBasicMaterial({ 
      color: "#00ffff",
      transparent: true,
      opacity: 0.8
    });

    const leftGlow = new THREE.Mesh(glowGeo, glowMat);
    const rightGlow = new THREE.Mesh(glowGeo.clone(), glowMat.clone());

    // Set up bloom layer
    leftGlow.layers.enable(1);
    rightGlow.layers.enable(1);

    // Position glows
    leftGlow.position.copy(
      leftTip.getWorldPosition(new THREE.Vector3())
        .sub(headBone.getWorldPosition(new THREE.Vector3()))
    );
    rightGlow.position.copy(
      rightTip.getWorldPosition(new THREE.Vector3())
        .sub(headBone.getWorldPosition(new THREE.Vector3()))
    );

    headBone.add(leftGlow, rightGlow);

    // Create point light
    const pointLight = new THREE.PointLight(0x00ffff, 1.2, 0.4);
    pointLight.decay = 2;
    pointLight.position.copy(leftGlow.position);
    headBone.add(pointLight);

    // Store refs
    leftGlowRef.current = leftGlow;
    rightGlowRef.current = rightGlow;
    leftLightRef.current = pointLight;

    // Cleanup
    return () => {
      headBone.remove(leftGlow, rightGlow, pointLight);
      glowGeo.dispose();
      glowMat.dispose();
      if (glowMat.map) glowMat.map.dispose();
    };
  }, [clonedScene]);

  // Animation frame updates
  useFrame(({ clock, camera }) => {
    const t = clock.elapsedTime;
    
    if (!leftGlowRef.current || !rightGlowRef.current) return;

    // Pulse effect
    const scale = 1 + Math.sin(t * 6) * 0.3;
    leftGlowRef.current.scale.setScalar(scale);
    rightGlowRef.current.scale.setScalar(scale);

    // Wiggle motion
    const wiggleX = Math.sin(t * 4) * 0.005;
    const wiggleY = Math.cos(t * 3) * 0.005;
    
    leftGlowRef.current.position.x += wiggleX;
    leftGlowRef.current.position.y += wiggleY;
    rightGlowRef.current.position.x -= wiggleX;
    rightGlowRef.current.position.y += wiggleY;

    // Face camera
    leftGlowRef.current.lookAt(camera.position);
    rightGlowRef.current.lookAt(camera.position);

    // Update light position and intensity
    if (leftLightRef.current) {
      const dir = leftGlowRef.current.position.clone().normalize();
      leftLightRef.current.position
        .copy(leftGlowRef.current.position)
        .add(dir.multiplyScalar(0.015));
      leftLightRef.current.intensity = 0.25 + Math.sin(t * 4) * 0.2;
    }
  });

  return (
    <group ref={group} {...props}>
      <primitive object={clonedScene} />
    </group>
  );
}

useGLTF.preload("/fly/bee/demon_bee.glb");

