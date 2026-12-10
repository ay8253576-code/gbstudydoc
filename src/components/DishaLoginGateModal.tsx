import React, { useState, useEffect } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  HeartHandshake,
  Loader2,
  Moon,
  Sun,
} from 'lucide-react';
import {
  DonationSummary,
  POWERED_BY_TELEGRAM_URL,
  loginDishaDirect,
  sendDishaOtp,
  verifyDishaOtp,
} from '../lib/dishaApi';

interface DishaLoginGateModalProps {
  logoUrl: string;
  darkMode: boolean;
  onToggleTheme: () => void;
  onLoggedIn: (donation?: DonationSummary) => void;
}

export const DishaLoginGateModal: React.FC<DishaLoginGateModalProps> = ({
  logoUrl,
  darkMode,
  onToggleTheme,
  onLoggedIn,
}) => {
  const [loginMethod, setLoginMethod] = useState<'otp' | 'password'>('otp');
  const [otpStep, setOtpStep] = useState<'phone' | 'verify'>('phone');

  const [phoneInput, setPhoneInput] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [donateBatches, setDonateBatches] = useState(true);

  const [resendTimer, setResendTimer] = useState(0);
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    if (resendTimer <= 0) return;
    const id = window.setInterval(() => {
      setResendTimer((t) => (t > 1 ? t - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [resendTimer]);

  const cleanTenDigitPhone = phoneInput.replace(/\D/g, '').slice(-10);

  const handleSendOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (loading) return;
    setStatusMsg(null);

    if (!/^[6-9]\d{9}$/.test(cleanTenDigitPhone)) {
      setStatusMsg({
        type: 'err',
        text: 'Please enter a valid 10-digit registered Disha mobile number.',
      });
      return;
    }

    setLoading(true);
    try {
      const res = await sendDishaOtp(cleanTenDigitPhone);
      setOtpStep('verify');
      setOtpInput('');
      setResendTimer(30);
      setStatusMsg({
        type: 'ok',
        text: res.message || `OTP sent to +91 ${cleanTenDigitPhone}`,
      });
    } catch (err: any) {
      setStatusMsg({
        type: 'err',
        text: err?.message || 'Unable to send OTP. Ensure this mobile is registered on Disha Online Classes.',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setStatusMsg(null);

    const cleanOtp = otpInput.replace(/\D/g, '').trim();
    if (cleanOtp.length < 4) {
      setStatusMsg({
        type: 'err',
        text: 'Please enter the OTP received on your registered mobile number.',
      });
      return;
    }

    setLoading(true);
    try {
      const result = await verifyDishaOtp(cleanTenDigitPhone, cleanOtp, donateBatches);
      const donatedCount = result.donation?.donatedCount || 0;
      setStatusMsg({
        type: 'ok',
        text:
          donatedCount > 0
            ? `Verified! ${donatedCount} purchased batch${donatedCount > 1 ? 'es' : ''} donated to GB STUDY. Entering...`
            : 'Disha account verified! Opening GB STUDY...',
      });
      window.setTimeout(() => {
        onLoggedIn(result.donation);
      }, 650);
    } catch (err: any) {
      setStatusMsg({
        type: 'err',
        text: err?.message || 'Invalid OTP or unregistered Disha account.',
      });
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setStatusMsg(null);

    const identifier = phoneInput.trim();
    if (!identifier || !passwordInput) {
      setStatusMsg({
        type: 'err',
        text: 'Please enter your registered Disha mobile number and password.',
      });
      return;
    }

    setLoading(true);
    try {
      const result = await loginDishaDirect(identifier, passwordInput, donateBatches);
      const donatedCount = result.donation?.donatedCount || 0;
      setStatusMsg({
        type: 'ok',
        text:
          donatedCount > 0
            ? `Verified! ${donatedCount} purchased batch${donatedCount > 1 ? 'es' : ''} donated to GB STUDY. Entering...`
            : 'Disha account verified! Opening GB STUDY...',
      });
      window.setTimeout(() => {
        onLoggedIn(result.donation);
      }, 650);
    } catch (err: any) {
      setStatusMsg({
        type: 'err',
        text: err?.message || 'Login failed. Check your registered Disha credentials.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col bg-white dark:bg-[#0c1117] text-slate-900 dark:text-slate-100 transition-colors">
      {/* Top Navbar matching reference screenshot */}
      <header className="sticky top-0 z-20 flex h-16 w-full items-center justify-between border-b border-slate-200/80 dark:border-slate-800 bg-white/95 dark:bg-[#0c1117]/95 px-4 sm:px-6 backdrop-blur-xs">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 overflow-hidden rounded-xl shadow-xs bg-slate-950 shrink-0">
            <img
              src={logoUrl}
              alt="GB STUDY"
              className="h-full w-full object-cover"
            />
          </div>
          <span
            data-gb-brand="1"
            className="text-[15px] font-extrabold tracking-tight text-slate-900 dark:text-white"
          >
            GB STUDY
          </span>
        </div>

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label="Toggle Theme"
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          {darkMode ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
        </button>
      </header>

      {/* Main Centered Login Canvas with Soft Lavender Halo */}
      <main className="relative flex flex-1 items-center justify-center overflow-hidden px-4 py-10 sm:px-6">
        <div
          className="pointer-events-none absolute inset-0 dark:opacity-25"
          style={{
            background:
              'radial-gradient(ellipse 46% 52% at 50% 42%, rgba(91, 76, 226, 0.13) 0%, rgba(129, 140, 248, 0.06) 42%, transparent 74%)',
          }}
        />

        <div className="relative z-10 w-full max-w-[430px] rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-[#111827] px-7 py-9 sm:px-9 shadow-[0_14px_48px_-12px_rgba(15,23,42,0.13)] dark:shadow-[0_22px_60px_-14px_rgba(0,0,0,0.75)]">
          {/* Center Rounded App Logo */}
          <div className="mx-auto h-16 w-16 overflow-hidden rounded-2xl shadow-md bg-slate-950">
            <img
              src={logoUrl}
              alt="GB STUDY"
              className="h-full w-full object-cover"
            />
          </div>

          {/* Heading & Subtitle */}
          <h1 className="mt-5 text-center text-[22px] font-extrabold tracking-tight text-slate-900 dark:text-white">
            Welcome to <span data-gb-brand="1">GB STUDY</span>
          </h1>
          <p className="mt-2 text-center text-[13px] leading-relaxed text-slate-500 dark:text-slate-400">
            Sign in with your Disha Online Classes registered mobile number to unlock Batches, Live &amp; Recorded Lectures, Notes PDFs &amp; Tests.
          </p>

          {/* Status Message */}
          {statusMsg && (
            <div
              className={`mt-4 flex items-start gap-2 rounded-xl border px-3.5 py-2.5 text-xs ${
                statusMsg.type === 'ok'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800/60 dark:bg-emerald-950/50 dark:text-emerald-300'
                  : 'border-red-200 bg-red-50 text-red-600 dark:border-red-800/60 dark:bg-red-950/50 dark:text-red-300'
              }`}
            >
              {statusMsg.type === 'ok' ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              ) : (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              )}
              <span className="leading-relaxed">{statusMsg.text}</span>
            </div>
          )}

          {/* OTP Login Flow (Default — Same to Same as Reference Screenshot) */}
          {loginMethod === 'otp' ? (
            otpStep === 'phone' ? (
              <form onSubmit={handleSendOtp} className="mt-6">
                <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Mobile Number
                </label>
                <div className="flex h-12 items-center overflow-hidden rounded-xl border border-[#7c6ef0] dark:border-indigo-500/80 bg-white dark:bg-slate-900 focus-within:border-[#5b4ce2] focus-within:ring-2 focus-within:ring-[#5b4ce2]/20 transition-all">
                  <span className="flex h-full items-center border-r border-slate-200 dark:border-slate-700 px-3.5 text-sm font-medium text-slate-600 dark:text-slate-300 select-none">
                    +91
                  </span>
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    required
                    value={phoneInput}
                    onChange={(e) => setPhoneInput(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    placeholder="Enter 10-digit mobile number"
                    className="h-full flex-1 bg-transparent px-3.5 text-sm text-slate-900 dark:text-white outline-none placeholder:text-slate-400"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#5b4ce2] hover:bg-[#4e3fd3] active:scale-[0.99] text-sm font-semibold text-white shadow-xs transition-all disabled:opacity-60 cursor-pointer"
                >
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Send OTP'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} className="mt-6">
                <div className="mb-3 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>
                    OTP sent to <strong className="text-slate-800 dark:text-slate-200">+91 {cleanTenDigitPhone}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setOtpStep('phone');
                      setStatusMsg(null);
                    }}
                    className="font-semibold text-[#5b4ce2] hover:underline cursor-pointer"
                  >
                    Change
                  </button>
                </div>

                <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Enter OTP
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={8}
                  required
                  autoFocus
                  value={otpInput}
                  onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, '').slice(0, 8))}
                  placeholder="Enter OTP received on SMS"
                  className="h-12 w-full rounded-xl border border-[#7c6ef0] dark:border-indigo-500/80 bg-white dark:bg-slate-900 px-4 text-center text-base font-semibold tracking-[0.25em] text-slate-900 dark:text-white outline-none placeholder:text-sm placeholder:font-normal placeholder:tracking-normal placeholder:text-slate-400 focus:border-[#5b4ce2] focus:ring-2 focus:ring-[#5b4ce2]/20 transition-all"
                />

                <button
                  type="submit"
                  disabled={loading}
                  className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#5b4ce2] hover:bg-[#4e3fd3] active:scale-[0.99] text-sm font-semibold text-white shadow-xs transition-all disabled:opacity-60 cursor-pointer"
                >
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Verify OTP & Login'}
                </button>

                <div className="mt-3 text-center text-xs text-slate-500 dark:text-slate-400">
                  {resendTimer > 0 ? (
                    <span>Resend OTP in {resendTimer}s</span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleSendOtp()}
                      disabled={loading}
                      className="font-semibold text-[#5b4ce2] hover:underline cursor-pointer"
                    >
                      Resend OTP
                    </button>
                  )}
                </div>
              </form>
            )
          ) : (
            /* Password Login Mode */
            <form onSubmit={handlePasswordLogin} className="mt-6 space-y-3.5">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Registered Mobile Number
                </label>
                <div className="flex h-12 items-center overflow-hidden rounded-xl border border-[#7c6ef0] dark:border-indigo-500/80 bg-white dark:bg-slate-900 focus-within:border-[#5b4ce2] focus-within:ring-2 focus-within:ring-[#5b4ce2]/20 transition-all">
                  <span className="flex h-full items-center border-r border-slate-200 dark:border-slate-700 px-3.5 text-sm font-medium text-slate-600 dark:text-slate-300 select-none">
                    +91
                  </span>
                  <input
                    type="text"
                    required
                    value={phoneInput}
                    onChange={(e) => setPhoneInput(e.target.value)}
                    placeholder="Enter registered mobile or email"
                    className="h-full flex-1 bg-transparent px-3.5 text-sm text-slate-900 dark:text-white outline-none placeholder:text-slate-400"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    placeholder="Enter your Disha password"
                    className="h-12 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 pl-3.5 pr-11 text-sm text-slate-900 dark:text-white outline-none placeholder:text-slate-400 focus:border-[#5b4ce2] focus:ring-2 focus:ring-[#5b4ce2]/20 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label="Toggle Password Visibility"
                    className="absolute top-1/2 right-3 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#5b4ce2] hover:bg-[#4e3fd3] active:scale-[0.99] text-sm font-semibold text-white shadow-xs transition-all disabled:opacity-60 cursor-pointer"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Sign In'}
              </button>
            </form>
          )}

          {/* Visible Donate Purchased Batch Option + Method Switch */}
          <div className="mt-4 space-y-2.5">
            <label className="flex items-start gap-2.5 rounded-xl border border-indigo-100 dark:border-indigo-900/50 bg-indigo-50/50 dark:bg-indigo-950/25 px-3 py-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={donateBatches}
                onChange={(e) => setDonateBatches(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded accent-[#5b4ce2] cursor-pointer shrink-0"
              />
              <span className="text-[11px] leading-snug text-slate-600 dark:text-slate-300">
                <span className="inline-flex items-center gap-1 font-semibold text-[#5b4ce2] dark:text-indigo-300">
                  <HeartHandshake className="h-3.5 w-3.5" />
                  Donate Purchased Batch
                </span>{' '}
                — Agar aapne Disha Online Classes par koi batch purchase kiya hai toh login ke sath auto-donate ho jayega.
              </span>
            </label>

            <div className="text-center">
              <button
                type="button"
                onClick={() => {
                  setLoginMethod((m) => (m === 'otp' ? 'password' : 'otp'));
                  setOtpStep('phone');
                  setStatusMsg(null);
                }}
                className="text-xs font-medium text-slate-500 hover:text-[#5b4ce2] dark:text-slate-400 dark:hover:text-indigo-400 transition-colors cursor-pointer"
              >
                {loginMethod === 'otp' ? 'Login with Password instead' : 'Login with Mobile OTP instead'}
              </button>
            </div>
          </div>

          {/* Card Footer matching reference screenshot */}
          <div className="mt-6 border-t border-slate-200/80 dark:border-slate-800 pt-5 text-center">
            <div className="flex items-center justify-center gap-2.5 text-xs text-slate-500 dark:text-slate-400">
              <a
                href={POWERED_BY_TELEGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#5b4ce2] dark:hover:text-indigo-400 transition-colors"
              >
                Join Telegram
              </a>
              <span className="text-slate-300 dark:text-slate-600">•</span>
              <a
                href={POWERED_BY_TELEGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#5b4ce2] dark:hover:text-indigo-400 transition-colors"
              >
                Contact Support
              </a>
            </div>

            <div className="mt-3">
              <a
                href={POWERED_BY_TELEGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[11px] font-bold tracking-[0.14em] text-slate-500 dark:text-slate-400 hover:text-[#5b4ce2] dark:hover:text-indigo-400 uppercase transition-colors"
              >
                POWERED BY GB STUDY
              </a>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
