"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

interface AccessibilityContextProps {
  reduceMotion: boolean;
  setReduceMotion: (val: boolean) => void;
  subtitleSize: "normal" | "large" | "extra-large";
  setSubtitleSize: (val: "normal" | "large" | "extra-large") => void;
  isMuted: boolean;
  setIsMuted: (val: boolean) => void;
  keyboardNavEnabled: boolean;
  setKeyboardNavEnabled: (val: boolean) => void;
}

const AccessibilityContext = createContext<AccessibilityContextProps | undefined>(undefined);

export const AccessibilityProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [reduceMotion, setReduceMotionState] = useState<boolean>(false);
  const [subtitleSize, setSubtitleSizeState] = useState<"normal" | "large" | "extra-large">("normal");
  const [isMuted, setIsMutedState] = useState<boolean>(true); // Default to muted
  const [keyboardNavEnabled, setKeyboardNavEnabledState] = useState<boolean>(true);

  // Sync state from localStorage on load
  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedMotion = localStorage.getItem("solar-reduce-motion");
      if (storedMotion !== null) setReduceMotionState(storedMotion === "true");

      const storedSize = localStorage.getItem("solar-subtitle-size");
      if (storedSize) setSubtitleSizeState(storedSize as any);

      const storedMute = localStorage.getItem("solar-muted");
      if (storedMute !== null) setIsMutedState(storedMute === "true");

      const storedKbd = localStorage.getItem("solar-keyboard-nav");
      if (storedKbd !== null) setKeyboardNavEnabledState(storedKbd === "true");
    }
  }, []);

  const setReduceMotion = (val: boolean) => {
    setReduceMotionState(val);
    localStorage.setItem("solar-reduce-motion", String(val));
  };

  const setSubtitleSize = (val: "normal" | "large" | "extra-large") => {
    setSubtitleSizeState(val);
    localStorage.setItem("solar-subtitle-size", val);
  };

  const setIsMuted = (val: boolean) => {
    setIsMutedState(val);
    localStorage.setItem("solar-muted", String(val));
  };

  const setKeyboardNavEnabled = (val: boolean) => {
    setKeyboardNavEnabledState(val);
    localStorage.setItem("solar-keyboard-nav", String(val));
  };

  return (
    <AccessibilityContext.Provider
      value={{
        reduceMotion,
        setReduceMotion,
        subtitleSize,
        setSubtitleSize,
        isMuted,
        setIsMuted,
        keyboardNavEnabled,
        setKeyboardNavEnabled,
      }}
    >
      {children}
    </AccessibilityContext.Provider>
  );
};

export const useAccessibility = () => {
  const context = useContext(AccessibilityContext);
  if (!context) {
    throw new Error("useAccessibility must be used within an AccessibilityProvider");
  }
  return context;
};
