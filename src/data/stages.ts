export interface StageMeta {
  id: number;
  key: string;
  label: string;
  shortLabel: string;
  thoughtQuote: string;
  mentalImageCaption: string;
  stateDescriptor: string;
  bpm: number;
  fixationPct: number;
}

export interface RigParams {
  headTilt: number;
  headOffsetX: number;
  headOffsetY: number;
  browInnerY: number;
  browOuterY: number;
  browArch: number;
  eyeOpen: number;
  upperLidAngle: number;
  lowerLidRaise: number;
  pupilScale: number;
  eyeHighlightOpacity: number;
  heartHighlight: number;
  spiralRing: number;
  irisGlow: number;
  mouthCurve: number;
  mouthOpen: number;
  mouthWavy: number;
  mouthWidth: number;
  blushOpacity: number;
  sickTint: number;
  foreheadShadow: number;
  darkEyeBags: number;
  sweatOpacity: number;
  tremble: number;
  breathRate: number;
  blinkIntervalMs: number;
  bpm: number;
  // Hand blend weights (sum normalized or individual pose strengths)
  handRecoil: number;
  handRelaxed: number;
  handChin: number;
  handHeart: number;
  handCheeks: number;
  handPeek: number;
  handKnifeSilhouette: number;
  // Colors (RGB tuples)
  bgTop: [number, number, number];
  bgBottom: [number, number, number];
  stageSurface: [number, number, number];
  accent: [number, number, number];
  irisColor: [number, number, number];
  thoughtBg: [number, number, number];
  thoughtStroke: [number, number, number];
  manFill: [number, number, number];
  isDarkBackdrop: number; // 0 = light, 1 = dark
}

export const STAGES: StageMeta[] = [
  {
    id: 0,
    key: 'disgust',
    label: 'Disgust',
    shortLabel: 'Disgust',
    thoughtQuote: 'Ugh, don’t even look this way. Just thinking about him makes my stomach turn.',
    mentalImageCaption: 'Repelled · Mental Static & Stink Lines',
    stateDescriptor: 'Strong Aversion',
    bpm: 78,
    fixationPct: 0,
  },
  {
    id: 1,
    key: 'neutral',
    label: 'Neutral',
    shortLabel: 'Neutral',
    thoughtQuote: 'He’s just some guy passing through the hallway. Nothing worth remembering.',
    mentalImageCaption: 'Unremarkable · Blank Outline',
    stateDescriptor: 'Zero Attachment',
    bpm: 66,
    fixationPct: 14,
  },
  {
    id: 2,
    key: 'ok',
    label: 'Ok',
    shortLabel: 'Ok',
    thoughtQuote: 'Actually, he’s kind of polite when he speaks. Not bad at all.',
    mentalImageCaption: 'Mildly Pleasant · Soft Silhouette',
    stateDescriptor: 'Casual Approval',
    bpm: 72,
    fixationPct: 28,
  },
  {
    id: 3,
    key: 'alright',
    label: 'Alright',
    shortLabel: 'Alright',
    thoughtQuote: 'Wait—his laugh really is nice. I caught myself hoping he’d sit nearby.',
    mentalImageCaption: 'Warming Up · Golden Rim Light',
    stateDescriptor: 'Growing Fondness',
    bpm: 84,
    fixationPct: 43,
  },
  {
    id: 4,
    key: 'love',
    label: 'Love',
    shortLabel: 'Love',
    thoughtQuote: 'Everything brightens the second he walks in. I can’t stop smiling about him.',
    mentalImageCaption: 'Smitten · Radiant Petals & Hearts',
    stateDescriptor: 'Deep Affection',
    bpm: 102,
    fixationPct: 60,
  },
  {
    id: 5,
    key: 'love-sick',
    label: 'Love Sick',
    shortLabel: 'Love Sick',
    thoughtQuote: 'My chest feels dizzy and tight. Why hasn’t he texted back? Every minute hurts.',
    mentalImageCaption: 'Feverish Longing · Swirling Pulse',
    stateDescriptor: 'Lovesick Ache',
    bpm: 124,
    fixationPct: 76,
  },
  {
    id: 6,
    key: 'obsession',
    label: 'Obsession',
    shortLabel: 'Obsession',
    thoughtQuote: 'I memorized every route he takes. Every photo, every glance belongs on my wall.',
    mentalImageCaption: 'Fixated · Red Threads & Watchful Gaze',
    stateDescriptor: 'All-Consuming Focus',
    bpm: 142,
    fixationPct: 90,
  },
  {
    id: 7,
    key: 'killer-obsessed',
    label: 'Obsessed Killer Obsessed',
    shortLabel: 'Killer Obsessed',
    thoughtQuote: 'He’s mine. Only mine. Nobody else gets to breathe near him ever again.',
    mentalImageCaption: 'Total Possession · Shattered Glass & Crimson',
    stateDescriptor: 'Unhinged Fixation',
    bpm: 168,
    fixationPct: 100,
  },
];

const STAGE_RIGS: RigParams[] = [
  // 0: Disgust
  {
    headTilt: -10,
    headOffsetX: -12,
    headOffsetY: 4,
    browInnerY: 8,
    browOuterY: -5,
    browArch: -4,
    eyeOpen: 0.56,
    upperLidAngle: 14,
    lowerLidRaise: 8,
    pupilScale: 0.55,
    eyeHighlightOpacity: 0.4,
    heartHighlight: 0,
    spiralRing: 0,
    irisGlow: 0,
    mouthCurve: -14,
    mouthOpen: 0.12,
    mouthWavy: 0.95,
    mouthWidth: 0.85,
    blushOpacity: 0,
    sickTint: 0.85,
    foreheadShadow: 0.15,
    darkEyeBags: 0.1,
    sweatOpacity: 0.35,
    tremble: 0.1,
    breathRate: 1.1,
    blinkIntervalMs: 3200,
    bpm: 78,
    handRecoil: 1,
    handRelaxed: 0,
    handChin: 0,
    handHeart: 0,
    handCheeks: 0,
    handPeek: 0,
    handKnifeSilhouette: 0,
    bgTop: [226, 232, 218],
    bgBottom: [204, 214, 195],
    stageSurface: [242, 245, 237],
    accent: [95, 118, 62],
    irisColor: [84, 102, 88],
    thoughtBg: [237, 242, 228],
    thoughtStroke: [120, 138, 92],
    manFill: [126, 138, 112],
    isDarkBackdrop: 0,
  },
  // 1: Neutral
  {
    headTilt: 0,
    headOffsetX: 0,
    headOffsetY: 0,
    browInnerY: 0,
    browOuterY: 0,
    browArch: 1,
    eyeOpen: 0.92,
    upperLidAngle: 0,
    lowerLidRaise: 0,
    pupilScale: 0.88,
    eyeHighlightOpacity: 0.78,
    heartHighlight: 0,
    spiralRing: 0,
    irisGlow: 0,
    mouthCurve: 0,
    mouthOpen: 0,
    mouthWavy: 0,
    mouthWidth: 0.88,
    blushOpacity: 0,
    sickTint: 0,
    foreheadShadow: 0,
    darkEyeBags: 0,
    sweatOpacity: 0,
    tremble: 0,
    breathRate: 0.9,
    blinkIntervalMs: 3800,
    bpm: 66,
    handRecoil: 0,
    handRelaxed: 1,
    handChin: 0,
    handHeart: 0,
    handCheeks: 0,
    handPeek: 0,
    handKnifeSilhouette: 0,
    bgTop: [241, 244, 248],
    bgBottom: [226, 232, 240],
    stageSurface: [250, 251, 253],
    accent: [71, 85, 105],
    irisColor: [78, 96, 128],
    thoughtBg: [248, 250, 252],
    thoughtStroke: [148, 163, 184],
    manFill: [148, 163, 184],
    isDarkBackdrop: 0,
  },
  // 2: Ok
  {
    headTilt: 3,
    headOffsetX: 2,
    headOffsetY: 0,
    browInnerY: -2,
    browOuterY: -1,
    browArch: 3,
    eyeOpen: 0.98,
    upperLidAngle: -2,
    lowerLidRaise: 1.5,
    pupilScale: 0.95,
    eyeHighlightOpacity: 0.88,
    heartHighlight: 0,
    spiralRing: 0,
    irisGlow: 0.05,
    mouthCurve: 6,
    mouthOpen: 0,
    mouthWavy: 0,
    mouthWidth: 0.95,
    blushOpacity: 0.12,
    sickTint: 0,
    foreheadShadow: 0,
    darkEyeBags: 0,
    sweatOpacity: 0,
    tremble: 0,
    breathRate: 0.95,
    blinkIntervalMs: 3600,
    bpm: 72,
    handRecoil: 0,
    handRelaxed: 0.25,
    handChin: 0.75,
    handHeart: 0,
    handCheeks: 0,
    handPeek: 0,
    handKnifeSilhouette: 0,
    bgTop: [238, 245, 247],
    bgBottom: [221, 235, 240],
    stageSurface: [247, 251, 252],
    accent: [45, 125, 140],
    irisColor: [72, 112, 145],
    thoughtBg: [245, 251, 252],
    thoughtStroke: [110, 165, 180],
    manFill: [108, 148, 166],
    isDarkBackdrop: 0,
  },
  // 3: Alright
  {
    headTilt: 6,
    headOffsetX: 4,
    headOffsetY: -1,
    browInnerY: -4,
    browOuterY: -2,
    browArch: 5,
    eyeOpen: 1.04,
    upperLidAngle: -4,
    lowerLidRaise: 3,
    pupilScale: 1.05,
    eyeHighlightOpacity: 0.96,
    heartHighlight: 0.1,
    spiralRing: 0,
    irisGlow: 0.15,
    mouthCurve: 11,
    mouthOpen: 0.08,
    mouthWavy: 0,
    mouthWidth: 1.0,
    blushOpacity: 0.35,
    sickTint: 0,
    foreheadShadow: 0,
    darkEyeBags: 0,
    sweatOpacity: 0,
    tremble: 0,
    breathRate: 1.05,
    blinkIntervalMs: 3400,
    bpm: 84,
    handRecoil: 0,
    handRelaxed: 0,
    handChin: 0.7,
    handHeart: 0.3,
    handCheeks: 0,
    handPeek: 0,
    handKnifeSilhouette: 0,
    bgTop: [253, 245, 238],
    bgBottom: [249, 231, 217],
    stageSurface: [255, 250, 246],
    accent: [217, 119, 68],
    irisColor: [115, 92, 148],
    thoughtBg: [255, 249, 242],
    thoughtStroke: [224, 158, 115],
    manFill: [185, 125, 96],
    isDarkBackdrop: 0,
  },
  // 4: Love
  {
    headTilt: 8,
    headOffsetX: 6,
    headOffsetY: -2,
    browInnerY: -6,
    browOuterY: -2,
    browArch: 8,
    eyeOpen: 1.12,
    upperLidAngle: -5,
    lowerLidRaise: 4.5,
    pupilScale: 1.24,
    eyeHighlightOpacity: 1.0,
    heartHighlight: 0.75,
    spiralRing: 0,
    irisGlow: 0.45,
    mouthCurve: 16,
    mouthOpen: 0.22,
    mouthWavy: 0,
    mouthWidth: 1.08,
    blushOpacity: 0.78,
    sickTint: 0,
    foreheadShadow: 0,
    darkEyeBags: 0,
    sweatOpacity: 0,
    tremble: 0.05,
    breathRate: 1.25,
    blinkIntervalMs: 3100,
    bpm: 102,
    handRecoil: 0,
    handRelaxed: 0,
    handChin: 0,
    handHeart: 1,
    handCheeks: 0,
    handPeek: 0,
    handKnifeSilhouette: 0,
    bgTop: [255, 236, 242],
    bgBottom: [252, 209, 224],
    stageSurface: [255, 245, 248],
    accent: [225, 65, 115],
    irisColor: [186, 72, 130],
    thoughtBg: [255, 242, 247],
    thoughtStroke: [240, 118, 160],
    manFill: [219, 88, 135],
    isDarkBackdrop: 0,
  },
  // 5: Love Sick
  {
    headTilt: -6,
    headOffsetX: 4,
    headOffsetY: 4,
    browInnerY: -9,
    browOuterY: 4,
    browArch: 7,
    eyeOpen: 0.88,
    upperLidAngle: -10,
    lowerLidRaise: 2,
    pupilScale: 1.38,
    eyeHighlightOpacity: 0.85,
    heartHighlight: 1.0,
    spiralRing: 0.22,
    irisGlow: 0.65,
    mouthCurve: 5,
    mouthOpen: 0.42,
    mouthWavy: 0.35,
    mouthWidth: 0.92,
    blushOpacity: 1.0,
    sickTint: 0,
    foreheadShadow: 0.18,
    darkEyeBags: 0.25,
    sweatOpacity: 0.88,
    tremble: 0.35,
    breathRate: 1.75,
    blinkIntervalMs: 2400,
    bpm: 124,
    handRecoil: 0,
    handRelaxed: 0,
    handChin: 0,
    handHeart: 0.15,
    handCheeks: 0.85,
    handPeek: 0,
    handKnifeSilhouette: 0,
    bgTop: [248, 212, 226],
    bgBottom: [212, 146, 178],
    stageSurface: [252, 232, 240],
    accent: [198, 38, 98],
    irisColor: [204, 52, 116],
    thoughtBg: [252, 226, 236],
    thoughtStroke: [210, 66, 122],
    manFill: [188, 48, 102],
    isDarkBackdrop: 0.35,
  },
  // 6: Obsession
  {
    headTilt: 12,
    headOffsetX: 8,
    headOffsetY: 3,
    browInnerY: -7,
    browOuterY: 6,
    browArch: 4,
    eyeOpen: 1.24,
    upperLidAngle: -6,
    lowerLidRaise: 0,
    pupilScale: 0.56,
    eyeHighlightOpacity: 0.15,
    heartHighlight: 0.15,
    spiralRing: 0.85,
    irisGlow: 0.82,
    mouthCurve: 11,
    mouthOpen: 0.25,
    mouthWavy: 0.2,
    mouthWidth: 1.12,
    blushOpacity: 0.68,
    sickTint: 0,
    foreheadShadow: 0.68,
    darkEyeBags: 0.72,
    sweatOpacity: 0.45,
    tremble: 0.62,
    breathRate: 2.1,
    blinkIntervalMs: 7500,
    bpm: 142,
    handRecoil: 0,
    handRelaxed: 0,
    handChin: 0,
    handHeart: 0,
    handCheeks: 0.15,
    handPeek: 0.85,
    handKnifeSilhouette: 0,
    bgTop: [54, 24, 48],
    bgBottom: [28, 10, 26],
    stageSurface: [44, 19, 39],
    accent: [232, 56, 112],
    irisColor: [224, 42, 92],
    thoughtBg: [36, 14, 32],
    thoughtStroke: [215, 48, 96],
    manFill: [228, 62, 108],
    isDarkBackdrop: 1,
  },
  // 7: Obsessed Killer Obsessed
  {
    headTilt: 22,
    headOffsetX: 12,
    headOffsetY: 6,
    browInnerY: -10,
    browOuterY: 9,
    browArch: 2,
    eyeOpen: 1.38,
    upperLidAngle: -8,
    lowerLidRaise: -2,
    pupilScale: 0.28,
    eyeHighlightOpacity: 0.0,
    heartHighlight: 0,
    spiralRing: 1.0,
    irisGlow: 1.0,
    mouthCurve: 20,
    mouthOpen: 0.72,
    mouthWavy: 0.1,
    mouthWidth: 1.28,
    blushOpacity: 0.45,
    sickTint: 0,
    foreheadShadow: 0.94,
    darkEyeBags: 0.95,
    sweatOpacity: 0.2,
    tremble: 1.0,
    breathRate: 2.6,
    blinkIntervalMs: 18000,
    bpm: 168,
    handRecoil: 0,
    handRelaxed: 0,
    handChin: 0,
    handHeart: 0,
    handCheeks: 0,
    handPeek: 0.35,
    handKnifeSilhouette: 1,
    bgTop: [26, 6, 12],
    bgBottom: [8, 2, 5],
    stageSurface: [20, 5, 10],
    accent: [239, 35, 60],
    irisColor: [255, 24, 58],
    thoughtBg: [16, 4, 8],
    thoughtStroke: [235, 28, 56],
    manFill: [235, 32, 58],
    isDarkBackdrop: 1,
  },
];

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothstep(t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  return clamped * clamped * (3 - 2 * clamped);
}

function lerpRgb(
  a: [number, number, number],
  b: [number, number, number],
  t: number
): [number, number, number] {
  return [
    Math.round(lerp(a[0], b[0], t)),
    Math.round(lerp(a[1], b[1], t)),
    Math.round(lerp(a[2], b[2], t)),
  ];
}

export function rgbCss(rgb: [number, number, number], alpha = 1): string {
  if (alpha >= 1) {
    return `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
  }
  return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha})`;
}

/**
 * Sample continuously interpolated rig parameters for any slider value in [0, 7].
 */
export function sampleRig(value: number): RigParams {
  const clamped = Math.max(0, Math.min(STAGE_RIGS.length - 1, value));
  const i0 = Math.floor(clamped);
  const i1 = Math.min(STAGE_RIGS.length - 1, i0 + 1);
  const rawT = clamped - i0;
  const t = smoothstep(rawT);

  const a = STAGE_RIGS[i0];
  const b = STAGE_RIGS[i1];

  return {
    headTilt: lerp(a.headTilt, b.headTilt, t),
    headOffsetX: lerp(a.headOffsetX, b.headOffsetX, t),
    headOffsetY: lerp(a.headOffsetY, b.headOffsetY, t),
    browInnerY: lerp(a.browInnerY, b.browInnerY, t),
    browOuterY: lerp(a.browOuterY, b.browOuterY, t),
    browArch: lerp(a.browArch, b.browArch, t),
    eyeOpen: lerp(a.eyeOpen, b.eyeOpen, t),
    upperLidAngle: lerp(a.upperLidAngle, b.upperLidAngle, t),
    lowerLidRaise: lerp(a.lowerLidRaise, b.lowerLidRaise, t),
    pupilScale: lerp(a.pupilScale, b.pupilScale, t),
    eyeHighlightOpacity: lerp(a.eyeHighlightOpacity, b.eyeHighlightOpacity, t),
    heartHighlight: lerp(a.heartHighlight, b.heartHighlight, t),
    spiralRing: lerp(a.spiralRing, b.spiralRing, t),
    irisGlow: lerp(a.irisGlow, b.irisGlow, t),
    mouthCurve: lerp(a.mouthCurve, b.mouthCurve, t),
    mouthOpen: lerp(a.mouthOpen, b.mouthOpen, t),
    mouthWavy: lerp(a.mouthWavy, b.mouthWavy, t),
    mouthWidth: lerp(a.mouthWidth, b.mouthWidth, t),
    blushOpacity: lerp(a.blushOpacity, b.blushOpacity, t),
    sickTint: lerp(a.sickTint, b.sickTint, t),
    foreheadShadow: lerp(a.foreheadShadow, b.foreheadShadow, t),
    darkEyeBags: lerp(a.darkEyeBags, b.darkEyeBags, t),
    sweatOpacity: lerp(a.sweatOpacity, b.sweatOpacity, t),
    tremble: lerp(a.tremble, b.tremble, t),
    breathRate: lerp(a.breathRate, b.breathRate, t),
    blinkIntervalMs: lerp(a.blinkIntervalMs, b.blinkIntervalMs, t),
    bpm: Math.round(lerp(a.bpm, b.bpm, t)),
    handRecoil: lerp(a.handRecoil, b.handRecoil, t),
    handRelaxed: lerp(a.handRelaxed, b.handRelaxed, t),
    handChin: lerp(a.handChin, b.handChin, t),
    handHeart: lerp(a.handHeart, b.handHeart, t),
    handCheeks: lerp(a.handCheeks, b.handCheeks, t),
    handPeek: lerp(a.handPeek, b.handPeek, t),
    handKnifeSilhouette: lerp(a.handKnifeSilhouette, b.handKnifeSilhouette, t),
    bgTop: lerpRgb(a.bgTop, b.bgTop, t),
    bgBottom: lerpRgb(a.bgBottom, b.bgBottom, t),
    stageSurface: lerpRgb(a.stageSurface, b.stageSurface, t),
    accent: lerpRgb(a.accent, b.accent, t),
    irisColor: lerpRgb(a.irisColor, b.irisColor, t),
    thoughtBg: lerpRgb(a.thoughtBg, b.thoughtBg, t),
    thoughtStroke: lerpRgb(a.thoughtStroke, b.thoughtStroke, t),
    manFill: lerpRgb(a.manFill, b.manFill, t),
    isDarkBackdrop: lerp(a.isDarkBackdrop, b.isDarkBackdrop, t),
  };
}

export function getNearestStage(value: number): StageMeta {
  const idx = Math.max(0, Math.min(STAGES.length - 1, Math.round(value)));
  return STAGES[idx];
}
