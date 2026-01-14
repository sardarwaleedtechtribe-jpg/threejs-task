import React, { useRef, useState, useEffect, useCallback } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useControls } from "leva";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import ObliquePrism from "./ObliquePrism";

const Glass = React.forwardRef(
  ({
      initialPosition = [0, 1.0, -3],
      scale = [1, 1, 1],
      rotation = [0, 0, 0],
      ...props
    },ref
  ) => 
  { const meshRef = useRef();
    const timerRef = useRef([]);
    const audioRef = useRef(null);

    const [hovered, setHovered] = useState(false);

    const [glowIntensity, setGlowIntensity] = useState(1.2);

    // Initialize audio
    useEffect(() => {
      audioRef.current = new Audio('/sounds/audiomass-output.mp3');
      audioRef.current.volume = 0.5; // Adjust volume as needed
      
      return () => {
        if (audioRef.current) {
          audioRef.current.pause();
          audioRef.current = null;
        }
      };
    }, []);

    const { position } = useControls(
      "Glass",
      {
        position: {
          value: {
            x: initialPosition[0],
            y: initialPosition[1],
            z: initialPosition[2],
          },
          step: 0.1,
          label: "Position",
        },
      },
      { collapsed: true }
    );

    useEffect(() => {
      return () => {
        // Cleanup function
        if (timerRef.current) timerRef.current.forEach(t => clearTimeout(t));
        setGlowIntensity(1.2);
      }
    }, []);

    useFrame((state, delta) => {
      const targetY = hovered ? 0.5 : 0;
      if (meshRef.current) {
        meshRef.current.position.y = THREE.MathUtils.lerp(
          meshRef.current.position.y,
          targetY,
          delta * 0.5
        );
      }
    });

    const handlePointerEnter = useCallback((e) => {
      e.stopPropagation();
      if (hovered) return; // Prevent redundant blinks if already hovered
      
      setHovered(true);
      
      // Play sound only if not currently playing
      if (audioRef.current && audioRef.current.paused) {
        audioRef.current.currentTime = 0; // Reset to start
        audioRef.current.play().catch(err => console.log('Audio play failed:', err));
      }
      
      const blink = (intensity, delay) => {
        return setTimeout(() => setGlowIntensity(intensity), delay);
      };

      if (timerRef.current) timerRef.current.forEach(t => clearTimeout(t));
      
      setGlowIntensity(0.2); // Blink 1 start
      timerRef.current = [
        blink(1.2, 90),   // Blink 1 end
        blink(0.2, 180),  // Blink 2 start
        blink(1.2, 270),  // Blink 2 end
        // blink(0.2, 360),  // Blink 3 start
        // blink(1.2, 450)   // Blink 3 end
      ];
    }, [hovered]);

    const handlePointerLeave = useCallback((e) => {
      e.stopPropagation();
      setHovered(false);
      setGlowIntensity(1.2);
      console.log("Mouse left the glass");
    }, []);

    return (
      <group
        ref={ref}
        position={[position.x, position.y, position.z]}
        scale={scale}
        rotation={rotation}
      >
        <group
          ref={meshRef}
          onPointerEnter={handlePointerEnter}
          onPointerLeave={handlePointerLeave}
        >
          <ObliquePrism
            width={0.6}
            height={3.75}
            depth={0.6}
            skew={0.42}
            showEdges={true}
            faceColor={0x005558}
            edgeColor={0x00ff88}
            edgeLinewidth={5}
            edgeGlowIntensity={glowIntensity}
            {...props}
          />
        </group>
      </group>
    );
  }
);

export default Glass;
