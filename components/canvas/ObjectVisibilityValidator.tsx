"use client";

import React, { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { chapters } from "@/data/chapters";
import { celestialObjects } from "@/data/celestialObjects";

interface ObjectVisibilityValidatorProps {
  scrollProgress: number;
}

export const ObjectVisibilityValidator: React.FC<ObjectVisibilityValidatorProps> = ({
  scrollProgress,
}) => {
  const { camera } = useThree();
  const frameCountRef = useRef(0);

  // Targets for planet coverage
  const targets: Record<string, number> = {
    mercury: 0.30,
    venus: 0.40,
    earth: 0.50,
    mars: 0.45,
    jupiter: 0.75,
    saturn: 0.75,
    neptune: 0.50,
  };

  useFrame(() => {
    frameCountRef.current++;
    if (frameCountRef.current % 120 !== 0) return; // Check every 2 seconds to preserve performance

    // Resolve active object
    const activeChapter = chapters.find(c => scrollProgress >= c.progressStart && scrollProgress <= c.progressEnd) || chapters[0];
    const activeObject = celestialObjects[activeChapter.targetObjectId];
    if (!activeObject || activeObject.type !== "planet" && activeObject.type !== "moon" && activeObject.type !== "star") return;

    const targetMin = targets[activeObject.id];
    if (targetMin === undefined) return;

    const persCamera = camera as THREE.PerspectiveCamera;
    const objPos = new THREE.Vector3(...activeObject.position);
    const dist = camera.position.distanceTo(objPos);
    const fovRad = (persCamera.fov * Math.PI) / 180;
    const visibleHeightAtDistance = 2 * dist * Math.tan(fovRad / 2);
    
    // Coverage is diameter divided by visible frustum height
    const actualCoverage = (2 * activeObject.radius) / visibleHeightAtDistance;

    if (actualCoverage < targetMin) {
      console.warn(
        `[Visibility Check Warning] ${activeObject.id.toUpperCase()} is too small in viewport! Actual: ${Math.round(actualCoverage * 100)}% < Target Minimum: ${Math.round(targetMin * 100)}%`
      );
    }
  });

  return null;
};
