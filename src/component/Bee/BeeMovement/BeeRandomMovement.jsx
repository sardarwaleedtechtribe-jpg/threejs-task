import { useFrame } from "@react-three/fiber";
import { useRef, useState, useCallback, useEffect } from "react";
import * as THREE from "three";

// Configuration constants
const BEE_CONFIG = {
  BOUNDARY: {
    MIN_X: -5,
    MAX_X: 5,
    MIN_Y: 0.5,
    MAX_Y: 3,
    MIN_Z: -5,
    MAX_Z: 5,
  },
  MOVEMENT: {
    SPEED: 0.5,
    ARRIVE_DISTANCE: 0.2,
    WAIT_TIME: 350, // milliseconds
    ROTATION_SPEED: 2,
  },
  ANIMATION: {
    HOVER_FREQUENCY: 3.5,
    HOVER_INTENSITY_Y: 0.0015,
    HOVER_INTENSITY_X: 0.0008,
    HOVER_FREQUENCY_X: 2.7,
    BOB_FREQUENCY: 4.2,
    BOB_INTENSITY: 0.002,
  },
};

export default function BeeRandomMovement({ 
  children,
  initialPosition = null,
  speed: propSpeed = BEE_CONFIG.MOVEMENT.SPEED,
  arriveDistance: propArriveDistance = BEE_CONFIG.MOVEMENT.ARRIVE_DISTANCE,
}) {
  const groupRef = useRef();
  const targetRef = useRef(new THREE.Vector3());
  const timeoutRef = useRef(null);
  const initializedRef = useRef(false);

  const [speed] = useState(propSpeed);
  const [arriveDistance] = useState(propArriveDistance);
  const [isWaiting, setIsWaiting] = useState(false);

  // Generate a new random target within the boundary
  const generateNewTarget = useCallback(() => {
    const { BOUNDARY } = BEE_CONFIG;
    
    targetRef.current.set(
      THREE.MathUtils.lerp(BOUNDARY.MIN_X, BOUNDARY.MAX_X, Math.random()),
      THREE.MathUtils.lerp(BOUNDARY.MIN_Y, BOUNDARY.MAX_Y, Math.random()),
      THREE.MathUtils.lerp(BOUNDARY.MIN_Z, BOUNDARY.MAX_Z, Math.random())
    );
  }, []);

  // Initialize position and first target
  useEffect(() => {
    if (!initializedRef.current && groupRef.current) {
      // Set initial position if provided
      if (initialPosition) {
        if (initialPosition instanceof THREE.Vector3) {
          groupRef.current.position.copy(initialPosition);
        } else if (Array.isArray(initialPosition) && initialPosition.length === 3) {
          groupRef.current.position.set(...initialPosition);
        } else {
          console.warn("BeeRandomMovement: initialPosition should be Vector3 or [x, y, z] array");
        }
      }
      
      generateNewTarget();
      initializedRef.current = true;
    }
  }, [generateNewTarget, initialPosition]);

  // Handle waiting state and timeout cleanup
  useEffect(() => {
    if (isWaiting) {
      timeoutRef.current = setTimeout(() => {
        generateNewTarget();
        setIsWaiting(false);
      }, BEE_CONFIG.MOVEMENT.WAIT_TIME);
    }

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    };
  }, [isWaiting, generateNewTarget]);

  useFrame(({ clock }, delta) => {
    if (!groupRef.current) {
      console.warn("BeeRandomMovement: groupRef not available");
      return;
    }

    const t = clock.elapsedTime;
    const currentPos = groupRef.current.position;
    const target = targetRef.current;
    const { ANIMATION, MOVEMENT } = BEE_CONFIG;

    // Hover effect when waiting
    if (isWaiting) {
      groupRef.current.position.y += 
        Math.sin(t * ANIMATION.HOVER_FREQUENCY) * ANIMATION.HOVER_INTENSITY_Y;
      groupRef.current.position.x += 
        Math.sin(t * ANIMATION.HOVER_FREQUENCY_X) * ANIMATION.HOVER_INTENSITY_X;
      return;
    }

    // Move toward target
    currentPos.lerp(target, delta * speed);

    // Rotate to face direction of movement
    const dir = target.clone().sub(currentPos);
    const dirLength = dir.length();
    
    if (dirLength > 0.001) { // Avoid division by zero
      dir.normalize();
      const targetQuat = new THREE.Quaternion().setFromUnitVectors(
        new THREE.Vector3(0, 0, 1),
        dir
      );
      groupRef.current.quaternion.slerp(
        targetQuat, 
        delta * MOVEMENT.ROTATION_SPEED
      );
    }

    // Add bobbing effect
    groupRef.current.position.y += 
      Math.sin(t * ANIMATION.BOB_FREQUENCY) * ANIMATION.BOB_INTENSITY;

    // Check if reached target
    if (currentPos.distanceTo(target) < arriveDistance) {
      setIsWaiting(true);
    }
  });

  // Error boundary check
  if (!children) {
    console.error("BeeRandomMovement: No children provided");
    return null;
  }

  return (
    <group 
      ref={groupRef}
      aria-label="Animated bee moving randomly"
      role="presentation"
    >
      {children}
    </group>
  );
}



























// import { useFrame } from "@react-three/fiber";
// import { useRef, useState, useCallback, useEffect } from "react";
// import * as THREE from "three";
// import BeeSwarm from "./BeeSwarm";

// // Configuration constants
// const BEE_CONFIG = {
//   BOUNDARY: {
//     MIN_X: -5,
//     MAX_X: 5,
//     MIN_Y: 0.5,
//     MAX_Y: 2.5,
//     MIN_Z: -5,
//     MAX_Z: 5,
//   },
//   MOVEMENT: {
//     SPEED: 0.5,
//     ARRIVE_DISTANCE: 0.2,
//     WAIT_TIME: 350, // milliseconds
//     ROTATION_SPEED: 2,
//   },
//   ANIMATION: {
//     HOVER_FREQUENCY: 3.5,
//     HOVER_INTENSITY_Y: 0.0015,
//     HOVER_INTENSITY_X: 0.0008,
//     HOVER_FREQUENCY_X: 2.7,
//     BOB_FREQUENCY: 4.2,
//     BOB_INTENSITY: 0.002,
//   },
// };

// export default function BeeRandomMovement({ children }) {
//   const groupRef = useRef();
//   const targetRef = useRef(new THREE.Vector3());
//   const timeoutRef = useRef(null);
//   const initializedRef = useRef(false);

//   const [speed] = useState(BEE_CONFIG.MOVEMENT.SPEED);
//   const [arriveDistance] = useState(BEE_CONFIG.MOVEMENT.ARRIVE_DISTANCE);
//   const [isWaiting, setIsWaiting] = useState(false);

//   // Generate a new random target within the boundary
//   const generateNewTarget = useCallback(() => {
//     const { BOUNDARY } = BEE_CONFIG;
    
//     targetRef.current.set(
//       THREE.MathUtils.lerp(BOUNDARY.MIN_X, BOUNDARY.MAX_X, Math.random()),
//       THREE.MathUtils.lerp(BOUNDARY.MIN_Y, BOUNDARY.MAX_Y, Math.random()),
//       THREE.MathUtils.lerp(BOUNDARY.MIN_Z, BOUNDARY.MAX_Z, Math.random())
//     );
//   }, []);

//   // Initialize first target
//   useEffect(() => {
//     if (!initializedRef.current) {
//       generateNewTarget();
//       initializedRef.current = true;
//     }
//   }, [generateNewTarget]);

//   // Handle waiting state and timeout cleanup
//   useEffect(() => {
//     if (isWaiting) {
//       timeoutRef.current = setTimeout(() => {
//         generateNewTarget();
//         setIsWaiting(false);
//       }, BEE_CONFIG.MOVEMENT.WAIT_TIME);
//     }

//     return () => {
//       if (timeoutRef.current) {
//         clearTimeout(timeoutRef.current);
//         timeoutRef.current = null;
//       }
//     };
//   }, [isWaiting, generateNewTarget]);

//   useFrame(({ clock }, delta) => {
//     if (!groupRef.current) {
//       console.warn("BeeRandomMovement: groupRef not available");
//       return;
//     }

//     const t = clock.elapsedTime;
//     const currentPos = groupRef.current.position;
//     const target = targetRef.current;
//     const { ANIMATION, MOVEMENT } = BEE_CONFIG;

//     // Hover effect when waiting
//     if (isWaiting) {
//       groupRef.current.position.y += 
//         Math.sin(t * ANIMATION.HOVER_FREQUENCY) * ANIMATION.HOVER_INTENSITY_Y;
//       groupRef.current.position.x += 
//         Math.sin(t * ANIMATION.HOVER_FREQUENCY_X) * ANIMATION.HOVER_INTENSITY_X;
//       return;
//     }

//     // Move toward target
//     currentPos.lerp(target, delta * speed);

//     // Rotate to face direction of movement
//     const dir = target.clone().sub(currentPos);
//     const dirLength = dir.length();
    
//     if (dirLength > 0.001) { // Avoid division by zero
//       dir.normalize();
//       const targetQuat = new THREE.Quaternion().setFromUnitVectors(
//         new THREE.Vector3(0, 0, 1),
//         dir
//       );
//       groupRef.current.quaternion.slerp(
//         targetQuat, 
//         delta * MOVEMENT.ROTATION_SPEED
//       );
//     }

//     // Add bobbing effect
//     groupRef.current.position.y += 
//       Math.sin(t * ANIMATION.BOB_FREQUENCY) * ANIMATION.BOB_INTENSITY;

//     // Check if reached target
//     if (currentPos.distanceTo(target) < arriveDistance) {
//       setIsWaiting(true);
//     }
//   });

//   // Error boundary check
//   if (!children) {
//     console.error("BeeRandomMovement: No children provided");
//     return null;
//   }

//   return (
//     <group 
//       ref={groupRef}
//       aria-label="Animated bee moving randomly"
//       role="presentation"
//     >
//       {children}
//     </group>
//   );
// }







































































// import { useFrame } from "@react-three/fiber";
// import { useRef, useState, useCallback } from "react";
// import * as THREE from "three";

// export default function BeeRandomMovement({ children }) {
//   const groupRef = useRef();
//   const targetRef = useRef(new THREE.Vector3());

//   // Cube boundary parameters [minX, maxX, minY, maxY, minZ, maxZ]
//   const BOUNDARY = [-5, 5, 0.5, 3, -5, 5];

//   // State
//   const [speed] = useState(0.5); // movement speed
//   const [arriveDistance] = useState(0.2); // how close to get to target
//   const [isWaiting, setIsWaiting] = useState(false);

//   // Generate a new random target within the boundary
//   const generateNewTarget = useCallback(() => {
//     targetRef.current.set(
//       THREE.MathUtils.lerp(BOUNDARY[0], BOUNDARY[1], Math.random()),
//       THREE.MathUtils.lerp(BOUNDARY[2], BOUNDARY[3], Math.random()),
//       THREE.MathUtils.lerp(BOUNDARY[4], BOUNDARY[5], Math.random())
//     );
//   }, []);

//   // Initial target
//   if (targetRef.current.length() === 0) {
//     generateNewTarget();
//   }

//   useFrame(({ clock }, delta) => {
//     if (!groupRef.current) return;

//     const t = clock.elapsedTime;
//     const currentPos = groupRef.current.position;
//     const target = targetRef.current;

//     // Hover effect when waiting
//     if (isWaiting) {
//       groupRef.current.position.y += Math.sin(t * 3.5) * 0.0015;
//       groupRef.current.position.x += Math.sin(t * 2.7) * 0.0008;
//       return;
//     }

//     // Move toward target
//     currentPos.lerp(target, delta * speed);

//     // Rotate to face direction of movement
//     const dir = target.clone().sub(currentPos).normalize();
//     if (dir.length() > 0) {
//       const targetQuat = new THREE.Quaternion().setFromUnitVectors(
//         new THREE.Vector3(0, 0, 1),
//         dir
//       );
//       groupRef.current.quaternion.slerp(targetQuat, delta * 2);
//     }

//     // Add bobbing effect
//     groupRef.current.position.y += Math.sin(t * 4.2) * 0.002;

//     // Check if reached target
//     if (currentPos.distanceTo(target) < arriveDistance) {
//       setIsWaiting(true);
//       // Wait a bit, then set new target
//       setTimeout(() => {
//         generateNewTarget();
//         setIsWaiting(false);
//       }, 350); // Fixed 350ms wait
//     }
//   });

//   return <group ref={groupRef}>{children}</group>;
// }
