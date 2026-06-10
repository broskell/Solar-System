"use client";

import React, { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { GalaxyBillboardShader } from "@/shaders/SolarShaders";

interface ScaleEffectsProps {
  particleMultiplier: number;
}

// MILKY WAY CHAPTER
// Renders a high-fidelity spiral galaxy around Sagittarius A* at [500, 500, 500]
export const MilkyWay: React.FC<ScaleEffectsProps> = ({ particleMultiplier }) => {
  const galaxyGroupRef = useRef<THREE.Group>(null);
  
  const count = Math.floor(18000 * particleMultiplier);
  const galaxyCenter = new THREE.Vector3(500, 500, 500);

  // 1. Generate Spiral Star Particles (relative to local origin [0,0,0])
  const [positions, colors] = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);

    const coreColor = new THREE.Color("#fffbeb"); // Bright yellow-white star core bulge
    const armColor = new THREE.Color("#ec4899");  // Magenta/pink inner arms
    const edgeColor = new THREE.Color("#06b6d4"); // Cyan outer arms

    const numArms = 4;
    const spiralFactor = 0.22;

    for (let i = 0; i < count; i++) {
      const armIndex = i % numArms;
      const angleOffset = (armIndex * Math.PI * 2) / numArms;

      // Cubic random profile concentrates particles heavily near the center (density falloff)
      const r = 2.5 + Math.pow(Math.random(), 3.2) * 140.0;
      
      // Logarithmic spiral angle calculation
      const angle = r * spiralFactor + angleOffset + (Math.random() - 0.5) * 0.22;
      
      // Height dispersion fades away from core (thin disk)
      const height = (Math.random() - 0.5) * (14.0 / (r * 0.12 + 1.0));

      pos[i * 3] = r * Math.cos(angle);
      pos[i * 3 + 1] = height;
      pos[i * 3 + 2] = r * Math.sin(angle);

      // Color mapping
      let starCol;
      if (r < 12.0) {
        starCol = coreColor;
      } else if (r < 65.0) {
        const mixRatio = (r - 12.0) / 53.0;
        starCol = new THREE.Color().lerpColors(coreColor, armColor, mixRatio);
      } else {
        const mixRatio = Math.min(1.0, (r - 65.0) / 75.0);
        starCol = new THREE.Color().lerpColors(armColor, edgeColor, mixRatio);
      }

      // Add slight random temperature color deviation to stars
      if (Math.random() > 0.85) {
        starCol.addScalar((Math.random() - 0.5) * 0.15);
      }

      col[i * 3] = starCol.r;
      col[i * 3 + 1] = starCol.g;
      col[i * 3 + 2] = starCol.b;
    }
    return [pos, col];
  }, [count]);

  const billboardUniforms = useMemo(() => ({
    uTime: { value: 0 }
  }), []);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    billboardUniforms.uTime.value = time;

    // Slow rotation of entire galactic structure
    if (galaxyGroupRef.current) {
      galaxyGroupRef.current.rotation.y = time * 0.015;
    }
  });

  return (
    <group position={galaxyCenter}>
      <group ref={galaxyGroupRef}>
        {/* Realistic procedural spiral dust lane billboard plane */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]}>
          <planeGeometry args={[280, 280]} />
          <shaderMaterial
            vertexShader={GalaxyBillboardShader.vertexShader}
            fragmentShader={GalaxyBillboardShader.fragmentShader}
            uniforms={billboardUniforms}
            transparent
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>

        {/* Sagittarius A* Event Horizon */}
        <mesh position={[0, 0, 0]}>
          <sphereGeometry args={[1.6, 32, 32]} />
          <meshBasicMaterial color="#000000" />
        </mesh>

        {/* Central bulge core glow */}
        <mesh position={[0, 0, 0]}>
          <sphereGeometry args={[12, 32, 32]} />
          <meshBasicMaterial
            color="#fef08a"
            transparent
            opacity={0.25}
            blending={THREE.AdditiveBlending}
            side={THREE.BackSide}
          />
        </mesh>

        {/* High-density star particle points */}
        <points position={[0, 0, 0]}>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              args={[positions, 3]}
            />
            <bufferAttribute
              attach="attributes-color"
              args={[colors, 3]}
            />
          </bufferGeometry>
          <pointsMaterial
            size={1.4}
            sizeAttenuation={true}
            vertexColors
            transparent
            opacity={0.85}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </points>
      </group>
    </group>
  );
};

// COSMIC WEB CHAPTER
// Renders the filamentary large-scale structure of universe at [1800, 1800, 1800]
export const CosmicWeb: React.FC<ScaleEffectsProps> = ({ particleMultiplier }) => {
  const count = Math.floor(180 * particleMultiplier);
  const webCenter = new THREE.Vector3(1800, 1800, 1800);

  // Generate node cluster points
  const points = useMemo(() => {
    const list = [];
    const spread = 250.0;
    for (let i = 0; i < count; i++) {
      list.push(
        new THREE.Vector3(
          webCenter.x + (Math.random() - 0.5) * spread,
          webCenter.y + (Math.random() - 0.5) * spread,
          webCenter.z + (Math.random() - 0.5) * spread
        )
      );
    }
    return list;
  }, [count]);

  // Construct coordinates for lines connecting nearby nodes (filaments)
  const linePositions = useMemo(() => {
    const coords: number[] = [];
    const maxDist = 60.0;

    for (let i = 0; i < count; i++) {
      for (let j = i + 1; j < count; j++) {
        const dist = points[i].distanceTo(points[j]);
        if (dist < maxDist) {
          coords.push(points[i].x, points[i].y, points[i].z);
          coords.push(points[j].x, points[j].y, points[j].z);
        }
      }
    }
    return new Float32Array(coords);
  }, [points, count]);

  const pointPositions = useMemo(() => {
    const coords = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      coords[i * 3] = points[i].x;
      coords[i * 3 + 1] = points[i].y;
      coords[i * 3 + 2] = points[i].z;
    }
    return coords;
  }, [points, count]);

  return (
    <group>
      {/* Web Filament lines */}
      <lineSegments>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[linePositions, 3]}
          />
        </bufferGeometry>
        <lineBasicMaterial
          color="#38bdf8" // Ice blue filaments
          transparent
          opacity={0.18}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </lineSegments>

      {/* Web Nodes (Galaxies/Superclusters) */}
      <points>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[pointPositions, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          size={3.5}
          sizeAttenuation={true}
          color="#f43f5e" // Rose/pink superclusters
          transparent
          opacity={0.65}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>
    </group>
  );
};
