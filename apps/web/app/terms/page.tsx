'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import type { HomeLanguage } from '../home/home-copy';
import { BangladeshSkylineBackdrop, ShieldCheckIcon } from '../home/icons';
import {
  MobileAppBar,
  type ModalKind,
  SiteActionModal,
  SiteFooter,
  SiteHeader,
} from '../home/site-chrome';
import '../home/home.css';
import '../privacy/legal.css';

const TERMS_SECTIONS = [
  {
    id: 'subscription',
    titleEn: '1. SaaS Subscription & Billing Terms',
    titleBn: '১. SaaS সাবস্ক্রিপশন ও বিলিং শর্তাবলি',
    bodyEn:
      'Nirvor ERP is offered on a monthly or annual subscription basis in Bangladeshi Taka (BDT). Subscriptions renew automatically unless cancelled prior to the next billing cycle.',
    bodyBn:
      'নির্ভর ERP বাংলাদেশি টাকায় (BDT) মাসিক বা বার্ষিক সাবস্ক্রিপশন ভিত্তিতে প্রদান করা হয়। পরবর্তী বিলিং সাইকেলের আগে বাতিল না করলে সাবস্ক্রিপশন স্বয়ংক্রিয়ভাবে নবায়ন হয়।',
  },
  {
    id: 'ownership',
    titleEn: '2. Tenant Data Ownership & Export',
    titleBn: '২. টেন্যান্ট ডেটার মালিকানা ও এক্সপোর্ট',
    bodyEn:
      'You retain 100% ownership of all invoices, ledgers, inventory records, and HR data uploaded into your Nirvor ERP workspace. You may export your records in standard CSV/XLSX/PDF formats at any time.',
    bodyBn:
      'নির্ভর ERP ওয়ার্কস্পেসে সংরক্ষিত সকল ইনভয়েস, লেজার, ইনভেন্টরি এবং HR তথ্যের ১০০% মালিকানা আপনার প্রতিষ্ঠানের। আপনি যেকোনো সময় CSV/XLSX/PDF ফরম্যাটে ডেটা এক্সপোর্ট করতে পারবেন।',
  },
  {
    id: 'acceptable-use',
    titleEn: '3. Acceptable Use & Account Security',
    titleBn: '৩. গ্রহণযোগ্য ব্যবহার ও অ্যাকাউন্ট নিরাপত্তা',
    bodyEn:
      'Customers must maintain strong access controls, assign least-privilege roles to staff, and refrain from attempting to probe, bypass, or disrupt tenant isolation boundaries or API rate limits.',
    bodyBn:
      'ব্যবহারকারীদের শক্তিশালী পাসওয়ার্ড ও রোল-ভিত্তিক অ্যাক্সেস বজায় রাখতে হবে এবং সিস্টেমের নিরাপত্তা বা টেন্যান্ট আইসোলেশন ভাঙার কোনো চেষ্টা করা যাবে না।',
  },
  {
    id: 'liability',
    titleEn: '4. Service Availability & Legal Review',
    titleBn: '৪. সার্ভিস প্রাপ্যতা ও আইনি পর্যালোচনা',
    bodyEn:
      'While Nirvor ERP targets high availability and continuous automated backups, commercial SLA terms, indemnification, and governing law clauses are finalized in your executed Enterprise Agreement.',
    bodyBn:
      'নির্ভর ERP সর্বোচ্চ আপটাইম ও নিয়মিত ব্যাকআপ নিশ্চিত করতে প্রতিশ্রুতিবদ্ধ; বাণিজ্যিক SLA ও চূড়ান্ত আইনি শর্তাবলি স্বাক্ষরিত এন্টারপ্রাইজ চুক্তিতে নির্ধারিত হয়।',
  },
];

export default function TermsPage() {
  const [lang, setLang] = useState<HomeLanguage>('en');
  const [modalKind, setModalKind] = useState<ModalKind>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('nirvor.language');
      if (saved === 'bn') {
        setLang('bn');
        document.documentElement.lang = 'bn';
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
              <span>{isBn ? 'টার্মস অব সার্ভিস' : 'Terms of Service'}</span>
            </nav>

            <h1 className="legal-title">
              {isBn ? 'ব্যবহারের শর্তাবলি (Terms of Service)' : 'Terms of Service'}
            </h1>
            <p className="legal-subtitle">
              {isBn
                ? 'নির্ভর ERP SaaS প্ল্যাটফর্ম ব্যবহারের সাবস্ক্রিপশন, মালিকানা এবং নিরাপত্তা শর্তাবলি।'
                : 'Subscription terms, data ownership, and acceptable use for Nirvor ERP.'}
            </p>

            <div className="legal-notice-banner" role="note">
              <ShieldCheckIcon className="icon-sm" />
              <span>
                {isBn
                  ? 'খসড়া আইনি শর্তাবলি — পাবলিক লঞ্চের আগে আইনজীবীর পর্যালোচনা প্রয়োজন।'
                  : 'Draft legal text — requires legal counsel review before public commercial launch.'}
              </span>
            </div>
          </div>
        </section>

        <section className="legal-body-section">
          <div className="home-container legal-layout">
            <aside className="legal-toc" aria-label="Table of contents">
              <h2>{isBn ? 'সূচিপত্র' : 'Contents'}</h2>
              {TERMS_SECTIONS.map((s) => (
                <a key={s.id} href={`#${s.id}`}>
                  {isBn ? s.titleBn : s.titleEn}
                </a>
              ))}
            </aside>

            <div className="legal-content">
              {TERMS_SECTIONS.map((s) => (
                <article key={s.id} id={s.id} className="legal-card">
                  <h2>{isBn ? s.titleBn : s.titleEn}</h2>
                  <p>{isBn ? s.bodyBn : s.bodyEn}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>

      <SiteFooter lang={lang} />
      <MobileAppBar lang={lang} onOpenModal={setModalKind} />
      <SiteActionModal lang={lang} modalKind={modalKind} onClose={() => setModalKind(null)} />
    </div>
  );
}
