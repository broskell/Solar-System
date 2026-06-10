"use client";

import React, { useRef, useMemo, useState, useEffect } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import { PlanetShader, AtmosphereShader, CloudShader, AuroraShader } from "@/shaders/SolarShaders";

interface PlanetProps {
  position: [number, number, number];
  size: number;
  texturePath: string;
  nightTexturePath?: string;
  specularTexturePath?: string;
  cloudTexturePath?: string;
  hasWater: boolean;
  hasCityLights: boolean;
  isMars?: boolean;
  isMoon?: boolean;
  isJupiter?: boolean;
  isNeptune?: boolean;
  atmosphereHaze: number;
  hazeColor: string;
  rotationSpeed?: number;
  hasClouds?: boolean;
}

export const GeneralPlanet: React.FC<PlanetProps> = ({
  position,
  size,
  texturePath,
  nightTexturePath,
  specularTexturePath,
  cloudTexturePath,
  hasWater,
  hasCityLights,
  isMars = false,
  isMoon = false,
  isJupiter = false,
  isNeptune = false,
  atmosphereHaze,
  hazeColor,
  rotationSpeed = 0.05,
  hasClouds = false
}) => {
  const planetMesh = useRef<THREE.Mesh>(null);
  const cloudsMesh = useRef<THREE.Mesh>(null);
  const atmosphereMesh = useRef<THREE.Mesh>(null);

  const { gl } = useThree();
  const [shaderFailed, setShaderFailed] = useState(false);

  useEffect(() => {
    // Check WebGL compile status after first render
    const timer = setTimeout(() => {
      if (planetMesh.current) {
        try {
          const material = planetMesh.current.material as THREE.Material;
          const webglProperties = gl.properties.get(material) as any;
          if (webglProperties && webglProperties.program) {
            const glContext = gl.getContext();
            const program = webglProperties.program.program;
            if (program) {
              const linked = glContext.getProgramParameter(program, glContext.LINK_STATUS);
              if (!linked) {
                console.warn(`[Shader Compilation Fail-Safe] Shader failed linking for planet. Falling back to MeshStandardMaterial.`);
                setShaderFailed(true);
              }
            }
          }
        } catch (e) {
          console.error("Error checking WebGL program linking status:", e);
        }
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [gl]);

  // 1. Load Textures (Drei handles Suspense automatically)
  const textures = useTexture(
    filterUndefined({
      day: texturePath,
      night: nightTexturePath,
      specular: specularTexturePath,
      cloud: cloudTexturePath
    })
  );

  function filterUndefined(obj: Record<string, string | undefined>): Record<string, string> {
    const res: Record<string, string> = {};
    for (const k in obj) {
      if (obj[k]) res[k] = obj[k] as string;
    }
    return res;
  }

  // 2. Map Textures to Uniforms
  const uniforms = useMemo(() => ({
    uTextureDay: { value: textures.day },
    uTextureNight: { value: textures.night || textures.day },
    uTextureSpecular: { value: textures.specular || textures.day },
    uSunPosition: { value: new THREE.Vector3(0, 0, 0) },
    uHasWater: { value: hasWater ? 1.0 : 0.0 },
    uHasCityLights: { value: hasCityLights ? 1.0 : 0.0 },
    uIsMars: { value: isMars ? 1.0 : 0.0 },
    uIsMoon: { value: isMoon ? 1.0 : 0.0 },
    uIsJupiter: { value: isJupiter ? 1.0 : 0.0 },
    uIsNeptune: { value: isNeptune ? 1.0 : 0.0 },
    uAtmosphereHaze: { value: atmosphereHaze },
    uHazeColor: { value: new THREE.Color(hazeColor) },
    uTime: { value: 0 }
  }), [textures, hasWater, hasCityLights, isMars, isMoon, isJupiter, isNeptune, atmosphereHaze, hazeColor]);

  const cloudUniforms = useMemo(() => ({
    uCloudTexture: { value: textures.cloud || textures.day },
    uTime: { value: 0 },
    uSunPosition: { value: new THREE.Vector3(0, 0, 0) }
  }), [textures.cloud]);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    uniforms.uTime.value = time;
    cloudUniforms.uTime.value = time;

    // Calculate light source direction relative to center [0,0,0]
    const pWorldPos = new THREE.Vector3(...position);
    const sunDir = new THREE.Vector3(0, 0, 0).sub(pWorldPos).normalize();
    
    uniforms.uSunPosition.value.copy(sunDir);
    cloudUniforms.uSunPosition.value.copy(sunDir);

    if (planetMesh.current) {
      planetMesh.current.rotation.y = time * rotationSpeed;
    }
    if (cloudsMesh.current) {
      cloudsMesh.current.rotation.y = time * (rotationSpeed + 0.015);
      cloudsMesh.current.rotation.x = time * 0.005;
    }
  });

  return (
    <group position={position}>
      {/* Surface Mesh */}
      <mesh ref={planetMesh} castShadow receiveShadow>
        <sphereGeometry args={[size, 64, 64]} />
        {shaderFailed ? (
          <meshStandardMaterial
            map={textures.day}
            bumpMap={textures.day}
            bumpScale={0.015} // Emphasizes crater and mountain depths beautifully
            roughness={0.8}
            metalness={0.1}
          />
        ) : (
          <shaderMaterial
            vertexShader={PlanetShader.vertexShader}
            fragmentShader={PlanetShader.fragmentShader}
            uniforms={uniforms}
          />
        )}
      </mesh>

      {/* Cloud Layer */}
      {hasClouds && textures.cloud && (
        <mesh ref={cloudsMesh}>
          <sphereGeometry args={[size * 1.012, 64, 64]} />
          <shaderMaterial
            vertexShader={CloudShader.vertexShader}
            fragmentShader={CloudShader.fragmentShader}
            uniforms={cloudUniforms}
            transparent
            depthWrite={false}
          />
        </mesh>
      )}

      {/* Rim Atmosphere Glow */}
      {atmosphereHaze > 0.01 && (
        <mesh ref={atmosphereMesh}>
          <sphereGeometry args={[size * 1.03, 32, 32]} />
          <shaderMaterial
            vertexShader={AtmosphereShader.vertexShader}
            fragmentShader={AtmosphereShader.fragmentShader}
            uniforms={{
              uColor: { value: new THREE.Color(hazeColor) },
              uMultiplier: { value: atmosphereHaze * 1.5 }
            }}
            blending={THREE.AdditiveBlending}
            side={THREE.BackSide}
            transparent
          />
        </mesh>
      )}
    </group>
  );
};

// Earth showcase system
export const EarthSystem: React.FC<{ scrollProgress: number }> = ({ scrollProgress }) => {
  const issRef = useRef<THREE.Mesh>(null);
  const moonRef = useRef<THREE.Mesh>(null);
  const auroraRef = useRef<THREE.Mesh>(null);

  const earthPos: [number, number, number] = [26, 0, -2];

  useFrame((state) => {
    const time = state.clock.getElapsedTime();

    if (issRef.current) {
      const issRadius = 1.72; // Adjusted for scaled up Earth
      const angle = time * 0.8;
      issRef.current.position.set(
        issRadius * Math.cos(angle),
        issRadius * Math.sin(angle) * 0.4,
        issRadius * Math.sin(angle)
      );
      issRef.current.rotation.y = -angle;
    }

    if (moonRef.current) {
      const moonRadius = 4.2; // Adjusted moon orbit distance
      const moonAngle = time * 0.05;
      moonRef.current.position.set(
        moonRadius * Math.cos(moonAngle),
        0.2,
        moonRadius * Math.sin(moonAngle)
      );
      moonRef.current.rotation.y = moonAngle;
    }

    if (auroraRef.current) {
      const scale = 1.022 + Math.sin(time * 1.2) * 0.002;
      auroraRef.current.scale.set(scale, scale, scale);
    }
  });

  const auroraUniforms = useMemo(() => ({
    uTime: { value: 0 }
  }), []);

  useFrame((state) => {
    auroraUniforms.uTime.value = state.clock.getElapsedTime();
  });

  return (
    <group position={earthPos}>
      {/* Earth Body with day/night/specular maps */}
      <GeneralPlanet
        position={[0, 0, 0]}
        size={1.3} // Scaled up Earth
        texturePath="/textures/earth_day.jpg"
        nightTexturePath="/textures/earth_night.png"
        specularTexturePath="/textures/earth_specular.jpg"
        cloudTexturePath="/textures/earth_clouds.png"
        hasWater={true}
        hasCityLights={true}
        atmosphereHaze={0.35}
        hazeColor="#38bdf8"
        rotationSpeed={0.03}
        hasClouds={true}
      />

      {/* Moon Orbit */}
      <mesh rotation={[-Math.PI / 2, 0.05, 0]}>
        <ringGeometry args={[4.19, 4.21, 64]} />
        <meshBasicMaterial color="#ffffff" opacity={0.06} transparent side={THREE.DoubleSide} />
      </mesh>

      {/* Polar Auroras */}
      <mesh ref={auroraRef}>
        <sphereGeometry args={[1.31, 32, 32]} />
        <shaderMaterial
          vertexShader={AuroraShader.vertexShader}
          fragmentShader={AuroraShader.fragmentShader}
          uniforms={auroraUniforms}
          transparent
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* ISS silhouette */}
      <mesh ref={issRef}>
        <boxGeometry args={[0.04, 0.02, 0.03]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>

      {/* Moon */}
      <group ref={moonRef}>
        <GeneralPlanet
          position={[0, 0, 0]}
          size={0.4} // Scaled up Moon
          texturePath="/textures/moon.jpg"
          hasWater={false}
          hasCityLights={false}
          isMoon={true} // Triggers Tycho Crater rays
          atmosphereHaze={0.0}
          hazeColor="#94a3b8"
          rotationSpeed={0.01}
        />
      </group>
    </group>
  );
};

// SOLAR ECLIPSE SEQUENCE
export const SolarEclipseChapter: React.FC<{ scrollProgress: number }> = ({ scrollProgress }) => {
  const eclipseProgress = Math.max(0, Math.min(1, (scrollProgress - 0.60) / 0.08));

  // Moon alignment slides directly past the Sun line
  const moonX = mix(-2.2, 2.2, eclipseProgress);
  const moonZ = -12.0;

  function mix(start: number, end: number, amt: number) {
    return (1 - amt) * start + amt * end;
  }

  const totalityFactor = Math.max(0, 1 - Math.abs(eclipseProgress - 0.5) * 6.0);

  return (
    <group position={[0, 0, 0]}>
      {/* Large Eclipse Moon */}
      <mesh position={[moonX, 0, moonZ]}>
        <sphereGeometry args={[1.8, 32, 32]} />
        <meshBasicMaterial color="#020617" />
      </mesh>

      {/* Totality Corona Glow ring */}
      {totalityFactor > 0.01 && (
        <mesh scale={[1.85 + totalityFactor * 0.45, 1.85 + totalityFactor * 0.45, 1]}>
          <ringGeometry args={[0.9, 1.5, 64]} />
          <meshBasicMaterial
            color="#fef08a"
            transparent
            opacity={totalityFactor * 0.82}
            blending={THREE.AdditiveBlending}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}
    </group>
  );
};

// LUNAR ECLIPSE SEQUENCE
export const LunarEclipseChapter: React.FC<{ scrollProgress: number }> = ({ scrollProgress }) => {
  const eclipseProgress = Math.max(0, Math.min(1, (scrollProgress - 0.68) / 0.07));

  const moonX = 22.0 + eclipseProgress * 8.0;
  const moonZ = -4.0;

  const redFactor = Math.max(0, 1 - Math.abs(eclipseProgress - 0.5) * 5.0);
  const hazeColor = new THREE.Color("#94a3b8").lerp(new THREE.Color("#ea580c"), redFactor);

  return (
    <group>
      {/* Shadow volume cone */}
      <mesh position={[26, 0, -3.0]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.5, 1.0, 3.0, 32]} />
        <meshBasicMaterial
          color="#dc2626"
          transparent
          opacity={0.06}
          blending={THREE.AdditiveBlending}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Moon sliding behind Earth */}
      <group position={[moonX, 0.05, moonZ]}>
        <GeneralPlanet
          position={[0, 0, 0]}
          size={0.4}
          texturePath="/textures/moon.jpg"
          hasWater={false}
          hasCityLights={false}
          isMoon={true}
          atmosphereHaze={redFactor * 0.5}
          hazeColor={hazeColor.getHexString()}
          rotationSpeed={0.01}
        />
      </group>
    </group>
  );
};
