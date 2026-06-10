"use client";

import React, { useRef, useEffect } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { chapters } from "@/data/chapters";
import { celestialObjects, CelestialObject } from "@/data/celestialObjects";

export interface ChoreographyState {
  cameraPos: THREE.Vector3;
  lookAtTarget: THREE.Vector3;
}

// Dynamically define target bodies and close-up ranges for V7.2
export const getChapterChoreography = (
  progress: number,
  activeObject: CelestialObject,
  fov: number
): ChoreographyState => {
  // Find active chapter index
  let activeIndex = 0;
  for (let i = 0; i < chapters.length; i++) {
    if (progress >= chapters[i].progressStart && progress <= chapters[i].progressEnd) {
      activeIndex = i;
      break;
    }
  }

  const activeChapter = chapters[activeIndex];
  const totalDuration = activeChapter.progressEnd - activeChapter.progressStart;
  const subProg = totalDuration > 0.0001 ? (progress - activeChapter.progressStart) / totalDuration : 0.0;

  // Clamped sub-progress [0, 1]
  const s = Math.max(0, Math.min(1, subProg));

  // Output container
  const result: ChoreographyState = {
    cameraPos: new THREE.Vector3(0, 15, -45),
    lookAtTarget: new THREE.Vector3(0, 0, -45)
  };

  const center = new THREE.Vector3(...activeObject.position);
  const R = activeObject.radius;
  const C = activeObject.desiredCoverage;
  const fovRad = (fov * Math.PI) / 180;
  
  // Calculate dynamic framing distance
  const d = R / (C * Math.tan(fovRad / 2));

  // Helper function to interpolate coordinates
  const mixVec = (v1: THREE.Vector3, v2: THREE.Vector3, factor: number) => {
    return v1.clone().lerp(v2, factor);
  };

  // Special cases for non-standard chapters:
  if (activeObject.id === "solar-eclipse") {
    // Eclipse: looking from Earth to Sun
    const earthPos = new THREE.Vector3(26, 0.02, -1.98);
    const sunPos = new THREE.Vector3(0, 0, 0);
    result.cameraPos.copy(earthPos);
    result.lookAtTarget.copy(sunPos);
    return result;
  }

  if (activeObject.id === "lunar-eclipse") {
    // Lunar eclipse: looking from close orbit at Moon in Earth shadow
    const moonTotalityPos = new THREE.Vector3(26.0, 0.05, -4.0);
    const camPos = new THREE.Vector3(27.4, 0.3, -1.0);
    result.cameraPos.copy(camPos);
    result.lookAtTarget.copy(moonTotalityPos);
    return result;
  }

  if (activeObject.id === "leaving-home") {
    // Zooming out from the solar system (Sun at center)
    const sunCenter = new THREE.Vector3(0, 0, 0);
    const closePos = new THREE.Vector3(20, 30, 40);
    const farPos = new THREE.Vector3(240, 300, 360);
    result.cameraPos.copy(mixVec(closePos, farPos, s));
    result.lookAtTarget.copy(sunCenter);
    return result;
  }

  // Base layout for all other spherical bodies / systems
  // Setup coordinate vectors relative to the center
  let relativeEst = new THREE.Vector3(0.3 * d, 0.4 * d, 2.0 * d);
  let relativeHero = new THREE.Vector3(0, 0.1 * d, 1.0 * d);
  let relativeDetail = new THREE.Vector3(0.15 * R, 0.15 * R, 0.65 * d);
  let detailLookAt = center.clone();

  // Customize relative vectors for specific visual layouts
  if (activeObject.id === "sun") {
    relativeEst.set(0, 0.1 * d, 2.1 * d);
    relativeHero.set(0, 0, 1.0 * d);
    relativeDetail.set(0.12 * R, 0.12 * R, 0.58 * d); // Zoom on solar flare convective edge
    detailLookAt.add(new THREE.Vector3(0.5, 0.5, 0.0));
  } else if (activeObject.id === "earth") {
    relativeDetail.set(0.8 * R, 0.1 * R, 0.65 * d); // Focus scan between Earth & Moon
    // Point detail gaze slightly towards Moon orbit direction
    detailLookAt.copy(new THREE.Vector3(30.2, 0.2, -2.0));
  } else if (activeObject.id === "moon") {
    relativeDetail.set(-0.25 * R, -0.4 * R, 0.58 * d); // Detail shot of Tycho Crater region
    detailLookAt.add(new THREE.Vector3(0.18, -0.65, 0.73));
  } else if (activeObject.id === "mars") {
    relativeDetail.set(0.15 * R, -0.15 * R, 0.62 * d); // Detail of Valles Marineris canyon
  } else if (activeObject.id === "jupiter") {
    relativeDetail.set(0.15 * R, -0.2 * R, 0.58 * d); // Great Red Spot close-up!
    detailLookAt.add(new THREE.Vector3(0.64, -0.12, 0.0));
  } else if (activeObject.id === "saturn") {
    // Ring tilt angles
    relativeEst.set(0, 0.5 * d, 1.8 * d);
    relativeHero.set(0, 0.3 * d, 1.0 * d); // Tilt to view rings spanning the screen
    relativeDetail.set(0.25 * R, 0.15 * R, 0.65 * d);
  } else if (activeObject.id === "milky-way") {
    relativeEst.set(0, 1.8 * d, 0.01); // Top down view
    relativeHero.set(0, 1.0 * d, 0.01);
    relativeDetail.set(0.12 * d, 0.35 * d, 0.12 * d); // Near Sagittarius A* event horizon
  } else if (activeObject.id === "cosmic-scale") {
    relativeEst.set(0.5 * d, 1.5 * d, 1.2 * d);
    relativeHero.set(0.3 * d, 1.0 * d, 0.8 * d);
    relativeDetail.set(0.1 * d, 0.65 * d, 0.5 * d);
  } else if (activeObject.id === "gravity") {
    // Gravity grid visual looking across the sheet
    relativeEst.set(0, 1.5 * d, 1.5 * d);
    relativeHero.set(0, 0.2 * d, 1.0 * d);
    relativeDetail.set(0, -0.05 * d, 0.7 * d);
  }

  // Next target coordinates for departure blend
  const nextChapter = chapters[activeIndex + 1] || chapters[activeIndex];
  const nextObject = celestialObjects[nextChapter.targetObjectId] || activeObject;
  const nextCenter = new THREE.Vector3(...nextObject.position);

  // Compute 5-Stage Spline Positions
  if (s < 0.2) {
    // 1. Establishing Shot
    result.cameraPos.copy(center.clone().add(relativeEst));
    result.lookAtTarget.copy(center);
  } else if (s < 0.4) {
    // 2. Approach Shot
    const f = (s - 0.2) / 0.2;
    const pEst = center.clone().add(relativeEst);
    const pHero = center.clone().add(relativeHero);
    result.cameraPos.copy(mixVec(pEst, pHero, f));
    result.lookAtTarget.copy(center);
  } else if (s < 0.6) {
    // 3. Hero Shot: Orbiting around target Y-axis
    const f = (s - 0.4) / 0.2;
    const angle = f * Math.PI * 0.45; // Swing by 81 degrees
    
    // Rotate relative vector about Y-axis
    const rotatedHero = relativeHero.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), angle);
    result.cameraPos.copy(center.clone().add(rotatedHero));
    result.lookAtTarget.copy(center);
  } else if (s < 0.8) {
    // 4. Detail Shot: Closeup surface scan
    const f = (s - 0.6) / 0.2;
    // Rotate relative vector slightly for sweeping panning effect
    const angle = Math.sin(f * Math.PI) * 0.18;
    const sweptDetail = relativeDetail.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), angle);
    
    const pHero = center.clone().add(relativeHero);
    const pDetail = center.clone().add(sweptDetail);
    result.cameraPos.copy(mixVec(pHero, pDetail, f));
    result.lookAtTarget.copy(mixVec(center, detailLookAt, f));
  } else {
    // 5. Departure Shot: Turn gaze towards the next coordinate
    const f = (s - 0.8) / 0.2;
    const pDetail = center.clone().add(relativeDetail);
    
    // Camera pulls back slightly and begins looking towards next target
    const pDepart = center.clone().add(new THREE.Vector3(0, 0.4 * d, -1.2 * d));
    result.cameraPos.copy(mixVec(pDetail, pDepart, f));
    result.lookAtTarget.copy(mixVec(detailLookAt, nextCenter, f));
  }

  return result;
};

interface CameraDirectorProps {
  scrollProgress: number;
  exploreFreely: boolean;
  reduceMotion: boolean;
}

export const CameraDirector: React.FC<CameraDirectorProps> = ({
  scrollProgress,
  exploreFreely,
  reduceMotion,
}) => {
  const { camera } = useThree();
  const currentTargetRef = useRef<THREE.Vector3>(new THREE.Vector3(0, 0, -45));
  const controlsRef = useRef<any>(null);

  useEffect(() => {
    camera.lookAt(0, 0, -45);
  }, [camera]);

  useFrame((state) => {
    if (exploreFreely) return;

    // Resolve active object
    const activeChapter = chapters.find(c => scrollProgress >= c.progressStart && scrollProgress <= c.progressEnd) || chapters[0];
    const activeObject = celestialObjects[activeChapter.targetObjectId] || celestialObjects["sun"];
    const fov = (camera as THREE.PerspectiveCamera).fov || 50;

    // Get 5-stage interpolated choreography target positions
    const choreo = getChapterChoreography(scrollProgress, activeObject, fov);

    if (reduceMotion) {
      camera.position.copy(choreo.cameraPos);
      currentTargetRef.current.copy(choreo.lookAtTarget);
    } else {
      // Lerp positioning
      camera.position.lerp(choreo.cameraPos, 0.08);
      currentTargetRef.current.lerp(choreo.lookAtTarget, 0.05);
    }
    camera.lookAt(currentTargetRef.current);
  });

  return exploreFreely ? (
    <OrbitControls
      ref={controlsRef}
      enableDamping
      dampingFactor={0.05}
      maxDistance={8000}
      minDistance={1.5}
    />
  ) : null;
};
