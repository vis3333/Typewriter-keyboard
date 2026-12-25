import React, { useState } from 'react';
import { Check, ChevronRight, GitBranch, Smartphone } from 'lucide-react';

export function SetupWizardPreview() {
  const [step1Done, setStep1Done] = useState(false);
  const [step2Done, setStep2Done] = useState(false);

  return (
    <section id="setup" className="border-t border-[#171717]/10 py-16 sm:py-20">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
          {/* Interactive Companion 2-Step Wizard Preview */}
          <div className="flex flex-col lg:col-span-6">
            <p className="text-xs font-medium tracking-wide text-[#57534E]">
              Companion app onboarding · MainActivity.kt
            </p>
            <h2
              className="mt-2 text-3xl font-semibold tracking-tight text-[#171717] sm:text-4xl"
              style={{ fontFamily: 'var(--font-display)', textWrap: 'balance' }}
            >
              2-Step Android Setup Wizard
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-[#57534E]">
              On Android, the companion app reads <code className="font-mono text-[13px] text-[#171717]">InputMethodManager</code> and{' '}
              <code className="font-mono text-[13px] text-[#171717]">DEFAULT_INPUT_METHOD</code> on resume to verify setup in real time. Try the interactive state preview below.
            </p>

            <div className="mt-8 flex flex-1 flex-col justify-center rounded-2xl border border-[#171717]/10 bg-white p-6">
              <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#171717]/8">
                <div>
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#171717]">
                    <span>01. Enable in System Settings</span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#57534E]">
                    {step1Done
                      ? 'TypeCraft IME is registered in enabledInputMethodList.'
                      : 'Deep-links directly to Settings.ACTION_INPUT_METHOD_SETTINGS.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setStep1Done((v) => !v)}
                  className={`inline-flex h-10 items-center gap-1.5 rounded-lg px-4 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    step1Done
                      ? 'bg-[#1F6E43] text-white'
                      : 'bg-[#B92B27] text-white hover:bg-[#9E2320]'
                  }`}
                >
                  {step1Done ? <Check className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
                  <span>{step1Done ? 'Enabled' : 'Open Settings'}</span>
                </button>
              </div>

              <div className="flex items-start justify-between gap-4 pt-5">
                <div>
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#171717]">
                    <span>02. Switch active keyboard</span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#57534E]">
                    {step2Done
                      ? 'Selected as DEFAULT_INPUT_METHOD across all apps.'
                      : 'Triggers InputMethodManager.showInputMethodPicker().'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (!step1Done) setStep1Done(true);
                    setStep2Done((v) => !v);
                  }}
                  className={`inline-flex h-10 items-center gap-1.5 rounded-lg px-4 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    step2Done
                      ? 'bg-[#1F6E43] text-white'
                      : 'bg-[#171717] text-[#F4F2EE] hover:bg-[#2F2B28]'
                  }`}
                >
                  {step2Done ? <Check className="h-3.5 w-3.5" /> : <Smartphone className="h-3.5 w-3.5" />}
                  <span>{step2Done ? 'Selected' : 'Choose IME'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* GitHub Actions CI/CD Build Pipeline */}
          <div className="flex flex-col lg:col-span-6">
            <p className="text-xs font-medium tracking-wide text-[#57534E]">
              Automated builds · .github/workflows/build_apk.yml
            </p>
            <h2
              className="mt-2 text-3xl font-semibold tracking-tight text-[#171717] sm:text-4xl"
              style={{ fontFamily: 'var(--font-display)', textWrap: 'balance' }}
            >
              One Push, Ready-to-Install APK
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-[#57534E]">
              Export the ZIP, push it to GitHub, and Actions builds both Debug and unsigned Release APKs using JDK 17 and Gradle 8.10.2.
            </p>

            <div className="mt-8 flex flex-1 flex-col justify-between rounded-2xl border border-[#171717]/10 bg-white p-6">
              <ol className="divide-y divide-[#171717]/8 text-sm">
                <li className="flex items-start gap-3 pb-3.5">
                  <span className="font-mono text-xs font-medium text-[#B92B27] tabular-nums pt-0.5">01</span>
                  <div>
                    <div className="font-medium text-[#171717]">JDK 17 &amp; Procedural Audio Check</div>
                    <p className="mt-0.5 text-xs text-[#57534E]">
                      Sets up Temurin 17 and runs <code className="font-mono text-[11px]">generate_switch_audio.py</code> if any WAV asset is missing.
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3 py-3.5">
                  <span className="font-mono text-xs font-medium text-[#B92B27] tabular-nums pt-0.5">02</span>
                  <div>
                    <div className="font-medium text-[#171717]">Gradle Assemble Debug &amp; Release</div>
                    <p className="mt-0.5 text-xs text-[#57534E]">
                      Compiles Kotlin 2.0 + Compose BOM against min SDK 26 / target SDK 35.
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3 pt-3.5">
                  <span className="font-mono text-xs font-medium text-[#B92B27] tabular-nums pt-0.5">03</span>
                  <div>
                    <div className="font-medium text-[#171717]">Copy to /release-apk &amp; Upload Artifact</div>
                    <p className="mt-0.5 text-xs text-[#57534E]">
                      Outputs <code className="font-mono text-[11px]">TypeCraft-IME-debug.apk</code> and <code className="font-mono text-[11px]">TypeCraft-IME-release-unsigned.apk</code> for 30 days.
                    </p>
                  </div>
                </li>
              </ol>

              <div className="mt-5 flex items-center gap-2 border-t border-[#171717]/8 pt-4 text-xs text-[#57534E]">
                <GitBranch className="h-3.5 w-3.5 text-[#171717]" />
                <span>Triggers on push to <code className="font-mono text-[#171717]">main</code>, <code className="font-mono text-[#171717]">master</code>, pull requests, or manual dispatch.</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
