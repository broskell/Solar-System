"use client";

export interface AnalyticsEvent {
  eventName: string;
  payload?: Record<string, any>;
}

class AnalyticsManager {
  private startTime: number;

  constructor() {
    this.startTime = typeof window !== "undefined" ? Date.now() : 0;
  }

  trackEvent(eventName: string, payload?: Record<string, any>) {
    const timeElapsed = typeof window !== "undefined" ? Math.round((Date.now() - this.startTime) / 1000) : 0;
    
    // Log to console in development
    if (process.env.NODE_ENV === "development") {
      console.log(`[Analytics] Event: "${eventName}" | Time: ${timeElapsed}s | Data:`, payload || {});
    }

    // If Vercel Analytics is integrated in production, we could call:
    // va.track(eventName, payload);
  }

  trackChapterVisit(chapterId: string) {
    this.trackEvent("chapter_visit", { chapterId });
  }

  trackAchievementUnlocked(achievementName: string) {
    this.trackEvent("achievement_unlocked", { achievementName });
  }

  trackFreeExplore() {
    this.trackEvent("free_explore_activated");
  }

  getSessionDuration(): number {
    if (typeof window === "undefined") return 0;
    return Math.round((Date.now() - this.startTime) / 1000);
  }
}

export const analytics = new AnalyticsManager();
