"use client";

import { useState, useEffect } from "react";

export type PerformanceTier = "mobile" | "tablet" | "desktop";

export interface RenderBudget {
  tier: PerformanceTier;
  particleMultiplier: number;
  enablePostProcessing: boolean;
  shadowMapSize: number;
  useLowQualityShaders: boolean;
  maxAnisotropy: number;
  enableCloudShadows: boolean;
}

const DEFAULT_BUDGET: RenderBudget = {
  tier: "desktop",
  particleMultiplier: 1.0,
  enablePostProcessing: true,
  shadowMapSize: 2048,
  useLowQualityShaders: false,
  maxAnisotropy: 8,
  enableCloudShadows: true,
};

export const getRenderBudget = (tier: PerformanceTier): RenderBudget => {
  switch (tier) {
    case "mobile":
      return {
        tier: "mobile",
        particleMultiplier: 0.15, // 15% of particles
        enablePostProcessing: false, // Turn off bloom/blur postprocessing
        shadowMapSize: 0, // Disabled
        useLowQualityShaders: true,
        maxAnisotropy: 1,
        enableCloudShadows: false,
      };
    case "tablet":
      return {
        tier: "tablet",
        particleMultiplier: 0.5, // 50% of particles
        enablePostProcessing: true,
        shadowMapSize: 1024,
        useLowQualityShaders: false,
        maxAnisotropy: 4,
        enableCloudShadows: false,
      };
    case "desktop":
    default:
      return {
        tier: "desktop",
        particleMultiplier: 1.0, // 100% of particles
        enablePostProcessing: true,
        shadowMapSize: 2048,
        useLowQualityShaders: false,
        maxAnisotropy: 8,
        enableCloudShadows: true,
      };
  }
};

export const usePerformance = () => {
  const [budget, setBudget] = useState<RenderBudget>(DEFAULT_BUDGET);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const detectTier = (): PerformanceTier => {
      // 1. Check user agent or screen size
      const width = window.innerWidth;
      const ua = navigator.userAgent.toLowerCase();

      const isMobileDevice = /iphone|ipod|android.*mobile|windows.*phone|blackberry/i.test(ua);
      const isTabletDevice = /ipad|android(?!.*mobile)|tablet/i.test(ua) || (width >= 768 && width < 1024 && isMobileDevice);

      if (isMobileDevice && width < 768) {
        return "mobile";
      } else if (isTabletDevice || (width >= 768 && width < 1024)) {
        return "tablet";
      }

      // 2. Hardware concurrency check
      if (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) {
        return "tablet"; // Lower core count laptop/desktop acts like tablet budget
      }

      return "desktop";
    };

    const tier = detectTier();
    setBudget(getRenderBudget(tier));
  }, []);

  return budget;
};
