'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import type { HomeLanguage } from '../home/home-copy';
import { BangladeshSkylineBackdrop, ChevronDownIcon } from '../home/icons';
import {
  MobileAppBar,
  type ModalKind,
  SiteActionModal,
  SiteFooter,
  SiteHeader,
} from '../home/site-chrome';
import '../home/home.css';
import '../privacy/legal.css';

type FaqCat = 'All' | 'General' | 'Pricing' | 'Security' | 'Modules' | 'Bangladesh VAT';

interface FaqEntry {
  id: string;
  category: Exclude<FaqCat, 'All'>;
  qEn: string;
  qBn: string;
  aEn: string;
  aBn: string;
}

const FAQ_ENTRIES: FaqEntry[] = [
  {
    id: 'g1',
    category: 'General',
    qEn: 'How quickly can we set up Nirvor ERP for our company?',
    qBn: 'আমাদের প্রতিষ্ঠানের জন্য নির্ভর ERP সেটআপ করতে কত সময় লাগে?',
    aEn: 'Most SMEs launch within 15 minutes using our guided onboarding, chart of accounts presets, and CSV product/customer importers.',
    aBn: 'বেশিরভাগ প্রতিষ্ঠান আমাদের গাইডেড অনবোর্ডিং এবং CSV ইমপোর্টার ব্যবহার করে ১৫ মিনিটের মধ্যেই শুরু করতে পারে।',
  },
  {
    id: 'p1',
    category: 'Pricing',
    qEn: 'Can we start with core modules and add HR or Manufacturing later?',
    qBn: 'আমরা কি শুরুতে কোর মডিউল নিয়ে পরে HR বা ম্যানুফ্যাকচারিং যোগ করতে পারব?',
    aEn: 'Yes. Nirvor ERP is modular—start with Sales, Inventory, and Accounting, then activate HR & Payroll or Manufacturing anytime.',
    aBn: 'হ্যাঁ। নির্ভর ERP সম্পূর্ণ মডিউলার—শুরুতে সেলস, ইনভেন্টরি ও অ্যাকাউন্টিং নিয়ে পরে যেকোনো সময় HR বা ম্যানুফ্যাকচারিং চালু করতে পারবেন।',
  },
  {
    id: 's1',
    category: 'Security',
    qEn: 'How is our company data isolated from other tenants?',
    qBn: 'অন্যান্য প্রতিষ্ঠানের ডেটা থেকে আমাদের ডেটা কীভাবে আলাদা থাকে?',
    aEn: 'Every request is scoped by server-verified tenant context and enforced in PostgreSQL with Row-Level Security (RLS) plus immutable audit logs.',
    aBn: 'প্রতিটি রিকোয়েস্ট সার্ভার-ভেরিফায়েড টেন্যান্ট কনটেক্সট এবং PostgreSQL Row-Level Security (RLS) দ্বারা সম্পূর্ণ আলাদা রাখা হয়।',
  },
  {
    id: 'm1',
    category: 'Modules',
    qEn: 'Does POS work across multiple Dhaka and Chattogram branches?',
    qBn: 'POS কি ঢাকা ও চট্টগ্রামের একাধিক ব্রাঞ্চে একসাথে কাজ করে?',
    aEn: 'Yes. Each outlet gets its own register, shift closing Z-Report, and real-time warehouse stock synchronization.',
    aBn: 'হ্যাঁ। প্রতিটি আউটলেটের জন্য আলাদা রেজিস্টার, শিফট ক্লোজিং Z-রিপোর্ট এবং রিয়েল-টাইম স্টক সিঙ্ক সুবিধা রয়েছে।',
  },
  {
    id: 'v1',
    category: 'Bangladesh VAT',
    qEn: 'Does Nirvor ERP support 15% Bangladesh VAT (Mushak-6.3 & Mushak-9.1)?',
    qBn: 'নির্ভর ERP কি ১৫% বাংলাদেশ ভ্যাট (মূসক-৬.৩ ও মূসক-৯.১) সাপোর্ট করে?',
    aEn: 'Yes. Sales invoices, POS receipts, and Purchase GRNs automatically track 15% Output VAT and Input VAT Credit for Mushak-9.1 summaries.',
    aBn: 'হ্যাঁ। সেলস ইনভয়েস, POS রসিদ এবং পারচেজ GRN স্বয়ংক্রিয়ভাবে ১৫% আউটপুট ভ্যাট ও ইনপুট ভ্যাট ক্রেডিট হিসাব করে।',
  },
];

const CATS: FaqCat[] = ['All', 'General', 'Pricing', 'Security', 'Modules', 'Bangladesh VAT'];

export default function FaqPage() {
  const [lang, setLang] = useState<HomeLanguage>('en');
  const [modalKind, setModalKind] = useState<ModalKind>(null);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<FaqCat>('All');
  const [openId, setOpenId] = useState<string | null>('g1');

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

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return FAQ_ENTRIES.filter((item) => {
      const matchCat = category === 'All' || item.category === category;
      const matchSearch =
        !q ||
        item.qEn.toLowerCase().includes(q) ||
        item.aEn.toLowerCase().includes(q) ||
        item.qBn.includes(q) ||
        item.aBn.includes(q);
      return matchCat && matchSearch;
    });
  }, [search, category]);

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
              <span>{isBn ? 'সচরাচর জিজ্ঞাসা (FAQ)' : 'FAQ'}</span>
            </nav>

            <h1 className="legal-title">
              {isBn ? 'সচরাচর জিজ্ঞাসিত প্রশ্নাবলি' : 'Frequently Asked Questions'}
            </h1>
            <p className="legal-subtitle">
              {isBn
                ? 'নির্ভর ERP প্রাইসিং, নিরাপত্তা, মডিউল এবং বাংলাদেশ ভ্যাট সম্পর্কে দ্রুত উত্তর খুঁজুন।'
                : 'Search quick answers about Nirvor ERP pricing, security, modules, and Bangladesh VAT.'}
            </p>

            <div className="faq-search-bar">
              <input
                type="search"
                className="faq-search-input"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={isBn ? 'প্রশ্ন খুঁজুন...' : 'Search questions (e.g., VAT, RLS, POS)...'}
                aria-label="Search FAQ"
              />
              <div className="faq-cat-tabs" role="tablist" aria-label="FAQ categories">
                {CATS.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={category === cat}
                    className={`faq-cat-tab ${category === cat ? 'is-active' : ''}`}
                    onClick={() => setCategory(cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="legal-body-section">
          <div className="home-container faq-accordion-list">
            {filtered.map((item) => {
              const isOpen = openId === item.id;
              return (
                <div key={item.id} className={`faq-acc-card ${isOpen ? 'is-open' : ''}`}>
                  <button
                    type="button"
                    className="faq-acc-btn"
                    aria-expanded={isOpen}
                    onClick={() => setOpenId(isOpen ? null : item.id)}
                  >
                    <span>{isBn ? item.qBn : item.qEn}</span>
                    <ChevronDownIcon className="icon-sm" />
                  </button>
                  {isOpen && <div className="faq-acc-body">{isBn ? item.aBn : item.aEn}</div>}
                </div>
              );
            })}
            {filtered.length === 0 && (
              <div className="legal-card">
                <p>
                  {isBn
                    ? 'কোনো মিল পাওয়া যায়নি। অন্য শব্দ দিয়ে খুঁজুন অথবা '
                    : 'No matching questions found. Try another keyword or '}
                  <Link href="/contact" className="text-brand">
                    {isBn ? 'আমাদের সাথে যোগাযোগ করুন' : 'contact our team'}
                  </Link>
                  .
                </p>
              </div>
            )}
          </div>
        </section>
      </main>

      <SiteFooter lang={lang} />
      <MobileAppBar lang={lang} onOpenModal={setModalKind} />
      <SiteActionModal lang={lang} modalKind={modalKind} onClose={() => setModalKind(null)} />
    </div>
  );
}
