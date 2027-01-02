'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ArrowRightIcon, BangladeshSkylineBackdrop, BoltIcon, NirvorLogoMark } from '../home/icons';
import { ArrowLeftIcon, AuthLanguageToggle, InfoIcon } from '../sign-in/auth-shared';
import '../auth-pages.css';

const COPY = {
  en: {
    eyebrow: 'CONNECTION & SESSION RECOVERY',
    heroTitle: 'Stay Resilient Even on Unstable Networks',
    heroSub:
      'Your draft work and POS queue remain protected locally until connectivity or your session is restored.',
    title: 'Network or Session Interrupted',
    subtitle:
      'Check your internet connection or sign in again to resume your Nirvor ERP workspace.',
    onlineLabel: 'Browser Status: Online — Ready to reconnect',
    offlineLabel: 'Browser Status: Offline — No active internet connection detected',
    retryBtn: 'Retry Connection',
    signInBtn: 'Sign In Again',
    erpBtn: 'Return to ERP Workspace',
    checkedNote: 'Last connectivity check:',
  },
  bn: {
    eyebrow: 'সংযোগ ও সেশন পুনরুদ্ধার',
    heroTitle: 'দুর্বল নেটওয়ার্কেও আপনার কাজ সুরক্ষিত',
    heroSub:
      'ইন্টারনেট সংযোগ বা সেশন ফিরে না আসা পর্যন্ত আপনার ড্রাফট ও পিওএস কিউ স্থানীয়ভাবে সংরক্ষিত থাকে।',
    title: 'নেটওয়ার্ক বা সেশন বিচ্ছিন্ন হয়েছে',
    subtitle:
      'আপনার ইন্টারনেট সংযোগ পরীক্ষা করুন অথবা নির্ভর ইআরপি ওয়ার্কস্পেসে ফিরতে পুনরায় সাইন ইন করুন।',
    onlineLabel: 'ব্রাউজার অবস্থা: অনলাইন — পুনরায় সংযোগের জন্য প্রস্তুত',
    offlineLabel: 'ব্রাউজার অবস্থা: অফলাইন — ইন্টারনেট সংযোগ পাওয়া যায়নি',
    retryBtn: 'সংযোগ পুনরায় চেষ্টা করুন',
    signInBtn: 'পুনরায় সাইন ইন করুন',
    erpBtn: 'ইআরপি ওয়ার্কস্পেসে ফিরুন',
    checkedNote: 'সর্বশেষ সংযোগ পরীক্ষা:',
  },
} as const;

export default function OfflinePage() {
  const [lang, setLang] = useState<'en' | 'bn'>('en');
  const [isOnline, setIsOnline] = useState(true);
  const [lastChecked, setLastChecked] = useState('Just now');
  const t = COPY[lang];

  useEffect(() => {
    setIsOnline(typeof navigator !== 'undefined' ? navigator.onLine : true);
    const onOnline = () => {
      setIsOnline(true);
      setLastChecked(new Date().toLocaleTimeString());
    };
    const onOffline = () => {
      setIsOnline(false);
      setLastChecked(new Date().toLocaleTimeString());
    };
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  function handleRetry() {
    setIsOnline(typeof navigator !== 'undefined' ? navigator.onLine : true);
    setLastChecked(new Date().toLocaleTimeString());
  }

  return (
    <div className="auth-root" lang={lang}>
      <div className="auth-split">
        <aside className="auth-hero" aria-label="Resilience overview">
          <Link href="/" className="auth-brand-link">
            <NirvorLogoMark className="auth-brand-mark" />
            <span>Nirvor ERP</span>
          </Link>

          <div className="auth-hero-content">
            <span className="auth-eyebrow">
              <span className="auth-eyebrow-line" aria-hidden="true" />
              {t.eyebrow}
            </span>
            <h1 className="auth-hero-title">{t.heroTitle}</h1>
            <p className="auth-hero-subtitle">{t.heroSub}</p>
          </div>

          <div className="auth-hero-skyline">
            <BangladeshSkylineBackdrop />
          </div>
        </aside>

        <main className="auth-main">
          <div className="auth-topbar">
            <AuthLanguageToggle
              lang={lang}
              onToggle={() => setLang((prev) => (prev === 'en' ? 'bn' : 'en'))}
            />
          </div>

          <div className="auth-card-center">
            <section className="auth-card" aria-labelledby="offline-heading">
              <div className="auth-recover-hero-icon" aria-hidden="true">
                <BoltIcon width={40} height={40} />
              </div>

              <h2 id="offline-heading" className="auth-card-title" style={{ textAlign: 'center' }}>
                {t.title}
              </h2>
              <p className="auth-card-subtitle" style={{ textAlign: 'center' }}>
                {t.subtitle}
              </p>

              <div
                className={`auth-banner ${isOnline ? 'auth-banner-info' : 'auth-banner-error'}`}
                role="status"
                style={{ marginTop: 18 }}
              >
                <InfoIcon width={18} height={18} />
                <div>
                  <strong>{isOnline ? t.onlineLabel : t.offlineLabel}</strong>
                  <div style={{ fontSize: '0.76rem', marginTop: 2 }}>
                    {t.checkedNote} {lastChecked}
                  </div>
                </div>
              </div>

              <div style={{ display: 'grid', gap: 10, marginTop: 20 }}>
                <button type="button" className="auth-btn-primary" onClick={handleRetry}>
                  <span>{t.retryBtn}</span>
                </button>
                <Link href="/sign-in" className="auth-btn-secondary">
                  <span>{t.signInBtn}</span>
                  <ArrowRightIcon width={16} height={16} />
                </Link>
                <Link href="/erp" className="auth-btn-secondary">
                  <ArrowLeftIcon width={16} height={16} />
                  <span>{t.erpBtn}</span>
                </Link>
              </div>
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}
