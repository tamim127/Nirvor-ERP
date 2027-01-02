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
import './legal.css';

const SECTIONS = [
  {
    id: 'governance',
    titleEn: '1. Bangladesh Data Governance & Residency',
    titleBn: '১. বাংলাদেশ ডেটা গভর্নেন্স ও সংরক্ষণ',
    bodyEn:
      'Nirvor ERP is engineered for organizations operating in Bangladesh. Tenant business records, invoices, VAT ledgers, and employee profiles are processed in accordance with applicable Bangladesh digital commerce and data protection standards.',
    bodyBn:
      'নির্ভর ERP বাংলাদেশের ব্যবসা প্রতিষ্ঠানের জন্য নির্মিত। টেন্যান্টের ব্যবসায়িক রেকর্ড, ইনভয়েস, ভ্যাট লেজার এবং কর্মীদের তথ্য বাংলাদেশের প্রযোজ্য ডিজিটাল কমার্স ও ডেটা সুরক্ষা নীতিমালা অনুযায়ী প্রক্রিয়াজাত করা হয়।',
  },
  {
    id: 'isolation',
    titleEn: '2. Strict Multi-Tenant Data Isolation',
    titleBn: '২. কঠোর মাল্টি-টেন্যান্ট ডেটা আইসোলেশন',
    bodyEn:
      'Every organization operates inside an isolated tenant boundary enforced by PostgreSQL Row-Level Security (RLS) and server-side tenant context verification. No tenant can query, export, or view another organization’s records.',
    bodyBn:
      'প্রতিটি প্রতিষ্ঠান PostgreSQL Row-Level Security (RLS) এবং সার্ভার-সাইড টেন্যান্ট ভেরিফিকেশনের মাধ্যমে সম্পূর্ণ আলাদা সীমানায় পরিচালিত হয়। এক প্রতিষ্ঠানের তথ্য অন্য কোনো প্রতিষ্ঠান দেখতে বা অ্যাক্সেস করতে পারে না।',
  },
  {
    id: 'collection',
    titleEn: '3. Information We Collect',
    titleBn: '৩. আমরা কী কী তথ্য সংগ্রহ করি',
    bodyEn:
      'We collect account registration details (name, work email, phone, company name), operational ERP data entered by your authorized users, and immutable security audit logs (IP address, login timestamps, and role actions).',
    bodyBn:
      'আমরা অ্যাকাউন্ট নিবন্ধনের তথ্য (নাম, অফিসিয়াল ইমেইল, ফোন, প্রতিষ্ঠানের নাম), অনুমোদিত ব্যবহারকারীদের এন্ট্রিকৃত ERP ডেটা এবং সিকিউরিটি অডিট লগ (IP ঠিকানা, লগইন সময়) সংগ্রহ করি।',
  },
  {
    id: 'security',
    titleEn: '4. Encryption, Backups & Retention',
    titleBn: '৪. এনক্রিপশন, ব্যাকআপ ও সংরক্ষণকাল',
    bodyEn:
      'All traffic is encrypted in transit via TLS 1.3 and sensitive credentials are hashed or encrypted at rest. Automated encrypted backups are maintained for disaster recovery, and audit trails are preserved for financial compliance.',
    bodyBn:
      'সকল ডেটা ট্রান্সফারে TLS 1.3 এনক্রিপশন ব্যবহৃত হয় এবং পাসওয়ার্ড ও সংবেদনশীল তথ্য এনক্রিপ্টেড অবস্থায় সংরক্ষিত থাকে। দুর্যোগ পুনরুদ্ধারের জন্য স্বয়ংক্রিয় এনক্রিপ্টেড ব্যাকআপ রাখা হয়।',
  },
];

export default function PrivacyPage() {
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
              <span>{isBn ? 'প্রাইভেসি পলিসি' : 'Privacy Policy'}</span>
            </nav>

            <h1 className="legal-title">
              {isBn ? 'প্রাইভেসি পলিসি ও ডেটা সুরক্ষা' : 'Privacy Policy & Data Governance'}
            </h1>
            <p className="legal-subtitle">
              {isBn
                ? 'নির্ভর ERP কীভাবে আপনার প্রতিষ্ঠানের ব্যবসায়িক ও আর্থিক তথ্য সুরক্ষিত রাখে।'
                : 'How Nirvor ERP protects tenant business, financial, and employee data.'}
            </p>

            <div className="legal-notice-banner" role="note">
              <ShieldCheckIcon className="icon-sm" />
              <span>
                {isBn
                  ? 'খসড়া আইনি নীতিমালা — পাবলিক লঞ্চের আগে আইনজীবীর পর্যালোচনা প্রয়োজন।'
                  : 'Draft legal text — requires legal counsel review before public commercial launch.'}
              </span>
            </div>
          </div>
        </section>

        <section className="legal-body-section">
          <div className="home-container legal-layout">
            <aside className="legal-toc" aria-label="Table of contents">
              <h2>{isBn ? 'সূচিপত্র' : 'Contents'}</h2>
              {SECTIONS.map((s) => (
                <a key={s.id} href={`#${s.id}`}>
                  {isBn ? s.titleBn : s.titleEn}
                </a>
              ))}
            </aside>

            <div className="legal-content">
              {SECTIONS.map((s) => (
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
