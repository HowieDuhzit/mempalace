export const CAMERA_PRESETS = [
  {
    key: "overview",
    label: "Overview",
    description: "Balanced district view",
    position: [0, 14, 22],
    target: [0, 0, 0],
  },
  {
    key: "orbital",
    label: "Orbital",
    description: "High cinematic orbit",
    position: [18, 18, 18],
    target: [0, 2, 0],
  },
  {
    key: "district",
    label: "District",
    description: "Street-level skyline",
    position: [7, 6.5, 10],
    target: [0, 3, 0],
  },
  {
    key: "zenith",
    label: "Zenith",
    description: "Top-down topology",
    position: [0, 28, 0.01],
    target: [0, 0, 0],
  },
];

export const THEME_PRESETS = {
  midnight: {
    label: "Midnight",
    palette: {
      background: "#050816",
      fog: "#081325",
      ambient: "#dbeafe",
      keyLight: "#f8fbff",
      fillLight: "#67e8f9",
      accentLight: "#c084fc",
      gridMajor: "#12314d",
      gridMinor: "#0a1d2f",
      stars: "#d9f3ff",
      wingHalo: "#8be9fd",
      tunnel: "#67e8f9",
      tunnelPulse: "#fef3c7",
      selection: "#f8fafc",
    },
    ui: {
      shellClass: "theme-midnight",
      mood: "Nocturnal archive city",
    },
  },
  aurora: {
    label: "Aurora",
    palette: {
      background: "#041019",
      fog: "#092437",
      ambient: "#f3f4f6",
      keyLight: "#eff6ff",
      fillLight: "#5eead4",
      accentLight: "#f472b6",
      gridMajor: "#1d4f59",
      gridMinor: "#12323d",
      stars: "#f0fdfa",
      wingHalo: "#99f6e4",
      tunnel: "#f0abfc",
      tunnelPulse: "#fde68a",
      selection: "#ffffff",
    },
    ui: {
      shellClass: "theme-aurora",
      mood: "Prismatic signal haze",
    },
  },
  solaris: {
    label: "Solaris",
    palette: {
      background: "#120b07",
      fog: "#24120d",
      ambient: "#fff7ed",
      keyLight: "#fffbeb",
      fillLight: "#fb923c",
      accentLight: "#f59e0b",
      gridMajor: "#5b3416",
      gridMinor: "#34190f",
      stars: "#fff7ed",
      wingHalo: "#fdba74",
      tunnel: "#fb923c",
      tunnelPulse: "#ffedd5",
      selection: "#fff7ed",
    },
    ui: {
      shellClass: "theme-solaris",
      mood: "Amber control room",
    },
  },
};

export const DEFAULT_THEME = "midnight";
export const DEFAULT_CAMERA_PRESET = "overview";

export const DEFAULT_SCENE_CONTROLS = {
  bloomEnabled: true,
  bloomStrength: 1.15,
  bloomRadius: 0.58,
  bloomThreshold: 0.22,
  filmEnabled: true,
  filmNoise: 0.18,
  filmScanlines: 0.32,
  rgbShiftEnabled: false,
  rgbShiftAmount: 0.0008,
  vignetteEnabled: true,
  vignetteOffset: 1.08,
  vignetteDarkness: 1.32,
  fogFar: 60,
  starsCount: 2400,
  starsSpeed: 0.4,
  pulseSpeed: 1.15,
  pulseIntensity: 1.0,
  tunnelEnabled: true,
  tunnelPulseSpeed: 0.7,
  tunnelThickness: 0.032,
  tunnelOpacity: 0.55,
};

export const SCENE_CONTROL_GROUPS = [
  {
    title: "Post FX",
    controls: [
      { key: "bloomEnabled", label: "Bloom", type: "toggle" },
      { key: "bloomStrength", label: "Strength", type: "range", min: 0, max: 2.5, step: 0.01 },
      { key: "bloomRadius", label: "Radius", type: "range", min: 0, max: 1, step: 0.01 },
      { key: "bloomThreshold", label: "Threshold", type: "range", min: 0, max: 1, step: 0.01 },
      { key: "filmEnabled", label: "Film Grain", type: "toggle" },
      { key: "filmNoise", label: "Noise", type: "range", min: 0, max: 1, step: 0.01 },
      { key: "filmScanlines", label: "Scanlines", type: "range", min: 0, max: 1, step: 0.01 },
      { key: "rgbShiftEnabled", label: "Chromatic Shift", type: "toggle" },
      { key: "rgbShiftAmount", label: "Shift Amount", type: "range", min: 0, max: 0.01, step: 0.0001 },
      { key: "vignetteEnabled", label: "Vignette", type: "toggle" },
      { key: "vignetteOffset", label: "Offset", type: "range", min: 0.5, max: 2, step: 0.01 },
      { key: "vignetteDarkness", label: "Darkness", type: "range", min: 0, max: 2.5, step: 0.01 },
    ],
  },
  {
    title: "Atmosphere",
    controls: [
      { key: "fogFar", label: "Fog Distance", type: "range", min: 24, max: 90, step: 1 },
      { key: "starsCount", label: "Star Density", type: "range", min: 200, max: 6000, step: 100 },
      { key: "starsSpeed", label: "Star Drift", type: "range", min: 0, max: 2, step: 0.01 },
    ],
  },
  {
    title: "Windows",
    controls: [
      { key: "pulseSpeed", label: "Pulse Speed", type: "range", min: 0, max: 3, step: 0.01 },
      { key: "pulseIntensity", label: "Pulse Intensity", type: "range", min: 0, max: 2, step: 0.01 },
    ],
  },
  {
    title: "Tunnels",
    controls: [
      { key: "tunnelEnabled", label: "Tunnel Trails", type: "toggle" },
      { key: "tunnelPulseSpeed", label: "Pulse Speed", type: "range", min: 0, max: 2, step: 0.01 },
      { key: "tunnelThickness", label: "Thickness", type: "range", min: 0.01, max: 0.12, step: 0.002 },
      { key: "tunnelOpacity", label: "Opacity", type: "range", min: 0.05, max: 1, step: 0.01 },
    ],
  },
];
