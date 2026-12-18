import React from 'react';
import { AlertTriangle, CheckCircle2, Lock, ShieldAlert } from 'lucide-react';

interface MacInstallGuideProps {
  compact?: boolean;
  macFilename?: string;
}

/**
 * Transparent macOS first-launch approval guide + visual System Settings illustration.
 * Explains that KeepVoice.app is not yet Apple-notarized ($99/year Apple Developer fee)
 * and walks users through System Settings -> Privacy & Security -> "Open Anyway".
 */
export const MacInstallGuide: React.FC<MacInstallGuideProps> = ({
  compact = false,
  macFilename = 'KeepVoice-Mac.dmg',
}) => {
  const settingsVisual = (
    <div
      className="rounded-xl border border-slate-700/80 bg-[#111827] text-slate-100 shadow-lg overflow-hidden"
      role="img"
      aria-label='Visual guide to macOS System Settings showing Privacy and Security selected in the sidebar, and the Security panel highlighting the Open Anyway button next to "KeepVoice.app" was blocked to protect your Mac.'
    >
      {/* macOS Window Title Bar */}
      <div className="flex items-center justify-between border-b border-white/10 bg-[#1E293B] px-3.5 py-2 text-[11px] text-slate-300">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
        </div>
        <span className="font-semibold text-slate-100">System Settings</span>
        <span className="text-[10px] text-slate-400">macOS</span>
      </div>

      {/* Window Body: Sidebar + Security Pane */}
      <div className="grid grid-cols-1 sm:grid-cols-12">
        {/* Left Sidebar Mock */}
        <div className="sm:col-span-4 border-b sm:border-b-0 sm:border-e border-white/10 bg-white/[0.02] p-3 space-y-1.5 text-[11px]">
          <div className="rounded-md px-2.5 py-1.5 text-slate-400">General</div>
          <div className="rounded-md px-2.5 py-1.5 text-slate-400">Appearance</div>
          <div className="flex items-center gap-2 rounded-md bg-teal-600/90 px-2.5 py-1.5 font-semibold text-white shadow-xs">
            <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">Privacy &amp; Security</span>
          </div>
          <div className="rounded-md px-2.5 py-1.5 text-slate-400">Desktop &amp; Dock</div>
        </div>

        {/* Right Detail Pane Mock */}
        <div className="sm:col-span-8 p-3.5 sm:p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-bold text-white">Security</p>
            <span className="text-[10px] font-medium text-teal-300">Scroll down to find this</span>
          </div>

          <div className="rounded-lg border border-white/10 bg-white/[0.04] p-3 space-y-2.5">
            <div className="flex items-center justify-between gap-3 text-[11px] text-slate-300 pb-2 border-b border-white/10">
              <span>Allow applications from</span>
              <span className="rounded bg-white/10 px-2 py-0.5 text-[10px] text-slate-200">
                App Store &amp; Known Developers
              </span>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-0.5">
              <div className="space-y-0.5 text-[11px] leading-snug">
                <p className="font-semibold text-amber-200">
                  &ldquo;KeepVoice.app&rdquo; was blocked to protect your Mac.
                </p>
                <p className="text-[10px] text-slate-400">
                  Not yet Apple-notarized · Click to approve once
                </p>
              </div>
              <span className="inline-flex items-center justify-center rounded-md border border-teal-300 bg-teal-500 px-3 py-1.5 text-[11px] font-bold text-slate-950 shadow-sm ring-2 ring-teal-400/50 whitespace-nowrap shrink-0">
                Open Anyway
              </span>
            </div>
          </div>

          <p className="text-[10px] text-slate-400 leading-relaxed">
            After clicking <strong className="text-slate-200">Open Anyway</strong>, enter your Mac
            password or Touch ID and confirm <strong className="text-slate-200">Open</strong>.
            macOS remembers this choice for future launches.
          </p>
        </div>
      </div>
    </div>
  );

  if (compact) {
    return (
      <div className="space-y-3 rounded-xl border border-amber-200 bg-amber-50/70 p-3.5">
        <div className="flex items-start gap-2.5">
          <ShieldAlert className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-1 text-xs text-slate-800 leading-relaxed">
            <p className="font-bold text-slate-900">
              First-launch approval required (not yet Apple-notarized)
            </p>
            <p className="text-slate-700">
              Apple charges <strong>$99/year</strong> for Developer ID notarization, which we have
              not purchased yet while starting out 100% free. After dragging{' '}
              <strong>KeepVoice.app</strong> into Applications, try opening it once, then open{' '}
              <strong>System Settings → Privacy &amp; Security</strong> and click{' '}
              <strong>Open Anyway</strong>:
            </p>
          </div>
        </div>
        {settingsVisual}
      </div>
    );
  }

  return (
    <section
      id="mac-first-launch"
      aria-labelledby="mac-first-launch-heading"
      className="rounded-2xl border border-amber-200/90 bg-amber-50/55 p-6 md:p-8 space-y-6"
    >
      <div className="flex flex-col md:flex-row md:items-start gap-4">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-100 border border-amber-200 text-amber-800 shrink-0">
          <AlertTriangle className="h-5 w-5" aria-hidden="true" />
        </div>
        <div className="space-y-2 max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-[0.12em] text-amber-800">
            Important First-Launch Note · Unsigned Open-Source Build
          </p>
          <h2
            id="mac-first-launch-heading"
            className="font-display text-xl md:text-2xl font-bold tracking-tight text-slate-900"
          >
            Not yet Apple-notarized — approve once in macOS System Settings
          </h2>
          <p className="text-sm text-slate-700 leading-relaxed">
            Apple requires a paid <strong>Apple Developer Program membership ($99/year)</strong> to
            notarize macOS apps so Gatekeeper opens them without a warning. Because Keep Voice is
            starting out 100% free and self-funded, we have <strong>not notarized the Mac build yet</strong>.
            The full source code is open to inspect on GitHub (GPL-3.0-or-later) and the app makes
            zero network calls after install.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <ol className="lg:col-span-5 space-y-3 text-sm text-slate-800">
          <li className="flex items-start gap-3 rounded-xl border border-slate-200/90 bg-white p-3.5">
            <span className="font-mono-tabular text-xs font-bold text-teal-800 bg-teal-50 border border-teal-200 rounded-md px-2 py-0.5 shrink-0">
              01
            </span>
            <p className="text-xs sm:text-sm leading-relaxed">
              Open <strong>{macFilename}</strong>, drag <strong>KeepVoice.app</strong> into your{' '}
              <strong>Applications</strong> folder, and double-click it once. When macOS blocks it,
              click <strong>Done</strong>.
            </p>
          </li>
          <li className="flex items-start gap-3 rounded-xl border border-slate-200/90 bg-white p-3.5">
            <span className="font-mono-tabular text-xs font-bold text-teal-800 bg-teal-50 border border-teal-200 rounded-md px-2 py-0.5 shrink-0">
              02
            </span>
            <p className="text-xs sm:text-sm leading-relaxed">
              Open <strong>System Settings</strong> → <strong>Privacy &amp; Security</strong>, then
              scroll down to the <strong>Security</strong> section.
            </p>
          </li>
          <li className="flex items-start gap-3 rounded-xl border border-slate-200/90 bg-white p-3.5">
            <span className="font-mono-tabular text-xs font-bold text-teal-800 bg-teal-50 border border-teal-200 rounded-md px-2 py-0.5 shrink-0">
              03
            </span>
            <p className="text-xs sm:text-sm leading-relaxed">
              Click <strong>Open Anyway</strong> next to <em>&ldquo;KeepVoice.app&rdquo; was blocked</em>,
              confirm with your Mac password or Touch ID, and choose <strong>Open</strong>.
            </p>
          </li>
          <li className="flex items-center gap-2 px-1 text-xs font-medium text-teal-900">
            <CheckCircle2 className="h-4 w-4 text-teal-700 shrink-0" aria-hidden="true" />
            <span>One-time step — macOS opens KeepVoice normally every time afterward.</span>
          </li>
        </ol>

        <div className="lg:col-span-7">{settingsVisual}</div>
      </div>
    </section>
  );
};
