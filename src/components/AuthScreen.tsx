import { useState, type FormEvent } from 'react';
import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
} from 'firebase/auth';
import { ArrowLeft, Check, Eye, EyeOff, Mail } from 'lucide-react';
import { auth } from '../firebase';
import { ensureUserProfile } from '../services/firestoreTasks';
import {
  mapFirebaseAuthError,
  validateForgotPassword,
  validateSignIn,
  validateSignUp,
} from '../utils/authValidation';
import { downloadGlowupFlutterZip } from '../utils/flutterZip';
import { GlowupBrandMark } from './GlowupBrandMark';
import { ProductBottleGraphic } from './ProductBottleGraphic';

type AuthMode = 'signin' | 'signup' | 'forgot';

interface AuthScreenProps {
  onAuthComplete?: () => void;
}

export function AuthScreen({ onAuthComplete }: AuthScreenProps) {
  const [mode, setMode] = useState<AuthMode>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState('');
  const [resetSentTo, setResetSentTo] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setFieldErrors({});
    setServerError('');
    setResetSentTo('');
  };

  const handleSignInSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setServerError('');
    const check = validateSignIn(email, password);
    setFieldErrors(check.errors);
    if (!check.valid) return;

    setIsSubmitting(true);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      onAuthComplete?.();
    } catch (err) {
      const raw = err instanceof Error ? err.message : String(err);
      setServerError(mapFirebaseAuthError(raw).message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSignUpSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setServerError('');
    const check = validateSignUp(name, email, password, confirmPassword);
    setFieldErrors(check.errors);
    if (!check.valid) return;

    setIsSubmitting(true);
    try {
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
      await updateProfile(cred.user, { displayName: name.trim() });
      await ensureUserProfile(cred.user, name.trim());
      sendEmailVerification(cred.user).catch(() => {});
      onAuthComplete?.();
    } catch (err) {
      const raw = err instanceof Error ? err.message : String(err);
      setServerError(mapFirebaseAuthError(raw).message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleForgotSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setServerError('');
    const check = validateForgotPassword(email);
    setFieldErrors(check.errors);
    if (!check.valid) return;

    setIsSubmitting(true);
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setResetSentTo(email.trim());
    } catch (err) {
      const raw = err instanceof Error ? err.message : String(err);
      setServerError(mapFirebaseAuthError(raw).message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setServerError('');
    setFieldErrors({});
    setIsSubmitting(true);
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      onAuthComplete?.();
    } catch (err) {
      const raw = err instanceof Error ? err.message : String(err);
      setServerError(mapFirebaseAuthError(raw).message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FDF8F8] flex items-center justify-center px-5 py-8 lg:px-10">
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        {/* Editorial GlowUp Skincare Preview */}
        <div className="hidden lg:flex lg:col-span-6 flex-col justify-center pr-6">
          <GlowupBrandMark />
          <h1 className="mt-5 font-serif-display text-4xl font-bold text-[#2D2226] leading-tight text-balance">
            Your daily skincare ritual, effortlessly calm.
          </h1>
          <p className="mt-4 text-[15px] text-[#8C7A80] leading-relaxed max-w-md">
            Track your morning and night steps, organize your glow cabinet, and note how your skin feels each day.
          </p>

          <div className="mt-8 bg-white rounded-[26px] p-6 border border-[#F4E7EA] shadow-[0_14px_38px_-14px_rgba(212,134,152,0.2)] max-w-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] font-semibold tracking-wider text-[#C5788C] uppercase">
                  Daily Progress
                </p>
                <p className="font-serif-display text-xl font-bold text-[#2D2226] mt-0.5">
                  You&apos;re glowing!
                </p>
              </div>
              <span className="font-serif-display text-2xl font-bold text-[#D48698] tabular-nums">
                60%
              </span>
            </div>

            <div className="space-y-2.5 pt-2 border-t border-[#F6ECEF]">
              <div className="flex items-center gap-3">
                <ProductBottleGraphic category="Serum" size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-semibold tracking-wider text-[#C5788C] uppercase">
                    Step 3 · Serum
                  </p>
                  <p className="text-sm font-semibold text-[#2D2226] truncate">
                    Niacinamide 10% + Zinc
                  </p>
                </div>
                <span className="w-6 h-6 rounded-lg bg-[#D48698] text-white flex items-center justify-center shrink-0">
                  <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                </span>
              </div>

              <div className="flex items-center gap-3">
                <ProductBottleGraphic category="Moisturizer" size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-semibold tracking-wider text-[#C5788C] uppercase">
                    Step 4 · Moisturizer
                  </p>
                  <p className="text-sm font-semibold text-[#2D2226] truncate">
                    Ultra Facial Cream
                  </p>
                </div>
                <span className="w-6 h-6 rounded-lg border-2 border-[#DECED3] shrink-0" />
              </div>
            </div>
          </div>
        </div>

        {/* Auth Form Card */}
        <div className="lg:col-span-6 w-full max-w-md mx-auto">
          <div className="bg-white rounded-[28px] p-6 sm:p-8 border border-[#F4E7EA] shadow-[0_14px_40px_-14px_rgba(212,134,152,0.18)]">
            {mode === 'forgot' && (
              <button
                type="button"
                onClick={() => switchMode('signin')}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#8C7A80] hover:text-[#2D2226] mb-4 min-h-[44px] -ml-2 px-2 rounded-full transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to Sign In</span>
              </button>
            )}

            <div className="mb-6">
              <div className="lg:hidden mb-4">
                <GlowupBrandMark compact />
              </div>
              <h2 className="font-serif-display text-2xl font-bold text-[#2D2226] tracking-tight">
                {mode === 'signin' && 'Welcome back'}
                {mode === 'signup' && 'Create account'}
                {mode === 'forgot' && 'Reset password'}
              </h2>
              <p className="mt-1.5 text-sm text-[#8C7A80]">
                {mode === 'signin' && 'Sign in to open your skincare routine and cabinet.'}
                {mode === 'signup' && 'Create your GlowUp profile to save routines across devices.'}
                {mode === 'forgot' &&
                  'Enter your email address and we will send you a password reset link.'}
              </p>
            </div>

            {serverError && (
              <div
                role="alert"
                className="mb-5 rounded-2xl bg-[#FDF0F3] border border-[#D48698]/40 px-4 py-3 text-xs leading-relaxed text-[#9C485B]"
              >
                {serverError}
              </div>
            )}

            {resetSentTo && mode === 'forgot' ? (
              <div className="rounded-2xl bg-[#FDF8F8] border border-[#F2E0E5] p-5 text-center">
                <div className="w-11 h-11 rounded-full bg-[#D48698] text-white flex items-center justify-center mx-auto mb-3">
                  <Mail className="w-5 h-5" />
                </div>
                <h3 className="font-serif-display text-base font-semibold text-[#2D2226]">
                  Check your email
                </h3>
                <p className="mt-1.5 text-sm text-[#8C7A80] leading-relaxed">
                  We sent a password reset link to{' '}
                  <span className="font-semibold text-[#2D2226]">{resetSentTo}</span>.
                </p>
                <button
                  type="button"
                  onClick={() => switchMode('signin')}
                  className="mt-5 w-full h-12 rounded-full bg-[#D48698] text-white font-semibold text-sm hover:bg-[#C67286] transition-all"
                >
                  Return to Sign In
                </button>
              </div>
            ) : (
              <form
                onSubmit={
                  mode === 'signin'
                    ? handleSignInSubmit
                    : mode === 'signup'
                      ? handleSignUpSubmit
                      : handleForgotSubmit
                }
                noValidate
                className="space-y-4"
              >
                {mode === 'signup' && (
                  <div>
                    <label
                      htmlFor="auth-name"
                      className="block text-xs font-semibold text-[#6F5C63] mb-1.5"
                    >
                      Full Name
                    </label>
                    <input
                      id="auth-name"
                      type="text"
                      autoComplete="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Anila Balouch"
                      className="w-full h-12 rounded-2xl border border-[#ECE0E4] bg-[#FDFBFC] px-4 text-sm text-[#2D2226] placeholder:text-[#B9A7AE] focus:outline-none focus:border-[#D48698]"
                    />
                    {fieldErrors.name && (
                      <p className="mt-1.5 text-xs text-[#B8526B]">{fieldErrors.name}</p>
                    )}
                  </div>
                )}

                <div>
                  <label
                    htmlFor="auth-email"
                    className="block text-xs font-semibold text-[#6F5C63] mb-1.5"
                  >
                    Email Address
                  </label>
                  <input
                    id="auth-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full h-12 rounded-2xl border border-[#ECE0E4] bg-[#FDFBFC] px-4 text-sm text-[#2D2226] placeholder:text-[#B9A7AE] focus:outline-none focus:border-[#D48698]"
                  />
                  {fieldErrors.email && (
                    <p className="mt-1.5 text-xs text-[#B8526B]">{fieldErrors.email}</p>
                  )}
                </div>

                {mode !== 'forgot' && (
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label
                        htmlFor="auth-password"
                        className="block text-xs font-semibold text-[#6F5C63]"
                      >
                        Password
                      </label>
                      {mode === 'signin' && (
                        <button
                          type="button"
                          onClick={() => switchMode('forgot')}
                          className="text-xs font-semibold text-[#C5788C] hover:text-[#A95F73] py-1 px-1"
                        >
                          Forgot password?
                        </button>
                      )}
                    </div>
                    <div className="relative">
                      <input
                        id="auth-password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="At least 6 characters"
                        className="w-full h-12 rounded-2xl border border-[#ECE0E4] bg-[#FDFBFC] pl-4 pr-12 text-sm text-[#2D2226] placeholder:text-[#B9A7AE] focus:outline-none focus:border-[#D48698]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-1 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center rounded-xl text-[#8C7A80] hover:text-[#2D2226]"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    {fieldErrors.password && (
                      <p className="mt-1.5 text-xs text-[#B8526B]">{fieldErrors.password}</p>
                    )}
                  </div>
                )}

                {mode === 'signup' && (
                  <div>
                    <label
                      htmlFor="auth-confirm-password"
                      className="block text-xs font-semibold text-[#6F5C63] mb-1.5"
                    >
                      Confirm Password
                    </label>
                    <input
                      id="auth-confirm-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter password"
                      className="w-full h-12 rounded-2xl border border-[#ECE0E4] bg-[#FDFBFC] px-4 text-sm text-[#2D2226] placeholder:text-[#B9A7AE] focus:outline-none focus:border-[#D48698]"
                    />
                    {fieldErrors.confirmPassword && (
                      <p className="mt-1.5 text-xs text-[#B8526B]">{fieldErrors.confirmPassword}</p>
                    )}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="mt-2 w-full h-12 rounded-full bg-[#D48698] text-white font-semibold text-sm shadow-[0_10px_22px_-6px_rgba(212,134,152,0.55)] hover:bg-[#C67286] disabled:opacity-60 transition-all"
                >
                  {isSubmitting
                    ? 'Please wait...'
                    : mode === 'signin'
                      ? 'Sign In'
                      : mode === 'signup'
                        ? 'Sign Up'
                        : 'Send Reset Link'}
                </button>
              </form>
            )}

            {mode !== 'forgot' && (
              <>
                <div className="my-5 flex items-center gap-3">
                  <div className="h-px flex-1 bg-[#F2E9EC]" />
                  <span className="text-xs text-[#A5949A]">or</span>
                  <div className="h-px flex-1 bg-[#F2E9EC]" />
                </div>

                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={handleGoogleSignIn}
                  className="w-full h-12 rounded-full border border-[#ECE0E4] bg-white text-[#2D2226] font-semibold text-sm hover:bg-[#FDF8F8] disabled:opacity-60 transition-all flex items-center justify-center gap-2.5"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#EA4335"
                      d="M12 10.2v3.9h5.4c-.2 1.3-1.5 3.8-5.4 3.8-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.3 14.6 2.4 12 2.4 6.7 2.4 2.4 6.7 2.4 12S6.7 21.6 12 21.6c6.9 0 9.2-4.8 9.2-7.3 0-.5-.1-.9-.1-1.3H12z"
                    />
                  </svg>
                  <span>Continue with Google</span>
                </button>

                <p className="mt-6 text-center text-sm text-[#8C7A80]">
                  {mode === 'signin' ? (
                    <>
                      New here?{' '}
                      <button
                        type="button"
                        onClick={() => switchMode('signup')}
                        className="font-semibold text-[#C5788C] hover:text-[#A95F73] py-1 px-1"
                      >
                        Create an account
                      </button>
                    </>
                  ) : (
                    <>
                      Already have an account?{' '}
                      <button
                        type="button"
                        onClick={() => switchMode('signin')}
                        className="font-semibold text-[#C5788C] hover:text-[#A95F73] py-1 px-1"
                      >
                        Sign In
                      </button>
                    </>
                  )}
                </p>

                <div className="mt-4 pt-4 border-t border-[#F6ECEF] text-center">
                  <button
                    type="button"
                    onClick={() => void downloadGlowupFlutterZip()}
                    className="inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-[#8C7A80] hover:text-[#C5788C] py-2 px-3 rounded-full transition-colors"
                  >
                    Download Flutter Source (.zip)
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
