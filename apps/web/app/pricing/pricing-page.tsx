'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import type { HomeLanguage } from '../home/home-copy';
import {
  ArrowRightIcon,
  BangladeshSkylineBackdrop,
  BarChartIcon,
  BoxIcon,
  CartIcon,
  CheckIcon,
  ChevronDownIcon,
  CoinsIcon,
  LayersIcon,
  PlayCircleIcon,
  RocketIcon,
  UsersIcon,
} from '../home/icons';
import {
  MobileAppBar,
  type ModalKind,
  SiteActionModal,
  SiteFooter,
  SiteHeader,
} from '../home/site-chrome';
import '../home/home.css';
import './pricing.css';

type BillingCycle = 'monthly' | 'annual';

interface AddonModule {
  id: string;
  nameEn: string;
  nameBn: string;
  monthlyPrice: number;
  tone: 'green' | 'orange' | 'purple' | 'amber' | 'blue' | 'teal';
}

const ADDON_MODULES: AddonModule[] = [
  {
    id: 'sales',
    nameEn: 'Sales & CRM',
    nameBn: 'সেলস ও CRM',
    monthlyPrice: 1500,
    tone: 'green',
  },
  {
    id: 'inventory',
    nameEn: 'Inventory',
    nameBn: 'ইনভেন্টরি',
    monthlyPrice: 1500,
    tone: 'orange',
  },
  {
    id: 'purchase',
    nameEn: 'Purchase',
    nameBn: 'পারচেজ',
    monthlyPrice: 1000,
    tone: 'purple',
  },
  {
    id: 'accounting',
    nameEn: 'Accounting',
    nameBn: 'অ্যাকাউন্টিং',
    monthlyPrice: 1500,
    tone: 'amber',
  },
  {
    id: 'hr',
    nameEn: 'HR & Payroll',
    nameBn: 'HR ও পে-রোল',
    monthlyPrice: 1500,
    tone: 'blue',
  },
  {
    id: 'projects',
    nameEn: 'Projects',
    nameBn: 'প্রজেক্টস',
    monthlyPrice: 1000,
    tone: 'purple',
  },
  {
    id: 'reports',
    nameEn: 'Reports',
    nameBn: 'রিপোর্টস',
    monthlyPrice: 500,
    tone: 'green',
  },
  {
    id: 'pos',
    nameEn: 'POS',
    nameBn: 'POS কাউন্টার',
    monthlyPrice: 1000,
    tone: 'teal',
  },
];

const COMPARISON_ROWS: {
  featureEn: string;
  featureBn: string;
  starter: string;
  growth: string;
  enterprise: string;
}[] = [
  {
    featureEn: 'Organizations',
    featureBn: 'প্রতিষ্ঠান',
    starter: 'Up to 1',
    growth: 'Up to 3',
    enterprise: 'Multiple',
  },
  {
    featureEn: 'Users',
    featureBn: 'ব্যবহারকারী',
    starter: 'Up to 10',
    growth: 'Up to 50',
    enterprise: 'Custom',
  },
  {
    featureEn: 'Branches / Locations',
    featureBn: 'ব্রাঞ্চ / লোকেশন',
    starter: 'Up to 1',
    growth: 'Up to 5',
    enterprise: 'Custom',
  },
  {
    featureEn: 'Core Modules',
    featureBn: 'কোর মডিউল',
    starter: 'Sales, Inventory, Purchase',
    growth: 'All core modules (Sales, Inventory, Purchase, Accounting, HR)',
    enterprise: 'All modules + custom',
  },
  {
    featureEn: 'Reports & Dashboards',
    featureBn: 'রিপোর্ট ও ড্যাশবোর্ড',
    starter: 'Standard reports',
    growth: 'Advanced reports & dashboards',
    enterprise: 'Advanced + custom reports',
  },
  {
    featureEn: 'Support',
    featureBn: 'সাপোর্ট',
    starter: 'Email support',
    growth: 'Priority email & chat support',
    enterprise: 'Dedicated support & SLA',
  },
  {
    featureEn: 'Onboarding',
    featureBn: 'অনবোর্ডিং',
    starter: 'Self setup & guides',
    growth: 'Guided onboarding',
    enterprise: 'Dedicated implementation',
  },
  {
    featureEn: 'Security',
    featureBn: 'নিরাপত্তা',
    starter: 'Role-based access, data encryption',
    growth: 'Role-based access, data encryption',
    enterprise: 'Advanced security & access control',
  },
  {
    featureEn: 'Integrations',
    featureBn: 'ইন্টিগ্রেশন',
    starter: 'Standard integrations',
    growth: 'Popular integrations (e.g., payment, e-commerce)',
    enterprise: 'Extended & custom integrations',
  },
];

const FAQ_ITEMS: {
  id: string;
  qEn: string;
  qBn: string;
  aEn: string;
  aBn: string;
}[] = [
  {
    id: 'billing',
    qEn: 'How does the billing cycle work?',
    qBn: 'বিলিং সাইকেল কীভাবে কাজ করে?',
    aEn: 'You can choose monthly or annual billing. Annual plans come with up to 17% savings, and you can upgrade or change your plan anytime.',
    aBn: 'আপনি মাসিক বা বার্ষিক বিলিং বেছে নিতে পারেন। বার্ষিক প্ল্যানে ১৭% পর্যন্ত সাশ্রয় হয় এবং যেকোনো সময় প্ল্যান পরিবর্তন করা যায়।',
  },
  {
    id: 'modules',
    qEn: 'Can I add or remove modules later?',
    qBn: 'আমি কি পরে মডিউল যোগ বা বাদ দিতে পারব?',
    aEn: 'Yes. Nirvor ERP is modular by design—activate new modules as your operations expand or adjust your subscription before your next billing cycle.',
    aBn: 'হ্যাঁ। নির্ভর ERP সম্পূর্ণ মডিউলার—আপনার ব্যবসার প্রয়োজন অনুযায়ী যেকোনো সময় নতুন মডিউল যুক্ত বা পরিবর্তন করতে পারবেন।',
  },
  {
    id: 'scale',
    qEn: 'How do I scale my plan as my business grows?',
    qBn: 'ব্যবসা বড় হলে প্ল্যান কীভাবে স্কেল করব?',
    aEn: 'You can add users, branches, or additional organizations from your workspace settings without migrating data or experiencing downtime.',
    aBn: 'কোনো ডাউনটাইম বা ডেটা মাইগ্রেশন ছাড়াই ওয়ার্কস্পেস সেটিংস থেকে ইউজার, ব্রাঞ্চ বা নতুন প্রতিষ্ঠান যোগ করতে পারবেন।',
  },
  {
    id: 'onboarding',
    qEn: 'Do you provide implementation and onboarding support?',
    qBn: 'আপনারা কি ইমপ্লিমেন্টেশন ও অনবোর্ডিং সাপোর্ট দেন?',
    aEn: 'Yes. Growth plans include guided onboarding sessions, while Enterprise plans include a dedicated implementation specialist for your team.',
    aBn: 'হ্যাঁ। গ্রোথ প্ল্যানে গাইডেড অনবোর্ডিং এবং এন্টারপ্রাইজ প্ল্যানে ডেডিকেটেড ইমপ্লিমেন্টেশন স্পেশালিস্ট দেওয়া হয়।',
  },
  {
    id: 'migration',
    qEn: 'Can you help with data migration from my existing system?',
    qBn: 'আগের সিস্টেম থেকে ডেটা মাইগ্রেশনে কি সাহায্য পাওয়া যাবে?',
    aEn: 'Our team provides CSV/Excel import templates and assisted migration for product catalogs, customer balances, and opening stock.',
    aBn: 'আমাদের টিম প্রোডাক্ট ক্যাটালগ, কাস্টমার ব্যালেন্স এবং ওপেনিং স্টক ইমপোর্টের জন্য টেমপ্লেট ও সরাসরি সহায়তা প্রদান করে।',
  },
];

function formatBdt(amount: number): string {
  return `BDT ${amount.toLocaleString('en-US')}`;
}

function renderAddonIcon(id: string) {
  switch (id) {
    case 'sales':
    case 'reports':
      return <BarChartIcon className="icon-sm" />;
    case 'inventory':
      return <BoxIcon className="icon-sm" />;
    case 'purchase':
    case 'pos':
      return <CartIcon className="icon-sm" />;
    case 'accounting':
      return <CoinsIcon className="icon-sm" />;
    case 'hr':
      return <UsersIcon className="icon-sm" />;
    default:
      return <LayersIcon className="icon-sm" />;
  }
}

export function PricingPage() {
  const [lang, setLang] = useState<HomeLanguage>('en');
  const [billing, setBilling] = useState<BillingCycle>('monthly');
  const [selectedModules, setSelectedModules] = useState<string[]>([
    'sales',
    'inventory',
    'purchase',
    'accounting',
    'reports',
  ]);
  const [openFaq, setOpenFaq] = useState<string | null>('billing');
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

  const toggleModule = (id: string) => {
    setSelectedModules((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const isBn = lang === 'bn';
  const discountFactor = billing === 'annual' ? 0.83 : 1;
  const starterPrice = Math.round(3500 * discountFactor);
  const growthPrice = Math.round(8500 * discountFactor);

  const customTotal = selectedModules.reduce((sum, id) => {
    const found = ADDON_MODULES.find((mod) => mod.id === id);
    return sum + (found ? Math.round(found.monthlyPrice * discountFactor) : 0);
  }, 0);

  return (
    <div className="home-root">
      <a className="home-skip-link" href="#main">
        {isBn ? 'মূল অংশে যান' : 'Skip to content'}
      </a>

      <SiteHeader lang={lang} onToggleLanguage={toggleLanguage} onOpenModal={setModalKind} />

      <main id="main" tabIndex={-1}>
        {/* Pricing Hero */}
        <section className="pricing-hero">
          <div className="hero-ambient-glow" aria-hidden="true" />
          <BangladeshSkylineBackdrop />

          <div className="home-container pricing-hero-grid">
            <div className="pricing-hero-copy">
              <div className="hero-badge animate-in">
                <LayersIcon className="hero-badge-icon" />
                <span>{isBn ? 'নির্ভর ERP: প্রাইসিং ও প্ল্যান' : 'Nirvor ERP: Pricing & Plans'}</span>
              </div>

              <h1 className="pricing-hero-title animate-in delay-1">
                {isBn ? 'ক্রমবর্ধমান ব্যবসার জন্য' : 'Transparent Pricing for'}{' '}
                <span className="text-brand">{isBn ? 'স্বচ্ছ প্রাইসিং' : 'Growing Businesses'}</span>
              </h1>

              <p className="pricing-hero-subtitle animate-in delay-2">
                {isBn
                  ? 'আপনার ব্যবসার জন্য উপযুক্ত ফ্লেক্সিবল ও মডিউলার প্রাইসিং—প্ল্যান বেছে নিন, প্রয়োজনীয় মডিউল যোগ করুন এবং ব্যবসার সাথে স্কেল করুন।'
                  : 'Flexible, modular pricing that fits your business — choose a plan, add the modules you need, and scale anytime as you grow.'}
              </p>

              <div className="hero-cta-row animate-in delay-3">
                <button
                  type="button"
                  className="btn-primary-pill"
                  onClick={() => setModalKind('trial')}
                >
                  <span>{isBn ? 'ফ্রি ট্রায়াল শুরু করুন' : 'Start Free Trial'}</span>
                  <ArrowRightIcon className="icon-sm arrow-slide" />
                </button>
                <Link href="/contact" className="btn-secondary-pill">
                  <PlayCircleIcon className="icon-sm text-brand" />
                  <span>{isBn ? 'ডেমো বুক করুন' : 'Book a Demo'}</span>
                </Link>
              </div>

              <ul className="trust-list animate-in delay-3">
                <li>
                  <CheckIcon className="icon-xs trust-check" />
                  <span>{isBn ? 'কার্ডের প্রয়োজন নেই' : 'No credit card required'}</span>
                </li>
                <li>
                  <CheckIcon className="icon-xs trust-check" />
                  <span>{isBn ? '৩০ দিনের ফ্রি ট্রায়াল' : '30-day free trial'}</span>
                </li>
                <li>
                  <CheckIcon className="icon-xs trust-check" />
                  <span>{isBn ? 'যেকোনো সময় আপগ্রেড' : 'Upgrade anytime'}</span>
                </li>
              </ul>
            </div>

            <div className="pricing-hero-visual animate-in delay-2">
              <div className="pricing-overview-card">
                <div className="po-sidebar" aria-hidden="true">
                  <div className="po-brand">Nirvor ERP</div>
                  <span className="po-nav is-on">Dashboard</span>
                  <span className="po-nav">Sales</span>
                  <span className="po-nav">Inventory</span>
                  <span className="po-nav">Accounting</span>
                  <span className="po-nav">HR & Payroll</span>
                  <span className="po-nav">Reports</span>
                </div>
                <div className="po-body">
                  <div className="po-head">
                    <strong>{isBn ? 'বিজনেস ওভারভিউ' : 'Business Overview'}</strong>
                    <span className="po-chip">{isBn ? 'এই মাস' : 'This Month'}</span>
                  </div>
                  <div className="po-kpis">
                    <div className="po-kpi">
                      <small>Total Sales</small>
                      <strong>BDT 12,46,000</strong>
                      <span>↑ +12.5%</span>
                    </div>
                    <div className="po-kpi">
                      <small>Total Purchase</small>
                      <strong>BDT 8,20,500</strong>
                      <span>↑ +4.1%</span>
                    </div>
                    <div className="po-kpi">
                      <small>Receivable</small>
                      <strong>BDT 6,40,000</strong>
                    </div>
                    <div className="po-kpi">
                      <small>Payable</small>
                      <strong>BDT 4,28,000</strong>
                    </div>
                  </div>
                  <div className="po-chart-row">
                    <div className="po-trend">
                      <small>Sales Trend</small>
                      <svg viewBox="0 0 180 54" className="po-trend-svg" aria-hidden="true">
                        <path
                          d="M4 46 L34 38 L64 41 L94 26 L124 18 L154 14 L176 8"
                          fill="none"
                          stroke="#08735e"
                          strokeWidth="2.3"
                          strokeLinecap="round"
                        />
                        <circle cx="124" cy="18" r="3.5" fill="#08735e" />
                      </svg>
                    </div>
                    <div className="po-donut">
                      <small>Sales by Channel</small>
                      <div className="po-donut-inner">
                        <svg viewBox="0 0 36 36" className="po-donut-svg" aria-hidden="true">
                          <circle
                            cx="18"
                            cy="18"
                            r="13"
                            fill="none"
                            stroke="#e2e8f0"
                            strokeWidth="5"
                          />
                          <circle
                            cx="18"
                            cy="18"
                            r="13"
                            fill="none"
                            stroke="#08735e"
                            strokeWidth="5"
                            strokeDasharray="45 55"
                            strokeDashoffset="25"
                          />
                        </svg>
                        <span>POS 45%</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Illustrative Notice & Billing Toggle */}
        <section className="pricing-plans-section">
          <div className="home-container">
            <div className="illustrative-banner" role="note">
              <span className="illustrative-info-dot" aria-hidden="true">
                i
              </span>
              <span>
                {isBn
                  ? 'ডিজাইন প্রিভিউয়ের জন্য আনুমানিক মূল্য—চূড়ান্ত বাণিজ্যিক শর্ত নয়।'
                  : 'Illustrative pricing for design preview only — not approved commercial terms.'}
              </span>
            </div>

            <div className="billing-toggle-wrap">
              <fieldset className="billing-toggle-pill" aria-label="Billing cycle">
                <button
                  type="button"
                  className={`billing-opt-btn ${billing === 'monthly' ? 'is-active' : ''}`}
                  onClick={() => setBilling('monthly')}
                >
                  {isBn ? 'মাসিক' : 'Monthly'}
                </button>
                <button
                  type="button"
                  className={`billing-opt-btn ${billing === 'annual' ? 'is-active' : ''}`}
                  onClick={() => setBilling('annual')}
                >
                  <span>{isBn ? 'বার্ষিক' : 'Annual'}</span>
                  <span className="billing-save-badge">
                    {isBn ? '১৭% সাশ্রয়' : 'Save up to 17%'}
                  </span>
                </button>
              </fieldset>
            </div>

            {/* 3 Plan Cards */}
            <div className="pricing-cards-grid">
              {/* Starter */}
              <article className="plan-card">
                <div className="plan-card-head">
                  <span className="plan-icon-box">
                    <LayersIcon className="icon-md" />
                  </span>
                  <div>
                    <h2>{isBn ? 'স্টার্টার' : 'Starter'}</h2>
                    <p>
                      {isBn
                        ? 'ছোট টিমের জন্য প্রয়োজনীয় ERP সুবিধা নিয়ে শুরু করুন।'
                        : 'Get started with essential ERP capabilities for small teams.'}
                    </p>
                  </div>
                </div>

                <div className="plan-price-row">
                  <strong>{formatBdt(starterPrice)}</strong>
                  <span>/mo</span>
                  <em className="illustrative-tag">{isBn ? 'আনুমানিক' : 'Illustrative'}</em>
                </div>

                <button
                  type="button"
                  className="plan-outline-cta"
                  onClick={() => setModalKind('trial')}
                >
                  <span>{isBn ? 'ফ্রি ট্রায়াল শুরু করুন' : 'Start Free Trial'}</span>
                  <ArrowRightIcon className="icon-sm" />
                </button>

                <ul className="plan-features-list">
                  <li>
                    <CheckIcon className="icon-xs" />
                    <span>Up to 1 organization</span>
                  </li>
                  <li>
                    <CheckIcon className="icon-xs" />
                    <span>Up to 10 users</span>
                  </li>
                  <li>
                    <CheckIcon className="icon-xs" />
                    <span>Core modules (Sales, Inventory, Purchase)</span>
                  </li>
                  <li>
                    <CheckIcon className="icon-xs" />
                    <span>Standard reports</span>
                  </li>
                  <li>
                    <CheckIcon className="icon-xs" />
                    <span>Email support</span>
                  </li>
                </ul>
              </article>

              {/* Growth (Most Popular) */}
              <article className="plan-card is-featured">
                <span className="most-popular-badge">
                  {isBn ? 'সবচেয়ে জনপ্রিয়' : 'Most Popular'}
                </span>
                <div className="plan-card-head">
                  <span className="plan-icon-box is-green">
                    <BarChartIcon className="icon-md" />
                  </span>
                  <div>
                    <h2>{isBn ? 'গ্রোথ' : 'Growth'}</h2>
                    <p>
                      {isBn
                        ? 'ক্রমবর্ধমান ব্যবসার জন্য পূর্ণাঙ্গ ও ফ্লেক্সিবল ERP।'
                        : 'A complete, flexible ERP for growing businesses with more control and capacity.'}
                    </p>
                  </div>
                </div>

                <div className="plan-price-row">
                  <strong>{formatBdt(growthPrice)}</strong>
                  <span>/mo</span>
                  <em className="illustrative-tag">{isBn ? 'আনুমানিক' : 'Illustrative'}</em>
                </div>

                <button
                  type="button"
                  className="plan-solid-cta"
                  onClick={() => setModalKind('trial')}
                >
                  <span>{isBn ? 'ফ্রি ট্রায়াল শুরু করুন' : 'Start Free Trial'}</span>
                  <ArrowRightIcon className="icon-sm" />
                </button>

                <ul className="plan-features-list">
                  <li>
                    <CheckIcon className="icon-xs" />
                    <span>Up to 3 organizations</span>
                  </li>
                  <li>
                    <CheckIcon className="icon-xs" />
                    <span>Up to 50 users</span>
                  </li>
                  <li>
                    <CheckIcon className="icon-xs" />
                    <span>All core modules (incl. Accounting, HR &amp; Payroll)</span>
                  </li>
                  <li>
                    <CheckIcon className="icon-xs" />
                    <span>Advanced reports &amp; dashboards</span>
                  </li>
                  <li>
                    <CheckIcon className="icon-xs" />
                    <span className="text-brand">Priority support</span>
                  </li>
                </ul>
              </article>

              {/* Enterprise */}
              <article className="plan-card">
                <div className="plan-card-head">
                  <span className="plan-icon-box">
                    <RocketIcon className="icon-md" />
                  </span>
                  <div>
                    <h2>{isBn ? 'এন্টারপ্রাইজ' : 'Enterprise'}</h2>
                    <p>
                      {isBn
                        ? 'কাস্টম স্কোপ ও ডেডিকেটেড সাপোর্টসহ স্কেলেবল সলিউশন।'
                        : 'A scalable, enterprise-grade solution with custom scope, higher limits and dedicated support.'}
                    </p>
                  </div>
                </div>

                <div className="plan-price-row">
                  <strong>{isBn ? 'কাস্টম প্রাইসিং' : 'Custom Pricing'}</strong>
                  <em className="illustrative-tag">{isBn ? 'আনুমানিক' : 'Illustrative'}</em>
                </div>

                <Link href="/contact" className="plan-outline-cta">
                  <span>{isBn ? 'সেলস টিমের সাথে কথা বলুন' : 'Talk to Sales'}</span>
                  <ArrowRightIcon className="icon-sm" />
                </Link>

                <ul className="plan-features-list">
                  <li>
                    <CheckIcon className="icon-xs" />
                    <span>Multiple organizations</span>
                  </li>
                  <li>
                    <CheckIcon className="icon-xs" />
                    <span>Higher user &amp; branch limits</span>
                  </li>
                  <li>
                    <CheckIcon className="icon-xs" />
                    <span>Full modules + custom requirements</span>
                  </li>
                  <li>
                    <CheckIcon className="icon-xs" />
                    <span>Dedicated account &amp; onboarding</span>
                  </li>
                  <li>
                    <CheckIcon className="icon-xs" />
                    <span>SLA-backed priority support</span>
                  </li>
                </ul>
              </article>
            </div>
          </div>
        </section>

        {/* Build Your Plan with Modules */}
        <section className="module-builder-section">
          <div className="home-container module-builder-grid">
            <div className="builder-intro">
              <span className="builder-eyebrow-bar" aria-hidden="true" />
              <h2>
                {isBn ? 'মডিউল দিয়ে ' : 'Build Your Plan '}
                <span className="text-brand">{isBn ? 'নিজের প্ল্যান তৈরি করুন' : 'with Modules'}</span>
              </h2>
              <p>
                {isBn
                  ? 'প্রয়োজনীয় মডিউল বেছে নিন, আনুমানিক মূল্য দেখুন এবং আপনার ব্যবসার উপযোগী প্ল্যান তৈরি করুন।'
                  : 'Choose the modules you need, see an estimated price, and create a plan that fits your business.'}
              </p>
            </div>

            <div className="builder-modules-grid">
              {ADDON_MODULES.map((mod) => {
                const isChecked = selectedModules.includes(mod.id);
                const effectivePrice = Math.round(mod.monthlyPrice * discountFactor);
                return (
                  <button
                    key={mod.id}
                    type="button"
                    aria-pressed={isChecked}
                    className={`builder-module-card ${isChecked ? 'is-selected' : ''}`}
                    onClick={() => toggleModule(mod.id)}
                  >
                    <span className={`builder-checkbox ${isChecked ? 'is-checked' : ''}`}>
                      {isChecked && <CheckIcon className="icon-xs" />}
                    </span>
                    <span className={`builder-mod-icon tone-${mod.tone}`}>
                      {renderAddonIcon(mod.id)}
                    </span>
                    <span className="builder-mod-text">
                      <strong>{isBn ? mod.nameBn : mod.nameEn}</strong>
                      <small>{formatBdt(effectivePrice)}/mo</small>
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="builder-summary-card">
              <small>{isBn ? 'আনুমানিক মূল্য (প্রিভিউ)' : 'Estimated Price (Illustrative)'}</small>
              <div className="builder-total-price">
                <strong>{formatBdt(customTotal)}</strong>
                <span>/mo</span>
              </div>
              <p className="builder-count-note">
                {isBn
                  ? `${selectedModules.length}টি নির্বাচিত মডিউলের ভিত্তিতে`
                  : `Based on ${selectedModules.length} selected module${selectedModules.length === 1 ? '' : 's'}`}
              </p>
              <button
                type="button"
                className="plan-solid-cta builder-cta"
                onClick={() => setModalKind('trial')}
              >
                <span>{isBn ? 'এই প্ল্যান তৈরি করুন' : 'Create This Plan'}</span>
                <ArrowRightIcon className="icon-sm" />
              </button>
            </div>
          </div>
        </section>

        {/* Plan Comparison Table */}
        <section className="comparison-section">
          <div className="home-container comparison-layout">
            <div className="comparison-intro">
              <span className="builder-eyebrow-bar" aria-hidden="true" />
              <h2>
                {isBn ? 'প্ল্যান ' : 'Plan '}
                <span className="text-brand">{isBn ? 'তুলনা' : 'Comparison'}</span>
              </h2>
              <p>
                {isBn
                  ? 'প্রতিটি প্ল্যানে কী কী থাকছে তা দেখুন এবং আপনার জন্য সঠিকটি বেছে নিন।'
                  : "See what's included in each plan and choose the right fit for your business."}
              </p>
            </div>

            <div className="comparison-table-wrap">
              <table className="comparison-table">
                <thead>
                  <tr>
                    <th scope="col">{isBn ? 'ফিচারসমূহ' : 'Features'}</th>
                    <th scope="col">{isBn ? 'স্টার্টার' : 'Starter'}</th>
                    <th scope="col" className="is-growth-col">
                      {isBn ? 'গ্রোথ' : 'Growth'}
                    </th>
                    <th scope="col">{isBn ? 'এন্টারপ্রাইজ' : 'Enterprise'}</th>
                  </tr>
                </thead>
                <tbody>
                  {COMPARISON_ROWS.map((row) => (
                    <tr key={row.featureEn}>
                      <th scope="row">{isBn ? row.featureBn : row.featureEn}</th>
                      <td>{row.starter}</td>
                      <td className="is-growth-col">{row.growth}</td>
                      <td>{row.enterprise}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* FAQ Accordion */}
        <section className="faq-section">
          <div className="home-container faq-layout">
            <div className="faq-intro">
              <span className="builder-eyebrow-bar" aria-hidden="true" />
              <h2>
                {isBn ? 'সচরাচর ' : 'Frequently '}
                <span className="text-brand">{isBn ? 'জিজ্ঞাসিত প্রশ্ন' : 'Asked Questions'}</span>
              </h2>
              <p>
                {isBn
                  ? 'প্রাইসিং, প্ল্যান এবং ইমপ্লিমেন্টেশন সম্পর্কিত সাধারণ প্রশ্নের উত্তর।'
                  : 'Quick answers about pricing, plans and implementation.'}
              </p>
            </div>

            <div className="faq-grid">
              {FAQ_ITEMS.map((item) => {
                const isOpen = openFaq === item.id;
                return (
                  <div key={item.id} className={`faq-item ${isOpen ? 'is-open' : ''}`}>
                    <button
                      type="button"
                      className="faq-trigger"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaq(isOpen ? null : item.id)}
                    >
                      <span>{isBn ? item.qBn : item.qEn}</span>
                      <ChevronDownIcon
                        className={`icon-sm faq-chevron ${isOpen ? 'is-rotated' : ''}`}
                      />
                    </button>
                    {isOpen && (
                      <div className="faq-answer">
                        <p>{isBn ? item.aBn : item.aEn}</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Bottom CTA */}
        <section id="cta-banner" className="pricing-bottom-cta">
          <div className="home-container">
            <div className="pricing-cta-banner">
              <div className="pricing-cta-left">
                <span className="pricing-cta-icon-box" aria-hidden="true">
                  <RocketIcon className="icon-md" />
                </span>
                <div>
                  <h2>
                    {isBn ? 'আপনার জন্য কাস্টম ERP প্ল্যান প্রয়োজন?' : 'Need a tailored ERP plan?'}
                  </h2>
                  <p>
                    {isBn
                      ? 'আপনার ব্যবসার প্রয়োজন জানান—আমরা সঠিক প্ল্যান ও মডিউল সাজিয়ে দেব।'
                      : "Tell us about your business and we'll recommend the right plan and module combination for you."}
                  </p>
                </div>
              </div>

              <div className="pricing-cta-actions">
                <Link href="/contact" className="pricing-cta-btn-white">
                  {isBn ? 'ডেমো বুক করুন' : 'Book a Demo'}
                </Link>
                <Link href="/contact" className="pricing-cta-btn-light">
                  <span>{isBn ? 'সেলস টিমের সাথে কথা বলুন' : 'Talk to Sales'}</span>
                  <ArrowRightIcon className="icon-sm" />
                </Link>
              </div>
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
