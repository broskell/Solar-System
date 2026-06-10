export interface Chapter {
  id: string;
  title: string;
  subtitle: string;
  progressStart: number; // 0.0 -> 1.0 on scroll timeline
  progressEnd: number;
  targetObjectId: string; // References id in celestialObjects
  discoveryEvent: string;
}

export const chapters: Chapter[] = [
  {
    id: "birth",
    title: "Birth of the Solar System",
    subtitle: "A journey through 4.6 billion years of cosmic history",
    progressStart: 0.0,
    progressEnd: 0.05,
    targetObjectId: "nebula",
    discoveryEvent: "Witnessed the Solar Accretion Disk"
  },
  {
    id: "sun",
    title: "The Sun",
    subtitle: "Our local star, a raging sphere of hot plasma",
    progressStart: 0.05,
    progressEnd: 0.10,
    targetObjectId: "sun",
    discoveryEvent: "Inspected the Sun's Coronal Loops"
  },
  {
    id: "mercury",
    title: "Mercury",
    subtitle: "The scorched rocky planet closest to the Sun",
    progressStart: 0.10,
    progressEnd: 0.15,
    targetObjectId: "mercury",
    discoveryEvent: "Entered Mercury Orbit"
  },
  {
    id: "venus",
    title: "Venus",
    subtitle: "A greenhouse hell covered in sulfuric acid clouds",
    progressStart: 0.15,
    progressEnd: 0.20,
    targetObjectId: "venus",
    discoveryEvent: "Entered Venus' Sulfuric Haze"
  },
  {
    id: "earth",
    title: "Earth",
    subtitle: "Our home planet, cradling liquid water and life",
    progressStart: 0.20,
    progressEnd: 0.25,
    targetObjectId: "earth",
    discoveryEvent: "Reached Earth Orbit"
  },
  {
    id: "moon",
    title: "The Moon",
    subtitle: "Earth's tidally locked companion in the dark",
    progressStart: 0.25,
    progressEnd: 0.30,
    targetObjectId: "moon",
    discoveryEvent: "Analyzed Earth-Moon Gravitational Tidal Forces"
  },
  {
    id: "mars",
    title: "Mars",
    subtitle: "The rusty desert planet with polar ice caps",
    progressStart: 0.30,
    progressEnd: 0.35,
    targetObjectId: "mars",
    discoveryEvent: "Swept Mars' Valles Marineris"
  },
  {
    id: "asteroid-belt",
    title: "The Asteroid Belt",
    subtitle: "Millions of flying metallic rocks, frozen in time",
    progressStart: 0.35,
    progressEnd: 0.40,
    targetObjectId: "asteroid-belt",
    discoveryEvent: "Navigated the Asteroid Belt"
  },
  {
    id: "jupiter",
    title: "Jupiter",
    subtitle: "The king of gas giants with the Great Red Spot",
    progressStart: 0.40,
    progressEnd: 0.45,
    targetObjectId: "jupiter",
    discoveryEvent: "Passed Jupiter's Great Red Spot"
  },
  {
    id: "saturn",
    title: "Saturn",
    subtitle: "The jewel of the solar system, crowned in rings",
    progressStart: 0.45,
    progressEnd: 0.50,
    targetObjectId: "saturn",
    discoveryEvent: "Observed Saturn's Translucent Rings"
  },
  {
    id: "uranus",
    title: "Uranus",
    subtitle: "The tilted ice giant orbiting sideways",
    progressStart: 0.50,
    progressEnd: 0.55,
    targetObjectId: "uranus",
    discoveryEvent: "Observed Uranus' Side Spin"
  },
  {
    id: "neptune",
    title: "Neptune",
    subtitle: "The windy ice giant, whipped by supersonic storms",
    progressStart: 0.55,
    progressEnd: 0.60,
    targetObjectId: "neptune",
    discoveryEvent: "Passed Neptune's Supersonic Wind Band"
  },
  {
    id: "gravity",
    title: "Gravity & Spacetime",
    subtitle: "The invisible fabric guiding cosmic orbits",
    progressStart: 0.60,
    progressEnd: 0.65,
    targetObjectId: "gravity",
    discoveryEvent: "Visualized Spacetime Gravity Wells"
  },
  {
    id: "solar-eclipse",
    title: "Solar Eclipse",
    subtitle: "The day the sky goes dark",
    progressStart: 0.65,
    progressEnd: 0.70,
    targetObjectId: "solar-eclipse",
    discoveryEvent: "Observed Solar Totality & Corona"
  },
  {
    id: "lunar-eclipse",
    title: "Lunar Eclipse",
    subtitle: "The Moon painted in shadow and light",
    progressStart: 0.70,
    progressEnd: 0.75,
    targetObjectId: "lunar-eclipse",
    discoveryEvent: "Observed Earth's Red Shadow (Lunar Eclipse)"
  },
  {
    id: "comets",
    title: "Comets",
    subtitle: "Icy travelers from the outer dark",
    progressStart: 0.75,
    progressEnd: 0.80,
    targetObjectId: "comet",
    discoveryEvent: "Flew Alongside a Sublimating Comet"
  },
  {
    id: "leaving-home",
    title: "Leaving Home",
    subtitle: "The boundary where the solar wind dies",
    progressStart: 0.80,
    progressEnd: 0.85,
    targetObjectId: "leaving-home",
    discoveryEvent: "Traveled Beyond the Heliopause"
  },
  {
    id: "milky-way",
    title: "The Milky Way",
    subtitle: "Our cosmic home, a city of 100 billion stars",
    progressStart: 0.85,
    progressEnd: 0.92,
    targetObjectId: "milky-way",
    discoveryEvent: "Revealed Sagittarius A* & Spiral Arms"
  },
  {
    id: "cosmic-scale",
    title: "The Cosmic Web",
    subtitle: "We are made of star stuff",
    progressStart: 0.92,
    progressEnd: 1.0,
    targetObjectId: "cosmic-scale",
    discoveryEvent: "Unlocked the Cosmic Web View"
  }
];
