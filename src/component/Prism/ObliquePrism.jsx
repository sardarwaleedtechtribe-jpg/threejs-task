import * as THREE from "three";
import { useMemo } from "react";
import { useThree } from "@react-three/fiber";
import { useControls } from "leva";
import { LineSegments2, LineSegmentsGeometry, LineMaterial } from "three-stdlib";

export default function ObliquePrism({
  width: propWidth,
  height: propHeight,
  depth: propDepth,
  skew: propSkew,
  showEdges = false,
  faceColor: propFaceColor,
  edgeColor: propEdgeColor,
  edgeLinewidth: propEdgeLinewidth,
  edgeGlowIntensity: propEdgeGlowIntensity,
  roughness: propRoughness,
  blurStrength: propBlurStrength,
  transparency: propTransparency,
}) 
{
  const { size } = useThree();

  // Leva controls - use props as defaults if available
  const controls = useControls("Prism", {
    width: { value: propWidth ?? 4.56, min: -10, max: 10, step: 0.001 },
    height: { value: propHeight ?? 2.92, min: -10, max: 10, step: 0.001 },
    depth: { value: propDepth ?? 0.88, min: -10, max: 10, step: 0.001 },
    skew: { value: propSkew ?? 0.51, min: -1, max: 1, step: 0.01, label: "Oblique Angle" },
    transparency: { value: propTransparency ?? 0.75, min: 0, max: 1, step: 0.05 },
    faceColor: { value: propFaceColor ?? "#005558", label: "Face Color" },
    edgeColor: { value: propEdgeColor ?? "#00ff9f", label: "Edge Color" }  ,
    edgeLinewidth: { value: propEdgeLinewidth ?? 5, min: 1, max: 50, step: 0.001, label: "Edge_line_width" },
    edgeGlowIntensity: { value: propEdgeGlowIntensity ?? 1.2, min: 0, max: 1.65, step: 0.001, label: "Edge_glow_intensity" },
    roughness: { value: propRoughness ?? 0.8, min: 0, max: 1, step: 0.01, label: "Glass Roughness (Blur)" },
    blurStrength: { value: propBlurStrength ?? 0.5, min: 0, max: 1, step: 0.01, label: "Blur Strength" },
  }, { collapsed: true });

  // Override controls with props if they change dynamically
  const finalWidth = propWidth ?? controls.width;
  const finalHeight = propHeight ?? controls.height;
  const finalDepth = propDepth ?? controls.depth;
  const finalSkew = propSkew ?? controls.skew;
  const finalTransparency = propTransparency ?? controls.transparency;
  const finalFaceColor = propFaceColor ?? controls.faceColor;
  const finalEdgeColor = propEdgeColor ?? controls.edgeColor;
  const finalEdgeLinewidth = propEdgeLinewidth ?? controls.edgeLinewidth;
  const finalEdgeGlowIntensity = propEdgeGlowIntensity ?? controls.edgeGlowIntensity;
  const finalRoughness = propRoughness ?? controls.roughness;
  const finalBlurStrength = propBlurStrength ?? controls.blurStrength;


  const { faces, edges } = useMemo(() => {
    const w = finalWidth  / 2;
    const h = finalHeight / 2;
    const d = finalDepth  / 2;

    // 8 corners
    const corners = [
      new THREE.Vector3(-w, -h, -d),
      new THREE.Vector3( w, -h, -d),
      new THREE.Vector3( w,  h, -d),
      new THREE.Vector3(-w,  h, -d),
      new THREE.Vector3(-w, -h,  d),
      new THREE.Vector3( w, -h,  d),
      new THREE.Vector3( w,  h,  d),
      new THREE.Vector3(-w,  h,  d),
    ];

    // Apply skew
    corners.forEach((c) => { c.x += c.y * finalSkew; });

    // Edge index pairs
    const edgePairs = [
      [0, 1],[1, 2],[2, 3],
      [3, 0],[4, 5],[5, 6],
      [6, 7],[7, 4],[0, 4],
      [1, 5],[2, 6],[3, 7],
    ];

    // Build edge positions
    const edgePositions = [];
    edgePairs.forEach(([a, b]) => {
      edgePositions.push(
        corners[a].x,
        corners[a].y,
        corners[a].z,
        corners[b].x,
        corners[b].y,
        corners[b].z
      );
    });

    // ✅ Thick edge geometry
    const edgeGeometry = new LineSegmentsGeometry();
    edgeGeometry.setPositions(edgePositions);

    // ✅ Thick edge material
    const edgeMaterial = new LineMaterial({
      color: new THREE.Color(finalEdgeColor),
      linewidth: finalEdgeLinewidth,
      transparent: true,
      opacity: finalEdgeGlowIntensity,
      depthWrite: false,
      depthTest: true,
    });

    edgeMaterial.resolution.set(size.width, size.height);

    const edges = new LineSegments2(edgeGeometry, edgeMaterial);
    edges.computeLineDistances();
    edges.layers.set(1); // Set to layer 1 for bloom glow

    // Face indices
    const faceIndices = [
      [0, 1, 2, 3], // Face 0
      [4, 5, 6, 7], // Face 1
      [0, 1, 5, 4], // Face 2
      [2, 3, 7, 6], // Face 3
      [0, 3, 7, 4], // Face 4
      [1, 2, 6, 5], // Face 5
    ];

    // Build faces into a single geometry
    const geometry = new THREE.BufferGeometry();
    const positions = [];
    const indices = [];

    faceIndices.forEach((face, faceIndex) => {
      face.forEach((i) => {
        positions.push(corners[i].x, corners[i].y, corners[i].z);
      });
      const offset = faceIndex * 4;
      indices.push(
        offset + 0, offset + 1, offset + 2,
        offset + 2, offset + 3, offset + 0
      );
    });

    geometry.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(positions, 3)
    );
    geometry.setIndex(indices);
    geometry.computeVertexNormals();

    return { faces: geometry, edges };
  }, [
    finalWidth, finalHeight, finalDepth, finalSkew, 
    finalEdgeColor, finalEdgeLinewidth, finalEdgeGlowIntensity, size
  ]);

  return (
    <group>
      {/* Frosted Glass faces */}
      <mesh geometry={faces} renderOrder={1}>
        <meshPhysicalMaterial
          color={new THREE.Color(finalFaceColor)}
          transparent
          opacity={finalTransparency}
          side={THREE.DoubleSide}
          depthWrite={false}
          roughness={finalRoughness} 
          metalness={0.0} 
          transmission={finalTransparency * (1 - finalBlurStrength)} 
          thickness={1.5} 
          ior={1.5} 
          attenuationDistance={0.5}
          attenuationColor={new THREE.Color(finalFaceColor)}
          clearcoat={0.3}
          clearcoatRoughness={finalRoughness}
          envMapIntensity={1.2}
          emissive={new THREE.Color(finalFaceColor).multiplyScalar(0.15)}
          emissiveIntensity={0.2}
        />
      </mesh>

      {/* Glowing edges */}
      {showEdges && <primitive object={edges} renderOrder={2} />}
    </group>
  );
}
