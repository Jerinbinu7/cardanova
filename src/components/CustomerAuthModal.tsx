import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Mail, ShieldCheck, ArrowRight, RotateCcw, Loader2, CheckCircle2 } from 'lucide-react';
import { customerAuthService } from '../services/customerAuthService';

interface CustomerAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export default function CustomerAuthModal({
  isOpen,
  onClose,
  onSuccess,
}: CustomerAuthModalProps) {
  const [step, setStep] = useState<'email' | 'code' | 'done'>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [resendTimer, setResendTimer] = useState(0);

  useEffect(() => {
    if (isOpen) {
      setStep('email');
      setCode('');
      setError('');
    }
  }, [isOpen]);

  useEffect(() => {
    if (resendTimer <= 0) return;
    const t = setTimeout(() => setResendTimer((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [resendTimer]);

  const handleSendCode = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await customerAuthService.sendEmailOtp(email);
      if (!res.success) {
        setError(res.error || 'Could not send verification code. Please try again.');
        return;
      }
      setStep('code');
      setResendTimer(30);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await customerAuthService.verifyEmailOtp(email, code);
      if (!res.success) {
        setError(res.error || 'Invalid or expired code. Please check your email and try again.');
        return;
      }
      setStep('done');
      setTimeout(() => {
        onSuccess?.();
        onClose();
      }, 900);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[950] flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#071309]/80 backdrop-blur-sm"
          />

          {/* Modal */}
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="customer-auth-title"
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.2 }}
            className="relative w-full max-w-md rounded-3xl bg-[#FAF8F5] text-[#112D15] shadow-2xl border border-[#C5A046]/40 overflow-hidden"
          >
            {/* Header Strip */}
            <div className="bg-[#071309] px-6 py-5 flex items-center justify-between border-b border-[#C5A046]/25">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-[#C5A046]/15 border border-[#C5A046]/40 flex items-center justify-center">
                  <ShieldCheck className="w-4 h-4 text-[#C5A046]" />
                </div>
                <div>
                  <h2
                    id="customer-auth-title"
                    className="font-display text-xl text-[#FAF8F5] leading-tight"
                  >
                    {step === 'email'
                      ? 'Sign In'
                      : step === 'code'
                      ? 'Check Your Email'
                      : 'Signed In'}
                  </h2>
                  <p className="text-[11px] text-stone-400">
                    No password needed · Sign-in link or code
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close sign in dialog"
                className="w-8 h-8 rounded-full flex items-center justify-center text-stone-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="p-6">
              {step === 'email' && (
                <form onSubmit={handleSendCode} className="space-y-4">
                  <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                    Sign in to view your order history and save your delivery address for faster checkout. Totally optional — guests can still order anytime.
                  </p>

                  <div>
                    <label
                      htmlFor="customer-auth-email"
                      className="block text-[11px] font-semibold uppercase tracking-wider text-[#8B712A] mb-1.5"
                    >
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        id="customer-auth-email"
                        type="email"
                        required
                        autoFocus
                        autoComplete="email"
                        inputMode="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full rounded-xl border border-stone-300 bg-white pl-10 pr-4 py-3 text-sm text-[#112D15] placeholder:text-stone-400 focus:outline-none focus:border-[#112D15] focus:ring-2 focus:ring-[#C5A046]/25 transition-all"
                      />
                    </div>
                  </div>

                  {error && (
                    <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5">
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full rounded-full bg-[#112D15] hover:bg-[#1B4221] text-[#FAF8F5] py-3 text-xs sm:text-sm font-semibold tracking-wide flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Sending code…</span>
                      </>
                    ) : (
                      <>
                        <span>Send Verification Code</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>
              )}

              {step === 'code' && (
                <form onSubmit={handleVerifyCode} className="space-y-4">
                  <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs sm:text-sm text-emerald-900 leading-relaxed">
                    We sent a sign-in email to <strong>{email}</strong>. Click the{' '}
                    <strong>Sign in</strong> link inside that email to log in automatically — or if you see a 6-digit code, enter it below.
                  </div>

                  <div>
                    <label
                      htmlFor="customer-auth-otp"
                      className="block text-[11px] font-semibold uppercase tracking-wider text-[#8B712A] mb-1.5"
                    >
                      6-Digit Code (If Shown in Email)
                    </label>
                    <input
                      id="customer-auth-otp"
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      autoFocus
                      maxLength={8}
                      value={code}
                      onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                      placeholder="••••••"
                      className="w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-center text-2xl font-semibold tracking-[0.4em] text-[#112D15] placeholder:text-stone-300 focus:outline-none focus:border-[#112D15] focus:ring-2 focus:ring-[#C5A046]/25 transition-all"
                    />
                  </div>

                  {error && (
                    <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5">
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={loading || code.length < 6}
                    className="w-full rounded-full bg-[#112D15] hover:bg-[#1B4221] text-[#FAF8F5] py-3 text-xs sm:text-sm font-semibold tracking-wide flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Verifying…</span>
                      </>
                    ) : (
                      <span>Verify &amp; Sign In</span>
                    )}
                  </button>

                  <div className="flex items-center justify-between pt-1 text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        setStep('email');
                        setCode('');
                        setError('');
                      }}
                      className="text-stone-500 hover:text-[#112D15] cursor-pointer"
                    >
                      Change email
                    </button>

                    <button
                      type="button"
                      disabled={resendTimer > 0 || loading}
                      onClick={() => void handleSendCode()}
                      className="inline-flex items-center gap-1 text-[#8B712A] hover:text-[#112D15] font-medium disabled:opacity-50 cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      {resendTimer > 0 ? `Resend in ${resendTimer}s` : 'Resend code'}
                    </button>
                  </div>
                </form>
              )}

              {step === 'done' && (
                <div className="py-6 text-center space-y-3">
                  <div className="w-14 h-14 mx-auto rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center">
                    <CheckCircle2 className="w-7 h-7" />
                  </div>
                  <h3 className="font-display text-2xl text-[#112D15]">Welcome to Cardanova</h3>
                  <p className="text-xs text-stone-500">Signed in as {email}</p>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
