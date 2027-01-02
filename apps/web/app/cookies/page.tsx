'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import type { HomeLanguage } from '../home/home-copy';
import { BangladeshSkylineBackdrop, CheckIcon } from '../home/icons';
import {
  MobileAppBar,
  type ModalKind,
  SiteActionModal,
  SiteFooter,
  SiteHeader,
} from '../home/site-chrome';
import '../home/home.css';
import '../privacy/legal.css';

interface CookiePrefs {
  preferences: boolean;
  analytics: boolean;
}

export default function CookiesPage() {
  const [lang, setLang] = useState<HomeLanguage>('en');
  const [modalKind, setModalKind] = useState<ModalKind>(null);
  const [prefs, setPrefs] = useState<CookiePrefs>({
    preferences: true,
    analytics: false,
  });
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    try {
      const savedLang = localStorage.getItem('nirvor.language');
      if (savedLang === 'bn') {
        setLang('bn');
        document.documentElement.lang = 'bn';
      }
      const rawCookie = localStorage.getItem('nirvor.cookieConsent');
      if (rawCookie) {
        const parsed = JSON.parse(rawCookie) as Partial<CookiePrefs>;
        setPrefs({
          preferences: Boolean(parsed.preferences),
          analytics: Boolean(parsed.analytics),
        });
      }
    } catch {
      /* Optional storage */
    }
  }, []);

  const toggleLanguage = () => {
    const next: HomeLanguage = lang === 'en' ? 'bn' : 'en';
    setLang(next);
    document.documentElement.lang = next;
    try {
      localStorage.setItem('nirvor.language', next);
    } catch {
      /* Optional storage */
    }
  };

  const updatePref = (key: keyof CookiePrefs) => {
    setPrefs((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      try {
        localStorage.setItem('nirvor.cookieConsent', JSON.stringify(next));
      } catch {
        /* Optional storage */
      }
      return next;
    });
    setSavedNotice(true);
  };

  const isBn = lang === 'bn';

  return (
    <div className="home-root legal-root">
      <a className="home-skip-link" href="#main">
        {isBn ? 'মূল অংশে যান' : 'Skip to content'}
      </a>

      <SiteHeader lang={lang} onToggleLanguage={toggleLanguage} onOpenModal={setModalKind} />

      <main id="main" tabIndex={-1}>
        <section className="legal-hero">
          <div className="hero-ambient-glow" aria-hidden="true" />
          <BangladeshSkylineBackdrop />
          <div className="home-container legal-hero-inner">
            <nav className="legal-breadcrumb" aria-label="Breadcrumb">
              <Link href="/">{isBn ? 'হোম' : 'Home'}</Link>
              <span aria-hidden="true">&gt;</span>
              <span>{isBn ? 'কুকি পলিসি' : 'Cookie Policy'}</span>
            </nav>

            <h1 className="legal-title">
              {isBn ? 'কুকি পলিসি ও পছন্দসমূহ' : 'Cookie Policy & Preferences'}
            </h1>
            <p className="legal-subtitle">
              {isBn
                ? 'নির্ভর ERP কীভাবে অপরিহার্য সেশন কুকি এবং আপনার পছন্দের সেটিংস ব্যবহার করে তা নিয়ন্ত্রণ করুন।'
                : 'Manage how Nirvor ERP uses essential session cookies and optional preference storage.'}
            </p>
          </div>
        </section>

        <section className="legal-body-section">
          <div className="home-container legal-content">
            {savedNotice && (
              <div className="illustrative-banner" role="status">
                <CheckIcon className="icon-sm" />
                <span>
                  {isBn
                    ? 'আপনার কুকি পছন্দ সংরক্ষণ করা হয়েছে।'
                    : 'Your cookie preferences have been saved to this browser.'}
                </span>
              </div>
            )}

            <article className="legal-card">
              <div className="cookie-row">
                <div>
                  <h2>{isBn ? '১. অপরিহার্য কুকি (Essential)' : '1. Essential Cookies'}</h2>
                  <p>
                    {isBn
                      ? 'নিরাপদ লগইন, CSRF সুরক্ষা এবং টেন্যান্ট সেশন বজায় রাখতে সর্বদা সক্রিয় থাকে।'
                      : 'Required for authentication, CSRF protection, and secure multi-tenant sessions.'}
                  </p>
                </div>
                <button type="button" className="cookie-switch-btn is-on" disabled>
                  {isBn ? 'সর্বদা চালু' : 'Always On'}
                </button>
              </div>
            </article>

            <article className="legal-card">
              <div className="cookie-row">
                <div>
                  <h2>{isBn ? '২. পছন্দ ও ভাষা কুকি (Preferences)' : '2. Preferences & Language'}</h2>
                  <p>
                    {isBn
                      ? 'আপনার নির্বাচিত ভাষা (EN/বাংলা) এবং ওয়ার্কস্পেস লেআউট মনে রাখে।'
                      : 'Remembers your EN/বাংলা language selection and workspace display preferences.'}
                  </p>
                </div>
                <button
                  type="button"
                  aria-pressed={prefs.preferences}
                  className={`cookie-switch-btn ${prefs.preferences ? 'is-on' : ''}`}
                  onClick={() => updatePref('preferences')}
                >
                  {prefs.preferences ? (isBn ? 'চালু' : 'Enabled') : isBn ? 'বন্ধ' : 'Off'}
                </button>
              </div>
            </article>

            <article className="legal-card">
              <div className="cookie-row">
                <div>
                  <h2>{isBn ? '৩. অ্যানালিটিক্স কুকি (Analytics)' : '3. Product Analytics'}</h2>
                  <p>
                    {isBn
                      ? 'প্ল্যাটফর্মের গতি এবং ব্যবহারযোগ্যতা উন্নত করতে বেনামী পারফরম্যান্স মেট্রিক্স সংগ্রহ করে।'
                      : 'Helps us measure page load performance and improve ERP workflows without tracking personal data.'}
                  </p>
                </div>
                <button
                  type="button"
                  aria-pressed={prefs.analytics}
                  className={`cookie-switch-btn ${prefs.analytics ? 'is-on' : ''}`}
                  onClick={() => updatePref('analytics')}
                >
                  {prefs.analytics ? (isBn ? 'চালু' : 'Enabled') : isBn ? 'বন্ধ' : 'Off'}
                </button>
              </div>
            </article>
          </div>
        </section>
      </main>

      <SiteFooter lang={lang} />
      <MobileAppBar lang={lang} onOpenModal={setModalKind} />
      <SiteActionModal lang={lang} modalKind={modalKind} onClose={() => setModalKind(null)} />
    </div>
  );
}
