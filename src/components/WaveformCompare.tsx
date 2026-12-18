import React from 'react';

interface WaveformCompareProps {
  originalPeaks: number[];
  vocalPeaks?: number[];
  activeTrack: 'original' | 'vocals' | 'music';
}

export const WaveformCompare: React.FC<WaveformCompareProps> = ({
  originalPeaks,
  vocalPeaks,
  activeTrack,
}) => {
  const bars = originalPeaks.length > 0 ? originalPeaks : new Array(64).fill(0.08);

  return (
    <div
      className="rounded-xl border border-slate-800 bg-[#0F172A] p-4"
      aria-label="Audio waveform comparison"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
        <span className="font-medium">
          {vocalPeaks ? 'Sound Level · Original vs. Clean Voice' : 'Original Sound Level'}
        </span>
        {vocalPeaks && (
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5 text-slate-400">
              <span className="h-2 w-2 rounded-xs bg-slate-500/80" aria-hidden="true" />
              Original
            </span>
            <span className="inline-flex items-center gap-1.5 text-teal-300">
              <span className="h-2 w-2 rounded-xs bg-teal-400" aria-hidden="true" />
              Clean Voice
            </span>
          </div>
        )}
      </div>

      <div
        className="flex h-20 items-center gap-[2px]"
        data-testid="waveform-bars"
        role="img"
        aria-label={
          vocalPeaks
            ? 'Comparison waveform showing isolated vocals overlaid on original audio'
            : 'Original audio waveform'
        }
      >
        {bars.map((origVal, idx) => {
          const origHeight = Math.max(8, Math.round(origVal * 100));
          const vocalVal = vocalPeaks ? vocalPeaks[idx] ?? 0 : null;
          const vocalHeight = vocalVal !== null ? Math.max(6, Math.round(vocalVal * 100)) : null;

          return (
            <div key={idx} className="relative flex h-full flex-1 items-center justify-center">
              <div
                className="w-full rounded-xs bg-slate-600/50 transition-all duration-150"
                style={{ height: `${origHeight}%` }}
              />
              {vocalHeight !== null && (
                <div
                  className={`absolute w-full rounded-xs transition-all duration-150 ${
                    activeTrack === 'music' ? 'bg-amber-400/85' : 'bg-teal-400/90'
                  }`}
                  style={{ height: `${vocalHeight}%` }}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
