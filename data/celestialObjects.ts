import * as THREE from "three";

export type CelestialObjectType =
  | "star"
  | "planet"
  | "moon"
  | "asteroid_belt"
  | "comet"
  | "galaxy"
  | "black_hole"
  | "space_system"
  | "cosmic_web";

export interface TelemetryData {
  name: string;
  diameter: string;
  mass: string;
  density: string;
  gravity: string;
  orbitalPeriod: string;
  rotationPeriod: string;
  temperature: string;
  atmosphere: string;
  quickFact: string;
}

export interface NarrativeData {
  what: string;
  why: string;
  physics: string;
  equation?: string;
  importance: string;
}

export interface VisualConfig {
  texturePath: string;
  nightTexturePath?: string;
  specularTexturePath?: string;
  cloudTexturePath?: string;
  atmosphereHaze: number;
  hazeColor: string;
  rotationSpeed: number;
  hasClouds?: boolean;
  isMars?: boolean;
  isMoon?: boolean;
  isJupiter?: boolean;
  isNeptune?: boolean;
}

export interface CelestialObject {
  id: string;
  type: CelestialObjectType;
  position: [number, number, number]; // Represented as numbers array for serialization/JSON compatibility, mapped to Vector3
  radius: number;
  desiredCoverage: number;
  telemetry: TelemetryData;
  narrative: NarrativeData;
  visualConfig: VisualConfig;
}

export const celestialObjects: Record<string, CelestialObject> = {
  nebula: {
    id: "nebula",
    type: "asteroid_belt",
    position: [0, 0, -45],
    radius: 25.0,
    desiredCoverage: 0.60,
    telemetry: {
      name: "Solar Nebula",
      diameter: "15,000,000,000 km",
      mass: "2.0 × 10³⁰ kg",
      density: "N/A (Very diffuse dust/gas cloud)",
      gravity: "Highly localized gradients",
      orbitalPeriod: "N/A (Accretion phase)",
      rotationPeriod: "Conservation velocity dependent",
      temperature: "-260 °C (Outer disk) to 1,500 °C (Proto-core)",
      atmosphere: "98% Hydrogen & Helium, 2% cosmic dust silicates",
      quickFact: "The gas that collapsed to form our solar system was once part of an older supernova remnant."
    },
    narrative: {
      what: "A swirling cloud of interstellar gas and dust collapsing under its own gravity to form a rotating accretion disk.",
      why: "Shockwaves from a nearby supernova triggered gravitational collapse, pulling matter toward the center and forming the proto-Sun.",
      physics: "Conservation of angular momentum dictates that as the nebula contracted, it spun faster, flattening into a disc like spinning dough.",
      equation: "L = I \\omega = \\text{const}",
      importance: "Without this collapse, no stars, planets, or life could ever exist; this is where every atom in your body began assembling."
    },
    visualConfig: {
      texturePath: "",
      atmosphereHaze: 0,
      hazeColor: "",
      rotationSpeed: 0.05
    }
  },
  sun: {
    id: "sun",
    type: "star",
    position: [0, 0, 0],
    radius: 3.2,
    desiredCoverage: 0.70,
    telemetry: {
      name: "The Sun",
      diameter: "1,392,700 km",
      mass: "1.989 × 10³⁰ kg",
      density: "1.41 g/cm³",
      gravity: "274.0 m/s²",
      orbitalPeriod: "N/A (Galactic orbit: ~230M years)",
      rotationPeriod: "25–35 Earth days",
      temperature: "5,500 °C (Surface) / 15,000,000 °C (Core)",
      atmosphere: "73% Hydrogen, 25% Helium, 2% heavier elements",
      quickFact: "Contains 99.86% of all the mass in the entire Solar System."
    },
    narrative: {
      what: "A massive hydrogen-fusing main-sequence star, displaying raging solar flares, coronal loops, and coronal mass ejections.",
      why: "Extreme core pressures and temperatures force hydrogen nuclei to overcome electrical repulsion and fuse into helium.",
      physics: "Proton-proton chain fusion converts a tiny fraction of mass directly into pure electromagnetic energy, following Einstein's mass-energy equivalence.",
      equation: "E = m c^2",
      importance: "Provides 99.9% of the heat and light powering the water cycle, climate, and photosynthesis on Earth."
    },
    visualConfig: {
      texturePath: "",
      atmosphereHaze: 0.7,
      hazeColor: "#f59e0b",
      rotationSpeed: 0.03
    }
  },
  mercury: {
    id: "mercury",
    type: "planet",
    position: [12, 0, 0],
    radius: 0.2,
    desiredCoverage: 0.35,
    telemetry: {
      name: "Mercury",
      diameter: "4,879 km",
      mass: "3.301 × 10²³ kg",
      density: "5.43 g/cm³",
      gravity: "3.7 m/s²",
      orbitalPeriod: "88 Earth days",
      rotationPeriod: "58.6 Earth days",
      temperature: "-180 °C (Night) to 430 °C (Day)",
      atmosphere: "Extremely thin exosphere (Oxygen, Sodium, Hydrogen)",
      quickFact: "Despite being closest to the Sun, it is not the hottest planet."
    },
    narrative: {
      what: "A heavily cratered, scorched rocky world orbiting closest to the Sun, with no protective atmosphere.",
      why: "Solar winds stripped away lighter elements during formation, leaving behind a massive iron core covered in silicates.",
      physics: "Radiative equilibrium temperature dictates surface temp based on solar distance and negligible thermal trapping.",
      equation: "T_p = \\left( \\frac{L_\\odot (1 - A)}{16 \\pi \\sigma d^2} \\right)^{1/4}",
      importance: "Mercury's surface serves as a direct history record of the early solar system's crater bombardment period."
    },
    visualConfig: {
      texturePath: "/textures/mercury.jpg",
      atmosphereHaze: 0.0,
      hazeColor: "#a8a29e",
      rotationSpeed: 0.03
    }
  },
  venus: {
    id: "venus",
    type: "planet",
    position: [18, 0, 4],
    radius: 0.5,
    desiredCoverage: 0.45,
    telemetry: {
      name: "Venus",
      diameter: "12,104 km",
      mass: "4.867 × 10²⁴ kg",
      density: "5.24 g/cm³",
      gravity: "8.87 m/s²",
      orbitalPeriod: "224.7 Earth days",
      rotationPeriod: "-243 Earth days (Retrograde)",
      temperature: "462 °C (Runaway Greenhouse)",
      atmosphere: "96.5% Carbon Dioxide, 3.5% Nitrogen (Sulfuric acid clouds)",
      quickFact: "Spins backward on its axis, meaning the Sun rises in the west."
    },
    narrative: {
      what: "A runaway-greenhouse world covered in a dense, yellow-orange sulfuric acid cloud layer.",
      why: "Extreme atmospheric concentrations of carbon dioxide trap solar radiation, creating pressures 92 times greater than Earth.",
      physics: "Thermal equilibrium is heavily shifted by the high planetary albedo reflecting sunlight while trapping infrared energy.",
      equation: "T_p = \\text{Runaway Greenhouse Shift}",
      importance: "An active warning of how greenhouse gases can radically transform a once-habitable planet into a toxic furnace."
    },
    visualConfig: {
      texturePath: "/textures/venus.jpg",
      atmosphereHaze: 0.35,
      hazeColor: "#eab308",
      rotationSpeed: 0.01
    }
  },
  earth: {
    id: "earth",
    type: "planet",
    position: [26, 0, -2],
    radius: 1.3,
    desiredCoverage: 0.55,
    telemetry: {
      name: "Earth",
      diameter: "12,742 km",
      mass: "5.972 × 10²⁴ kg",
      density: "5.51 g/cm³",
      gravity: "9.81 m/s²",
      orbitalPeriod: "365.25 days",
      rotationPeriod: "24 hours",
      temperature: "-88 °C to 58 °C (15 °C average)",
      atmosphere: "78% Nitrogen, 21% Oxygen, 1% Argon/Water/CO₂",
      quickFact: "The only place in the universe known to harbor active life."
    },
    narrative: {
      what: "A twin-world system cradling liquid oceans, active continents, moving clouds, and life.",
      why: "A Mars-sized body named Theia collided with the early Earth, ejecting debris that coalesced to form the Moon.",
      physics: "Gravitational tides cause friction that slows Earth's spin and pushes the Moon 3.8 cm further away each year.",
      equation: "F_t \\approx \\frac{2 G M R}{d^3}",
      importance: "The Moon stabilizes Earth's axial tilt, keeping seasons steady and creating tide pools where early life evolved."
    },
    visualConfig: {
      texturePath: "/textures/earth_day.jpg",
      nightTexturePath: "/textures/earth_night.png",
      specularTexturePath: "/textures/earth_specular.jpg",
      cloudTexturePath: "/textures/earth_clouds.png",
      atmosphereHaze: 0.35,
      hazeColor: "#38bdf8",
      rotationSpeed: 0.03,
      hasClouds: true
    }
  },
  moon: {
    id: "moon",
    type: "moon",
    position: [30.2, 0.2, -2.0],
    radius: 0.4,
    desiredCoverage: 0.75,
    telemetry: {
      name: "The Moon",
      diameter: "3,474 km",
      mass: "7.342 × 10²² kg",
      density: "3.34 g/cm³",
      gravity: "1.62 m/s²",
      orbitalPeriod: "27.3 Earth days (Tidally locked)",
      rotationPeriod: "27.3 Earth days",
      temperature: "-130 °C to 120 °C",
      atmosphere: "Virtually none (exosphere of Helium and Neon)",
      quickFact: "Tidal forces from the Moon slow Earth's rotation by 1.5ms per century."
    },
    narrative: {
      what: "A rocky satellite showing crater fields, dark basaltic maria, and bright anorthosite highlands.",
      why: "Formed from the planetary debris of the collision between Earth and proto-planet Theia.",
      physics: "Tidal locking forces the rotational and orbital periods of the Moon to match, keeping the same side facing Earth.",
      equation: "\\omega_{rotation} = \\omega_{orbit}",
      importance: "Acts as a stabilizer of Earth's obliquity, maintaining climatic stability across millions of years."
    },
    visualConfig: {
      texturePath: "/textures/moon.jpg",
      atmosphereHaze: 0.0,
      hazeColor: "#94a3b8",
      rotationSpeed: 0.01,
      isMoon: true
    }
  },
  mars: {
    id: "mars",
    type: "planet",
    position: [36, 0, 5],
    radius: 0.35,
    desiredCoverage: 0.50,
    telemetry: {
      name: "Mars",
      diameter: "6,779 km",
      mass: "6.390 × 10²³ kg",
      density: "3.93 g/cm³",
      gravity: "3.72 m/s²",
      orbitalPeriod: "687 Earth days",
      rotationPeriod: "24.6 hours",
      temperature: "-153 °C to 20 °C (-62 °C average)",
      atmosphere: "95.3% Carbon Dioxide, 2.6% Nitrogen, 1.9% Argon",
      quickFact: "Home to Olympus Mons, the largest volcano in the Solar System (22km high)."
    },
    narrative: {
      what: "A cold desert world covered in iron oxide dust, displaying polar ice caps and massive canyon systems.",
      why: "A weak magnetic field allowed solar winds to strip the atmosphere, freezing remaining surface water into polar caps and subsurface ice.",
      physics: "Atmospheric scale height dictates thin pressure boundaries, allowing dust storms to envelop the entire planet.",
      equation: "H_s = \\frac{k T}{m g}",
      importance: "The primary target for human interplanetary exploration and the search for ancient microbial biosignatures."
    },
    visualConfig: {
      texturePath: "/textures/mars.jpg",
      atmosphereHaze: 0.15,
      hazeColor: "#ea580c",
      rotationSpeed: 0.04,
      isMars: true
    }
  },
  "asteroid-belt": {
    id: "asteroid-belt",
    type: "asteroid_belt",
    position: [45, 0, 0],
    radius: 6.5,
    desiredCoverage: 0.40,
    telemetry: {
      name: "Asteroid Belt",
      diameter: "300,000,000 km (Ring width)",
      mass: "3.0 × 10²¹ kg (Total mass)",
      density: "N/A (Sparse distribution)",
      gravity: "Extremely weak / chaotic microgravity",
      orbitalPeriod: "3.3 to 6.0 Earth years",
      rotationPeriod: "Varies by asteroid (hours to days)",
      temperature: "-108 °C to -73 °C",
      atmosphere: "None",
      quickFact: "The total mass of the asteroid belt is only 4% that of the Moon."
    },
    narrative: {
      what: "A vast ring of rocky, metallic asteroids orbiting between Mars and Jupiter.",
      why: "Jupiter's massive gravitational pull disrupted accretion in this zone, preventing these rocks from forming a planet.",
      physics: "Orbit resonances with Jupiter create clean gaps (Kirkwood gaps) in the asteroid belt distribution due to orbital perturbations.",
      equation: "T_1 / T_2 = m / n",
      importance: "These pristine chunks represent leftover construction material, revealing the composition of the early Solar System."
    },
    visualConfig: {
      texturePath: "",
      atmosphereHaze: 0,
      hazeColor: "",
      rotationSpeed: 0.05
    }
  },
  jupiter: {
    id: "jupiter",
    type: "planet",
    position: [65, 0, -5],
    radius: 3.2,
    desiredCoverage: 0.85,
    telemetry: {
      name: "Jupiter",
      diameter: "139,820 km",
      mass: "1.898 × 10²⁷ kg",
      density: "1.33 g/cm³",
      gravity: "24.79 m/s²",
      orbitalPeriod: "11.86 Earth years",
      rotationPeriod: "9.9 hours",
      temperature: "-108 °C (Average)",
      atmosphere: "89.8% Hydrogen, 10.2% Helium",
      quickFact: "Its Great Red Spot is a giant storm wider than Earth, active for 300+ years."
    },
    narrative: {
      what: "The king of gas giants, with turbulent orange-cream cloud bands and a massive Great Red Spot storm.",
      why: "Rapid 10-hour rotation shears weather systems into active latitudinal bands driven by Coriolis forces.",
      physics: "Coriolis acceleration dictates fluid flow direction relative to rotation axis, organizing atmospheric cells.",
      equation: "F_c = -2 m (\\vec{\\omega} \\times \\vec{v})",
      importance: "Jupiter acts as a gravitational shield, deflecting comets away from the inner Solar System and protecting Earth."
    },
    visualConfig: {
      texturePath: "/textures/jupiter.jpg",
      atmosphereHaze: 0.15,
      hazeColor: "#ea580c",
      rotationSpeed: 0.06,
      isJupiter: true
    }
  },
  saturn: {
    id: "saturn",
    type: "planet",
    position: [90, 0, 10],
    radius: 2.6,
    desiredCoverage: 0.85,
    telemetry: {
      name: "Saturn",
      diameter: "116,460 km",
      mass: "5.683 × 10²⁶ kg",
      density: "0.69 g/cm³",
      gravity: "10.44 m/s²",
      orbitalPeriod: "29.45 Earth years",
      rotationPeriod: "10.7 hours",
      temperature: "-139 °C (Average)",
      atmosphere: "96.3% Hydrogen, 3.2% Helium, 0.5% other gases",
      quickFact: "Its rings are not solid; they are composed of billions of ice particles."
    },
    narrative: {
      what: "A gas giant wrapped in concentric rings of translucent ice particles, rotating with high wind bands.",
      why: "Tidal forces pulled an icy moon inside Saturn's Roche Limit, disintegrating it into flat orbital ring structures.",
      physics: "Roche Limit boundary dictates the radius within which gravitational tidal forces tear apart a satellite.",
      equation: "d_R \\approx 2.44 R_p \\left( \\frac{\\rho_p}{\\rho_m} \\right)^{1/3}",
      importance: "Serves as a natural cosmic laboratory for understanding planetary ring mechanics and accretion dynamics."
    },
    visualConfig: {
      texturePath: "/textures/saturn.jpg",
      atmosphereHaze: 0.12,
      hazeColor: "#fbbf24",
      rotationSpeed: 0.05
    }
  },
  uranus: {
    id: "uranus",
    type: "planet",
    position: [125, 0, -15],
    radius: 1.45,
    desiredCoverage: 0.55,
    telemetry: {
      name: "Uranus",
      diameter: "50,724 km",
      mass: "8.681 × 10²⁵ kg",
      density: "1.27 g/cm³",
      gravity: "8.69 m/s²",
      orbitalPeriod: "84.01 Earth years",
      rotationPeriod: "-17.2 hours (Retrograde)",
      temperature: "-197 °C (Coldest planetary atmosphere)",
      atmosphere: "82.5% Hydrogen, 15.2% Helium, 2.3% Methane",
      quickFact: "Rotates on its side (97.8° tilt), likely due to a cosmic collision."
    },
    narrative: {
      what: "A smooth, cyan ice giant orbiting horizontally on its side with subtle atmospheric bands.",
      why: "Methane gas absorbs red light and scatters cyan/blue wavelengths, creating its aquamarine color.",
      physics: "Rayleigh scattering intensity is inversely proportional to the fourth power of the wavelength of light.",
      equation: "I(\\lambda) \\propto \\lambda^{-4}",
      importance: "Reveals how massive ancient collisions could tilt entire planetary systems 98 degrees on their sides."
    },
    visualConfig: {
      texturePath: "/textures/uranus.jpg",
      atmosphereHaze: 0.25,
      hazeColor: "#60a5fa",
      rotationSpeed: -0.03
    }
  },
  neptune: {
    id: "neptune",
    type: "planet",
    position: [160, 0, 5],
    radius: 1.45,
    desiredCoverage: 0.55,
    telemetry: {
      name: "Neptune",
      diameter: "49,244 km",
      mass: "1.024 × 10²⁶ kg",
      density: "1.64 g/cm³",
      gravity: "11.15 m/s²",
      orbitalPeriod: "164.8 Earth years",
      rotationPeriod: "16.1 hours",
      temperature: "-201 °C (Average)",
      atmosphere: "80.0% Hydrogen, 19.0% Helium, 1.5% Methane",
      quickFact: "Experiences supersonic winds reaching speeds of up to 2,100 km/h."
    },
    narrative: {
      what: "A deep blue ice giant showing dark storm spots and wispy white high-altitude clouds.",
      why: "Internal heat emissions drive convection cell dynamics that generate supersonic planetary winds.",
      physics: "Atmospheric scattering filters light, while strong heat signatures produce massive dark storms.",
      equation: "v_{wind} \\approx 2,100 \\text{ km/h}",
      importance: "Demonstrates that active storm dynamics can flourish at the extreme outer edges of solar systems."
    },
    visualConfig: {
      texturePath: "/textures/neptune.jpg",
      atmosphereHaze: 0.3,
      hazeColor: "#3b82f6",
      rotationSpeed: 0.03,
      isNeptune: true
    }
  },
  gravity: {
    id: "gravity",
    type: "space_system",
    position: [65, -2.5, -5],
    radius: 10.0,
    desiredCoverage: 0.60,
    telemetry: {
      name: "Spacetime Fabric",
      diameter: "Infinite Curvature",
      mass: "Equivalent to focal bodies",
      density: "N/A (Geometric coordinate mesh)",
      gravity: "Einsteinian gravitational fields",
      orbitalPeriod: "Geodesic dependent",
      rotationPeriod: "Frame-dragging metric dependent",
      temperature: "N/A",
      atmosphere: "Vacuum",
      quickFact: "Mass curves the coordinate fabric of space, dictating the orbits of all planets."
    },
    narrative: {
      what: "A glowing coordinate grid representing spacetime, warping and bending under the weight of massive planets.",
      why: "Mass tells spacetime how to curve, and curved spacetime tells mass how to move.",
      physics: "Newtonian gravity explains orbits as mutual attractive forces, while General Relativity explains them as straight paths through bent space.",
      equation: "F_g = G \\frac{m_1 m_2}{r^2}",
      importance: "Gravity is the fundamental architect of the universe, holding planets in orbit and keeping stars grouped in galaxies."
    },
    visualConfig: {
      texturePath: "",
      atmosphereHaze: 0,
      hazeColor: "",
      rotationSpeed: 0
    }
  },
  "solar-eclipse": {
    id: "solar-eclipse",
    type: "space_system",
    position: [0, 0, 0], // Sun focus center
    radius: 3.2,
    desiredCoverage: 0.70,
    telemetry: {
      name: "Solar Totality",
      diameter: "1,392,700 km (Sun core)",
      mass: "1.989 × 10³⁰ kg",
      density: "1.41 g/cm³",
      gravity: "274.0 m/s²",
      orbitalPeriod: "N/A",
      rotationPeriod: "25–35 Earth days",
      temperature: "Totality atmospheric drop: ~5-10 °C on Earth",
      atmosphere: "Blocked Photosphere (Corona emission active)",
      quickFact: "The Moon is 400x smaller than the Sun but 400x closer, resulting in matching angular size."
    },
    narrative: {
      what: "The Moon alignment directly between Earth and the Sun, casting a narrow shadow that darkens the planet and reveals the corona.",
      why: "A cosmic coincidence: the Sun is 400x larger than the Moon, but also 400x further away, making them appear identical in size.",
      physics: "During totality, the bright photosphere is blocked, allowing the fainter, superheated outer coronal gas to emit visible light.",
      equation: "\\theta = \\frac{D}{d}",
      importance: "Allows scientists to study the solar corona's solar winds and magnetic fields, which create geomagnetic storms on Earth."
    },
    visualConfig: {
      texturePath: "",
      atmosphereHaze: 0.8,
      hazeColor: "#fef08a",
      rotationSpeed: 0
    }
  },
  "lunar-eclipse": {
    id: "lunar-eclipse",
    type: "moon",
    position: [26.0, 0.05, -4.0], // Moon center
    radius: 0.4,
    desiredCoverage: 0.75,
    telemetry: {
      name: "Blood Moon",
      diameter: "3,474 km",
      mass: "7.342 × 10²² kg",
      density: "3.34 g/cm³",
      gravity: "1.62 m/s²",
      orbitalPeriod: "27.3 Earth days",
      rotationPeriod: "27.3 Earth days",
      temperature: "Drops by ~100 °C as direct sun ends",
      atmosphere: "Umbra shadow refraction zone",
      quickFact: "Rayleigh scattering leaves only red wavelengths to filter through Earth's atmosphere."
    },
    narrative: {
      what: "Earth aligned between the Sun and the Moon, projecting a reddish shadow (umbra) across the lunar surface.",
      why: "The Moon enters Earth's shadow. The red color is light that passed through Earth's atmosphere around its rim.",
      physics: "Rayleigh scattering filters out blue/green wavelengths in Earth's atmosphere, leaving only red/orange wavelengths to bend and illuminate the Moon.",
      equation: "\\sigma_R = \\frac{8\\pi^3(n^2-1)^2}{3 N \\lambda^4}",
      importance: "Eclipses proved to early humans that Earth is a sphere, as its shadow cast on the Moon is always curved."
    },
    visualConfig: {
      texturePath: "/textures/moon.jpg",
      atmosphereHaze: 0.35,
      hazeColor: "#dc2626",
      rotationSpeed: 0.01,
      isMoon: true
    }
  },
  comet: {
    id: "comet",
    type: "comet",
    position: [38, 4.0, 8.0],
    radius: 0.12,
    desiredCoverage: 0.40,
    telemetry: {
      name: "Comet Halley Class",
      diameter: "11 km (Nucleus)",
      mass: "2.2 × 10¹⁴ kg",
      density: "0.6 g/cm³ (Very porous ice)",
      gravity: "0.002 m/s²",
      orbitalPeriod: "75–76 years (Highly eccentric ellipse)",
      rotationPeriod: "52 hours",
      temperature: "-220 °C (Aphelion) to 40 °C (Sublimation at Perihelion)",
      atmosphere: "Transient coma of H₂O, CO, and organic dust gases",
      quickFact: "Comets possess two distinct tails: a straight blue ion tail and a curved white dust tail."
    },
    narrative: {
      what: "A dirty snowball sublimating as it nears the Sun, growing a blue gas/ion tail and a curved white dust tail.",
      why: "Solar radiation heats the comet's icy core, vaporizing volatiles and releasing dust into space.",
      physics: "Solar wind pushes ionized gases directly away from the Sun (ion tail), while solar radiation pressure pushes dust back along its orbit.",
      equation: "F_{rad} = \\frac{L_\\odot A}{4 \\pi c d^2}",
      importance: "Comets delivered water and prebiotic organic molecules to early Earth, seeding the planet with the ingredients for life."
    },
    visualConfig: {
      texturePath: "/textures/moon.jpg",
      atmosphereHaze: 0.4,
      hazeColor: "#38bdf8",
      rotationSpeed: 0.3
    }
  },
  "leaving-home": {
    id: "leaving-home",
    type: "space_system",
    position: [0, 0, 0],
    radius: 120.0,
    desiredCoverage: 0.90,
    telemetry: {
      name: "Heliopause Boundary",
      diameter: "36,000,000,000 km (Heliopause distance)",
      mass: "1.99 × 10³⁰ kg (Total System Mass)",
      density: "N/A",
      gravity: "Fades into interstellar background field",
      orbitalPeriod: "N/A",
      rotationPeriod: "N/A",
      temperature: "-270.4 °C (Cosmic Background Average)",
      atmosphere: "Interstellar Medium boundary",
      quickFact: "Voyager 1 crossed this boundary in 2012, entering interstellar space."
    },
    narrative: {
      what: "The Solar System shrinking into a single point of light, surrounded by vast, cold, interstellar vacuum.",
      why: "As the distance from the Sun increases, its gravitational influence weakens, and the heliosphere meets the interstellar medium.",
      physics: "The heliopause is where the solar wind's pressure equals the opposing pressure of the interstellar wind.",
      equation: "P_{solar} = P_{interstellar}",
      importance: "Highlights how small and fragile our home is, floating in a vast, cold interstellar expanse."
    },
    visualConfig: {
      texturePath: "",
      atmosphereHaze: 0,
      hazeColor: "",
      rotationSpeed: 0
    }
  },
  "milky-way": {
    id: "milky-way",
    type: "galaxy",
    position: [500, 500, 500],
    radius: 100.0,
    desiredCoverage: 1.00,
    telemetry: {
      name: "Milky Way Galaxy",
      diameter: "100,000 light-years",
      mass: "1.5 × 10¹² Solar Masses",
      density: "N/A (Average 1 atom/cm³)",
      gravity: "Rotational dark matter halo dominated",
      orbitalPeriod: "230M years (Solar circle orbit)",
      rotationPeriod: "Differential spin (spiral arms profile)",
      temperature: "-270 °C (average space) / Millions of °C (cores)",
      atmosphere: "Interstellar gas, cold molecular clouds, dust lanes",
      quickFact: "The Solar System is located on the inner edge of the Orion Arm."
    },
    narrative: {
      what: "The massive spiral galaxy in which our Solar System resides, revolving around the central black hole Sagittarius A*.",
      why: "Gravitational attraction holds billions of star systems together, forming spiral arms around a dense galactic core.",
      physics: "Galactic rotation curves led to the discovery of dark matter, as outer stars revolve much faster than visible mass predicts.",
      equation: "v(r) = \\sqrt{\\frac{G(M_b(r) + M_d(r) + M_h(r))}{r}}",
      importance: "The Solar System orbits the galactic center at 828,000 km/h, taking 230 million years to complete a single revolution."
    },
    visualConfig: {
      texturePath: "",
      atmosphereHaze: 0,
      hazeColor: "",
      rotationSpeed: 0.02
    }
  },
  "cosmic-scale": {
    id: "cosmic-scale",
    type: "cosmic_web",
    position: [1800, 1800, 1800],
    radius: 250.0,
    desiredCoverage: 1.00,
    telemetry: {
      name: "The Cosmic Web",
      diameter: "93,000,000,000 light-years (Observable Universe)",
      mass: "10⁵³ kg (Observable mass)",
      density: "9.9 × 10⁻³⁰ g/cm³",
      gravity: "Hubble cosmic expansion metric",
      orbitalPeriod: "N/A",
      rotationPeriod: "N/A",
      temperature: "-270.4 °C (CMB radiation temperature)",
      atmosphere: "Galactic superclusters and massive voids",
      quickFact: "On the cosmic scale, galaxies act as dust particles grouped along dark matter threads."
    },
    narrative: {
      what: "The filamentary network of dark matter and galaxies that makes up the large-scale structure of the observable universe.",
      why: "Quantum fluctuations in the early universe grew under gravity into dense clusters of galaxies, separated by immense cosmic voids.",
      physics: "Hubble's law describes the expansion of the universe, where distant galaxies recede from us at speeds proportional to their distance.",
      equation: "v = H_0 d",
      importance: "On this scale, our entire Solar System is less than a subatomic pixel in an endless web of cosmic fire."
    },
    visualConfig: {
      texturePath: "",
      atmosphereHaze: 0,
      hazeColor: "",
      rotationSpeed: 0
    }
  }
};
