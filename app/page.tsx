"use client";

import React, { useState, useEffect, useRef } from "react";
import { Canvas } from "@react-three/fiber";
import { Settings, RefreshCw, Eye } from "lucide-react";

import { useAccessibility } from "@/context/AccessibilityContext";
import { usePerformance } from "@/lib/PerformanceManager";
import { analytics } from "@/lib/analytics";
import { chapters, Chapter } from "@/data/chapters";

// 3D Canvas Components
import { CameraDirector } from "@/components/canvas/CameraDirector";
import { Starfield, SpaceDust } from "@/components/canvas/BackgroundEffects";
import { NebulaChapter, SunChapter } from "@/components/canvas/StellarChapters";
import { EarthSystem, SolarEclipseChapter, LunarEclipseChapter, GeneralPlanet } from "@/components/canvas/InnerPlanets";
import { AsteroidBelt, JupiterShowcase, SaturnShowcase, UranusShowcase, NeptuneShowcase, CometShowcase } from "@/components/canvas/OuterPlanets";
import { GravityGrid } from "@/components/canvas/PhysicsVisuals";
import { MilkyWay, CosmicWeb } from "@/components/canvas/GalacticScale";
import { ObjectVisibilityValidator } from "@/components/canvas/ObjectVisibilityValidator";
import { celestialObjects } from "@/data/celestialObjects";

// UI Components
import {
  JourneyMap,
  DataHUD,
  DiscoveryLogPanel,
  NarrativeOverlay,
  AudioController,
  ExploreControls
} from "@/components/ui/UIOverlays";
import { PortfolioFooter } from "@/components/ui/PortfolioFooter";

export default function Home() {
  const { reduceMotion, keyboardNavEnabled } = useAccessibility();
  const perfBudget = usePerformance();

  // Scrollytelling Progress State
  const [scrollProgress, setScrollProgress] = useState<number>(0);
  const [activeChapter, setActiveChapter] = useState<Chapter>(chapters[0]);
  const [unlockedDiscoveries, setUnlockedDiscoveries] = useState<string[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // States
  const [scaleMode, setScaleMode] = useState<"visual" | "physics">("visual");
  const [exploreFreely, setExploreFreely] = useState<boolean>(false);
  const [introActive, setIntroActive] = useState<boolean>(true);
  const [introStep, setIntroStep] = useState<number>(0);
  const [showAccessSettings, setShowAccessSettings] = useState<boolean>(false);
  const [testMode, setTestMode] = useState<boolean>(false);
  const [testTargetId, setTestTargetId] = useState<string | null>(null);

  // References
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const toastTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // 1. Initial State Sync
  useEffect(() => {
    if (typeof window === "undefined") return;

    // Load saved discoveries
    const saved = localStorage.getItem("solar-discoveries");
    if (saved) {
      try {
        setUnlockedDiscoveries(JSON.parse(saved));
      } catch (e) {}
    }

    // Load last progress
    const savedProgress = localStorage.getItem("solar-last-progress");
    if (savedProgress) {
      const parsed = parseFloat(savedProgress);
      if (!isNaN(parsed) && parsed > 0.01) {
        // Jump directly to saved progress after intro
        setScrollProgress(parsed);
      }
    }
  }, []);

  // Debug & Recognition Test Mode API Hooks
  useEffect(() => {
    if (typeof window === "undefined") return;

    (window as any).debugPlanet = (planetName: string) => {
      const lower = planetName.toLowerCase();
      // Find the chapter mapping to this targetObjectId or id
      const chap = chapters.find(c => c.targetObjectId === lower || c.id === lower);
      if (chap) {
        const targetProgress = (chap.progressStart + chap.progressEnd) / 2;
        console.log(`Debugging: Jumping to ${planetName} at progress ${targetProgress}`);
        setTestMode(false);
        setTestTargetId(null);
        
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        window.scrollTo({
          top: docHeight * targetProgress,
          behavior: "instant" as any
        });
      } else {
        console.warn(`Unknown debug target: ${planetName}`);
      }
    };

    (window as any).recognitionTest = () => {
      console.log("Starting Recognition Test mode. Hiding all text/HUD...");
      const candidates = ["sun", "earth", "moon", "mars", "jupiter", "saturn", "neptune"];
      const randTarget = candidates[Math.floor(Math.random() * candidates.length)];
      
      setTestMode(true);
      setTestTargetId(randTarget);
      
      const chap = chapters.find(c => c.targetObjectId === randTarget);
      if (chap) {
        const targetProgress = (chap.progressStart + chap.progressEnd) / 2;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        window.scrollTo({
          top: docHeight * targetProgress,
          behavior: "instant" as any
        });
      }
    };

    return () => {
      delete (window as any).debugPlanet;
      delete (window as any).recognitionTest;
    };
  }, []);

  // 2. Scroll event tracker
  useEffect(() => {
    if (exploreFreely || introActive) return;

    const handleScroll = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) return;

      const progress = window.scrollY / docHeight;
      const clampedProg = Math.max(0, Math.min(1, progress));
      setScrollProgress(clampedProg);

      // Save progress
      localStorage.setItem("solar-last-progress", String(clampedProg));

      // Resolve Active Chapter
      const active = chapters.find(c => clampedProg >= c.progressStart && clampedProg <= c.progressEnd) || chapters[0];
      if (active.id !== activeChapter.id) {
        setActiveChapter(active);
        analytics.trackChapterVisit(active.id);
      }

      // Check Discovery Unlocks
      if (active.discoveryEvent && !unlockedDiscoveries.includes(active.discoveryEvent)) {
        const nextDiscoveries = [...unlockedDiscoveries, active.discoveryEvent];
        setUnlockedDiscoveries(nextDiscoveries);
        localStorage.setItem("solar-discoveries", JSON.stringify(nextDiscoveries));
        analytics.trackAchievementUnlocked(active.discoveryEvent);

        // Trigger Toast Notification
        setToastMessage(`Discovery Logged: ${active.discoveryEvent}`);
        if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
        toastTimeoutRef.current = setTimeout(() => {
          setToastMessage(null);
        }, 4000);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
    };
  }, [exploreFreely, introActive, activeChapter, unlockedDiscoveries]);

  // 3. Keyboard arrow navigation support
  useEffect(() => {
    if (!keyboardNavEnabled || exploreFreely || introActive) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const step = reduceMotion ? 0.07 : 0.015; // Shift chunks if motion-reduced

      if (e.key === "ArrowDown" || e.key === "PageDown" || e.key === " ") {
        e.preventDefault();
        const targetScroll = Math.min(docHeight, window.scrollY + docHeight * step);
        window.scrollTo({ top: targetScroll, behavior: reduceMotion ? "instant" : "smooth" });
      } else if (e.key === "ArrowUp" || e.key === "PageUp") {
        e.preventDefault();
        const targetScroll = Math.max(0, window.scrollY - docHeight * step);
        window.scrollTo({ top: targetScroll, behavior: reduceMotion ? "instant" : "smooth" });
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [keyboardNavEnabled, exploreFreely, introActive, reduceMotion]);

  // 4. Jump progress handler
  const handleJumpToProgress = (prog: number) => {
    if (introActive) return;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    window.scrollTo({
      top: docHeight * prog,
      behavior: reduceMotion ? "instant" : "smooth"
    });
  };

  // 5. Intro Sequence Timer
  useEffect(() => {
    if (!introActive) return;

    // Slide 1: Darkness to tiny stars text
    const timer1 = setTimeout(() => {
      setIntroStep(1);
    }, 2500);

    // Slide 2: Main statistics text
    const timer2 = setTimeout(() => {
      setIntroStep(2);
    }, 7000);

    // End intro sequence and zoom to Sun
    const timer3 = setTimeout(() => {
      setIntroActive(false);
      // Restore last scroll position if exists
      const savedProgress = localStorage.getItem("solar-last-progress");
      if (savedProgress) {
        const parsed = parseFloat(savedProgress);
        if (!isNaN(parsed)) handleJumpToProgress(parsed);
      }
    }, 12500);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
    };
  }, [introActive]);

  const handleSkipIntro = () => {
    setIntroActive(false);
  };

  const handleResetSession = () => {
    localStorage.removeItem("solar-discoveries");
    localStorage.removeItem("solar-last-progress");
    setUnlockedDiscoveries([]);
    setScrollProgress(0);
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  // Determine if Cinematic Letterboxing should display
  // Eclipses (Chapter 9 & 10), Milky Way (Chapter 13), Cosmic scale (Chapter 14)
  const isCinematicChapter =
    activeChapter.id === "solar-eclipse" ||
    activeChapter.id === "lunar-eclipse" ||
    activeChapter.id === "milky-way" ||
    activeChapter.id === "cosmic-scale";

  // Hide UI overlays if in free explore mode, test mode, or final credits section (Cosmic scale completion)
  const showHUD = !exploreFreely && !testMode && !introActive && scrollProgress < 0.99;

  return (
    <div className={`scrolly-container ${isCinematicChapter ? "cinematic-mode" : ""}`}>
      
      {/* Dynamic letterbox bars */}
      <div className="letterbox-top"></div>
      <div className="letterbox-bottom"></div>

      {/* Intro Sequence Overlay */}
      {introActive && (
        <div className="intro-sequence-overlay">
          <div className="intro-text-card">
            {introStep === 0 && (
              <h1 className="intro-narrator-title animate-pulse">
                Out of the dark...
              </h1>
            )}
            {introStep === 1 && (
              <h2 className="intro-narrator-title">
                A journey through 4.6 billion years of cosmic history.
              </h2>
            )}
            {introStep === 2 && (
              <p className="intro-narrator-bullets">
                Our Solar System contains one star,<br />
                eight planets,<br />
                hundreds of moons,<br />
                millions of asteroids,<br />
                and countless mysteries.
              </p>
            )}
          </div>
          <button onClick={handleSkipIntro} className="intro-skip-btn">
            Skip Intro
          </button>
        </div>
      )}

      {/* Toast Achievements Notification */}
      {toastMessage && (
        <div className="toast-container">
          <div className="milestone-toast">
            <span className="text-[#38bdf8] font-bold">✓</span>
            {toastMessage}
          </div>
        </div>
      )}

      {/* Floating UI Overlays Layer */}
      {showHUD && (
        <div className="ui-fixed-overlay">
          {/* Top Bar Row */}
          <div className="top-bar-row">
            {/* Horizontal progress dots timeline */}
            <JourneyMap activeChapter={activeChapter} onJumpToProgress={handleJumpToProgress} />

            <div className="top-right-controls">
              {/* Discovery Log button */}
              <DiscoveryLogPanel unlockedDiscoveries={unlockedDiscoveries} />
              
              {/* Audio controller */}
              <AudioController />

              {/* Visual vs Physics scale toggle */}
              <button
                onClick={() => setScaleMode(scaleMode === "visual" ? "physics" : "visual")}
                className="settings-toggle-btn"
                title="Toggle Real Scale Realism"
              >
                <Eye size={14} />
                <span>{scaleMode === "visual" ? "Visual Scale" : "Physics Scale"}</span>
              </button>

              {/* Accessibility options toggle */}
              <button
                onClick={() => setShowAccessSettings(!showAccessSettings)}
                className="settings-toggle-btn"
                aria-label="Accessibility Settings"
              >
                <Settings size={14} />
              </button>
            </div>
          </div>

          {/* Telemetry data panel */}
          <DataHUD activeChapter={activeChapter} />

          {/* Main story description & physics sheets */}
          <NarrativeOverlay activeChapter={activeChapter} scrollProgress={scrollProgress} />

          {/* Controls to orbit / inspect screenshot */}
          <ExploreControls exploreFreely={exploreFreely} setExploreFreely={setExploreFreely} />
        </div>
      )}

      {/* Explore Freely back button */}
      {exploreFreely && (
        <div className="fixed bottom-6 right-6 z-[200] flex gap-2">
          <button
            onClick={() => setExploreFreely(false)}
            className="explore-btn explore-active pointer-events-auto"
          >
            <span>Resume Journey</span>
          </button>
        </div>
      )}

      {/* Recognition Test exit and indicator controls */}
      {testMode && (
        <div className="fixed bottom-6 left-6 z-[200] flex flex-col gap-2 bg-black/85 backdrop-blur-md p-4 rounded-lg border border-sky-500/20 pointer-events-auto shadow-lg">
          <span className="text-xs font-sans text-sky-400 tracking-wider font-bold">RECOGNITION TEST ACTIVE</span>
          <span className="text-[10px] text-slate-400">Can you identify this object without labels?</span>
          <div className="flex gap-2 mt-2">
            <button
              onClick={() => {
                const candidates = ["sun", "earth", "moon", "mars", "jupiter", "saturn", "neptune"];
                const currentIdx = candidates.indexOf(testTargetId || "");
                let nextIdx = Math.floor(Math.random() * candidates.length);
                if (nextIdx === currentIdx) {
                  nextIdx = (nextIdx + 1) % candidates.length;
                }
                const nextTarget = candidates[nextIdx];
                setTestTargetId(nextTarget);
                
                const chap = chapters.find(c => c.targetObjectId === nextTarget);
                if (chap) {
                  const targetProg = (chap.progressStart + chap.progressEnd) / 2;
                  handleJumpToProgress(targetProg);
                }
              }}
              className="explore-btn text-xs"
            >
              <span>Next Planet</span>
            </button>
            <button
              onClick={() => {
                setTestMode(false);
                setTestTargetId(null);
              }}
              className="explore-btn text-xs explore-active"
            >
              <span>Quit Test</span>
            </button>
          </div>
        </div>
      )}

      {/* Accessibility settings panel drawer */}
      {showAccessSettings && (
        <div className="accessibility-drawer">
          <div className="access-header">
            <h3>Accessibility Options</h3>
            <button onClick={() => setShowAccessSettings(false)}>×</button>
          </div>
          
          <div className="access-group-row">
            <div className="access-group">
              <span className="access-label">Reduce Motion</span>
              <span className="access-desc">Disable camera sliding animations</span>
            </div>
            <SettingsContextToggler type="motion" />
          </div>

          <div className="access-group-row">
            <div className="access-group">
              <span className="access-label">Keyboard Navigation</span>
              <span className="access-desc">Navigate chapters with Arrow keys / Space</span>
            </div>
            <SettingsContextToggler type="keyboard" />
          </div>

          <div className="access-group-row">
            <div className="access-group">
              <span className="access-label">Subtitle Size</span>
              <span className="access-desc">Adjust narrator font scale</span>
            </div>
            <SettingsContextToggler type="size" />
          </div>

          <button onClick={handleResetSession} className="intro-skip-btn w-full mt-4 flex items-center justify-center gap-2">
            <RefreshCw size={12} />
            <span>Reset Achievements</span>
          </button>
        </div>
      )}

      {/* Fullscreen 3D WebGL Canvas Layer */}
      <div className={`canvas-wrapper ${exploreFreely ? "interactive" : ""}`}>
        <Canvas
          shadows={perfBudget.shadowMapSize > 0}
          gl={{
            antialias: perfBudget.tier === "desktop",
            preserveDrawingBuffer: true, // Required for canvas screenshot data export!
            powerPreference: "high-performance"
          }}
        >
          {/* Subtle cosmic background ambient light */}
          <ambientLight intensity={0.05} />

          {/* Runtime validation of screen coverage */}
          <ObjectVisibilityValidator scrollProgress={scrollProgress} />

          {/* Central solar point light is hosted in SunChapter */}

          {/* Starfield background */}
          <Starfield particleMultiplier={perfBudget.particleMultiplier} />

          {/* Volumetric space dust */}
          <SpaceDust particleMultiplier={perfBudget.particleMultiplier} />

          {/* Chapter 1: Rotating accreting nebula */}
          {scrollProgress < 0.10 && (
            <NebulaChapter particleMultiplier={perfBudget.particleMultiplier} />
          )}

          {/* Chapter 2: The Sun */}
          {scrollProgress < 0.15 && <SunChapter />}

          {/* Chapter 3 & 4: Rocky worlds & Earth Moon System */}
          {scrollProgress < 0.38 && (
            <group scale={scaleMode === "physics" ? 0.42 : 1}>
              {/* Mercury, Venus, Mars */}
              <GeneralPlanet
                position={[12, 0, 0]}
                size={0.2}
                texturePath="/textures/mercury.jpg"
                hasWater={false}
                hasCityLights={false}
                atmosphereHaze={0.0}
                hazeColor="#a8a29e"
                rotationSpeed={0.03}
              />
              <GeneralPlanet
                position={[18, 0, 4]}
                size={0.5}
                texturePath="/textures/venus.jpg"
                hasWater={false}
                hasCityLights={false}
                atmosphereHaze={0.3}
                hazeColor="#eab308"
                rotationSpeed={0.01}
              />
              <GeneralPlanet
                position={[36, 0, 5]}
                size={0.35}
                texturePath="/textures/mars.jpg"
                hasWater={false}
                hasCityLights={false}
                isMars={true}
                atmosphereHaze={0.15}
                hazeColor="#ea580c"
                rotationSpeed={0.04}
              />
              
              {/* Earth Moon System */}
              <EarthSystem scrollProgress={scrollProgress} />
            </group>
          )}

          {/* Chapter 5: Asteroid Belt */}
          {scrollProgress > 0.28 && scrollProgress < 0.48 && (
            <AsteroidBelt particleMultiplier={perfBudget.particleMultiplier} />
          )}

          {/* Chapter 6 & 7: Gas giants & Ice Giants */}
          {scrollProgress > 0.32 && scrollProgress < 0.65 && (
            <group scale={scaleMode === "physics" ? 0.35 : 1}>
              <JupiterShowcase />
              <SaturnShowcase />
              <UranusShowcase />
              <NeptuneShowcase />
            </group>
          )}

          {/* Chapter 8: Gravity fabric visualization */}
          {scrollProgress > 0.52 && scrollProgress < 0.70 && <GravityGrid />}

          {/* Chapter 9: Solar Eclipse Alignment */}
          {scrollProgress > 0.58 && scrollProgress < 0.73 && (
            <SolarEclipseChapter scrollProgress={scrollProgress} />
          )}

          {/* Chapter 10: Lunar Eclipse Alignment */}
          {scrollProgress > 0.65 && scrollProgress < 0.78 && (
            <LunarEclipseChapter scrollProgress={scrollProgress} />
          )}

          {/* Chapter 11: Comets */}
          {scrollProgress > 0.70 && scrollProgress < 0.86 && (
            <CometShowcase particleMultiplier={perfBudget.particleMultiplier} />
          )}

          {/* Chapter 13: Milky Way spirals */}
          {scrollProgress > 0.80 && scrollProgress < 0.96 && (
            <MilkyWay particleMultiplier={perfBudget.particleMultiplier} />
          )}

          {/* Chapter 14: Cosmic Web filaments */}
          {scrollProgress > 0.88 && (
            <CosmicWeb particleMultiplier={perfBudget.particleMultiplier} />
          )}

          {/* Spline-based cinematic Camera controller */}
          <CameraDirector
            scrollProgress={scrollProgress}
            exploreFreely={exploreFreely}
            reduceMotion={reduceMotion}
          />
        </Canvas>
      </div>

      {/* Main scrolling content overlay (spaced to create scroll volume) */}
      <div className="scroll-height-rail"></div>

      {/* Final Cosmic ending and Portfolio Footer */}
      {scrollProgress >= 0.98 && (
        <div className="relative z-50 bg-black min-h-screen w-full flex flex-col justify-center items-center px-6 py-20 text-center animate-fade-in">
          <div className="max-w-xl flex flex-col gap-6 mb-16">
            <h2 className="text-[#38bdf8] font-light tracking-wide text-sm font-sans uppercase">
              COSMIC CONCLUSION
            </h2>
            <p className="font-serif text-2xl font-light text-slate-100 leading-relaxed italic">
              "The iron in your blood. The calcium in your bones. The oxygen you breathe.<br />
              All were forged inside stars."
            </p>
            <p className="font-sans text-sm font-light text-slate-400 mt-2">
              You are part of this story.
            </p>
          </div>

          <PortfolioFooter performanceTier={perfBudget.tier} />
        </div>
      )}
    </div>
  );
}

// Inline helper toggler component to access context states cleanly inside UI overlays
function SettingsContextToggler({ type }: { type: "motion" | "keyboard" | "size" }) {
  const {
    reduceMotion,
    setReduceMotion,
    keyboardNavEnabled,
    setKeyboardNavEnabled,
    subtitleSize,
    setSubtitleSize
  } = useAccessibility();

  if (type === "motion") {
    return (
      <div
        onClick={() => setReduceMotion(!reduceMotion)}
        className={`access-toggle-switch ${reduceMotion ? "on" : ""}`}
      >
        <div className="access-toggle-knob" />
      </div>
    );
  }

  if (type === "keyboard") {
    return (
      <div
        onClick={() => setKeyboardNavEnabled(!keyboardNavEnabled)}
        className={`access-toggle-switch ${keyboardNavEnabled ? "on" : ""}`}
      >
        <div className="access-toggle-knob" />
      </div>
    );
  }

  if (type === "size") {
    return (
      <select
        value={subtitleSize}
        onChange={(e) => setSubtitleSize(e.target.value as any)}
        className="access-select"
      >
        <option value="normal">Normal</option>
        <option value="large">Large</option>
        <option value="extra-large">Extra Large</option>
      </select>
    );
  }

  return null;
}
