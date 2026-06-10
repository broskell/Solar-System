"use client";

import React, { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

export const GravityGrid: React.FC = () => {
  const shaderRef = useRef<THREE.ShaderMaterial>(null);

  // Grid size and subdivisions
  const size = 180;
  const divisions = 80;

  // Storing the positions and masses of heavy celestial bodies to deflect spacetime
  // Coordinates match the center of Sun [0,0,0], Earth [26,0,-2], and Jupiter [65,0,-5]
  const celestialBodies = useMemo(() => [
    { pos: new THREE.Vector3(0, 0, 0), mass: 65.0 },       // The Sun (massive)
    { pos: new THREE.Vector3(26, 0, -2), mass: 12.0 },     // Earth
    { pos: new THREE.Vector3(65, 0, -5), mass: 35.0 },     // Jupiter (massive gas giant)
    { pos: new THREE.Vector3(90, 0, 10), mass: 25.0 }      // Saturn
  ], []);

  const uniforms = useMemo(() => ({
    uBodiesPos: { value: celestialBodies.map(b => b.pos) },
    uBodiesMass: { value: celestialBodies.map(b => b.mass) },
    uTime: { value: 0 }
  }), [celestialBodies]);

  useFrame((state) => {
    uniforms.uTime.value = state.clock.getElapsedTime();
  });

  // GLSL for dynamic grid deformation
  const vertexShader = `
    varying vec2 vUv;
    varying float vDeformation;
    
    uniform vec3 uBodiesPos[4];
    uniform float uBodiesMass[4];
    uniform float uTime;
    
    void main() {
      vUv = uv;
      
      // Calculate world position
      vec4 worldPos = modelMatrix * vec4(position, 1.0);
      float displacement = 0.0;
      
      // Accumulate gravitational pull (deformation well)
      for (int i = 0; i < 4; i++) {
        vec3 bodyPos = uBodiesPos[i];
        float mass = uBodiesMass[i];
        
        // Distance on the horizontal plane
        float d = distance(worldPos.xz, bodyPos.xz);
        
        // Potential well formula: displacement is inversely proportional to distance (with softening)
        float well = mass / (d * 0.28 + 1.2);
        displacement += well;
      }
      
      // Displace grid downwards (Y-axis in Three.js)
      vec3 displacedPos = position;
      displacedPos.z -= displacement * 0.65; // Apply displacement
      
      // Pulsate grid lines slightly over time
      float wave = sin(position.x * 0.15 + uTime * 2.0) * cos(position.y * 0.15 + uTime * 2.0) * 0.05;
      displacedPos.z += wave;
      
      vDeformation = displacement;
      
      gl_Position = projectionMatrix * modelViewMatrix * vec4(displacedPos, 1.0);
    }
  `;

  const fragmentShader = `
    varying vec2 vUv;
    varying float vDeformation;
    
    void main() {
      // Glow intensity based on deformation depth
      vec3 gridColor = vec3(0.06, 0.45, 0.94); // Electric cobalt blue grid lines
      
      // Red shift near high gravity wells
      vec3 gravColor = vec3(0.93, 0.15, 0.15); // Neon red inside gravity wells
      vec3 finalColor = mix(gridColor, gravColor, clamp(vDeformation * 0.08, 0.0, 1.0));
      
      // Grid line transparency: bright in center wells, faint elsewhere
      float alpha = 0.18 + clamp(vDeformation * 0.07, 0.0, 0.72);
      
      gl_FragColor = vec4(finalColor, alpha);
    }
  `;

  return (
    // Gravity grid is laid out horizontally along XZ plane, so rotate plane geometry
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[45, -2.5, 0]}>
      <planeGeometry args={[size, size, divisions, divisions]} />
      <shaderMaterial
        ref={shaderRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        wireframe={true}
        transparent={true}
        depthWrite={false}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
};
