'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { type FormEvent, useMemo, useState } from 'react';
import {
  ArrowRightIcon,
  BangladeshSkylineBackdrop,
  BoltIcon,
  CheckIcon,
  LayersIcon,
  NirvorLogoMark,
  ShieldCheckIcon,
} from '../home/icons';
import { saveAuthSession } from '../lib/auth-session';
import {
  AuthLanguageToggle,
  AuthMiniDashboardPreview,
  BangladeshFlagBadge,
  EyeIcon,
  EyeOffIcon,
  InfoIcon,
  LockIcon,
  MailIcon,
  UserIcon,
} from '../sign-in/auth-shared';
import '../auth-pages.css';

const SIGNUP_STEPS = [
  { id: 1, label: 'Account Info' },
  { id: 2, label: 'Business Details' },
  { id: 3, label: 'Select Modules' },
  { id: 4, label: 'Complete' },
];

export function SignUpPage() {
  const router = useRouter();
  const [lang, setLang] = useState<'en' | 'bn'>('en');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [agreedTerms, setAgreedTerms] = useState(true);
  const [marketingOptIn, setMarketingOptIn] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const passwordRules = useMemo(
    () => [
      { id: 'len', label: 'At least 8 characters', met: password.length >= 8 },
      { id: 'upper', label: 'One uppercase letter (A–Z)', met: /[A-Z]/.test(password) },
      { id: 'lower', label: 'One lowercase letter (a–z)', met: /[a-z]/.test(password) },
      { id: 'num', label: 'One number (0–9)', met: /\d/.test(password) },
      {
        id: 'special',
        label: 'One special character (e.g. !@#$)',
        met: /[^A-Za-z0-9]/.test(password),
      },
    ],
    [password],
  );

  const allRulesMet = passwordRules.every((rule) => rule.met);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!fullName.trim()) {
      setErrorMessage('Please enter your full name.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }
    if (phone.replace(/\D/g, '').length < 9) {
      setErrorMessage('Please enter a valid Bangladesh mobile number after +880.');
      return;
    }
    if (!allRulesMet) {
      setErrorMessage('Please satisfy all password guidelines before continuing.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match.');
      return;
    }
    if (!agreedTerms) {
      setErrorMessage('Please agree to the Terms of Service and Privacy Policy.');
      return;
    }
    setErrorMessage('');
    saveAuthSession({
      fullName: fullName.trim(),
      email: email.trim(),
    });
    router.push('/onboarding');
  }

  return (
    <div className="auth-root" lang={lang}>
      <a className="auth-skip-link" href="#signup-form">
        Skip to Account Creation Form
      </a>

      <div className="auth-split">
        <aside className="auth-hero" aria-label="Nirvor ERP onboarding highlights">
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
              Get Started with <span className="auth-hero-accent">Nirvor ERP</span>
            </h1>
            <p className="auth-hero-subtitle">
              Create your account and set up a powerful ERP for your business in minutes.
            </p>

            <div className="auth-hero-features">
              <div className="auth-hero-feature">
                <span className="auth-hero-feature-icon">
                  <LayersIcon width={18} height={18} />
                </span>
                <div>
                  <p className="auth-hero-feature-title">All-in-One Platform</p>
                  <p className="auth-hero-feature-desc">
                    Sales, inventory, accounting, HR and more.
                  </p>
                </div>
              </div>
              <div className="auth-hero-feature">
                <span className="auth-hero-feature-icon">
                  <BoltIcon width={18} height={18} />
                </span>
                <div>
                  <p className="auth-hero-feature-title">Quick &amp; Easy Setup</p>
                  <p className="auth-hero-feature-desc">
                    Create your account and get started fast.
                  </p>
                </div>
              </div>
              <div className="auth-hero-feature">
                <span className="auth-hero-feature-icon">
                  <ShieldCheckIcon width={18} height={18} />
                </span>
                <div>
                  <p className="auth-hero-feature-title">Secure &amp; Reliable</p>
                  <p className="auth-hero-feature-desc">
                    Enterprise-grade security for your business data.
                  </p>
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

        <main className="auth-main" id="signup-form">
          <div className="auth-topbar">
            <AuthLanguageToggle
              lang={lang}
              onToggle={() => setLang((prev) => (prev === 'en' ? 'bn' : 'en'))}
            />
          </div>

          <div className="auth-card-center">
            <section className="auth-card auth-card-wide" aria-labelledby="signup-heading">
              <h2 id="signup-heading" className="auth-card-title">
                {lang === 'en' ? 'Create Your Account' : 'আপনার অ্যাকাউন্ট তৈরি করুন'}
              </h2>
              <p className="auth-card-subtitle">
                Join Nirvor ERP and start managing your business more efficiently.
              </p>

              <ol className="auth-stepper" aria-label="Account creation progress">
                {SIGNUP_STEPS.map((step) => (
                  <li
                    key={step.id}
                    className={`auth-step-item ${step.id === 1 ? 'is-active' : ''}`}
                    aria-current={step.id === 1 ? 'step' : undefined}
                  >
                    <span className="auth-step-circle">{step.id}</span>
                    <span className="auth-step-label">{step.label}</span>
                  </li>
                ))}
              </ol>

              <div>
                <h3 className="auth-section-heading">Account Information</h3>
                <p className="auth-section-sub">Create your login details to get started.</p>
              </div>

              <form className="auth-form" onSubmit={handleSubmit} noValidate>
                {errorMessage ? (
                  <div className="auth-banner auth-banner-error" role="alert">
                    <InfoIcon width={18} height={18} />
                    <span>{errorMessage}</span>
                  </div>
                ) : null}

                <div className="auth-signup-grid">
                  <div className="auth-fields-grid">
                    <div className="auth-field">
                      <label className="auth-label" htmlFor="signup-fullname">
                        Full Name<span className="auth-required">*</span>
                      </label>
                      <div className="auth-input-wrap">
                        <UserIcon className="auth-input-icon" />
                        <input
                          id="signup-fullname"
                          name="fullName"
                          type="text"
                          autoComplete="name"
                          className="auth-input has-left-icon"
                          placeholder="Ahmed Rahman"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          required
                        />
                      </div>
                    </div>

                    <div className="auth-field">
                      <label className="auth-label" htmlFor="signup-email">
                        Email Address<span className="auth-required">*</span>
                      </label>
                      <div className="auth-input-wrap">
                        <MailIcon className="auth-input-icon" />
                        <input
                          id="signup-email"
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

                    <div className="auth-field">
                      <label className="auth-label" htmlFor="signup-phone">
                        Phone Number<span className="auth-required">*</span>
                      </label>
                      <div className="auth-phone-group">
                        <span className="auth-phone-prefix">
                          <BangladeshFlagBadge />
                          <span>+880</span>
                        </span>
                        <input
                          id="signup-phone"
                          name="phone"
                          type="tel"
                          autoComplete="tel-national"
                          className="auth-phone-input"
                          placeholder="1712 345 678"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          required
                        />
                      </div>
                    </div>

                    <div className="auth-field">
                      <label className="auth-label" htmlFor="signup-password">
                        Password<span className="auth-required">*</span>
                      </label>
                      <div className="auth-input-wrap">
                        <LockIcon className="auth-input-icon" />
                        <input
                          id="signup-password"
                          name="password"
                          type={showPassword ? 'text' : 'password'}
                          autoComplete="new-password"
                          className="auth-input has-left-icon has-right-btn"
                          placeholder="Create a strong password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          required
                        />
                        <button
                          type="button"
                          className="auth-input-action"
                          onClick={() => setShowPassword((prev) => !prev)}
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                        >
                          {showPassword ? (
                            <EyeOffIcon width={18} height={18} />
                          ) : (
                            <EyeIcon width={18} height={18} />
                          )}
                        </button>
                      </div>
                    </div>

                    <div className="auth-field auth-field-full">
                      <label className="auth-label" htmlFor="signup-confirm-password">
                        Confirm Password<span className="auth-required">*</span>
                      </label>
                      <div className="auth-input-wrap">
                        <LockIcon className="auth-input-icon" />
                        <input
                          id="signup-confirm-password"
                          name="confirmPassword"
                          type={showConfirm ? 'text' : 'password'}
                          autoComplete="new-password"
                          className="auth-input has-left-icon has-right-btn"
                          placeholder="Re-enter your password"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          required
                        />
                        <button
                          type="button"
                          className="auth-input-action"
                          onClick={() => setShowConfirm((prev) => !prev)}
                          aria-label={
                            showConfirm ? 'Hide confirm password' : 'Show confirm password'
                          }
                        >
                          {showConfirm ? (
                            <EyeOffIcon width={18} height={18} />
                          ) : (
                            <EyeIcon width={18} height={18} />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>

                  <aside className="auth-guidelines-card" aria-label="Password guidelines">
                    <h4 className="auth-guidelines-header">
                      <ShieldCheckIcon width={18} height={18} />
                      <span>Password Guidelines</span>
                    </h4>
                    <ul className="auth-guidelines-list">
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
                  </aside>
                </div>

                <label className="auth-checkbox-row" htmlFor="signup-terms">
                  <input
                    id="signup-terms"
                    type="checkbox"
                    className="auth-checkbox"
                    checked={agreedTerms}
                    onChange={(e) => setAgreedTerms(e.target.checked)}
                  />
                  <span>
                    I agree to the{' '}
                    <Link href="/onboarding" className="auth-link">
                      Terms of Service
                    </Link>{' '}
                    and{' '}
                    <Link href="/onboarding" className="auth-link">
                      Privacy Policy
                    </Link>{' '}
                    of Nirvor ERP.
                  </span>
                </label>

                <label className="auth-checkbox-row" htmlFor="signup-updates">
                  <input
                    id="signup-updates"
                    type="checkbox"
                    className="auth-checkbox"
                    checked={marketingOptIn}
                    onChange={(e) => setMarketingOptIn(e.target.checked)}
                  />
                  <span>
                    I&apos;d like to receive product updates, tips and relevant offers (optional).
                  </span>
                </label>

                <button type="submit" className="auth-btn-primary">
                  <span>Create Account</span>
                  <ArrowRightIcon width={18} height={18} />
                </button>
              </form>

              <p className="auth-card-footer">
                Already have an account?{' '}
                <Link href="/sign-in" className="auth-link">
                  Sign In
                </Link>{' '}
                &middot;{' '}
                <Link href="/onboarding" className="auth-link">
                  Continue to Organization Setup
                </Link>
              </p>
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}
