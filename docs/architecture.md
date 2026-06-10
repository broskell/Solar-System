# Solar System Scrollytelling - Rendering Architecture

This document describes the design, engineering principles, and optimization techniques behind the Cinematic Solar System Scrollytelling application.

## 1. System Architecture

The application is structured into three main layers: a reactive UI, a physics/astronomy data layer, and a WebGL 3D scene driven by scroll dynamics:

```mermaid
graph TD
  User[User Scroll / Keyboard] -->|Scroll Position| ScrollTrack[Scroll Handler]
  ScrollTrack -->|Normalized Progress 0.0-1.0| CameraDirector[Camera Director]
  ScrollTrack -->|Active Scroll Range| ChapterRegistry[Chapter Registry]
  
  ChapterRegistry -->|Narration & Equations| NarrativeUI[Narrative Overlay & HUD]
  ChapterRegistry -->|Unlock Achievement| LogUI[Discovery Log]
  
  CameraDirector -->|Curve Progress| SplineCurve[CatmullRomCurve3]
  SplineCurve -->|Camera Pos & LookAt Lerp| WebGL[Three.js R3F Canvas]
  
  PerfManager[Performance Manager] -->|Detect Hardware| WebGL
```

## 2. Rendering Pipeline

### Dynamic Camera Rail (`CatmullRomCurve3`)
Unlike basic slideshows that hard-cut between screens, this project utilizes a 3D spline curve representing a continuous flight path through the Solar System. 
- The user's page scroll position maps directly to the spline progress indicator ($0.0 \le t \le 1.0$).
- At each frame, `CameraDirector` computes:
  - `curve.getPointAt(t)` to position the camera.
  - A smooth `lerp` between target lookAt coordinates to pan the camera focus toward active celestial bodies (Sun, Earth, Saturn, Eclipses).

### Performance Budget Manager
To target **60 FPS on Desktop** and **30 FPS on Mobile**, the `PerformanceManager` profiles client hardware (cores count, screen size, user-agent details) and dynamically adjusts settings:
- **Desktop**: 12,000 background stars, volumetric dust, 2048px shadow maps, post-processing bloom overlays, and high-detail shaders.
- **Tablet**: 6,000 background stars, 1024px shadow maps, standard shaders, and disabled volumetric cloud shadows.
- **Mobile**: 1,800 background stars, disabled post-processing, low-quality procedural math shaders, and disabled shadow-casting.

## 3. Core Optimizations
1. **Procedural Geometry and Textures**: Real-time planet textures and atmospheric gas rings are generated via custom GLSL shaders (FBM Simplex Noise). This removes high-bandwidth image downloads, ensuring 100% reliable, instant loading.
2. **Instanced Rendering**: The Asteroid Belt contains 300+ rocky bodies rendered through a single WebGL draw call using `InstancedMesh` with translation matrix offsets.
3. **Asset Streaming**: Code-splits and lazy-loads outer gas/ice giant components when the camera enters their orbit zones.
4. **WebGL Draw Buffer Preserving**: Configured `preserveDrawingBuffer: true` on the Canvas context to support instant high-resolution screenshot exports.
