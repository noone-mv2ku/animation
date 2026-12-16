import React, { useEffect, useRef, useState } from 'react';
import { getNearestStage, rgbCss, RigParams } from '../data/stages';

interface GirlAnimationCanvasProps {
  value: number;
  rig: RigParams;
  reducedMotion: boolean;
}

interface AnimState {
  time: number;
  blinkAmount: number; // 0 = open, 1 = closed
  nextBlinkAt: number;
  blinkPhase: 'idle' | 'closing' | 'opening';
  pulsePhase: number;
}

export const GirlAnimationCanvas: React.FC<GirlAnimationCanvasProps> = ({
  value,
  rig,
  reducedMotion,
}) => {
  const [tick, setTick] = useState(0);
  const animRef = useRef<AnimState>({
    time: 0,
    blinkAmount: 0,
    nextBlinkAt: 2200,
    blinkPhase: 'idle',
    pulsePhase: 0,
  });
  const rigRef = useRef(rig);
  rigRef.current = rig;

  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(50, now - lastTime);
      lastTime = now;

      const state = animRef.current;
      state.time += dt;

      const currentRig = rigRef.current;
      // Heartbeat phase progression
      const beatsPerMs = currentRig.bpm / 60000;
      state.pulsePhase = (state.pulsePhase + dt * beatsPerMs) % 1;

      // Natural blinking that slows dramatically into an unblinking stare at obsession/killer
      if (!reducedMotion) {
        if (state.blinkPhase === 'idle') {
          if (state.time >= state.nextBlinkAt) {
            state.blinkPhase = 'closing';
          }
        } else if (state.blinkPhase === 'closing') {
          state.blinkAmount = Math.min(1, state.blinkAmount + dt / 75);
          if (state.blinkAmount >= 1) {
            state.blinkPhase = 'opening';
          }
        } else if (state.blinkPhase === 'opening') {
          state.blinkAmount = Math.max(0, state.blinkAmount - dt / 110);
          if (state.blinkAmount <= 0) {
            state.blinkPhase = 'idle';
            const jitter = (Math.random() - 0.5) * 900;
            state.nextBlinkAt = state.time + Math.max(1200, currentRig.blinkIntervalMs + jitter);
          }
        }
      } else {
        state.blinkAmount = 0;
      }

      setTick((t) => (t + 1) % 1000000);
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [reducedMotion]);

  const anim = animRef.current;
  const tSec = reducedMotion ? 0 : anim.time / 1000;

  // Breathing & organic idle sway
  const breathY = reducedMotion ? 0 : Math.sin(tSec * rig.breathRate * 2.1) * (1.8 + rig.tremble * 1.6);
  const hairSway = reducedMotion ? 0 : Math.sin(tSec * 1.4) * 2.4;

  // High-frequency nervous tremble at high obsession
  const jitterX =
    reducedMotion || rig.tremble < 0.05
      ? 0
      : (Math.sin(tSec * 47) * 0.6 + Math.cos(tSec * 31) * 0.4) * rig.tremble * 2.4;
  const jitterY =
    reducedMotion || rig.tremble < 0.05
      ? 0
      : (Math.cos(tSec * 41) * 0.6 + Math.sin(tSec * 53) * 0.4) * rig.tremble * 1.8;

  // Heartbeat double-lub-dub pulse curve (0..1)
  const p = anim.pulsePhase;
  const lub = Math.exp(-Math.pow((p - 0.12) / 0.045, 2));
  const dub = Math.exp(-Math.pow((p - 0.27) / 0.05, 2)) * 0.68;
  const beatPulse = reducedMotion ? 0 : Math.min(1, lub + dub);

  const stageMeta = getNearestStage(value);

  // Eye math
  const effectiveEyeOpen = Math.max(0.06, rig.eyeOpen * (1 - anim.blinkAmount * 0.94));
  const eyeRy = 18 * effectiveEyeOpen;
  const irisRadius = 11.5;
  const pupilRadius = Math.max(2.2, 6.2 * rig.pupilScale);

  // Mouth path builder
  const mw = 18 * rig.mouthWidth;
  const mc = rig.mouthCurve;
  const mOpen = rig.mouthOpen;
  const wavy = rig.mouthWavy;

  let upperMouthPath = '';
  let lowerMouthPath = '';
  if (wavy > 0.35 && mc < 0) {
    // Disgusted wavy squiggle mouth
    const wAmp = 4.5 * wavy;
    upperMouthPath = `M ${-mw} 4 Q ${-mw * 0.5} ${4 - wAmp}, 0 ${2 + mc * 0.2} Q ${mw * 0.5} ${4 + wAmp}, ${mw} 5`;
    lowerMouthPath = `M ${-mw * 0.75} ${6 + mOpen * 6} Q 0 ${8 + mOpen * 8}, ${mw * 0.75} ${6 + mOpen * 6}`;
  } else if (mOpen > 0.12) {
    // Open mouth (love happy / lovesick gasp / killer wide grin)
    const openDepth = 4 + mOpen * 17;
    const cornerY = mc > 10 ? -mc * 0.48 : -mc * 0.25;
    upperMouthPath = `M ${-mw} ${cornerY} Q 0 ${mc * 0.15 - 2}, ${mw} ${cornerY}`;
    lowerMouthPath = `M ${-mw} ${cornerY} Q 0 ${cornerY + openDepth + mc * 0.45}, ${mw} ${cornerY}`;
  } else {
    // Closed expressive mouth
    const cornerY = -mc * 0.35;
    const ctrlY = mc * 0.55;
    upperMouthPath = `M ${-mw} ${cornerY} Q 0 ${ctrlY}, ${mw} ${cornerY}`;
  }

  // Skin tint shifts subtly from pale warm -> queasy sage (disgust) -> pale haunted porcelain (killer)
  const skinBase =
    rig.sickTint > 0.2
      ? `rgb(${Math.round(253 - rig.sickTint * 18)}, ${Math.round(230 + rig.sickTint * 4)}, ${Math.round(216 - rig.sickTint * 16)})`
      : `rgb(${Math.round(253 - rig.isDarkBackdrop * 10)}, ${Math.round(230 - rig.isDarkBackdrop * 18)}, ${Math.round(218 - rig.isDarkBackdrop * 6)})`;

  // Hair color shifts slightly deeper in dark stages
  const hairMain = rig.isDarkBackdrop > 0.5 ? '#150F1E' : '#262038';
  const hairHighlight = rig.isDarkBackdrop > 0.5 ? '#2D1D3B' : '#40365C';

  // Stage intensities for visual effects
  const disgustWeight = Math.max(0, 1 - Math.abs(value - 0) * 1.15);
  const neutralWeight = Math.max(0, 1 - Math.abs(value - 1) * 1.15);
  const okWeight = Math.max(0, 1 - Math.abs(value - 2) * 1.15);
  const alrightWeight = Math.max(0, 1 - Math.abs(value - 3) * 1.15);
  const loveWeight = Math.max(0, 1 - Math.abs(value - 4) * 1.15);
  const lovesickWeight = Math.max(0, 1 - Math.abs(value - 5) * 1.15);
  const obsessionWeight = Math.max(0, 1 - Math.abs(value - 6) * 1.15);
  const killerWeight = Math.max(0, Math.min(1, (value - 6) * 1.15));

  const darkModeText = rig.isDarkBackdrop > 0.48;
  const bubbleJaggedness = Math.max(0, (value - 5.2) / 1.8); // 0..1

  // Thought cloud path: morphs from fluffy cloud to sharp cracked polygon
  const cloudPath = buildThoughtBubblePath(bubbleJaggedness, tSec, reducedMotion);

  // Subtle ECG points for bottom of thought area
  const ecgPoints = buildEcgLine(tSec, rig.bpm, reducedMotion);

  //Suppress unused lint warning for tick
  void tick;

  return (
    <div
      className="relative w-full overflow-hidden rounded-2xl border transition-colors duration-300"
      style={{
        background: `linear-gradient(155deg, ${rgbCss(rig.bgTop)} 0%, ${rgbCss(rig.bgBottom)} 100%)`,
        borderColor: darkModeText ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.10)',
      }}
    >
      <svg
        viewBox="0 0 880 520"
        className="w-full h-auto block select-none"
        role="img"
        aria-label={`Animated illustration of a girl thinking about a man in the ${stageMeta.label} stage`}
      >
        <defs>
          {/* Ambient radial glow behind the girl */}
          <radialGradient id="girlAuraGrad" cx="50%" cy="48%" r="50%">
            <stop offset="0%" stopColor={rgbCss(rig.accent, 0.28 + beatPulse * 0.18)} />
            <stop offset="65%" stopColor={rgbCss(rig.accent, 0.08)} />
            <stop offset="100%" stopColor={rgbCss(rig.accent, 0)} />
          </radialGradient>

          {/* Forehead psychological shadow */}
          <linearGradient id="foreheadShadowGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#09040C" stopOpacity={0.94 * rig.foreheadShadow} />
            <stop offset="52%" stopColor="#1A0614" stopOpacity={0.72 * rig.foreheadShadow} />
            <stop offset="100%" stopColor="#1A0614" stopOpacity="0" />
          </linearGradient>

          {/* Cheek blush */}
          <radialGradient id="cheekBlushGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FF527E" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#FF527E" stopOpacity="0" />
          </radialGradient>

          {/* Disgust queasy tint */}
          <linearGradient id="sickFaceGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7C9A52" stopOpacity={0.42 * rig.sickTint} />
            <stop offset="55%" stopColor="#9AB470" stopOpacity={0.14 * rig.sickTint} />
            <stop offset="100%" stopColor="#9AB470" stopOpacity="0" />
          </linearGradient>

          {/* Iris radial gradient */}
          <radialGradient id="irisGrad" cx="50%" cy="45%" r="55%">
            <stop offset="0%" stopColor={rgbCss(rig.irisColor)} />
            <stop offset="72%" stopColor={rgbCss(rig.irisColor)} />
            <stop offset="100%" stopColor="#16091A" />
          </radialGradient>

          {/* Clip paths for left & right eyes */}
          <clipPath id="leftEyeClip">
            <ellipse cx="-29" cy="-4" rx="18" ry={eyeRy} />
          </clipPath>
          <clipPath id="rightEyeClip">
            <ellipse cx="29" cy="-4" rx="18" ry={eyeRy} />
          </clipPath>

          {/* Thought bubble shadow */}
          <filter id="softGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="6" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>

          {/* Blade metallic gradient */}
          <linearGradient id="bladeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F8FAFC" />
            <stop offset="48%" stopColor="#CBD5E1" />
            <stop offset="100%" stopColor="#64748B" />
          </linearGradient>
        </defs>

        {/* Subtle atmospheric grid / texture in background */}
        <g opacity={darkModeText ? 0.14 : 0.08}>
          <circle cx="255" cy="270" r={165 + beatPulse * 14} fill="none" stroke={rgbCss(rig.accent)} strokeWidth="1" />
          <circle cx="255" cy="270" r={225 + beatPulse * 10} fill="none" stroke={rgbCss(rig.accent)} strokeWidth="0.75" strokeDasharray="5 7" />
        </g>

        {/* Eerie background watchful eyes during Obsession -> Killer Obsessed */}
        {value > 5.3 && (
          <g opacity={Math.min(0.85, (value - 5.3) / 1.5)}>
            {[
              { x: 82, y: 92, s: 0.9, r: -12 },
              { x: 420, y: 80, s: 0.72, r: 10 },
              { x: 96, y: 410, s: 0.85, r: 8 },
              { x: 448, y: 430, s: 0.78, r: -14 },
              { x: 145, y: 185, s: 0.62, r: 5 },
            ].map((e, idx) => (
              <g
                key={idx}
                transform={`translate(${e.x}, ${e.y + (reducedMotion ? 0 : Math.sin(tSec * 2 + idx) * 3)}) rotate(${e.r}) scale(${e.s})`}
              >
                <path
                  d="M -26 0 Q 0 -16 26 0 Q 0 16 -26 0 Z"
                  fill="#0B0308"
                  stroke="#EF233C"
                  strokeWidth="1.5"
                />
                <circle cx="0" cy="0" r="6.5" fill="#EF233C" />
                <circle cx="0" cy="0" r="2.4" fill="#090205" />
              </g>
            ))}
          </g>
        )}

        {/* Ambient aura behind girl */}
        <circle
          cx="255"
          cy="285"
          r={225 + beatPulse * 18}
          fill="url(#girlAuraGrad)"
        />

        {/* Floating ambient particles (stink squiggles / petals & hearts / red embers) */}
        <g>
          {/* Disgust wavy green stink/ick lines */}
          {disgustWeight > 0.05 && (
            <g opacity={disgustWeight * 0.85}>
              {[155, 200, 330].map((px, i) => (
                <path
                  key={i}
                  d={`M ${px} ${160 - i * 12} q -8 -14 0 -28 t 0 -28`}
                  fill="none"
                  stroke="#6D8A43"
                  strokeWidth="3"
                  strokeLinecap="round"
                  transform={`translate(0, ${reducedMotion ? 0 : Math.sin(tSec * 3 + i) * 5})`}
                />
              ))}
            </g>
          )}

          {/* Warm sparkles for Alright / Love */}
          {(alrightWeight + loveWeight) > 0.05 && (
            <g opacity={Math.min(1, alrightWeight * 0.6 + loveWeight)}>
              {[
                { x: 120, y: 170, s: 1 },
                { x: 385, y: 145, s: 0.85 },
                { x: 145, y: 365, s: 0.75 },
                { x: 370, y: 340, s: 0.9 },
              ].map((sp, i) => {
                const floatY = reducedMotion ? 0 : Math.sin(tSec * 2 + i * 1.4) * 8;
                return (
                  <g key={i} transform={`translate(${sp.x}, ${sp.y + floatY}) scale(${sp.s})`}>
                    <path
                      d="M 0 -10 L 2.5 -2.5 L 10 0 L 2.5 2.5 L 0 10 L -2.5 2.5 L -10 0 L -2.5 -2.5 Z"
                      fill={loveWeight > 0.4 ? '#F43F5E' : '#F59E0B'}
                    />
                  </g>
                );
              })}
            </g>
          )}

          {/* Floating hearts for Love & Love Sick */}
          {(loveWeight + lovesickWeight) > 0.05 && (
            <g opacity={Math.min(1, loveWeight + lovesickWeight)}>
              {[
                { x: 112, y: 245, s: 0.9, speed: 1.8 },
                { x: 158, y: 120, s: 0.75, speed: 2.2 },
                { x: 378, y: 225, s: 0.85, speed: 1.6 },
                { x: 342, y: 110, s: 0.65, speed: 2.5 },
              ].map((h, i) => {
                const dy = reducedMotion ? 0 : -((tSec * 18 * h.speed + i * 25) % 45);
                return (
                  <path
                    key={i}
                    d="M 0 5 C -8 -2, -12 -10, -6 -14 C -2 -17, 0 -12, 0 -10 C 0 -12, 2 -17, 6 -14 C 12 -10, 8 -2, 0 5 Z"
                    fill={lovesickWeight > 0.4 ? '#DB2777' : '#FB7185'}
                    opacity={0.78}
                    transform={`translate(${h.x}, ${h.y + dy}) scale(${h.s * (1 + beatPulse * 0.14)})`}
                  />
                );
              })}
            </g>
          )}
        </g>

        {/* ================= GIRL CHARACTER RIG ================= */}
        <g transform={`translate(${255 + jitterX * 0.45}, ${300 + breathY + jitterY * 0.35})`}>
          {/* Back hair silhouette */}
          <g transform={`rotate(${rig.headTilt * 0.45}) translate(${rig.headOffsetX * 0.5}, 0)`}>
            <path
              d={`M -68 -80 C -92 -10, -96 ${115 + hairSway}, -84 210 L 84 210 C 96 ${115 - hairSway}, 92 -10, 68 -80 C 48 -145, -48 -145, -68 -80 Z`}
              fill={hairMain}
            />
          </g>

          {/* Shoulders & Cozy Sweater / Collared Top */}
          <g transform="translate(0, 82)">
            {/* Neck */}
            <path d="M -20 -42 L -20 12 Q 0 22 20 12 L 20 -42 Z" fill={skinBase} />
            {/* Neck shadow */}
            <path d="M -20 -36 Q 0 -18 20 -36 L 20 -44 L -20 -44 Z" fill="#000000" opacity="0.14" />

            {/* Sweater torso */}
            <path
              d="M -94 145 C -96 58, -74 14, -30 4 L 30 4 C 74 14, 96 58, 94 145 Z"
              fill={rig.isDarkBackdrop > 0.5 ? '#1E1628' : '#334155'}
            />
            {/* Sweater subtle shading fold */}
            <path
              d="M -52 24 C -46 65, -42 105, -40 145 M 52 24 C 46 65, 42 105, 40 145"
              stroke="#0F172A"
              strokeWidth="2"
              opacity="0.28"
              fill="none"
            />
            {/* Crisp white collar */}
            <path d="M -30 4 L -8 32 L 0 18 L 8 32 L 30 4 Q 0 14 -30 4 Z" fill="#F8FAFC" />
            {/* Ribbon tie at collar */}
            <path d="M 0 16 L -14 28 L -8 36 L 0 22 L 8 36 L 14 28 Z" fill={rgbCss(rig.accent)} />
            <circle cx="0" cy="19" r="4.5" fill={rgbCss(rig.accent)} />
          </g>

          {/* HEAD GROUP */}
          <g
            transform={`translate(${rig.headOffsetX + jitterX}, ${rig.headOffsetY + jitterY}) rotate(${rig.headTilt})`}
          >
            {/* Ears */}
            <ellipse cx="-62" cy="8" rx="9" ry="15" fill={skinBase} />
            <ellipse cx="62" cy="8" rx="9" ry="15" fill={skinBase} />

            {/* Face base contour */}
            <path
              d="M -62 -34 C -64 -92, 64 -92, 62 -34 C 62 18, 46 56, 0 70 C -46 56, -62 18, -62 -34 Z"
              fill={skinBase}
            />

            {/* Queasy green disgust wash */}
            {rig.sickTint > 0.02 && (
              <path
                d="M -62 -34 C -64 -92, 64 -92, 62 -34 C 62 18, 46 56, 0 70 C -46 56, -62 18, -62 -34 Z"
                fill="url(#sickFaceGrad)"
              />
            )}

            {/* Cheek Blush */}
            {rig.blushOpacity > 0.02 && (
              <g opacity={rig.blushOpacity}>
                <ellipse cx="-36" cy="16" rx="18" ry="9" fill="url(#cheekBlushGrad)" />
                <ellipse cx="36" cy="16" rx="18" ry="9" fill="url(#cheekBlushGrad)" />
                {/* Subtle anime blush hatch lines */}
                <g stroke="#F43F5E" strokeWidth="1.3" opacity="0.55" strokeLinecap="round">
                  <line x1="-42" y1="14" x2="-38" y2="19" />
                  <line x1="-35" y1="14" x2="-31" y2="19" />
                  <line x1="31" y1="14" x2="35" y2="19" />
                  <line x1="38" y1="14" x2="42" y2="19" />
                </g>
              </g>
            )}

            {/* Sleepless dark under-eye rings for Obsession / Killer */}
            {rig.darkEyeBags > 0.04 && (
              <g opacity={rig.darkEyeBags * 0.65} stroke="#2E1025" fill="none" strokeLinecap="round">
                <path d="M -42 14 Q -29 20 -16 14" strokeWidth="1.6" />
                <path d="M 16 14 Q 29 20 42 14" strokeWidth="1.6" />
                <path d="M -38 18 Q -29 22 -20 18" strokeWidth="1" opacity="0.7" />
                <path d="M 20 18 Q 29 22 38 18" strokeWidth="1" opacity="0.7" />
              </g>
            )}

            {/* LEFT & RIGHT EYES */}
            {([-1, 1] as const).map((side) => {
              const ex = side * 29;
              const ey = -4;
              const clipId = side === -1 ? 'url(#leftEyeClip)' : 'url(#rightEyeClip)';
              const lidTilt = side * rig.upperLidAngle;

              return (
                <g key={side}>
                  {/* Sclera & Iris clipped by dynamic eye openness */}
                  <g clipPath={clipId}>
                    {/* Sclera */}
                    <ellipse cx={ex} cy={ey} rx="19" ry="20" fill="#FFFFFF" />
                    {/* Subtle sclera top shadow */}
                    <rect x={ex - 20} y={ey - 22} width="40" height="10" fill="#CBD5E1" opacity="0.35" />

                    {/* Iris */}
                    <g transform={`translate(${ex}, ${ey + (rig.isDarkBackdrop > 0.5 ? 1 : 0)})`}>
                      {/* Outer iris glow at high obsession/killer */}
                      {rig.irisGlow > 0.1 && (
                        <circle
                          cx="0"
                          cy="0"
                          r={irisRadius + 2.5}
                          fill="none"
                          stroke={rgbCss(rig.irisColor)}
                          strokeWidth="2.2"
                          opacity={rig.irisGlow * 0.65}
                        />
                      )}

                      <circle cx="0" cy="0" r={irisRadius} fill="url(#irisGrad)" />

                      {/* Hypnotic concentric spiral rings for obsession / killer */}
                      {rig.spiralRing > 0.05 && (
                        <g opacity={rig.spiralRing * 0.78} fill="none" stroke="#FFE4EA" strokeWidth="0.9">
                          <circle cx="0" cy="0" r={irisRadius * 0.72} strokeDasharray="4 3" />
                          <circle cx="0" cy="0" r={irisRadius * 0.48} strokeDasharray="3 2" />
                        </g>
                      )}

                      {/* Pupil */}
                      <circle cx="0" cy="0" r={pupilRadius} fill="#09040A" />

                      {/* Anime catchlight sparkles */}
                      {rig.eyeHighlightOpacity > 0.03 && (
                        <g opacity={rig.eyeHighlightOpacity}>
                          <circle cx="-4.2" cy="-4.5" r="3.4" fill="#FFFFFF" />
                          <circle cx="3.8" cy="4.2" r="1.7" fill="#FFFFFF" />
                        </g>
                      )}

                      {/* Heart highlight in Love / Love Sick */}
                      {rig.heartHighlight > 0.05 && (
                        <path
                          d="M 0 3.5 C -4 -0.5, -6 -4, -3 -6 C -1 -7.5, 0 -5, 0 -4 C 0 -5, 1 -7.5, 3 -6 C 6 -4, 4 -0.5, 0 3.5 Z"
                          fill="#FFE4EC"
                          opacity={rig.heartHighlight * 0.92}
                          transform="translate(0, 1) scale(0.75)"
                        />
                      )}

                      {/* Razor pinpoint glint at Killer Obsessed */}
                      {killerWeight > 0.25 && (
                        <circle cx="-2.5" cy="-3" r="1.2" fill="#FFFFFF" opacity={killerWeight * 0.9} />
                      )}
                    </g>
                  </g>

                  {/* Upper Eyelash / Eyelid Rim */}
                  <g transform={`translate(${ex}, ${ey}) rotate(${lidTilt})`}>
                    <path
                      d={`M -19 ${Math.max(-14, -eyeRy * 0.7 + 2)} Q 0 ${-eyeRy - 5}, 19 ${Math.max(-14, -eyeRy * 0.7 + 2)}`}
                      fill="none"
                      stroke="#140D1C"
                      strokeWidth={3.6 + (1 - effectiveEyeOpen) * 1.2}
                      strokeLinecap="round"
                    />
                    {/* Lower eyelid line */}
                    <path
                      d={`M -14 ${eyeRy - rig.lowerLidRaise * 0.55} Q 0 ${eyeRy + 2 - rig.lowerLidRaise * 0.7}, 14 ${eyeRy - rig.lowerLidRaise * 0.55}`}
                      fill="none"
                      stroke="#3D2B42"
                      strokeWidth="1.4"
                      opacity={0.65}
                      strokeLinecap="round"
                    />
                  </g>

                  {/* Eyebrow */}
                  <path
                    d={`M ${ex - side * 16} ${-28 + rig.browInnerY} Q ${ex} ${-34 - rig.browArch + (rig.browInnerY + rig.browOuterY) * 0.4}, ${ex + side * 17} ${-29 + rig.browOuterY}`}
                    fill="none"
                    stroke={hairMain}
                    strokeWidth="3.2"
                    strokeLinecap="round"
                  />
                </g>
              );
            })}

            {/* Nose */}
            <path
              d="M -2 12 Q 2 16 -1 19"
              fill="none"
              stroke="#B88B7D"
              strokeWidth="1.8"
              strokeLinecap="round"
            />

            {/* Mouth */}
            <g transform="translate(0, 34)">
              {mOpen > 0.12 && (
                <path
                  d={`${upperMouthPath} L ${mw} ${-rig.mouthCurve * (rig.mouthCurve > 10 ? 0.48 : 0.25)} Q 0 ${-rig.mouthCurve * (rig.mouthCurve > 10 ? 0.48 : 0.25) + 4 + mOpen * 17 + rig.mouthCurve * 0.45}, ${-mw} ${-rig.mouthCurve * (rig.mouthCurve > 10 ? 0.48 : 0.25)} Z`}
                  fill={killerWeight > 0.4 ? '#380814' : '#7A2538'}
                />
              )}
              {/* Teeth hint in wide killer grin or disgusted grimace */}
              {mOpen > 0.42 && (
                <path
                  d={`M ${-mw * 0.75} ${-rig.mouthCurve * 0.42 + 1} Q 0 ${-rig.mouthCurve * 0.1 + 3}, ${mw * 0.75} ${-rig.mouthCurve * 0.42 + 1} L ${mw * 0.65} ${-rig.mouthCurve * 0.32 + 6} Q 0 ${-rig.mouthCurve * 0.05 + 7}, ${-mw * 0.65} ${-rig.mouthCurve * 0.32 + 6} Z`}
                  fill="#FFF8FA"
                  opacity={Math.min(0.95, (mOpen - 0.35) * 1.6)}
                />
              )}
              <path
                d={upperMouthPath}
                fill="none"
                stroke="#3A1D28"
                strokeWidth="2.6"
                strokeLinecap="round"
              />
              {lowerMouthPath && (
                <path
                  d={lowerMouthPath}
                  fill="none"
                  stroke="#3A1D28"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                />
              )}
            </g>

            {/* Sweat Drop (Disgust / Lovesick fever) */}
            {rig.sweatOpacity > 0.05 && (
              <path
                d="M 46 -32 C 42 -22, 40 -16, 46 -14 C 52 -16, 50 -22, 46 -32 Z"
                fill="#BAE6FD"
                stroke="#38BDF8"
                strokeWidth="1.2"
                opacity={rig.sweatOpacity}
                transform={`translate(0, ${reducedMotion ? 0 : Math.sin(tSec * 3) * 2})`}
              />
            )}

            {/* Forehead Psychological Shadow Veil (Obsession -> Killer Obsessed) */}
            {rig.foreheadShadow > 0.03 && (
              <path
                d="M -62 -34 C -64 -92, 64 -92, 62 -34 L 62 12 L -62 12 Z"
                fill="url(#foreheadShadowGrad)"
              />
            )}

            {/* Front Hair / Bangs */}
            <g>
              <path
                d="M -66 -38 C -68 -105, 68 -105, 66 -38 C 60 -56, 48 -68, 38 -36 C 30 -60, 18 -64, 10 -28 C 2 -58, -14 -60, -22 -26 C -30 -56, -46 -62, -52 -32 C -58 -48, -63 -46, -66 -38 Z"
                fill={hairMain}
              />
              {/* Side framing locks */}
              <path
                d={`M -66 -42 C -76 2, -74 ${68 + hairSway * 0.6}, -56 105 C -62 58, -60 8, -56 -28 Z`}
                fill={hairMain}
              />
              <path
                d={`M 66 -42 C 76 2, 74 ${68 - hairSway * 0.6}, 56 105 C 62 58, 60 8, 56 -28 Z`}
                fill={hairMain}
              />
              {/* Soft hair highlight */}
              <path
                d="M -38 -64 Q -10 -78 24 -66"
                fill="none"
                stroke={hairHighlight}
                strokeWidth="4"
                strokeLinecap="round"
                opacity="0.65"
              />
            </g>
          </g>

          {/* EXPRESSIVE HANDS LAYER (smoothly blended by stage weights) */}
          <g>
            {/* 1. Disgust Recoil Hand (palm pushed outward near face/chest) */}
            {rig.handRecoil > 0.04 && (
              <g
                opacity={rig.handRecoil}
                transform={`translate(${44 + (1 - rig.handRecoil) * 20}, ${52 + (1 - rig.handRecoil) * 25}) rotate(-18)`}
              >
                <path
                  d="M -16 32 L -14 -4 C -14 -14, -7 -16, -6 -4 L -5 -16 C -4 -26, 3 -26, 4 -15 L 6 -14 C 8 -23, 15 -22, 14 -11 L 16 -4 C 19 -10, 24 -7, 21 6 L 16 32 Z"
                  fill={skinBase}
                  stroke="#9C7A72"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                />
              </g>
            )}

            {/* 2. Chin / Cheek Thoughtful Hand (Ok / Alright) */}
            {rig.handChin > 0.04 && (
              <g
                opacity={rig.handChin}
                transform={`translate(-46, ${64 + (1 - rig.handChin) * 25}) rotate(12)`}
              >
                <path
                  d="M -8 50 L -6 8 C -6 -2, 2 -4, 4 6 L 8 2 C 12 -4, 18 0, 14 14 L 10 50 Z"
                  fill={skinBase}
                  stroke="#9C7A72"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
              </g>
            )}

            {/* 3. Heart Clasp Hands (Love) */}
            {rig.handHeart > 0.04 && (
              <g
                opacity={rig.handHeart}
                transform={`translate(0, ${125 + (1 - rig.handHeart) * 22 - beatPulse * 3})`}
              >
                <path
                  d="M -32 14 C -36 -4, -18 -14, -2 -4 C 14 -14, 34 -4, 30 14 C 24 28, -24 28, -32 14 Z"
                  fill={skinBase}
                  stroke="#9C7A72"
                  strokeWidth="1.7"
                />
                <path d="M -8 -2 L 0 12 L 8 -2" fill="none" stroke="#9C7A72" strokeWidth="1.4" />
              </g>
            )}

            {/* 4. Cupped Cheeks Fever Pose (Love Sick) */}
            {rig.handCheeks > 0.04 && (
              <g opacity={rig.handCheeks} transform={`translate(${rig.headOffsetX * 0.8}, ${rig.headOffsetY * 0.8})`}>
                <path
                  d="M -68 58 C -78 32, -74 6, -60 -4 C -54 -6, -50 6, -54 22 L -50 58 Z"
                  fill={skinBase}
                  stroke="#9C7A72"
                  strokeWidth="1.7"
                />
                <path
                  d="M 68 58 C 78 32, 74 6, 60 -4 C 54 -6, 50 6, 54 22 L 50 58 Z"
                  fill={skinBase}
                  stroke="#9C7A72"
                  strokeWidth="1.7"
                />
              </g>
            )}

            {/* 5. Splayed Fingers Peeking Pose (Obsession) */}
            {rig.handPeek > 0.04 && (
              <g
                opacity={rig.handPeek}
                transform={`translate(${44 + jitterX * 0.6}, ${26 + jitterY * 0.6}) rotate(8)`}
              >
                <path
                  d="M -12 58 L -18 4 C -20 -12, -13 -14, -10 2 L -6 -16 C -4 -28, 3 -26, 2 -8 L 8 -14 C 12 -24, 18 -20, 14 -2 L 18 -4 C 23 -10, 27 -4, 21 16 L 14 58 Z"
                  fill={skinBase}
                  stroke="#5E3548"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                />
              </g>
            )}

            {/* 6. Stylized Gleaming Blade Silhouette (Obsessed Killer Obsessed) */}
            {rig.handKnifeSilhouette > 0.05 && (
              <g
                opacity={rig.handKnifeSilhouette}
                transform={`translate(${-68 + jitterX * 0.9}, ${106 + jitterY * 0.9}) rotate(-26)`}
              >
                {/* Blade */}
                <path
                  d="M 0 -92 C 16 -58, 18 -18, 14 14 L -4 14 L -4 -75 Z"
                  fill="url(#bladeGrad)"
                  stroke="#0F172A"
                  strokeWidth="1.5"
                />
                {/* Sharp crimson edge glint */}
                <path
                  d="M 11 -52 L 13 6"
                  stroke="#EF233C"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  opacity={0.75 + beatPulse * 0.25}
                />
                {/* Handle */}
                <rect x="-5" y="14" width="18" height="44" rx="4" fill="#1E1B2E" stroke="#EF233C" strokeWidth="1" />
                {/* Hand gripping handle */}
                <path
                  d="M -12 22 C -14 12, 18 12, 18 24 L 18 48 C 18 56, -12 56, -12 46 Z"
                  fill={skinBase}
                  stroke="#5E3548"
                  strokeWidth="1.6"
                />
              </g>
            )}
          </g>
        </g>

        {/* ================= THOUGHT BUBBLE TRAIL ================= */}
        <g>
          {[
            { cx: 382, cy: 196, r: 9 },
            { cx: 416, cy: 174, r: 13 },
            { cx: 454, cy: 152, r: 17 },
          ].map((orb, i) => (
            <circle
              key={i}
              cx={orb.cx}
              cy={orb.cy + (reducedMotion ? 0 : Math.sin(tSec * 2.2 + i) * 3)}
              r={orb.r}
              fill={rgbCss(rig.thoughtBg)}
              stroke={rgbCss(rig.thoughtStroke)}
              strokeWidth="2.2"
            />
          ))}
        </g>

        {/* ================= THOUGHT BUBBLE (THE MAN IN HER MIND) ================= */}
        <g transform="translate(658, 224)">
          {/* Thought Bubble Outer Shell */}
          <path
            d={cloudPath}
            fill={rgbCss(rig.thoughtBg)}
            stroke={rgbCss(rig.thoughtStroke)}
            strokeWidth={2.5 + bubbleJaggedness * 1.4}
            strokeLinejoin={bubbleJaggedness > 0.4 ? 'miter' : 'round'}
          />

          {/* Stage-specific backdrop inside the thought bubble */}
          {/* Warm glow behind the man in Alright / Love / Love Sick */}
          {(alrightWeight + loveWeight + lovesickWeight) > 0.05 && (
            <circle
              cx="0"
              cy="6"
              r={82 + beatPulse * 14}
              fill={rgbCss(rig.accent)}
              opacity={Math.min(0.28, (alrightWeight * 0.14 + loveWeight * 0.24 + lovesickWeight * 0.28))}
            />
          )}

          {/* Concentric dizzying rings in Love Sick */}
          {lovesickWeight > 0.08 && (
            <g opacity={lovesickWeight * 0.55} fill="none" stroke="#EC4899" strokeWidth="1.5">
              <circle cx="0" cy="4" r={56 + (reducedMotion ? 0 : Math.sin(tSec * 5) * 4)} strokeDasharray="6 6" />
              <circle cx="0" cy="4" r={78 + (reducedMotion ? 0 : Math.cos(tSec * 4) * 5)} strokeDasharray="4 8" />
            </g>
          )}

          {/* Pinned snapshot cards & red strings in Obsession / Killer Obsessed */}
          {value > 5.2 && (
            <g opacity={Math.min(1, (value - 5.2) / 0.9)}>
              {/* Polaroid shadows in background */}
              <g transform="translate(-82, -48) rotate(-14)">
                <rect x="-22" y="-26" width="44" height="52" rx="2" fill="#180812" stroke="#E11D48" strokeWidth="1.2" />
                <circle cx="0" cy="-6" r="9" fill="#9F1239" />
                <path d="M -13 18 C -13 6, 13 6, 13 18 Z" fill="#9F1239" />
              </g>
              <g transform="translate(82, -42) rotate(13)">
                <rect x="-22" y="-26" width="44" height="52" rx="2" fill="#180812" stroke="#E11D48" strokeWidth="1.2" />
                <circle cx="0" cy="-6" r="9" fill="#9F1239" />
                <path d="M -13 18 C -13 6, 13 6, 13 18 Z" fill="#9F1239" />
              </g>

              {/* Red strings crisscrossing the man */}
              <g stroke="#EF233C" strokeWidth={1.4 + killerWeight * 0.8} opacity={0.85}>
                <line x1="-112" y1="-64" x2="108" y2="54" />
                <line x1="112" y1="-58" x2="-104" y2="62" />
                <line x1="-88" y1="68" x2="96" y2="-68" />
                {killerWeight > 0.2 && (
                  <>
                    <line x1="-124" y1="6" x2="124" y2="-10" />
                    <line x1="4" y1="-98" x2="-8" y2="98" />
                  </>
                )}
              </g>
            </g>
          )}

          {/* THE MAN SILHOUETTE IN HER THOUGHTS */}
          <g
            transform={`translate(${disgustWeight > 0.2 ? Math.sin(tSec * 14) * 2 * disgustWeight : 0}, 10) scale(${1 + beatPulse * (lovesickWeight * 0.04 + killerWeight * 0.05)})`}
          >
            {/* Shoulders & Jacket/Shirt */}
            <path
              d="M -56 82 C -54 34, -34 22, -16 18 L 16 18 C 34 22, 54 34, 56 82 Z"
              fill={rgbCss(rig.manFill)}
            />
            {/* Shirt collar detail */}
            <path
              d="M -14 18 L 0 36 L 14 18"
              fill="none"
              stroke={rgbCss(rig.thoughtBg)}
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            {/* Neck */}
            <rect x="-10" y="-4" width="20" height="25" rx="6" fill={rgbCss(rig.manFill)} />
            {/* Head */}
            <ellipse cx="0" cy="-26" rx="26" ry="30" fill={rgbCss(rig.manFill)} />
            {/* Stylized Men's Hair */}
            <path
              d="M -27 -30 C -30 -60, 28 -64, 28 -30 C 22 -42, 8 -46, -2 -36 C -12 -46, -22 -40, -27 -30 Z"
              fill={rgbCss(rig.manFill)}
            />

            {/* Man's expression inside her mind shifts with her feeling! */}
            {/* Disgust: warped grumpy face + X overlay */}
            {disgustWeight > 0.1 && (
              <g opacity={disgustWeight} stroke={rgbCss(rig.thoughtBg)} strokeWidth="2.5" strokeLinecap="round" fill="none">
                <path d="M -12 -26 L -4 -22 M 12 -26 L 4 -22" />
                <path d="M -9 -10 Q 0 -17 9 -10" />
              </g>
            )}

            {/* Neutral -> Ok: calm minimal gaze */}
            {(neutralWeight + okWeight) > 0.1 && (
              <g opacity={Math.min(1, neutralWeight + okWeight)} fill={rgbCss(rig.thoughtBg)}>
                <circle cx="-9" cy="-24" r="2.2" />
                <circle cx="9" cy="-24" r="2.2" />
                <path
                  d={`M -6 -12 Q 0 ${-12 + okWeight * 5} 6 -12`}
                  fill="none"
                  stroke={rgbCss(rig.thoughtBg)}
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </g>
            )}

            {/* Alright -> Love: warm smiling idol */}
            {(alrightWeight + loveWeight + lovesickWeight) > 0.1 && (
              <g opacity={Math.min(1, alrightWeight + loveWeight + lovesickWeight)}>
                <path
                  d="M -12 -24 Q -8 -28 -4 -24 M 4 -24 Q 8 -28 12 -24"
                  fill="none"
                  stroke={rgbCss(rig.thoughtBg)}
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
                <path
                  d="M -8 -12 Q 0 -4 8 -12"
                  fill="none"
                  stroke={rgbCss(rig.thoughtBg)}
                  strokeWidth="2.3"
                  strokeLinecap="round"
                />
              </g>
            )}

            {/* Obsession / Killer Obsessed: shadowed face + target reticle centered on him */}
            {value > 5.4 && (
              <g opacity={Math.min(1, (value - 5.4) / 1.1)}>
                <circle cx="0" cy="-22" r="36" fill="none" stroke="#FFE4EA" strokeWidth="1.4" strokeDasharray="5 4" />
                <line x1="-46" y1="-22" x2="-28" y2="-22" stroke="#FFE4EA" strokeWidth="1.6" />
                <line x1="28" y1="-22" x2="46" y2="-22" stroke="#FFE4EA" strokeWidth="1.6" />
                <line x1="0" y1="-68" x2="0" y2="-50" stroke="#FFE4EA" strokeWidth="1.6" />
                <line x1="0" y1="6" x2="0" y2="24" stroke="#FFE4EA" strokeWidth="1.6" />
              </g>
            )}
          </g>

          {/* Disgust repulsion X / stink lines inside thought bubble */}
          {disgustWeight > 0.1 && (
            <g opacity={disgustWeight * 0.9}>
              <path
                d="M -98 -44 q 8 -12 0 -24 M 96 -40 q -8 -12 0 -24"
                fill="none"
                stroke="#6D8A43"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <g transform="translate(84, 52) rotate(12)" stroke="#B91C1C" strokeWidth="4" strokeLinecap="round" opacity="0.72">
                <line x1="-10" y1="-10" x2="10" y2="10" />
                <line x1="10" y1="-10" x2="-10" y2="10" />
              </g>
            </g>
          )}

          {/* Love floating hearts inside thought bubble */}
          {(loveWeight + lovesickWeight) > 0.1 && (
            <g opacity={Math.min(1, loveWeight + lovesickWeight)}>
              {[
                { x: -84, y: -36, s: 1.0 },
                { x: 88, y: -42, s: 0.9 },
                { x: -78, y: 46, s: 0.75 },
                { x: 84, y: 44, s: 0.85 },
              ].map((ht, i) => (
                <path
                  key={i}
                  d="M 0 5 C -8 -2, -12 -10, -6 -14 C -2 -17, 0 -12, 0 -10 C 0 -12, 2 -17, 6 -14 C 12 -10, 8 -2, 0 5 Z"
                  fill="#F43F5E"
                  transform={`translate(${ht.x}, ${ht.y + (reducedMotion ? 0 : Math.sin(tSec * 3 + i) * 5)}) scale(${ht.s * (1 + beatPulse * 0.15)})`}
                />
              ))}
            </g>
          )}

          {/* Shattered Glass Cracks at Obsessed Killer Obsessed */}
          {killerWeight > 0.08 && (
            <g opacity={killerWeight * 0.85} stroke="#FFE4EA" strokeWidth="1.5" fill="none">
              <path d="M -140 -62 L -56 -22 L -18 -54" />
              <path d="M 142 -48 L 62 -12 L 96 42" />
              <path d="M -112 72 L -36 32 L -14 84" />
              <path d="M 48 84 L 28 38 L 116 74" />
            </g>
          )}
        </g>

        {/* Live ECG Heartbeat Monitor Line & Mental Image Caption below thought bubble */}
        <g transform="translate(500, 424)">
          <polyline
            points={ecgPoints}
            fill="none"
            stroke={rgbCss(rig.accent)}
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.88"
          />
          <text
            x="158"
            y="46"
            textAnchor="middle"
            fill={darkModeText ? '#F1F5F9' : '#1E293B'}
            fontSize="12.5"
            fontWeight="500"
            fontFamily="Plus Jakarta Sans, sans-serif"
            opacity="0.82"
          >
            {stageMeta.mentalImageCaption}
          </text>
        </g>
      </svg>
    </div>
  );
};

function buildThoughtBubblePath(jaggedness: number, tSec: number, reducedMotion: boolean): string {
  const numPts = 24;
  const rx = 152;
  const ry = 114;

  if (jaggedness < 0.08) {
    // Classic smooth puffy cloud lobes around ellipse
    return `
      M -110 -78
      C -152 -78, -168 -32, -148 4
      C -168 40, -140 88, -96 86
      C -74 114, -22 118, 4 98
      C 38 118, 92 110, 108 80
      C 154 78, 172 30, 148 -6
      C 168 -46, 136 -90, 92 -86
      C 64 -116, 10 -116, -16 -94
      C -48 -116, -96 -108, -110 -78 Z
    `;
  }

  // Morph smoothly into jagged, tense spikes as obsession -> killer obsessed rises
  const pts: string[] = [];
  for (let i = 0; i < numPts; i++) {
    const angle = (i / numPts) * Math.PI * 2;
    const isSpike = i % 2 === 0;
    const wobble = reducedMotion ? 0 : Math.sin(tSec * 6 + i * 1.7) * 3 * jaggedness;
    const radialOffset = isSpike ? 14 * jaggedness : -12 * jaggedness;
    const x = Math.cos(angle) * (rx + radialOffset + wobble);
    const y = Math.sin(angle) * (ry + radialOffset * 0.8 + wobble);
    pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  pts.push('Z');
  return pts.join(' ');
}

function buildEcgLine(tSec: number, bpm: number, reducedMotion: boolean): string {
  const width = 316;
  const samples = 72;
  const speed = reducedMotion ? 0 : tSec * (bpm / 60);
  const pts: string[] = [];

  for (let i = 0; i <= samples; i++) {
    const u = i / samples;
    const x = u * width;
    const phase = (u * 2.2 - speed) % 1;
    const normPhase = phase < 0 ? phase + 1 : phase;

    let y = 0;
    if (normPhase > 0.18 && normPhase < 0.24) {
      y = -4 * Math.sin(((normPhase - 0.18) / 0.06) * Math.PI);
    } else if (normPhase >= 0.30 && normPhase < 0.34) {
      y = 5;
    } else if (normPhase >= 0.34 && normPhase < 0.40) {
      y = -22 * Math.sin(((normPhase - 0.34) / 0.06) * Math.PI);
    } else if (normPhase >= 0.40 && normPhase < 0.45) {
      y = 9 * Math.sin(((normPhase - 0.40) / 0.05) * Math.PI);
    } else if (normPhase >= 0.56 && normPhase < 0.68) {
      y = -5.5 * Math.sin(((normPhase - 0.56) / 0.12) * Math.PI);
    }
    pts.push(`${x.toFixed(1)},${(14 + y).toFixed(1)}`);
  }
  return pts.join(' ');
}
