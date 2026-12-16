import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { GirlAnimationCanvas } from './components/GirlAnimationCanvas';
import { ProgressionSlider } from './components/ProgressionSlider';
import { getNearestStage, rgbCss, sampleRig } from './data/stages';
import { HeartbeatAudioEngine } from './utils/audio';

type PlaybackSpeed = 0.5 | 1 | 2;

export function App() {
  const [sliderValue, setSliderValue] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speed, setSpeed] = useState<PlaybackSpeed>(1);
  const [audioEnabled, setAudioEnabled] = useState<boolean>(false);
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);

  const [glideTarget, setGlideTarget] = useState<number | null>(null);
  const audioRef = useRef<HeartbeatAudioEngine | null>(null);

  // Respect user's OS reduced-motion preference
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const rig = useMemo(() => sampleRig(sliderValue), [sliderValue]);
  const currentStage = useMemo(() => getNearestStage(sliderValue), [sliderValue]);
  const isDark = rig.isDarkBackdrop > 0.48;

  // Manage optional heartbeat audio lifecycle
  useEffect(() => {
    if (!audioRef.current) {
      audioRef.current = new HeartbeatAudioEngine();
    }
    return () => {
      audioRef.current?.dispose();
      audioRef.current = null;
    };
  }, []);

  useEffect(() => {
    const engine = audioRef.current;
    if (!engine) return;
    if (audioEnabled) {
      engine.start(rig.bpm, sliderValue / 7);
      engine.update(rig.bpm, sliderValue / 7);
    } else {
      engine.stop();
    }
  }, [audioEnabled, rig.bpm, sliderValue]);

  // Continuous auto-play sweep across all 8 stages
  useEffect(() => {
    if (!isPlaying) return;
    let rafId = 0;
    let last = performance.now();

    const step = (now: number) => {
      const dt = Math.min(50, now - last) / 1000;
      last = now;

      setSliderValue((prev) => {
        const next = prev + dt * 0.62 * speed;
        if (next >= 7) {
          setIsPlaying(false);
          return 7;
        }
        return next;
      });

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, speed]);

  // Smooth glide animation when user clicks one of the 8 stage stops
  useEffect(() => {
    if (glideTarget === null) return;
    if (reducedMotion) {
      setSliderValue(glideTarget);
      setGlideTarget(null);
      return;
    }

    let rafId = 0;
    let last = performance.now();

    const glide = (now: number) => {
      const dt = Math.min(50, now - last) / 1000;
      last = now;

      let finished = false;
      setSliderValue((prev) => {
        const diff = glideTarget - prev;
        if (Math.abs(diff) < 0.012) {
          finished = true;
          return glideTarget;
        }
        return prev + diff * Math.min(1, dt * 8.5);
      });

      if (finished) {
        setGlideTarget(null);
      } else {
        rafId = requestAnimationFrame(glide);
      }
    };

    rafId = requestAnimationFrame(glide);
    return () => cancelAnimationFrame(rafId);
  }, [glideTarget, reducedMotion]);

  const handleScrub = useCallback((val: number) => {
    setGlideTarget(null);
    setIsPlaying(false);
    setSliderValue(val);
  }, []);

  const handleSelectStage = useCallback((stageIndex: number) => {
    setIsPlaying(false);
    setGlideTarget(stageIndex);
  }, []);

  const handlePlayToggle = useCallback(() => {
    setGlideTarget(null);
    if (isPlaying) {
      setIsPlaying(false);
      return;
    }
    if (sliderValue >= 6.95) {
      setSliderValue(0);
    }
    setIsPlaying(true);
  }, [isPlaying, sliderValue]);

  const handleReset = useCallback(() => {
    setIsPlaying(false);
    setGlideTarget(0);
  }, []);

  return (
    <div
      className="min-h-screen w-full transition-colors duration-300 flex flex-col"
      style={{
        background: isDark
          ? `linear-gradient(180deg, #0D070E 0%, #160A14 100%)`
          : `linear-gradient(180deg, #F8FAFC 0%, #F1F5F9 100%)`,
      }}
    >
      {/* Minimal Single-Row Header */}
      <header
        className={`w-full border-b transition-colors duration-300 ${
          isDark ? 'border-white/10' : 'border-slate-200/80'
        }`}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-8 py-4 flex items-center justify-between gap-6">
          <h1
            className={`font-display text-xl sm:text-2xl font-semibold tracking-tight whitespace-nowrap shrink-0 ${
              isDark ? 'text-slate-50' : 'text-slate-900'
            }`}
          >
            Fixation Spectrum
          </h1>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setAudioEnabled((v) => !v)}
              aria-pressed={audioEnabled}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 ${
                audioEnabled
                  ? isDark
                    ? 'bg-rose-500/20 text-rose-200 border-rose-400/40'
                    : 'bg-rose-50 text-rose-800 border-rose-200'
                  : isDark
                    ? 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {audioEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              <span>{audioEnabled ? 'Pulse Sound On' : 'Pulse Sound Off'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Interactive Two-Zone Workspace */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-8 py-6 sm:py-8 flex flex-col gap-6">
        {/* Top Stage Readout & Playback Bar */}
        <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <div
              className={`flex flex-wrap items-center gap-2 text-xs font-medium ${
                isDark ? 'text-slate-300' : 'text-slate-600'
              }`}
            >
              <span className="font-mono-tabular">Stage 0{currentStage.id + 1} of 08</span>
              <span aria-hidden="true">·</span>
              <span>{currentStage.stateDescriptor}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular">{rig.bpm} BPM</span>
            </div>
            <h2
              className={`font-display text-3xl sm:text-4xl font-semibold tracking-tight text-balance transition-colors duration-200 ${
                isDark ? 'text-white' : 'text-slate-950'
              }`}
            >
              {currentStage.label}
            </h2>
            <p
              className={`text-sm sm:text-base leading-relaxed transition-colors duration-200 ${
                isDark ? 'text-slate-300' : 'text-slate-700'
              }`}
            >
              “{currentStage.thoughtQuote}”
            </p>
          </div>

          {/* Playback & Speed Controls */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handlePlayToggle}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold text-white shadow-sm transition-transform active:scale-95 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2"
              style={{ backgroundColor: rgbCss(rig.accent) }}
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span>{isPlaying ? 'Pause Sweep' : sliderValue >= 6.95 ? 'Replay Sweep' : 'Play Animation'}</span>
            </button>

            <div
              className={`inline-flex items-center p-1 rounded-lg border ${
                isDark ? 'bg-white/5 border-white/10' : 'bg-white border-slate-200'
              }`}
              role="group"
              aria-label="Animation playback speed"
            >
              {([0.5, 1, 2] as PlaybackSpeed[]).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSpeed(s)}
                  className={`px-2.5 py-1.5 text-xs font-mono-tabular font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    speed === s
                      ? isDark
                        ? 'bg-white/20 text-white'
                        : 'bg-slate-900 text-white'
                      : isDark
                        ? 'text-slate-300 hover:text-white'
                        : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {s}x
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleReset}
              aria-label="Reset slider to Disgust"
              className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                isDark
                  ? 'bg-white/5 text-slate-200 border-white/10 hover:bg-white/10'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </section>

        {/* Primary Focal Anchor: Animated Girl & Thought Bubble Stage */}
        <section>
          <GirlAnimationCanvas value={sliderValue} rig={rig} reducedMotion={reducedMotion} />
        </section>

        {/* Control Deck: Smooth Slide Bar & 8-Stage Jump Selector */}
        <section
          className={`rounded-2xl border p-5 sm:p-6 transition-colors duration-300 ${
            isDark
              ? 'bg-[#190F1D]/90 border-white/12'
              : 'bg-white border-slate-200/90 shadow-xs'
          }`}
        >
          <ProgressionSlider
            value={sliderValue}
            rig={rig}
            onScrub={handleScrub}
            onSelectStage={handleSelectStage}
          />
        </section>
      </main>
    </div>
  );
}

export default App;
