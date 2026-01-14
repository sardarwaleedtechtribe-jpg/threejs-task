    //   "Aurora_GreenYellow",
    //   "Aurora_GreenRed", 
    //   "Aurora_CyanViolet",
    //   "Aurora_Rainbow",




// import { useGLTF } from '@react-three/drei';
// import { useRef, useEffect, useState } from 'react';
// import { useFrame } from '@react-three/fiber';
// import * as THREE from 'three';

// export default function Waves() {
//   const { scene, animations } = useGLTF('/skyWaves/scene.glb');
//   const [isLoaded, setIsLoaded] = useState(false);
//   const modelRef = useRef();
//   const mixerRef = useRef();

//   useEffect(() => {
//     if (!scene) return;

//     console.log('Model loaded successfully!');
    
//     // Clone the scene to avoid issues
//     const clonedScene = scene.clone();
    
//     // ONLY these aurora materials should be visible
//     const auroraMaterials = [

//     "Aurora_YellowGreen"
//     ];
    
//     // Configure materials - HIDE everything except auroras
//     clonedScene.traverse((child) => {
//       if (child.isMesh) {
//         // Check if this mesh uses an aurora material
//         const isAurora = child.material && auroraMaterials.some(name => 
//           child.material.name?.includes(name)
//         );
        
//         if (isAurora) {
//           // SHOW aurora meshes
//           child.visible = true;
//           child.frustumCulled = false;
          
//           console.log('✓ Showing:', child.name, '- Material:', child.material.name);
          
//           // Configure for transparency and glow
//           child.material.transparent = true;
//           child.material.side = THREE.DoubleSide;
//           child.material.depthWrite = false;
//           child.material.depthTest = true;
//           child.material.opacity = 1.0;
          
//           // Boost emissive glow
//           if (child.material.emissive) {
//             child.material.emissiveIntensity = 3;
//           }
          
//           child.material.needsUpdate = true;
//         } else {
//           // HIDE everything else (mountains, house, etc.)
//           child.visible = false;
//           console.log('✗ Hiding:', child.name, '- Material:', child.material?.name);
//         }
//       }
//     });

//     // Clear any existing children and add the configured scene
//     if (modelRef.current) {
//       while (modelRef.current.children.length > 0) {
//         modelRef.current.remove(modelRef.current.children[0]);
//       }
//       modelRef.current.add(clonedScene);
//     }

//     // Set up animation mixer for morph target animations
//     if (animations && animations.length > 0) {
//       const mixer = new THREE.AnimationMixer(clonedScene);
//       mixerRef.current = mixer;
      
//       // Play all animations
//       animations.forEach((clip) => {
//         const action = mixer.clipAction(clip);
//         action.play();
//       });
      
//       console.log(`Playing ${animations.length} animations`);
//     }

//     setIsLoaded(true);

//     return () => {
//       if (mixerRef.current) {
//         mixerRef.current.stopAllAction();
//       }
//     };
//   }, [scene, animations]);

//   // Update animation each frame
//   useFrame((state, delta) => {
//     if (mixerRef.current) {
//       mixerRef.current.update(delta);
//     }
//   });

//   if (!isLoaded) {
//     return null;
//   }

//   return (
//     <group 
//       ref={modelRef} 
//       rotation={[-Math.PI / 2, 0, 0]}
//       position={[0, 0, 0]}
//       scale={1}
//     />
//   );
// }

// // Preload the model
// useGLTF.preload('/skyWaves/scene.glb');


import { useGLTF } from '@react-three/drei';
import { useRef, useEffect, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export default function Waves() {
  const { scene, animations } = useGLTF('/skyWaves/scene.gltf');
  const [isLoaded, setIsLoaded] = useState(false);
  const modelRef = useRef();
  const mixerRef = useRef();
  
  // Separate refs for each wave
  const wave1Ref = useRef();
  const wave2Ref = useRef();

  useEffect(() => {
    if (!scene) return;

    console.log('Model loaded successfully!');
    
    const clonedScene = scene.clone();
    
    // Store the actual mesh nodes (not clones)
    let wave1Mesh = null;
    let wave2Mesh = null;
    
    // Find and configure the two waves
    clonedScene.traverse((child) => {
      if (child.isMesh) {
        const parentName = child.parent?.name;
        
        // First wave: Aurora_YellowGreen_5
        if (parentName === "Aurora_YellowGreen_5") {
          child.visible = true;
          child.frustumCulled = false;
          
          console.log('✓ Wave 1:', child.name, parentName);
          console.log('Wave 1 position:', child.position);
          console.log('Wave 1 parent position:', child.parent.position);
          
          // Configure material
          if (child.material) {
            child.material.transparent = true;
            child.material.side = THREE.DoubleSide;
            child.material.depthWrite = false;
            child.material.depthTest = true;
            child.material.opacity = 1.0;
            
            if (child.material.emissive) {
              child.material.emissiveIntensity = 5;
            }
            child.material.needsUpdate = true;
          }
          
          wave1Mesh = child.parent; // Store parent node with transforms
        }
        
        // Second wave: Aurora_YellowGreen.001_6
        else if (parentName === "Aurora_YellowGreen.001_6") {
          child.visible = true;
          child.frustumCulled = false;
          
          console.log('✓ Wave 2:', child.name, parentName);
          console.log('Wave 2 position:', child.position);
          console.log('Wave 2 parent position:', child.parent.position);
          
          // Configure material
          if (child.material) {
            child.material.transparent = true;
            child.material.side = THREE.DoubleSide;
            child.material.depthWrite = false;
            child.material.depthTest = true;
            child.material.opacity = 1.0;
            
            if (child.material.emissive) {
              child.material.emissiveIntensity = 5;
            }
            child.material.needsUpdate = true;
          }
          
          wave2Mesh = child.parent; // Store parent node with transforms
        }
        
        // Hide everything else
        else {
          child.visible = false;
        }
      }
    });

    // Add the actual mesh nodes to our ref groups
    if (wave1Mesh && wave1Ref.current) {
      // Remove from original parent
      if (wave1Mesh.parent) {
        wave1Mesh.parent.remove(wave1Mesh);
      }
      wave1Ref.current.add(wave1Mesh);
      console.log('Wave 1 added to ref');
    }
    
    if (wave2Mesh && wave2Ref.current) {
      // Remove from original parent
      if (wave2Mesh.parent) {
        wave2Mesh.parent.remove(wave2Mesh);
      }
      wave2Ref.current.add(wave2Mesh);
      console.log('Wave 2 added to ref');
    }

    // Set up animation mixer with the cloned scene
    if (animations && animations.length > 0) {
      const mixer = new THREE.AnimationMixer(clonedScene);
      mixerRef.current = mixer;
      
      animations.forEach((clip) => {
        console.log('Animation clip:', clip.name, 'duration:', clip.duration);
        const action = mixer.clipAction(clip);
        action.play();
      });
      
      console.log(`Playing ${animations.length} animations`);
    }

    setIsLoaded(true);

    return () => {
      if (mixerRef.current) {
        mixerRef.current.stopAllAction();
      }
    };
  }, [scene, animations]);

  useFrame((state, delta) => {
    if (mixerRef.current) {
      mixerRef.current.update(delta);
    }
  });

  if (!isLoaded) {
    return null;
  }

  return (
    <group ref={modelRef} rotation={[-Math.PI / 2, 0, 0]}>
      {/* Wave 1 - Independent control */}
      <group 
        ref={wave1Ref}
        position={[6, 0, 10]}
        rotation={[0, 0, 0]}
        scale={15}  // Made smaller to see if it's a scale issue
      />
      
      {/* Wave 2 - Independent control */}
      <group 
        ref={wave2Ref}
        position={[5, 0, 10]}
        rotation={[0, 0, 0]}
        scale={10}  // Made smaller to see if it's a scale issue
      />
    </group>
  );
}

useGLTF.preload('/skyWaves/scene.gltf');










// import { useGLTF } from '@react-three/drei';
// import { useRef, useEffect, useState } from 'react';
// import { useFrame } from '@react-three/fiber';
// import * as THREE from 'three';

// export default function Waves() {
//   const { scene, animations } = useGLTF('/skyWaves/scene.gltf');
//   const [isLoaded, setIsLoaded] = useState(false);
//   const modelRef = useRef();
//   const wave1Ref = useRef();
//   const wave2Ref = useRef();
//   const clock = useRef(new THREE.Clock());
//   const mixerRef = useRef();

//   // Animation state
//   const wave1Phase = useRef(0);
//   const wave2Phase = useRef(Math.PI); // Offset the second wave by 180 degrees

//   useEffect(() => {
//     if (!scene) return;

//     console.log('Model loaded successfully!');
//     const clonedScene = scene.clone();
    
//     // Store the actual mesh nodes
//     let wave1Mesh = null;
//     let wave2Mesh = null;
    
//     // Find and configure the two waves
//     clonedScene.traverse((child) => {
//       if (child.isMesh) {
//         const parentName = child.parent?.name;
        
//         // First wave
//         if (parentName === "Aurora_YellowGreen_5") {
//           child.visible = true;
//           child.frustumCulled = false;
          
//           // Configure material
//           if (child.material) {
//             child.material.transparent = true;
//             child.material.side = THREE.DoubleSide;
//             child.material.depthWrite = false;
//             child.material.depthTest = true;
//             child.material.opacity = 0.8;
            
//             if (child.material.emissive) {
//               child.material.emissiveIntensity = 5;
//             }
//             child.material.needsUpdate = true;
//           }
//           wave1Mesh = child.parent;
//         }
//         // Second wave
//         else if (parentName === "Aurora_YellowGreen.001_6") {
//           child.visible = true;
//           child.frustumCulled = false;
          
//           // Configure material
//           if (child.material) {
//             child.material.transparent = true;
//             child.material.side = THREE.DoubleSide;
//             child.material.depthWrite = false;
//             child.material.depthTest = true;
//             child.material.opacity = 0.8;
            
//             if (child.material.emissive) {
//               child.material.emissiveIntensity = 5;
//             }
//             child.material.needsUpdate = true;
//           }
//           wave2Mesh = child.parent;
//         } else {
//           child.visible = false;
//         }
//       }
//     });

//     // Add the actual mesh nodes to our ref groups
//     if (wave1Mesh && wave1Ref.current) {
//       if (wave1Mesh.parent) wave1Mesh.parent.remove(wave1Mesh);
//       wave1Ref.current.add(wave1Mesh);
//     }
    
//     if (wave2Mesh && wave2Ref.current) {
//       if (wave2Mesh.parent) wave2Mesh.parent.remove(wave2Mesh);
//       wave2Ref.current.add(wave2Mesh);
//     }

//     // Set up animation mixer
//     if (animations && animations.length > 0) {
//       const mixer = new THREE.AnimationMixer(clonedScene);
//       mixerRef.current = mixer;
      
//       animations.forEach((clip) => {
//         const action = mixer.clipAction(clip);
//         action.play();
//       });
//     }

//     setIsLoaded(true);

//     return () => {
//       if (mixerRef.current) {
//         mixerRef.current.stopAllAction();
//       }
//     };
//   }, [scene, animations]);

//   useFrame((state, delta) => {
//     // Update animation mixer
//     if (mixerRef.current) {
//       mixerRef.current.update(delta);
//     }

//     // Update wave animations
//     if (wave1Ref.current && wave2Ref.current) {
//       const time = clock.current.getElapsedTime();
      
//       // Wave 1 - Gentle up/down motion
//       wave1Ref.current.position.y = Math.sin(time * 0.5) * 0.2;
//       wave1Ref.current.rotation.z = Math.sin(time * 0.3) * 0.1;
      
//       // Wave 2 - Slightly offset animation
//       wave2Ref.current.position.y = Math.sin(time * 0.5 + Math.PI) * 0.2;
//       wave2Ref.current.rotation.z = Math.sin(time * 0.3 + Math.PI) * 0.1;
      
//       // Subtle scale animation
//       const scale1 = 15 + Math.sin(time * 0.2) * 0.5;
//       const scale2 = 10 + Math.sin(time * 0.25) * 0.5;
      
//       wave1Ref.current.scale.set(scale1, scale1, scale1);
//       wave2Ref.current.scale.set(scale2, scale2, scale2);
//     }
//   });

//   if (!isLoaded) {
//     return null;
//   }

//   return (
//     <group ref={modelRef} rotation={[-Math.PI / 2, 0, 0]}>
//       {/* Wave 1 */}
//       <group 
//         ref={wave1Ref}
//         position={[0, 0, 5]}
//         scale={50}
//       />
      
//       {/* Wave 2 */}
//       <group 
//         ref={wave2Ref}
//         position={[0, 0, 5]}
//         scale={50}
//       />
//     </group>
//   );
// }

// useGLTF.preload('/skyWaves/scene.gltf');
