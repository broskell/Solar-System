"use client";

import React, { useState, useEffect, useRef } from "react";
import { Camera, Volume2, VolumeX, BookOpen, ChevronRight, X } from "lucide-react";
import { BlockMath } from "react-katex";
import { Chapter, chapters } from "@/data/chapters";
import { celestialObjects } from "@/data/celestialObjects";
import { useAccessibility } from "@/context/AccessibilityContext";
import { analytics } from "@/lib/analytics";

interface UIOverlaysProps {
  scrollProgress: number;
  activeChapter: Chapter;
  unlockedDiscoveries: string[];
  exploreFreely: boolean;
  setExploreFreely: (val: boolean) => void;
  onJumpToProgress: (progress: number) => void;
}

// 1. HORIZONTAL JOURNEY MAP
export const JourneyMap: React.FC<{
  activeChapter: Chapter;
  onJumpToProgress: (prog: number) => void;
}> = ({ activeChapter, onJumpToProgress }) => {
  // Glyphs for each key planetary chapter node
  const nodes = [
    { glyph: "☉", label: "Sun", id: "sun", prog: 0.07 },
    { glyph: "☿", label: "Mercury", id: "mercury", prog: 0.12 },
    { glyph: "♀", label: "Venus", id: "venus", prog: 0.17 },
    { glyph: "🌍", label: "Earth", id: "earth", prog: 0.22 },
    { glyph: "♂", label: "Mars", id: "mars", prog: 0.32 },
    { glyph: "☄", label: "Belt", id: "asteroid-belt", prog: 0.37 },
    { glyph: "♃", label: "Jupiter", id: "jupiter", prog: 0.42 },
    { glyph: "♄", label: "Saturn", id: "saturn", prog: 0.47 },
    { glyph: "♅", label: "Uranus", id: "uranus", prog: 0.52 },
    { glyph: "♆", label: "Neptune", id: "neptune", prog: 0.57 },
    { glyph: "🌌", label: "MilkyWay", id: "milky-way", prog: 0.88 },
    { glyph: "🕸", label: "Universe", id: "cosmic-scale", prog: 0.96 }
  ];

  return (
    <div className="journey-map">
      {nodes.map((node, i) => {
        const isActive = activeChapter.id === node.id;
        return (
          <React.Fragment key={i}>
            <button
              onClick={() => onJumpToProgress(node.prog)}
              className={`journey-node ${isActive ? "active" : ""}`}
              title={node.label}
              aria-label={`Jump to ${node.label}`}
            >
              <span className="glyph">{node.glyph}</span>
              <span className="label">{node.label}</span>
            </button>
            {i < nodes.length - 1 && <span className="journey-divider">─</span>}
          </React.Fragment>
        );
      })}
    </div>
  );
};

// 2. REAL-TIME DATA HUD
export const DataHUD: React.FC<{ activeChapter: Chapter }> = ({ activeChapter }) => {
  const obj = celestialObjects[activeChapter.targetObjectId];
  const data = obj ? obj.telemetry : null;

  if (!data) return null;

  return (
    <div className="data-hud">
      <div className="hud-title-row">
        <span className="hud-label">TELEMETRY TARGET</span>
        <h3 className="hud-value-name">{data.name}</h3>
      </div>
      <div className="hud-grid">
        <div className="hud-item">
          <span className="hud-item-label">DIAMETER</span>
          <span className="hud-item-value">{data.diameter}</span>
        </div>
        <div className="hud-item">
          <span className="hud-item-label">MASS</span>
          <span className="hud-item-value">{data.mass}</span>
        </div>
        <div className="hud-item">
          <span className="hud-item-label">GRAVITY</span>
          <span className="hud-item-value">{data.gravity}</span>
        </div>
        <div className="hud-item">
          <span className="hud-item-label">TEMP</span>
          <span className="hud-item-value">{data.temperature}</span>
        </div>
        <div className="hud-item col-span-2">
          <span className="hud-item-label">ATMOSPHERE COMPOSITION</span>
          <span className="hud-item-value font-sans text-xs">{data.atmosphere}</span>
        </div>
      </div>
      <div className="hud-footer">
        <span className="hud-fact-label">FACT:</span> {data.quickFact}
      </div>
    </div>
  );
};

// 3. DISCOVERY LOG (Travel Journal checklist)
export const DiscoveryLogPanel: React.FC<{
  unlockedDiscoveries: string[];
}> = ({ unlockedDiscoveries }) => {
  const [isOpen, setIsOpen] = useState(false);

  // Hardcoded all possible discovery achievements matching chapters
  const allAchievements = chapters.map(c => c.discoveryEvent);

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="log-toggle-btn"
        aria-label="Open Discovery Log"
      >
        <BookOpen size={16} />
        <span>Log ({unlockedDiscoveries.length}/{allAchievements.length})</span>
      </button>

      {isOpen && (
        <div className="log-overlay-drawer">
          <div className="log-drawer-header">
            <h3>Discovery Log</h3>
            <button onClick={() => setIsOpen(false)} aria-label="Close Discovery Log">
              <X size={18} />
            </button>
          </div>
          <p className="log-drawer-desc">Your session achievements and travel milestones through the void.</p>
          <div className="log-list">
            {allAchievements.map((event, idx) => {
              const isUnlocked = unlockedDiscoveries.includes(event);
              return (
                <div key={idx} className={`log-item ${isUnlocked ? "unlocked" : "locked"}`}>
                  <input
                    type="checkbox"
                    checked={isUnlocked}
                    readOnly
                    className="log-checkbox"
                  />
                  <span>{event}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </>
  );
};

// 4. NARRATIVE OVERLAY & NARRATOR SPEECH CARDS
export const NarrativeOverlay: React.FC<{
  activeChapter: Chapter;
  scrollProgress: number;
}> = ({ activeChapter, scrollProgress }) => {
  const { subtitleSize } = useAccessibility();
  const obj = celestialObjects[activeChapter.targetObjectId];
  const narrative = obj ? obj.narrative : null;
  
  const textClass = 
    subtitleSize === "large" ? "text-lg md:text-xl" : 
    subtitleSize === "extra-large" ? "text-xl md:text-2xl" : 
    "text-base md:text-lg";

  if (!narrative) return null;

  return (
    <div className="narrative-panel">
      {/* Narrative Subtitle text */}
      <div className="narrative-card">
        <h2 className="narrative-title">{activeChapter.title}</h2>
        <p className={`narrative-subtitle ${textClass}`}>{activeChapter.subtitle}</p>
      </div>

      {/* Floating Glassmorphism Physics educational panel */}
      <div className="physics-card">
        <h4 className="physics-heading">EDUCATIONAL LIBRARY</h4>
        
        <div className="physics-section">
          <span className="physics-tag">WHAT YOU SEE</span>
          <p className="physics-body">{narrative.what}</p>
        </div>

        <div className="physics-section">
          <span className="physics-tag">WHY IT HAPPENS</span>
          <p className="physics-body">{narrative.why}</p>
        </div>

        {narrative.equation && (
          <div className="physics-section">
            <span className="physics-tag">PHYSICS EQUATION</span>
            <div className="physics-equation font-mono">
              <BlockMath math={narrative.equation} />
            </div>
            <p className="physics-body">{narrative.physics}</p>
          </div>
        )}

        <div className="physics-section">
          <span className="physics-tag">WHY IT MATTERS</span>
          <p className="physics-body">{narrative.importance}</p>
        </div>
      </div>
    </div>
  );
};

// 5. AUDIO CONTROLLER (Web Audio API Synthesizer)
export const AudioController: React.FC = () => {
  const { isMuted, setIsMuted } = useAccessibility();
  const synthRef = useRef<any>(null);

  useEffect(() => {
    // Setup Audio synthesizer class
    class SpaceSynth {
      private ctx: AudioContext | null = null;
      private osc: OscillatorNode | null = null;
      private gain: GainNode | null = null;

      start() {
        try {
          this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
          this.osc = this.ctx.createOscillator();
          this.gain = this.ctx.createGain();

          this.osc.type = "sine";
          this.osc.frequency.setValueAtTime(55, this.ctx.currentTime); // Deep space hum (A1 key)
          this.gain.gain.setValueAtTime(0.06, this.ctx.currentTime);  // Subdued gain

          this.osc.connect(this.gain);
          this.gain.connect(this.ctx.destination);
          this.osc.start();
        } catch (e) {
          console.warn("Failed to start Web Audio Synth:", e);
        }
      }

      stop() {
        if (this.osc) {
          try {
            this.osc.stop();
            this.osc.disconnect();
          } catch (e) {}
        }
        if (this.ctx) {
          try {
            this.ctx.close();
          } catch (e) {}
        }
      }
    }

    if (!isMuted) {
      synthRef.current = new SpaceSynth();
      synthRef.current.start();
    } else {
      if (synthRef.current) {
        synthRef.current.stop();
        synthRef.current = null;
      }
    }

    return () => {
      if (synthRef.current) {
        synthRef.current.stop();
      }
    };
  }, [isMuted]);

  return (
    <button
      onClick={() => setIsMuted(!isMuted)}
      className="audio-toggle-btn"
      aria-label={isMuted ? "Unmute Ambient Sound" : "Mute Ambient Sound"}
    >
      {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
      <span>{isMuted ? "Sound Off" : "Sound On"}</span>
    </button>
  );
};

// 6. EXPLORE CONTROLS (Screenshots + Orbit Toggle)
export const ExploreControls: React.FC<{
  exploreFreely: boolean;
  setExploreFreely: (val: boolean) => void;
}> = ({ exploreFreely, setExploreFreely }) => {

  const handleCaptureScreenshot = () => {
    // 1. Grab R3F Canvas element
    const canvas = document.querySelector("canvas");
    if (!canvas) return;

    try {
      // Create screenshot link
      const dataUrl = canvas.toDataURL("image/png");
      const link = document.createElement("a");
      link.download = `SolarSystem_Screenshot_${Date.now()}.png`;
      link.href = dataUrl;
      link.click();
      
      analytics.trackEvent("screenshot_captured");
    } catch (e) {
      console.error("Screenshot capture failed. Ensure preserveDrawingBuffer is enabled on Canvas.", e);
    }
  };

  return (
    <div className="explore-controls">
      <button
        onClick={handleCaptureScreenshot}
        className="explore-btn"
        title="Capture High-Res Image"
      >
        <Camera size={14} />
        <span>Capture Scene</span>
      </button>

      <button
        onClick={() => {
          const nextVal = !exploreFreely;
          setExploreFreely(nextVal);
          if (nextVal) {
            analytics.trackFreeExplore();
          }
        }}
        className={`explore-btn ${exploreFreely ? "explore-active" : ""}`}
      >
        <span>{exploreFreely ? "Back to Narrative" : "Explore Freely"}</span>
        <ChevronRight size={14} />
      </button>
    </div>
  );
};
