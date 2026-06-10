"use client";

import React, { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { SunShader } from "@/shaders/SolarShaders";

interface StellarChaptersProps {
  particleMultiplier: number;
}

export const NebulaChapter: React.FC<StellarChaptersProps> = ({ particleMultiplier }) => {
  const pointsRef = useRef<THREE.Points>(null);
  const count = Math.floor(4000 * particleMultiplier);

  // Accretion disk math: particles spiral inwards toward the center [0,0,-45]
  const [positions, colors, velocities] = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const vel = new Float32Array(count); // Angular velocity

    const diskCenter = new THREE.Vector3(0, 0, -45);
    const innerColor = new THREE.Color("#ec4899"); // Bright hot pink (proto-sun heat)
    const outerColor = new THREE.Color("#4c1d95"); // Dark cosmic purple

    for (let i = 0; i < count; i++) {
      const radius = 2.0 + Math.random() * 25.0; // Accretion disk radius range
      const theta = Math.random() * Math.PI * 2;
      const height = (Math.random() - 0.5) * (3.5 / (radius * 0.25)); // Disk thickness decreases outwards

      pos[i * 3] = diskCenter.x + radius * Math.cos(theta);
      pos[i * 3 + 1] = diskCenter.y + height;
      pos[i * 3 + 2] = diskCenter.z + radius * Math.sin(theta);

      // Color mapping based on distance from core
      const mixRatio = Math.min(1.0, radius / 25.0);
      const color = new THREE.Color().lerpColors(innerColor, outerColor, mixRatio);
      col[i * 3] = color.r;
      col[i * 3 + 1] = color.g;
      col[i * 3 + 2] = color.b;

      // Keplerian velocity profile (inner speeds are faster!)
      vel[i] = 0.5 / Math.sqrt(radius);
    }

    return [pos, col, vel];
  }, [count]);

  useFrame((state, delta) => {
    if (!pointsRef.current) return;
    const positionsArr = pointsRef.current.geometry.attributes.position.array as Float32Array;

    const diskCenter = new THREE.Vector3(0, 0, -45);

    for (let i = 0; i < count; i++) {
      // Current coordinates
      const x = positionsArr[i * 3] - diskCenter.x;
      const z = positionsArr[i * 3 + 2] - diskCenter.z;

      // Calculate polar coordinates
      let theta = Math.atan2(z, x);
      let r = Math.sqrt(x * x + z * z);

      // Rotate particle
      theta += velocities[i] * 0.05;

      // Collapse spiral inward slightly over time
      r -= 0.01;
      if (r < 1.0) {
        r = 25.0; // Reset outer edge
      }

      positionsArr[i * 3] = diskCenter.x + r * Math.cos(theta);
      positionsArr[i * 3 + 2] = diskCenter.z + r * Math.sin(theta);
    }
    pointsRef.current.geometry.attributes.position.needsUpdate = true;
    pointsRef.current.rotation.y += 0.001; // Entire structure spin
  });

  return (
    <points ref={pointsRef}>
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
        size={0.15}
        sizeAttenuation={true}
        vertexColors
        transparent
        opacity={0.7}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
};

export const SunChapter: React.FC = () => {
  const sunMesh = useRef<THREE.Mesh>(null);
  const glowMesh = useRef<THREE.Mesh>(null);

  // Custom Shader material parameters
  const sunUniforms = useMemo(() => ({
    uTime: { value: 0 },
  }), []);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    sunUniforms.uTime.value = time;

    // Slow rotation
    if (sunMesh.current) {
      sunMesh.current.rotation.y = time * 0.03;
    }
    // Pulsate the glowing corona
    if (glowMesh.current) {
      const scale = 1.05 + Math.sin(time * 2.0) * 0.01;
      glowMesh.current.scale.set(scale, scale, scale);
    }
  });

  return (
    <group position={[0, 0, 0]}>
      {/* Hyperrealistic Shader Sun Sphere */}
      <mesh ref={sunMesh} castShadow={false} receiveShadow={false}>
        <sphereGeometry args={[3.2, 64, 64]} />
        <shaderMaterial
          vertexShader={SunShader.vertexShader}
          fragmentShader={SunShader.fragmentShader}
          uniforms={sunUniforms}
        />
      </mesh>

      {/* Corona Outer Soft Glow */}
      <mesh ref={glowMesh}>
        <sphereGeometry args={[3.22, 32, 32]} />
        <meshBasicMaterial
          color="#f59e0b"
          transparent
          opacity={0.3}
          blending={THREE.AdditiveBlending}
          side={THREE.BackSide}
        />
      </mesh>

      {/* Point Light Source representing solar emissions */}
      {/* Shadows are cast onto planets and Saturn's rings */}
      <pointLight
        position={[0, 0, 0]}
        intensity={6.0}
        distance={250}
        decay={1.2}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-bias={-0.0005}
      />
    </group>
  );
};
