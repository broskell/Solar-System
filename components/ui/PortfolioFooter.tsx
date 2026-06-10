"use client";

import React from "react";
import { ExternalLink, Info, Cpu, Activity } from "lucide-react";

interface PortfolioFooterProps {
  performanceTier: string;
}

export const PortfolioFooter: React.FC<PortfolioFooterProps> = ({ performanceTier }) => {
  return (
    <footer className="portfolio-footer">
      <div className="footer-stats-card">
        <h3 className="stats-header">SOLAR SYSTEM JOURNEY COMPLETE</h3>
        <div className="stats-grid">
          <div className="stats-item">
            <span className="stats-num">14</span>
            <span className="stats-label">Chapters Explored</span>
          </div>
          <div className="stats-item">
            <span className="stats-num">4.5B+ km</span>
            <span className="stats-label">Distance Traveled</span>
          </div>
          <div className="stats-item">
            <span className="stats-num">20+</span>
            <span className="stats-label">Objects Visited</span>
          </div>
          <div className="stats-item">
            <span className="stats-num">4</span>
            <span className="stats-label">Phenomena Observed</span>
          </div>
        </div>
      </div>

      <div className="footer-tech-card">
        <div className="tech-section">
          <h4><Cpu size={14} className="inline mr-1" /> Technologies Used</h4>
          <p>Next.js (App Router), TypeScript, Three.js, React Three Fiber, Drei, GSAP (ScrollTrigger), Framer Motion, and Custom procedural GLSL Shaders.</p>
        </div>

        <div className="tech-section">
          <h4><Activity size={14} className="inline mr-1" /> Performance & Optimization</h4>
          <p>Dynamic device-tier budgeting (detecting <strong>{performanceTier}</strong> hardware), instanced geometries for asteroids, procedural GLSL materials to save network bandwidth, and lazy-loading of deep-space chapters to achieve 60 FPS target on desktop.</p>
        </div>
      </div>

      <div className="footer-links-row">
        <div className="footer-copyright">
          Built with precision, realism, and a passion for astronomy.
        </div>
        <div className="footer-links">
          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="footer-link"
          >
            <ExternalLink size={14} />
            <span>Source Code</span>
          </a>
          <a
            href="#"
            className="footer-link"
          >
            <Info size={14} />
            <span>About Project</span>
          </a>
        </div>
      </div>
    </footer>
  );
};
