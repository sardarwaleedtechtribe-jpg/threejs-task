import { useMemo } from 'react';
import * as THREE from 'three';
import BeeRandomMovement from './BeeRandomMovement';
import Bee from '../BeeModel/Bee';

function BeeSwarm({ count = 5 }) {  // Default to 5 bees if count not provided
  const bees = useMemo(() => 
    Array.from({ length: count }).map((_, i) => ({  // Use the count prop here
      id: i,// Random starting positions within boundary
      position: new THREE.Vector3(
        THREE.MathUtils.randFloatSpread(10), // X: -5 to 5
        THREE.MathUtils.randFloat(0.5, 2.5), // Y: 0.5 to 2.5
        THREE.MathUtils.randFloatSpread(10)  // Z: -5 to 5
      ),// Slight variations in movement
      speed: THREE.MathUtils.randFloat(0.3, 0.7),
      scale: THREE.MathUtils.randFloat(0.08, 0.12)
    }))
  , [count]);// Add count to the dependency array

  return (
    <group>
      {bees.map((bee) => (
        <BeeRandomMovement 
          key={bee.id}
          initialPosition={bee.position}
          speed={bee.speed}
        >
          <Bee scale={bee.scale} />
        </BeeRandomMovement>
      ))}
    </group>
  );
}

export default BeeSwarm;