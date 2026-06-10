"use client";

import React, { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface BackgroundEffectsProps {
  particleMultiplier: number;
}

export const Starfield: React.FC<BackgroundEffectsProps> = ({ particleMultiplier }) => {
  const count = Math.floor(12000 * particleMultiplier);

  // Generate random positions, sizes, and colors for stars
  const [positions, colors, sizes] = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const siz = new Float32Array(count);

    // Stellar color temperatures (White, Blue-White, Light Orange)
    const starColors = [
      new THREE.Color("#ffffff"),
      new THREE.Color("#e0f2fe"),
      new THREE.Color("#bae6fd"),
      new THREE.Color("#ffedd5"),
      new THREE.Color("#fef3c7")
    ];

    for (let i = 0; i < count; i++) {
      // Position stars randomly in a large sphere surrounding the solar system
      const r = 2500 + Math.random() * 2500;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos((Math.random() * 2) - 1);

      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      pos[i * 3 + 2] = r * Math.cos(phi);

      // Random color from profile
      const color = starColors[Math.floor(Math.random() * starColors.length)];
      col[i * 3] = color.r;
      col[i * 3 + 1] = color.g;
      col[i * 3 + 2] = color.b;

      // Variable sizing
      siz[i] = 0.5 + Math.random() * 2.5;
    }
    return [pos, col, siz];
  }, [count]);

  return (
    <points>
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
        size={1.5}
        sizeAttenuation={true}
        vertexColors
        transparent
        opacity={0.8}
        depthWrite={false}
      />
    </points>
  );
};

export const SpaceDust: React.FC<BackgroundEffectsProps> = ({ particleMultiplier }) => {
  const count = Math.floor(800 * particleMultiplier);
  const meshRef = useRef<THREE.Points>(null);

  // Generate localized positions close to the camera rail
  const [positions, speeds] = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const spd = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      // Scatter particles in a boundary around the primary spline corridor
      pos[i * 3] = (Math.random() - 0.5) * 400;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 150;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 400;

      // Floating drift speed vectors
      spd[i * 3] = (Math.random() - 0.5) * 0.05;
      spd[i * 3 + 1] = (Math.random() - 0.5) * 0.02;
      spd[i * 3 + 2] = (Math.random() - 0.5) * 0.05;
    }
    return [pos, spd];
  }, [count]);

  useFrame((state, delta) => {
    if (!meshRef.current) return;
    const positionsArr = meshRef.current.geometry.attributes.position.array as Float32Array;

    for (let i = 0; i < count; i++) {
      positionsArr[i * 3] += speeds[i * 3];
      positionsArr[i * 3 + 1] += speeds[i * 3 + 1];
      positionsArr[i * 3 + 2] += speeds[i * 3 + 2];

      // Re-center particles if they drift too far out of limits
      if (Math.abs(positionsArr[i * 3]) > 300) positionsArr[i * 3] = -positionsArr[i * 3] * 0.9;
      if (Math.abs(positionsArr[i * 3 + 1]) > 100) positionsArr[i * 3 + 1] = -positionsArr[i * 3 + 1] * 0.9;
      if (Math.abs(positionsArr[i * 3 + 2]) > 300) positionsArr[i * 3 + 2] = -positionsArr[i * 3 + 2] * 0.9;
    }

    meshRef.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={meshRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.6}
        sizeAttenuation={true}
        color="#bae6fd"
        transparent
        opacity={0.35}
        depthWrite={false}
      />
    </points>
  );
};
