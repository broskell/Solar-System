export interface CelestialBodyData {
  id: string;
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

export const astronomyData: Record<string, CelestialBodyData> = {
  sun: {
    id: "sun",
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
  mercury: {
    id: "mercury",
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
  venus: {
    id: "venus",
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
  earth: {
    id: "earth",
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
  moon: {
    id: "moon",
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
  mars: {
    id: "mars",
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
  jupiter: {
    id: "jupiter",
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
  saturn: {
    id: "saturn",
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
  uranus: {
    id: "uranus",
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
  neptune: {
    id: "neptune",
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
  blackhole: {
    id: "blackhole",
    name: "Sagittarius A*",
    diameter: "44,000,000 km (Event Horizon)",
    mass: "8.200 × 10³⁶ kg (4.1M Suns)",
    density: "Infinite Singularity",
    gravity: "Relativistic (Event Horizon)",
    orbitalPeriod: "N/A (Galactic core anchor)",
    rotationPeriod: "Spin parameter: ~0.5",
    temperature: "Millions of °C (Accretion disk plasma)",
    atmosphere: "Superheated hydrogen/helium plasma accretion flow",
    quickFact: "The supermassive black hole nesting at the center of the Milky Way."
  }
};
