import { useRef } from 'react';
import { useHelper, TransformControls } from '@react-three/drei';
import * as THREE from 'three';
import { useControls } from 'leva';

export default function SceneLights() {

    const directionalLight = useRef();
    const lightPosition = [5, 5, 5];
    // Light controls
    const { color, intensity } = useControls('Directional Light', {
        color: '#c7ffe9',
        intensity: { value: 0.4, min: 0, max: 10, step: 0.1 }
    }, { collapsed: true });
       
    return (
        <>
            <ambientLight intensity={0.9} />
            
      <group position={lightPosition}>
            {/* <TransformControls object={directionalLight} mode="translate"> */}
                <directionalLight 
                    ref={directionalLight}
                    position={[0, 0, 0]} 
                    color={color}
                    intensity={intensity}
                    castShadow
                    shadow-mapSize-width={2048}
                    shadow-mapSize-height={2048}
                />
            {/* </TransformControls> */}
        </group>
        </>
    );
}
