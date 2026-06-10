/**
 * Procedural & Hybrid GLSL Shaders for Authentic Planet Rendering.
 * Integrates NASA texture mapping with dynamic GLSL shader animations.
 */

// 1. SUN SHADER (granulation + flares + heat distortion)
export const SunShader = {
  vertexShader: `
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vPosition;
    uniform float uTime;
    
    float hash(vec3 p) {
      p = fract(p * vec3(443.8975, 397.2973, 491.1871));
      p += dot(p.xyz, p.yzx + 19.19);
      return fract(p.x * p.y * p.z);
    }
    float noise(vec3 p) {
      vec3 i = floor(p);
      vec3 f = fract(p);
      vec3 u = f * f * (3.0 - 2.0 * f);
      return mix(
        mix(mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), u.x),
            mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), u.x), u.y),
        mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), u.x),
            mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), u.x), u.y), u.z
      );
    }
    
    void main() {
      vUv = uv;
      vNormal = normalize(normalMatrix * normal);
      vPosition = position;
      
      // Solar wind flare distortion
      float disp = noise(position * 2.2 + uTime * 0.35) * 0.09;
      vec3 newPosition = position + normal * disp;
      
      gl_Position = projectionMatrix * modelViewMatrix * vec4(newPosition, 1.0);
    }
  `,
  fragmentShader: `
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vPosition;
    uniform float uTime;
    
    float hash(vec3 p) {
      p = fract(p * vec3(443.8975, 397.2973, 491.1871));
      p += dot(p.xyz, p.yzx + 19.19);
      return fract(p.x * p.y * p.z);
    }
    float noise(vec3 p) {
      vec3 i = floor(p);
      vec3 f = fract(p);
      vec3 u = f * f * (3.0 - 2.0 * f);
      return mix(
        mix(mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), u.x),
            mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), u.x), u.y),
        mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), u.x),
            mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), u.x), u.y), u.z
      );
    }
    
    void main() {
      vec3 normPos = normalize(vPosition);
      float n1 = noise(normPos * 14.0 + vec3(0.0, 0.0, uTime * 0.6));
      float n2 = noise(normPos * 28.0 - vec3(0.0, uTime * 1.0, 0.0));
      float plasma = mix(n1, n2, 0.45);
      
      vec3 colorA = vec3(0.98, 0.18, 0.0); // Intense red-orange
      vec3 colorB = vec3(0.99, 0.82, 0.08); // Hot yellow
      vec3 colorC = vec3(1.0, 1.0, 0.95);  // Superheated core white
      
      vec3 baseColor = mix(colorA, colorB, plasma);
      baseColor = mix(baseColor, colorC, pow(plasma, 3.8));
      
      // Corona glow edge scattering
      float viewDirDot = dot(vNormal, vec3(0.0, 0.0, 1.0));
      float fresnel = 1.0 - max(viewDirDot, 0.0);
      float corona = pow(fresnel, 2.2) * 1.8;
      
      vec3 finalColor = baseColor + vec3(0.98, 0.42, 0.05) * corona;
      
      gl_FragColor = vec4(finalColor, 1.0);
    }
  `
};

// 2. ATMOSPHERE SHADER (Rayleigh edge scattering)
export const AtmosphereShader = {
  vertexShader: `
    varying vec3 vNormal;
    varying vec3 vViewPosition;
    
    void main() {
      vNormal = normalize(normalMatrix * normal);
      vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
      vViewPosition = -mvPosition.xyz;
      gl_Position = projectionMatrix * mvPosition;
    }
  `,
  fragmentShader: `
    varying vec3 vNormal;
    varying vec3 vViewPosition;
    uniform vec3 uColor;
    uniform float uMultiplier;
    
    void main() {
      vec3 normal = normalize(vNormal);
      vec3 viewDir = normalize(vViewPosition);
      
      float dotProduct = dot(normal, viewDir);
      float intensity = pow(1.0 - max(dotProduct, 0.0), 3.0);
      
      vec3 finalColor = uColor * intensity * uMultiplier;
      gl_FragColor = vec4(finalColor, intensity);
    }
  `
};

// 3. PlanetShader (Combines NASA Textures with dynamic GLSL blends, polar caps, Tycho rays, GRS)
export const PlanetShader = {
  vertexShader: `
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vPosition;
    varying vec3 vWorldNormal;
    
    void main() {
      vUv = uv;
      vNormal = normalize(normalMatrix * normal);
      vPosition = position;
      vWorldNormal = normalize((modelMatrix * vec4(normal, 0.0)).xyz);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vPosition;
    varying vec3 vWorldNormal;
    
    // Texture Maps
    uniform sampler2D uTextureDay;
    uniform sampler2D uTextureNight;
    uniform sampler2D uTextureSpecular;
    
    // Config Flags
    uniform float uHasWater;       // 1.0 for Earth
    uniform float uHasCityLights;  // 1.0 for Earth
    uniform float uIsMars;         // 1.0 for Mars (polar caps)
    uniform float uIsMoon;         // 1.0 for Moon (procedural Tycho rays)
    uniform float uIsJupiter;      // 1.0 for Jupiter (sheared bands + spot)
    uniform float uIsNeptune;      // 1.0 for Neptune (Great Dark Spot)
    
    uniform vec3 uSunPosition;
    uniform float uAtmosphereHaze;
    uniform vec3 uHazeColor;
    uniform float uTime;
    
    void main() {
      vec3 normSun = normalize(uSunPosition);
      vec3 normWorldNormal = normalize(vWorldNormal);
      vec3 normPos = normalize(vPosition);
      
      // Calculate light intensity
      float lightIntensity = dot(normWorldNormal, normSun);
      float diffuse = max(lightIntensity, 0.0);
      
      // Handle UV mapping adjustments for specific planets
      vec2 activeUv = vUv;
      
      // 1. Jupiter cloud band shear animation
      if (uIsJupiter > 0.5) {
        // Bands slide in opposite directions depending on latitude
        float bandDirection = sin(vUv.y * 24.0);
        activeUv.x += uTime * 0.008 * bandDirection;
      }
      
      // 2. Fetch Base Day Color
      vec4 dayTex = texture2D(uTextureDay, activeUv);
      vec3 planetSurfaceColor = dayTex.rgb;
      
      // 3. Specular highlights
      float specularMask = 0.05;
      if (uHasWater > 0.5) {
        // Sample ocean specular map
        specularMask = texture2D(uTextureSpecular, activeUv).r * 0.95;
      }
      
      vec3 viewDir = normalize(vec3(0.0, 0.0, 1.0));
      vec3 halfDir = normalize(normSun + viewDir);
      float specPower = pow(max(dot(normWorldNormal, halfDir), 0.0), 28.0) * specularMask;
      
      // Ambient light contribution (4%) so dark hemispheres remain subtly visible
      vec3 ambientTerm = planetSurfaceColor * 0.04;
      vec3 litSurfaceColor = ambientTerm + (planetSurfaceColor * diffuse) + (vec3(0.9, 0.95, 1.0) * specPower * diffuse);
      
      // 4. Night Lights (Earth city lights)
      vec3 nightColor = vec3(0.0);
      if (uHasCityLights > 0.5) {
        vec3 nightLights = texture2D(uTextureNight, activeUv).rgb;
        nightColor = nightLights * 2.2; // Intensified city lights glow
      }
      
      // Smooth terminator transition
      float terminator = smoothstep(-0.25, 0.06, lightIntensity);
      vec3 finalPlanetColor = mix(ambientTerm + nightColor, litSurfaceColor, terminator);
      
      // 5. Mars Polar Ice Caps
      if (uIsMars > 0.5) {
        float poleLimit = 0.85;
        if (abs(normPos.y) > poleLimit) {
          float capWeight = smoothstep(poleLimit, poleLimit + 0.08, abs(normPos.y));
          finalPlanetColor = mix(finalPlanetColor, vec3(0.98, 0.98, 0.98), capWeight * (diffuse * 0.85 + 0.15));
        }
      }
      
      // 6. Moon Tycho Crater Radiating Rays
      if (uIsMoon > 0.5) {
        // Tycho crater center coordinates (south highlands)
        vec3 tychoCenter = normalize(vec3(0.18, -0.65, 0.73));
        float dist = distance(normPos, tychoCenter);
        if (dist < 0.035) {
          // Inner crater pit
          finalPlanetColor = mix(finalPlanetColor, vec3(0.95), (1.0 - dist / 0.035) * 0.75);
        } else if (dist < 0.7) {
          // Radiating ejecta lines
          vec3 diff = normPos - tychoCenter;
          float angle = atan(diff.z, diff.x);
          float rays = sin(angle * 14.0) * 0.5 + 0.5;
          float rayIntensity = pow(rays, 5.0) * (1.0 - dist / 0.7) * 0.38 * (diffuse * 0.8 + 0.2);
          finalPlanetColor += vec3(0.94, 0.94, 0.9) * rayIntensity;
        }
      }
      
      // 7. Jupiter Great Red Spot blend
      if (uIsJupiter > 0.5) {
        // Spot center in UV coordinates
        vec2 grsCenter = vec2(0.55, 0.32);
        float dx = activeUv.x - grsCenter.x;
        dx = dx - floor(dx + 0.5); // Wrap wrap longitude
        float dy = activeUv.y - grsCenter.y;
        float grsDist = sqrt(dx*dx * 5.0 + dy*dy * 11.0); // Ellipse
        if (grsDist < 0.046) {
          float spotWeight = smoothstep(0.046, 0.02, grsDist);
          // Dark brick-red storm blend
          finalPlanetColor = mix(finalPlanetColor, vec3(0.64, 0.12, 0.06), spotWeight * 0.88 * (diffuse * 0.85 + 0.15));
        }
      }
      
      // 8. Neptune Great Dark Spot blend
      if (uIsNeptune > 0.5) {
        vec2 gdsCenter = vec2(0.35, 0.42);
        float dx = activeUv.x - gdsCenter.x;
        dx = dx - floor(dx + 0.5);
        float dy = activeUv.y - gdsCenter.y;
        float gdsDist = sqrt(dx*dx * 4.0 + dy*dy * 9.0);
        if (gdsDist < 0.042) {
          float spotWeight = smoothstep(0.042, 0.015, gdsDist);
          // Dark blue-black spot blend
          finalPlanetColor = mix(finalPlanetColor, vec3(0.02, 0.08, 0.22), spotWeight * 0.8 * (diffuse * 0.85 + 0.15));
        }
      }
      
      // 9. Atmospheric scattering glow rim
      float hazeFresnel = 1.0 - max(dot(normalize(vNormal), vec3(0.0, 0.0, 1.0)), 0.0);
      float hazeIntensity = pow(hazeFresnel, 3.8) * uAtmosphereHaze * max(lightIntensity + 0.25, 0.0);
      vec3 finalColor = finalPlanetColor + uHazeColor * hazeIntensity;
      
      gl_FragColor = vec4(finalColor, 1.0);
    }
  `
};

// 4. SATURN RING SHADER (translucent rings + shadow receiver)
export const RingShader = {
  vertexShader: `
    varying vec3 vLocalPos;
    varying vec2 vUv;
    void main() {
      vLocalPos = position;
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    varying vec3 vLocalPos;
    varying vec2 vUv;
    uniform vec3 uSunPosition;
    
    float hash(float n) {
      return fract(sin(n) * 43758.5453123);
    }
    
    void main() {
      float r = length(vLocalPos.xy);
      
      if (r < 1.35 || r > 2.75) {
        discard;
      }
      
      // Ring spacing bands
      float bands = sin(r * 150.0) * 0.5 + 0.5;
      float noiseVal = hash(floor(r * 300.0)) * 0.35 + 0.65;
      float alpha = mix(0.12, 0.88, bands * noiseVal);
      
      // Rings golden icy color
      vec3 ringColor = vec3(0.86, 0.8, 0.72) * (0.8 + 0.2 * noiseVal);
      
      // Direct sunlight
      vec3 normSun = normalize(uSunPosition);
      float ndl = abs(normSun.z);
      
      vec3 finalColor = ringColor * (ndl * 0.85 + 0.15);
      
      gl_FragColor = vec4(finalColor, alpha);
    }
  `
};

// 5. AURORA SHADER (polar pulsing lines)
export const AuroraShader = {
  vertexShader: `
    varying vec3 vPosition;
    varying vec3 vNormal;
    uniform float uTime;
    
    void main() {
      vPosition = position;
      vNormal = normalize(normalMatrix * normal);
      
      float w = sin(position.y * 12.0 + uTime * 2.5) * 0.012;
      vec3 pos = position + normal * w;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
    }
  `,
  fragmentShader: `
    varying vec3 vPosition;
    varying vec3 vNormal;
    uniform float uTime;
    
    void main() {
      float polarWeight = smoothstep(0.78, 0.95, abs(vPosition.y));
      if (polarWeight < 0.05) {
        discard;
      }
      
      float glow = sin(vPosition.x * 22.0 + uTime * 1.8) * 0.5 + 0.5;
      glow += cos(vPosition.z * 18.0 - uTime * 1.2) * 0.5 + 0.5;
      glow *= 0.5;
      
      vec3 greenAurora = vec3(0.12, 0.98, 0.35) * (glow * 0.5 + 0.5);
      float opacity = polarWeight * glow * 0.72;
      
      gl_FragColor = vec4(greenAurora, opacity);
    }
  `
};

// 6. CLOUD SHADER (Earth cloud overlay)
export const CloudShader = {
  vertexShader: `
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vPosition;
    
    void main() {
      vUv = uv;
      vNormal = normalize(normalMatrix * normal);
      vPosition = position;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vPosition;
    
    uniform sampler2D uCloudTexture;
    uniform float uTime;
    uniform vec3 uSunPosition;
    
    void main() {
      // Rotate clouds horizontally over time
      vec2 shiftedUv = vUv;
      shiftedUv.x += uTime * 0.004;
      
      // Sample high-quality cloud map
      vec4 cloudColor = texture2D(uCloudTexture, shiftedUv);
      
      // Use alpha transparency from the texture
      float density = cloudColor.r; // grayscale representation of clouds
      
      if (density < 0.05) {
        discard;
      }
      
      // Sunlight angle
      vec3 normSun = normalize(uSunPosition);
      float lit = max(dot(normalize(vNormal), normSun), 0.0);
      
      vec3 finalColor = vec3(1.0) * (lit * 0.82 + 0.18);
      gl_FragColor = vec4(finalColor, density * 0.75);
    }
  `
};

// 7. GALAXY BILLBOARD SHADER (realistic spiral lanes and dust)
export const GalaxyBillboardShader = {
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    varying vec2 vUv;
    uniform float uTime;
    
    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
    }
    float noise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(
        mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
        mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y
      );
    }
    
    void main() {
      vec2 uv = vUv - 0.5;
      float r = length(uv);
      float theta = atan(uv.y, uv.x);
      
      if (r > 0.5) {
        discard;
      }
      
      // 4 arm spiral mapping
      float numArms = 4.0;
      float spiralFactor = 15.0;
      float spiralAngle = theta - log(r) * spiralFactor;
      float arms = sin(spiralAngle * numArms) * 0.5 + 0.5;
      
      // Density falloff profiles
      float coreGlow = exp(-r * 12.0);
      float diskGlow = exp(-r * 3.8);
      
      // High-frequency dark dust lanes
      float dustNoise = noise(uv * 32.0 + log(r) * 8.0);
      float dustLane = smoothstep(0.32, 0.68, dustNoise) * (1.0 - exp(-r * 8.0));
      
      vec3 coreCol = vec3(1.0, 0.94, 0.75); // Gold core
      vec3 armCol = vec3(0.58, 0.25, 0.98);  // Violet arms
      vec3 edgeCol = vec3(0.12, 0.55, 0.98); // Cyan edges
      
      vec3 galaxyColor = mix(armCol, edgeCol, smoothstep(0.12, 0.45, r));
      galaxyColor = mix(coreCol, galaxyColor, smoothstep(0.02, 0.15, r));
      
      float armStrength = pow(arms, 2.2) * 0.72 + 0.28;
      vec3 finalColor = galaxyColor * diskGlow * armStrength;
      
      // Absorb light in dust lanes
      finalColor = mix(finalColor, finalColor * 0.12, (1.0 - dustLane) * 0.88);
      
      // Inject super-bright core emissions
      finalColor += coreCol * coreGlow * 3.2;
      
      float alpha = (diskGlow * armStrength * 0.72 + coreGlow * 0.95);
      alpha *= smoothstep(0.5, 0.22, r); // Radial bounds soft edge
      
      gl_FragColor = vec4(finalColor, alpha);
    }
  `
};
