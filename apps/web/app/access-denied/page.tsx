'use client';

import Link from 'next/link';
import { useState } from 'react';
import {
  ArrowRightIcon,
  BangladeshSkylineBackdrop,
  LayersIcon,
  NirvorLogoMark,
  ShieldCheckIcon,
} from '../home/icons';
import { ArrowLeftIcon, AuthLanguageToggle, LockIcon } from '../sign-in/auth-shared';
import '../auth-pages.css';

type DeniedMode = 'permission' | 'plan';

const COPY = {
  en: {
    eyebrow: 'ACCESS CONTROL & ENTITLEMENTS',
    heroTitle: 'Protected Workspace Boundaries',
    heroSub:
      'Nirvor ERP enforces least-privilege permissions and plan entitlements to keep your business data safe.',
    permTab: 'Permission Denied (403)',
    planTab: 'Module Locked (Plan Upgrade)',
    permTitle: '403 — Access Restricted',
    permSub:
      'Your current role (Sales Executive) does not have permission to view Accounting & Mushak-6.3 Tax Ledgers.',
    permMetaLabel: 'Required Role / Scope',
    permMetaValue: 'Finance & VAT Controller (accounting.post)',
    planTitle: 'Module Locked on Current Plan',
    planSub:
      'Manufacturing Operations & Multi-Level BOM require the Professional or Enterprise plan.',
    planMetaLabel: 'Required Plan Tier',
    planMetaValue: 'Professional Plan (BDT 7,500/mo) or higher',
    backErp: 'Back to ERP Dashboard',
    upgradeBtn: 'View Plans & Subscription',
  },
  bn: {
    eyebrow: 'অ্যাক্সেস কন্ট্রোল ও এনটাইটেলমেন্ট',
    heroTitle: 'সুরক্ষিত ওয়ার্কস্পেস সীমারেখা',
    heroSub: 'আপনার ব্যবসার তথ্য নিরাপদ রাখতে নির্ভর ইআরপি রোল-ভিত্তিক অনুমতি ও প্ল্যান সীমা প্রয়োগ করে।',
    permTab: 'অনুমতি নেই (403)',
    planTab: 'মডিউল লক (প্ল্যান আপগ্রেড)',
    permTitle: '৪০৩ — প্রবেশাধিকার সংরক্ষিত',
    permSub:
      'আপনার বর্তমান রোল (Sales Executive) দিয়ে অ্যাকাউন্টিং ও মূসক-৬.৩ ভ্যাট লেজার দেখার অনুমতি নেই।',
    permMetaLabel: 'প্রয়োজনীয় রোল / অনুমোদন',
    permMetaValue: 'Finance & VAT Controller (accounting.post)',
    planTitle: 'বর্তমান প্ল্যানে মডিউলটি লক করা আছে',
    planSub:
      'ম্যানুফ্যাকচারিং অপারেশন ও মাল্টি-লেভেল বিওএম ব্যবহারের জন্য প্রফেশনাল বা এন্টারপ্রাইজ প্ল্যান প্রয়োজন।',
    planMetaLabel: 'প্রয়োজনীয় প্ল্যান',
    planMetaValue: 'প্রফেশনাল প্ল্যান (BDT ৭,৫০০/মাস) বা উচ্চতর',
    backErp: 'ইআরপি ড্যাশবোর্ডে ফিরুন',
    upgradeBtn: 'প্ল্যান ও সাবস্ক্রিপশন দেখুন',
  },
} as const;

export default function AccessDeniedPage() {
  const [lang, setLang] = useState<'en' | 'bn'>('en');
  const [mode, setMode] = useState<DeniedMode>('permission');
  const t = COPY[lang];

  return (
    <div className="auth-root" lang={lang}>
      <div className="auth-split">
        <aside className="auth-hero" aria-label="Security overview">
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
            <section className="auth-card" aria-labelledby="access-heading">
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
                <button
                  type="button"
                  className={mode === 'permission' ? 'auth-btn-primary' : 'auth-btn-secondary'}
                  style={{ width: 'auto', flex: 1, fontSize: '0.8rem' }}
                  onClick={() => setMode('permission')}
                >
                  {t.permTab}
                </button>
                <button
                  type="button"
                  className={mode === 'plan' ? 'auth-btn-primary' : 'auth-btn-secondary'}
                  style={{ width: 'auto', flex: 1, fontSize: '0.8rem' }}
                  onClick={() => setMode('plan')}
                >
                  {t.planTab}
                </button>
              </div>

              <div className="auth-recover-hero-icon" aria-hidden="true">
                {mode === 'permission' ? (
                  <ShieldCheckIcon width={40} height={40} />
                ) : (
                  <LockIcon width={40} height={40} />
                )}
              </div>

              <h2 id="access-heading" className="auth-card-title" style={{ textAlign: 'center' }}>
                {mode === 'permission' ? t.permTitle : t.planTitle}
              </h2>
              <p className="auth-card-subtitle" style={{ textAlign: 'center' }}>
                {mode === 'permission' ? t.permSub : t.planSub}
              </p>

              <div className="auth-banner auth-banner-info" style={{ marginTop: 18 }}>
                <LayersIcon width={18} height={18} />
                <div>
                  <div style={{ fontSize: '0.75rem', opacity: 0.85 }}>
                    {mode === 'permission' ? t.permMetaLabel : t.planMetaLabel}
                  </div>
                  <strong>{mode === 'permission' ? t.permMetaValue : t.planMetaValue}</strong>
                </div>
              </div>

              <div style={{ display: 'grid', gap: 10, marginTop: 20 }}>
                <Link href="/erp/organization/subscription" className="auth-btn-primary">
                  <span>{t.upgradeBtn}</span>
                  <ArrowRightIcon width={18} height={18} />
                </Link>
                <Link href="/erp" className="auth-btn-secondary">
                  <ArrowLeftIcon width={16} height={16} />
                  <span>{t.backErp}</span>
                </Link>
              </div>
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}
