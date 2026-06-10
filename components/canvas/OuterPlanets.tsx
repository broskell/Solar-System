"use client";

import React, { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { GeneralPlanet } from "./InnerPlanets";
import { RingShader } from "@/shaders/SolarShaders";

interface OuterEffectsProps {
  particleMultiplier: number;
}

// ASTEROID BELT
export const AsteroidBelt: React.FC<OuterEffectsProps> = ({ particleMultiplier }) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const count = Math.floor(300 * particleMultiplier);

  const asteroids = useMemo(() => {
    const data = [];
    for (let i = 0; i < count; i++) {
      const radius = 41.5 + Math.random() * 6.5;
      const theta = Math.random() * Math.PI * 2;
      const speed = 0.05 / Math.sqrt(radius);
      const scale = 0.03 + Math.random() * 0.09;
      const rotationSpeed = (Math.random() - 0.5) * 0.5;

      data.push({ radius, theta, speed, scale, rotationSpeed });
    }
    return data;
  }, [count]);

  const tempObject = useMemo(() => new THREE.Object3D(), []);

  useFrame((state) => {
    if (!meshRef.current) return;
    const time = state.clock.getElapsedTime();

    asteroids.forEach((asteroid, index) => {
      const activeAngle = asteroid.theta + time * asteroid.speed;

      tempObject.position.set(
        asteroid.radius * Math.cos(activeAngle),
        (Math.random() - 0.5) * 0.8,
        asteroid.radius * Math.sin(activeAngle)
      );

      tempObject.rotation.set(
        time * asteroid.rotationSpeed,
        time * asteroid.rotationSpeed * 0.8,
        0
      );

      tempObject.scale.set(asteroid.scale, asteroid.scale, asteroid.scale);
      tempObject.updateMatrix();
      meshRef.current!.setMatrixAt(index, tempObject.matrix);
    });

    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[null as any, null as any, count]} castShadow receiveShadow>
      <dodecahedronGeometry args={[1, 1]} />
      <meshStandardMaterial color="#4b5563" roughness={0.9} metalness={0.2} />
    </instancedMesh>
  );
};

// JUPITER SHOWCASE
export const JupiterShowcase: React.FC = () => {
  const lightningLightRef = useRef<THREE.PointLight>(null);
  const nextFlashTime = useRef<number>(0);
  const flashEnd = useRef<number>(0);

  const jupiterPos: [number, number, number] = [65, 0, -5];

  useFrame((state) => {
    const time = state.clock.getElapsedTime();

    if (time > nextFlashTime.current) {
      if (lightningLightRef.current) {
        lightningLightRef.current.intensity = 10.0 + Math.random() * 12.0;
      }
      flashEnd.current = time + 0.12 + Math.random() * 0.15;
      nextFlashTime.current = time + 2.5 + Math.random() * 4.5;
    }

    if (time > flashEnd.current) {
      if (lightningLightRef.current) {
        lightningLightRef.current.intensity = 0.0;
      }
    } else {
      if (lightningLightRef.current && lightningLightRef.current.intensity > 0) {
        lightningLightRef.current.intensity *= 0.85;
      }
    }
  });

  return (
    <group position={jupiterPos}>
      <GeneralPlanet
        position={[0, 0, 0]}
        size={3.2} // Fills viewport beautifully
        texturePath="/textures/jupiter.jpg"
        hasWater={false}
        hasCityLights={false}
        isJupiter={true} // Triggers GRS and band shear logic
        atmosphereHaze={0.15}
        hazeColor="#ea580c"
        rotationSpeed={0.06}
      />

      <pointLight
        ref={lightningLightRef}
        color="#bae6fd"
        intensity={0}
        distance={12}
        decay={2.0}
      />
    </group>
  );
};

// SATURN SHOWCASE
export const SaturnShowcase: React.FC = () => {
  const ringMesh = useRef<THREE.Mesh>(null);
  const saturnPos: [number, number, number] = [90, 0, 10];

  const ringUniforms = useMemo(() => ({
    uSunPosition: { value: new THREE.Vector3(0, 0, 0) }
  }), []);

  useFrame((state) => {
    const sunDir = new THREE.Vector3(0, 0, 0).sub(new THREE.Vector3(...saturnPos)).normalize();
    ringUniforms.uSunPosition.value.copy(sunDir);

    if (ringMesh.current) {
      // Axial tilt alignment (~26.7° tilt)
      ringMesh.current.rotation.x = Math.PI / 2 + 0.38;
      ringMesh.current.rotation.y = 0.12;
    }
  });

  return (
    <group position={saturnPos}>
      {/* Saturn Body */}
      <GeneralPlanet
        position={[0, 0, 0]}
        size={2.6} // Enlarged Saturn
        texturePath="/textures/saturn.jpg"
        hasWater={false}
        hasCityLights={false}
        atmosphereHaze={0.12}
        hazeColor="#fbbf24"
        rotationSpeed={0.05}
      />

      {/* Saturn rings */}
      <mesh ref={ringMesh} castShadow receiveShadow>
        <ringGeometry args={[3.2, 6.0, 64]} /> {/* Ring scaling expands rings */}
        <shaderMaterial
          vertexShader={RingShader.vertexShader}
          fragmentShader={RingShader.fragmentShader}
          uniforms={ringUniforms}
          transparent
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
};

// URANUS & NEPTUNE SHOWCASES
export const UranusShowcase: React.FC = () => {
  const uranusPos: [number, number, number] = [125, 0, -15];
  const groupRef = useRef<THREE.Group>(null);

  useFrame(() => {
    if (groupRef.current) {
      groupRef.current.rotation.x = Math.PI / 2 + 0.18; // Axial tilt (97.8°)
    }
  });

  return (
    <group position={uranusPos} ref={groupRef}>
      <GeneralPlanet
        position={[0, 0, 0]}
        size={1.45} // Scaled up Uranus
        texturePath="/textures/uranus.jpg"
        hasWater={false}
        hasCityLights={false}
        atmosphereHaze={0.25}
        hazeColor="#60a5fa"
        rotationSpeed={-0.03}
      />

      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.0, 2.3, 64]} />
        <meshBasicMaterial color="#ffffff" opacity={0.06} transparent side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
};

export const NeptuneShowcase: React.FC = () => {
  const neptunePos: [number, number, number] = [160, 0, 5];

  return (
    <group position={neptunePos}>
      <GeneralPlanet
        position={[0, 0, 0]}
        size={1.45} // Scaled up Neptune
        texturePath="/textures/neptune.jpg"
        hasWater={false}
        hasCityLights={false}
        isNeptune={true} // Triggers Great Dark Spot blending
        atmosphereHaze={0.3}
        hazeColor="#3b82f6"
        rotationSpeed={0.03}
      />
    </group>
  );
};

// COMET SHOWCASE
export const CometShowcase: React.FC<OuterEffectsProps> = ({ particleMultiplier }) => {
  const cometPos: [number, number, number] = [38, 4.0, 8.0];
  const tailRef = useRef<THREE.Points>(null);
  const count = Math.floor(150 * particleMultiplier);

  const [positions, velocities, ages] = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const vel = new Float32Array(count * 3);
    const age = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      pos[i * 3] = cometPos[0];
      pos[i * 3 + 1] = cometPos[1];
      pos[i * 3 + 2] = cometPos[2];

      const cometVec = new THREE.Vector3(...cometPos);
      const awayDir = cometVec.clone().normalize();

      const isIon = Math.random() > 0.4;
      const speedVal = 0.5 + Math.random() * 1.5;

      if (isIon) {
        vel[i * 3] = awayDir.x * speedVal + (Math.random() - 0.5) * 0.05;
        vel[i * 3 + 1] = awayDir.y * speedVal + (Math.random() - 0.5) * 0.05;
        vel[i * 3 + 2] = awayDir.z * speedVal + (Math.random() - 0.5) * 0.05;
      } else {
        const curveDir = awayDir.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), 0.2);
        vel[i * 3] = curveDir.x * speedVal * 0.6 + (Math.random() - 0.5) * 0.15;
        vel[i * 3 + 1] = curveDir.y * speedVal * 0.6 + (Math.random() - 0.5) * 0.15;
        vel[i * 3 + 2] = curveDir.z * speedVal * 0.6 + (Math.random() - 0.5) * 0.15;
      }

      age[i] = Math.random() * 40.0;
    }

    return [pos, vel, age];
  }, [count]);

  useFrame((state) => {
    if (!tailRef.current) return;
    const posArr = tailRef.current.geometry.attributes.position.array as Float32Array;

    for (let i = 0; i < count; i++) {
      posArr[i * 3] += velocities[i * 3] * 0.1;
      posArr[i * 3 + 1] += velocities[i * 3 + 1] * 0.1;
      posArr[i * 3 + 2] += velocities[i * 3 + 2] * 0.1;

      ages[i] += 1.0;

      if (ages[i] > 60.0) {
        posArr[i * 3] = cometPos[0];
        posArr[i * 3 + 1] = cometPos[1];
        posArr[i * 3 + 2] = cometPos[2];
        ages[i] = 0.0;
      }
    }
    tailRef.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <group>
      <group position={cometPos}>
        <GeneralPlanet
          position={[0, 0, 0]}
          size={0.12}
          texturePath="/textures/moon.jpg" // Reuses Moon texture for dusty comet core
          hasWater={false}
          hasCityLights={false}
          atmosphereHaze={0.4}
          hazeColor="#60a5fa"
          rotationSpeed={0.3}
        />
      </group>

      <points ref={tailRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[positions, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.15}
          sizeAttenuation={true}
          color="#38bdf8"
          transparent
          opacity={0.4}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>
    </group>
  );
};
