'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { type FormEvent, useEffect, useState } from 'react';
import {
  ArrowRightIcon,
  BangladeshSkylineBackdrop,
  BoltIcon,
  LayersIcon,
  NirvorLogoMark,
  ShieldCheckIcon,
} from '../home/icons';
import {
  DEFAULT_DEMO_SESSION,
  getAuthSession,
  loginWithApi,
  type NirvorUserSession,
  saveAuthSession,
} from '../lib/auth-session';
import {
  AuthLanguageToggle,
  AuthMiniDashboardPreview,
  EyeIcon,
  EyeOffIcon,
  GoogleLogoIcon,
  InfoIcon,
  LockIcon,
  MailIcon,
  MicrosoftLogoIcon,
} from './auth-shared';
import '../auth-pages.css';

export function SignInPage() {
  const router = useRouter();
  const [lang, setLang] = useState<'en' | 'bn'>('en');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [apiOfflineMessage, setApiOfflineMessage] = useState('');
  const [existingSession, setExistingSession] = useState<NirvorUserSession | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setExistingSession(getAuthSession());
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setApiOfflineMessage('');
    if (!email.trim() || !email.includes('@')) {
      setErrorMessage('Please enter a valid work email address.');
      return;
    }
    if (password.length < 6) {
      setErrorMessage('Please enter your password (at least 6 characters).');
      return;
    }
    setErrorMessage('');
    setSubmitting(true);

    const result = await loginWithApi(email.trim(), password);
    if (result.ok && result.source === 'api') {
      router.push('/erp');
      return;
    }

    setSubmitting(false);
    if (result.source === 'unavailable') {
      setApiOfflineMessage(
        'The authentication API is currently offline or unreachable. Use Quick Demo Sign-In below to explore in local preview mode.',
      );
      return;
    }

    setErrorMessage(result.error ?? 'Invalid email or password. Please try again.');
  }

  function handleDemoSignIn() {
    setErrorMessage('');
    setApiOfflineMessage('');
    setSubmitting(true);
    saveAuthSession(DEFAULT_DEMO_SESSION);
    router.push('/erp');
  }

  function handleSso(provider: 'Google' | 'Microsoft') {
    setErrorMessage('');
    setApiOfflineMessage('');
    setSubmitting(true);
    saveAuthSession({
      fullName: DEFAULT_DEMO_SESSION.fullName,
      email: provider === 'Google' ? 'ahmed.google@abctrading.com' : 'ahmed.ms@abctrading.com',
    });
    router.push('/erp');
  }

  return (
    <div className="auth-root" lang={lang}>
      <a className="auth-skip-link" href="#signin-form">
        Skip to Sign In Form
      </a>

      <div className="auth-split">
        <aside className="auth-hero" aria-label="Nirvor ERP platform overview">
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
              Manage Your Entire Business with <span className="auth-hero-accent">Nirvor ERP</span>
            </h1>
            <p className="auth-hero-subtitle">
              A complete, modular and scalable ERP platform to run, grow and optimize your business.
            </p>
          </div>

          <div className="auth-laptop-wrap">
            <AuthMiniDashboardPreview />
          </div>

          <div className="auth-hero-trust-grid">
            <div className="auth-hero-trust-item">
              <LayersIcon className="auth-hero-trust-icon" />
              <p className="auth-hero-trust-title">All-in-One Platform</p>
              <p className="auth-hero-trust-desc">Sales, inventory, accounting, HR and more</p>
            </div>
            <div className="auth-hero-trust-item">
              <BoltIcon className="auth-hero-trust-icon" />
              <p className="auth-hero-trust-title">Built for Growth</p>
              <p className="auth-hero-trust-desc">Flexible, secure and scalable for any business</p>
            </div>
            <div className="auth-hero-trust-item">
              <ShieldCheckIcon className="auth-hero-trust-icon" />
              <p className="auth-hero-trust-title">Trusted &amp; Reliable</p>
              <p className="auth-hero-trust-desc">Enterprise-grade security and data protection</p>
            </div>
          </div>

          <div className="auth-hero-skyline">
            <BangladeshSkylineBackdrop />
          </div>
        </aside>

        <main className="auth-main" id="signin-form">
          <div className="auth-topbar">
            <AuthLanguageToggle
              lang={lang}
              onToggle={() => setLang((prev) => (prev === 'en' ? 'bn' : 'en'))}
            />
          </div>

          <div className="auth-card-center">
            <section className="auth-card" aria-labelledby="signin-heading">
              <div className="auth-card-brand">
                <NirvorLogoMark width={30} height={30} />
                <span>Nirvor ERP</span>
              </div>

              <h2 id="signin-heading" className="auth-card-title">
                {lang === 'en' ? 'Sign In to Your Account' : 'আপনার অ্যাকাউন্টে সাইন ইন করুন'}
              </h2>
              <p className="auth-card-subtitle">
                Access your Nirvor ERP workspace and manage your business operations.
              </p>

              <form className="auth-form" onSubmit={handleSubmit} noValidate>
                {existingSession ? (
                  <div className="auth-banner auth-banner-info" role="status">
                    <InfoIcon width={18} height={18} />
                    <span>
                      Signed in as <strong>{existingSession.fullName}</strong> (
                      {existingSession.organizationName}).{' '}
                      <Link href="/erp" className="auth-link">
                        Continue to Nirvor ERP &rarr;
                      </Link>
                    </span>
                  </div>
                ) : null}

                {errorMessage ? (
                  <div className="auth-banner auth-banner-error" role="alert">
                    <InfoIcon width={18} height={18} />
                    <span>{errorMessage}</span>
                  </div>
                ) : null}

                {apiOfflineMessage ? (
                  <div className="auth-banner auth-banner-info" role="status">
                    <InfoIcon width={18} height={18} />
                    <span>
                      {apiOfflineMessage}{' '}
                      <button
                        type="button"
                        className="auth-link"
                        style={{
                          background: 'none',
                          border: 'none',
                          padding: 0,
                          font: 'inherit',
                          cursor: 'pointer',
                        }}
                        onClick={handleDemoSignIn}
                      >
                        Quick Demo Sign-In &rarr;
                      </button>
                    </span>
                  </div>
                ) : null}

                <div className="auth-field">
                  <label className="auth-label" htmlFor="signin-email">
                    Email Address
                  </label>
                  <div className="auth-input-wrap">
                    <MailIcon className="auth-input-icon" />
                    <input
                      id="signin-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      className="auth-input has-left-icon"
                      placeholder="you@company.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="auth-field">
                  <label className="auth-label" htmlFor="signin-password">
                    Password
                  </label>
                  <div className="auth-input-wrap">
                    <LockIcon className="auth-input-icon" />
                    <input
                      id="signin-password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      className="auth-input has-left-icon has-right-btn"
                      placeholder="Enter your password"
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

                <div className="auth-row-between">
                  <label className="auth-checkbox-row" htmlFor="signin-remember">
                    <input
                      id="signin-remember"
                      type="checkbox"
                      className="auth-checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                    />
                    <span>Remember me on this device</span>
                  </label>

                  <Link href="/recover" className="auth-link">
                    Forgot password?
                  </Link>
                </div>

                <button type="submit" className="auth-btn-primary" disabled={submitting}>
                  <span>{submitting ? 'Signing In...' : 'Sign In'}</span>
                  <ArrowRightIcon width={18} height={18} />
                </button>

                <button
                  type="button"
                  className="auth-btn-secondary"
                  style={{ width: '100%' }}
                  onClick={handleDemoSignIn}
                  disabled={submitting}
                >
                  <BoltIcon width={17} height={17} />
                  <span>Quick Demo Sign-In (Ahmed Rahman)</span>
                </button>

                <div className="auth-divider">or continue with</div>

                <div className="auth-sso-grid">
                  <button
                    type="button"
                    className="auth-sso-btn"
                    onClick={() => handleSso('Google')}
                  >
                    <GoogleLogoIcon width={18} height={18} />
                    <span>Continue with Google</span>
                  </button>
                  <button
                    type="button"
                    className="auth-sso-btn"
                    onClick={() => handleSso('Microsoft')}
                  >
                    <MicrosoftLogoIcon width={18} height={18} />
                    <span>Continue with Microsoft</span>
                  </button>
                </div>
              </form>

              <p className="auth-card-footer">
                Don&apos;t have an account?{' '}
                <Link href="/sign-up" className="auth-link">
                  Create an Account &rarr;
                </Link>
              </p>
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}
