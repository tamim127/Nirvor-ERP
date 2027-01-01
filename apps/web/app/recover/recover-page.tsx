'use client';

import Link from 'next/link';
import {
  type ClipboardEvent,
  type FormEvent,
  type KeyboardEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  ArrowRightIcon,
  BangladeshSkylineBackdrop,
  BoltIcon,
  CheckIcon,
  NirvorLogoMark,
  ShieldCheckIcon,
} from '../home/icons';
import {
  ArrowLeftIcon,
  AuthLanguageToggle,
  AuthMiniDashboardPreview,
  EyeIcon,
  EyeOffIcon,
  InfoIcon,
  LockIcon,
  MailIcon,
} from '../sign-in/auth-shared';
import '../auth-pages.css';

type RecoveryStep = 1 | 2 | 3 | 4;

const RECOVERY_STEPS = [
  { id: 1, label: 'Verify Email' },
  { id: 2, label: 'Reset Password' },
  { id: 3, label: 'Complete' },
];

const OTP_SLOTS = [0, 1, 2, 3, 4, 5] as const;

export function RecoverPage() {
  const [lang, setLang] = useState<'en' | 'bn'>('en');
  const [step, setStep] = useState<RecoveryStep>(1);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState<string[]>(['', '', '', '', '', '']);
  const [resendSeconds, setResendSeconds] = useState(53);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (step !== 2 || resendSeconds <= 0) {
      return;
    }
    const timer = window.setTimeout(() => {
      setResendSeconds((prev) => prev - 1);
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [step, resendSeconds]);

  const passwordRules = useMemo(
    () => [
      { id: 'len', label: 'At least 8 characters', met: newPassword.length >= 8 },
      { id: 'num', label: 'Include a number', met: /\d/.test(newPassword) },
      {
        id: 'special',
        label: 'Include a special character (e.g. !@#$)',
        met: /[^A-Za-z0-9]/.test(newPassword),
      },
    ],
    [newPassword],
  );

  const stepperActive = step === 1 ? 1 : step === 2 || step === 3 ? 2 : 3;

  function handleSendCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      setErrorMessage('Please enter the email address associated with your Nirvor ERP account.');
      return;
    }
    setErrorMessage('');
    setResendSeconds(53);
    setStep(2);
  }

  function handleOtpChange(index: number, rawValue: string) {
    const digit = rawValue.replace(/\D/g, '').slice(-1);
    const next = [...otp];
    next[index] = digit;
    setOtp(next);
    if (digit && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  }

  function handleOtpKeyDown(index: number, event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Backspace' && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  }

  function handleOtpPaste(event: ClipboardEvent<HTMLInputElement>) {
    const pasted = event.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) {
      return;
    }
    event.preventDefault();
    const next = ['', '', '', '', '', ''];
    for (let i = 0; i < pasted.length; i += 1) {
      next[i] = pasted[i] ?? '';
    }
    setOtp(next);
    const focusIdx = Math.min(pasted.length, 5);
    otpRefs.current[focusIdx]?.focus();
  }

  function handleVerifyOtp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (otp.join('').length < 6) {
      setErrorMessage('Please enter all 6 digits of the verification code.');
      return;
    }
    setErrorMessage('');
    setStep(3);
  }

  function handleResetPassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!passwordRules.every((rule) => rule.met)) {
      setErrorMessage('Please meet all password requirements.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMessage('New password and confirmation do not match.');
      return;
    }
    setErrorMessage('');
    setStep(4);
  }

  return (
    <div className="auth-root" lang={lang}>
      <a className="auth-skip-link" href="#recover-form">
        Skip to Account Recovery
      </a>

      <div className="auth-split">
        <aside className="auth-hero" aria-label="Account recovery security highlights">
          <Link href="/" className="auth-brand-link">
            <NirvorLogoMark className="auth-brand-mark" />
            <span>Nirvor ERP</span>
          </Link>

          <div className="auth-hero-content">
            <span className="auth-eyebrow">
              <span className="auth-eyebrow-line" aria-hidden="true" />
              BUSINESS ERP PLATFORM
            </span>
            <h1 className="auth-hero-title">
              Never Lose Access to <span className="auth-hero-accent">Your Business</span>
            </h1>
            <p className="auth-hero-subtitle">
              Quick and secure account recovery to get you back to Nirvor ERP.
            </p>

            <div className="auth-hero-features">
              <div className="auth-hero-feature">
                <span className="auth-hero-feature-icon">
                  <BoltIcon width={18} height={18} />
                </span>
                <div>
                  <p className="auth-hero-feature-title">Fast Recovery</p>
                  <p className="auth-hero-feature-desc">Reset your password in minutes.</p>
                </div>
              </div>
              <div className="auth-hero-feature">
                <span className="auth-hero-feature-icon">
                  <ShieldCheckIcon width={18} height={18} />
                </span>
                <div>
                  <p className="auth-hero-feature-title">Secure &amp; Verified</p>
                  <p className="auth-hero-feature-desc">We verify it&apos;s really you.</p>
                </div>
              </div>
              <div className="auth-hero-feature">
                <span className="auth-hero-feature-icon">
                  <LockIcon width={18} height={18} />
                </span>
                <div>
                  <p className="auth-hero-feature-title">Keep Your Data Safe</p>
                  <p className="auth-hero-feature-desc">Your business data stays protected.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="auth-laptop-wrap">
            <AuthMiniDashboardPreview compact />
          </div>

          <div className="auth-hero-skyline">
            <BangladeshSkylineBackdrop />
          </div>
        </aside>

        <main className="auth-main" id="recover-form">
          <div className="auth-topbar">
            <AuthLanguageToggle
              lang={lang}
              onToggle={() => setLang((prev) => (prev === 'en' ? 'bn' : 'en'))}
            />
          </div>

          <div className="auth-card-center">
            <section className="auth-card" aria-labelledby="recover-heading">
              <div className="auth-card-brand">
                <NirvorLogoMark width={30} height={30} />
                <span>Nirvor ERP</span>
              </div>

              <h2 id="recover-heading" className="auth-card-title">
                {lang === 'en' ? 'Recover Your Account' : 'আপনার অ্যাকাউন্ট পুনরুদ্ধার করুন'}
              </h2>
              <p className="auth-card-subtitle">
                Forgot your password? No problem. Enter your registered email and we&apos;ll send
                you a verification code to reset it.
              </p>

              <ol className="auth-stepper auth-stepper-3" aria-label="Account recovery progress">
                {RECOVERY_STEPS.map((item) => {
                  const isDone = item.id < stepperActive || step === 4;
                  const isActive = item.id === stepperActive && step !== 4;
                  return (
                    <li
                      key={item.id}
                      className={`auth-step-item ${isActive ? 'is-active' : ''} ${isDone ? 'is-done' : ''}`}
                      aria-current={isActive ? 'step' : undefined}
                    >
                      <span className="auth-step-circle">
                        {isDone ? <CheckIcon width={14} height={14} /> : item.id}
                      </span>
                      <span className="auth-step-label">{item.label}</span>
                    </li>
                  );
                })}
              </ol>

              {errorMessage ? (
                <div className="auth-banner auth-banner-error" role="alert">
                  <InfoIcon width={18} height={18} />
                  <span>{errorMessage}</span>
                </div>
              ) : null}

              {step === 1 ? (
                <form className="auth-form" onSubmit={handleSendCode} noValidate>
                  <div className="auth-recover-hero-icon" aria-hidden="true">
                    <MailIcon width={42} height={42} />
                  </div>

                  <div className="auth-field">
                    <label className="auth-label" htmlFor="recover-email">
                      Email Address<span className="auth-required">*</span>
                    </label>
                    <div className="auth-input-wrap">
                      <MailIcon className="auth-input-icon" />
                      <input
                        id="recover-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        className="auth-input has-left-icon"
                        placeholder="ahmed@company.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="auth-banner auth-banner-info">
                    <InfoIcon width={18} height={18} />
                    <span>
                      Enter the email address associated with your Nirvor ERP account. We&apos;ll
                      send a 6-digit verification code to this email.
                    </span>
                  </div>

                  <button type="submit" className="auth-btn-primary">
                    <span>Send Verification Code</span>
                    <ArrowRightIcon width={18} height={18} />
                  </button>
                </form>
              ) : null}

              {step === 2 ? (
                <form className="auth-form" onSubmit={handleVerifyOtp} noValidate>
                  <div className="auth-recover-hero-icon" aria-hidden="true">
                    <MailIcon width={38} height={38} />
                  </div>

                  <div>
                    <h3 className="auth-section-heading">Check Your Email</h3>
                    <p className="auth-section-sub">
                      We&apos;ve sent a 6-digit verification code to <strong>{email}</strong>. Demo
                      code: <strong>482719</strong>.
                    </p>
                  </div>

                  <fieldset
                    className="auth-otp-grid"
                    style={{ border: 0, padding: 0 }}
                    aria-label="6-digit verification code"
                  >
                    {OTP_SLOTS.map((slot) => (
                      <input
                        key={`otp-slot-${slot}`}
                        ref={(el) => {
                          otpRefs.current[slot] = el;
                        }}
                        type="text"
                        inputMode="numeric"
                        maxLength={1}
                        aria-label={`Verification code digit ${slot + 1}`}
                        className="auth-otp-input"
                        value={otp[slot] ?? ''}
                        onChange={(e) => handleOtpChange(slot, e.target.value)}
                        onKeyDown={(e) => handleOtpKeyDown(slot, e)}
                        onPaste={handleOtpPaste}
                      />
                    ))}
                  </fieldset>

                  <button type="submit" className="auth-btn-primary">
                    <span>Verify Code</span>
                    <ArrowRightIcon width={18} height={18} />
                  </button>

                  <div className="auth-row-between">
                    <button
                      type="button"
                      className="auth-text-btn"
                      onClick={() => {
                        setErrorMessage('');
                        setStep(1);
                      }}
                    >
                      &larr; Change email
                    </button>

                    <button
                      type="button"
                      className="auth-text-btn"
                      disabled={resendSeconds > 0}
                      onClick={() => setResendSeconds(53)}
                    >
                      {resendSeconds > 0 ? `Resend (${resendSeconds}s)` : 'Resend Code'}
                    </button>
                  </div>
                </form>
              ) : null}

              {step === 3 ? (
                <form className="auth-form" onSubmit={handleResetPassword} noValidate>
                  <div>
                    <h3 className="auth-section-heading">Create a New Password</h3>
                    <p className="auth-section-sub">
                      Choose a strong password for <strong>{email}</strong>.
                    </p>
                  </div>

                  <div className="auth-field">
                    <label className="auth-label" htmlFor="recover-new-password">
                      New Password<span className="auth-required">*</span>
                    </label>
                    <div className="auth-input-wrap">
                      <LockIcon className="auth-input-icon" />
                      <input
                        id="recover-new-password"
                        type={showNewPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        className="auth-input has-left-icon has-right-btn"
                        placeholder="Enter new password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        required
                      />
                      <button
                        type="button"
                        className="auth-input-action"
                        onClick={() => setShowNewPassword((prev) => !prev)}
                        aria-label={showNewPassword ? 'Hide password' : 'Show password'}
                      >
                        {showNewPassword ? (
                          <EyeOffIcon width={18} height={18} />
                        ) : (
                          <EyeIcon width={18} height={18} />
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="auth-field">
                    <label className="auth-label" htmlFor="recover-confirm-password">
                      Confirm Password<span className="auth-required">*</span>
                    </label>
                    <div className="auth-input-wrap">
                      <LockIcon className="auth-input-icon" />
                      <input
                        id="recover-confirm-password"
                        type={showConfirmPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        className="auth-input has-left-icon has-right-btn"
                        placeholder="Confirm new password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                      />
                      <button
                        type="button"
                        className="auth-input-action"
                        onClick={() => setShowConfirmPassword((prev) => !prev)}
                        aria-label={
                          showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'
                        }
                      >
                        {showConfirmPassword ? (
                          <EyeOffIcon width={18} height={18} />
                        ) : (
                          <EyeIcon width={18} height={18} />
                        )}
                      </button>
                    </div>
                  </div>

                  <ul className="auth-guidelines-list" aria-label="Password requirements">
                    {passwordRules.map((rule) => (
                      <li
                        key={rule.id}
                        className={`auth-guideline-item ${rule.met ? 'is-met' : ''}`}
                      >
                        <span className="auth-guideline-dot" aria-hidden="true">
                          <CheckIcon width={11} height={11} />
                        </span>
                        <span>{rule.label}</span>
                      </li>
                    ))}
                  </ul>

                  <button type="submit" className="auth-btn-primary">
                    <span>Reset Password</span>
                    <ArrowRightIcon width={18} height={18} />
                  </button>
                </form>
              ) : null}

              {step === 4 ? (
                <div className="auth-form" style={{ textAlign: 'center' }}>
                  <div className="auth-success-badge" aria-hidden="true">
                    <CheckIcon width={28} height={28} />
                  </div>
                  <h3 className="auth-section-heading">Password Reset Successful</h3>
                  <p className="auth-section-sub">
                    Your password has been updated. You can now sign in to your Nirvor ERP account.
                  </p>
                  <Link href="/sign-in" className="auth-btn-primary">
                    <span>Go to Sign In</span>
                    <ArrowRightIcon width={18} height={18} />
                  </Link>
                </div>
              ) : null}

              <p className="auth-card-footer">
                <Link
                  href="/sign-in"
                  className="auth-link"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                >
                  <ArrowLeftIcon width={15} height={15} />
                  <span>Back to Sign In</span>
                </Link>
              </p>
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}
