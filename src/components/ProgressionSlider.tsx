import React from 'react';
import { STAGES, rgbCss, RigParams } from '../data/stages';

interface ProgressionSliderProps {
  value: number;
  rig: RigParams;
  onScrub: (val: number) => void;
  onSelectStage: (stageIndex: number) => void;
}

export const ProgressionSlider: React.FC<ProgressionSliderProps> = ({
  value,
  rig,
  onScrub,
  onSelectStage,
}) => {
  const isDark = rig.isDarkBackdrop > 0.48;
  const activeIdx = Math.round(value);
  const progressPct = (value / 7) * 100;

  return (
    <div className="w-full space-y-5">
      {/* Slider label & numeric readout */}
      <div className="flex flex-wrap items-baseline justify-between gap-4">
        <label
          htmlFor="fixation-slider"
          className={`text-sm font-semibold tracking-tight ${
            isDark ? 'text-slate-100' : 'text-slate-900'
          }`}
        >
          Emotional Fixation Slider
        </label>
        <div
          className={`flex items-center gap-3 text-xs font-mono-tabular ${
            isDark ? 'text-slate-300' : 'text-slate-600'
          }`}
        >
          <span>Intensity: {Math.round(progressPct)}%</span>
          <span aria-hidden="true">·</span>
          <span>Heart Rate: {rig.bpm} BPM</span>
        </div>
      </div>

      {/* Tactile Slide Bar with Spectrum Gradient & Tick Marks */}
      <div className="relative pt-1 pb-3">
        {/* Track backdrop */}
        <div
          className="relative h-3 w-full rounded-full overflow-hidden"
          style={{
            background: isDark ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.10)',
          }}
        >
          {/* Filled active gradient */}
          <div
            className="h-full rounded-full transition-[width] duration-75"
            style={{
              width: `${progressPct}%`,
              background:
                'linear-gradient(90deg, #6B8746 0%, #64748B 14%, #2D7D8C 29%, #D97744 43%, #E14173 57%, #C62662 72%, #9F1239 86%, #EF233C 100%)',
            }}
          />
        </div>

        {/* Native accessible range input layered precisely over the track */}
        <input
          id="fixation-slider"
          type="range"
          min={0}
          max={7}
          step={0.01}
          value={value}
          onChange={(e) => onScrub(parseFloat(e.target.value))}
          aria-label="Slide through the 8 emotional stages from Disgust to Obsessed Killer Obsessed"
          aria-valuetext={STAGES[activeIdx].label}
          className="spectrum-slider absolute inset-x-0 top-0 w-full h-7 m-0"
          style={{ '--thumb-accent': rgbCss(rig.accent) } as React.CSSProperties}
        />

        {/* Tick marks aligned under the 8 stops */}
        <div className="relative flex justify-between px-2.5 mt-2.5 pointer-events-none">
          {STAGES.map((stage) => {
            const reached = value >= stage.id - 0.15;
            return (
              <div key={stage.id} className="flex flex-col items-center">
                <span
                  className="w-0.5 h-2 rounded-full transition-colors duration-150"
                  style={{
                    backgroundColor: reached
                      ? rgbCss(rig.accent)
                      : isDark
                        ? 'rgba(255,255,255,0.22)'
                        : 'rgba(15,23,42,0.18)',
                  }}
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* 8 Clickable Stage Stops (single-line, high-contrast interactive controls) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {STAGES.map((stage) => {
          const isActive = activeIdx === stage.id;
          return (
            <button
              key={stage.id}
              type="button"
              onClick={() => onSelectStage(stage.id)}
              className={`min-h-[42px] px-3 py-2 rounded-lg text-left text-xs font-medium transition-all duration-150 border whitespace-nowrap truncate focus-visible:outline-2 focus-visible:outline-offset-2 ${
                isActive
                  ? isDark
                    ? 'bg-white/15 text-white border-white/30 shadow-sm'
                    : 'bg-slate-900 text-white border-slate-900 shadow-sm'
                  : isDark
                    ? 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10 hover:text-white'
                    : 'bg-slate-100/80 text-slate-700 border-slate-200 hover:bg-slate-200/80 hover:text-slate-900'
              }`}
              title={stage.label}
            >
              <span className="font-mono-tabular opacity-65 mr-1.5">
                0{stage.id + 1}.
              </span>
              <span>{stage.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
