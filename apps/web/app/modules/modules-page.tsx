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
  CoinsIcon,
  LayersIcon,
  NirvorLogoMark,
  PlayCircleIcon,
  RocketIcon,
  ShieldCheckIcon,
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
import './modules.css';

type CategoryId = 'core' | 'finance' | 'growth' | 'industry' | 'platform';

const CATEGORIES: { id: CategoryId; labelEn: string; labelBn: string }[] = [
  { id: 'core', labelEn: 'Core Operations', labelBn: 'কোর অপারেশনস' },
  { id: 'finance', labelEn: 'Finance & HR', labelBn: 'ফাইন্যান্স ও HR' },
  { id: 'growth', labelEn: 'Growth & Service', labelBn: 'গ্রোথ ও সার্ভিস' },
  {
    id: 'industry',
    labelEn: 'Industry Extensions',
    labelBn: 'ইন্ডাস্ট্রি এক্সটেনশন',
  },
  { id: 'platform', labelEn: 'Platform & Admin', labelBn: 'প্ল্যাটফর্ম ও অ্যাডমিন' },
];

const HUB_NODES = [
  { id: 'sales', label: 'Sales & CRM', pos: 'top' },
  { id: 'inventory', label: 'Inventory', pos: 'top-right' },
  { id: 'purchase', label: 'Purchase', pos: 'right' },
  { id: 'accounting', label: 'Accounting', pos: 'bottom-right' },
  { id: 'operations', label: 'Operations', pos: 'bottom' },
  { id: 'reports', label: 'Reports', pos: 'bottom-left' },
  { id: 'projects', label: 'Projects', pos: 'left' },
  { id: 'hr', label: 'HR & Payroll', pos: 'top-left' },
] as const;

type ModuleKey = 'sales' | 'inventory' | 'purchase' | 'accounting' | 'hr' | 'projects' | 'reports';

const MODULE_CATEGORIES: Record<ModuleKey, CategoryId[]> = {
  sales: ['core', 'growth'],
  inventory: ['core', 'industry'],
  purchase: ['core', 'industry'],
  accounting: ['finance', 'platform'],
  hr: ['finance', 'platform'],
  projects: ['growth', 'industry'],
  reports: ['finance', 'growth', 'platform'],
};

interface WorkflowStepInfo {
  id: string;
  labelEn: string;
  labelBn: string;
  descEn: string;
  descBn: string;
}

const SALES_FLOW_STEPS: WorkflowStepInfo[] = [
  {
    id: 'lead',
    labelEn: 'Lead',
    labelBn: 'লিড',
    descEn: 'Capture inquiries, assign sales reps, and qualify opportunities in CRM.',
    descBn: 'CRM-এ লিড সংগ্রহ করুন, সেলস টিম অ্যাসাইন করুন এবং ফলো-আপ করুন।',
  },
  {
    id: 'order',
    labelEn: 'Sales Order',
    labelBn: 'সেলস অর্ডার',
    descEn: 'Convert approved quotes into confirmed sales orders with customer credit checks.',
    descBn: 'অনুমোদিত কোটেশন থেকে ক্রেডিট লিমিট যাচাই করে সেলস অর্ডার তৈরি করুন।',
  },
  {
    id: 'alloc',
    labelEn: 'Inventory Allocation',
    labelBn: 'ইনভেন্টরি বরাদ্দ',
    descEn: 'Reserve stock across Dhaka & Chattogram warehouses automatically.',
    descBn: 'ঢাকা ও চট্টগ্রাম ওয়্যারহাউস থেকে স্বয়ংক্রিয়ভাবে স্টক রিজার্ভ করুন।',
  },
  {
    id: 'invoice',
    labelEn: 'Invoice',
    labelBn: 'ইনভয়েস',
    descEn: 'Generate Mushak-ready BDT invoices with automatic ledger posting.',
    descBn: 'স্বয়ংক্রিয় লেজার পোস্টিংসহ ভ্যাট-সক্ষম BDT ইনভয়েস তৈরি করুন।',
  },
  {
    id: 'payment',
    labelEn: 'Payment',
    labelBn: 'পেমেন্ট',
    descEn: 'Reconcile bank, cash, and MFS collections directly against open receivables.',
    descBn: 'ব্যাংক, ক্যাশ ও MFS পেমেন্ট সরাসরি বকেয়া রিসিভেবলের সাথে সমন্বয় করুন।',
  },
];

const PROCUREMENT_FLOW_STEPS: WorkflowStepInfo[] = [
  {
    id: 'pr',
    labelEn: 'Purchase Request',
    labelBn: 'পারচেজ রিকোয়েস্ট',
    descEn: 'Collect department or warehouse replenishment requests with budget checks.',
    descBn: 'বাজেট যাচাইসহ বিভাগ বা ওয়্যারহাউস থেকে ক্রয় অনুরোধ সংগ্রহ করুন।',
  },
  {
    id: 'po',
    labelEn: 'Purchase Order',
    labelBn: 'পারচেজ অর্ডার',
    descEn: 'Issue approved POs to local or import suppliers with delivery schedules.',
    descBn: 'ডেলিভারি শিডিউলসহ অনুমোদিত সাপ্লায়ারদের পারচেজ অর্ডার পাঠান।',
  },
  {
    id: 'grn',
    labelEn: 'Goods Receipt',
    labelBn: 'গুডস রিসিপ্ট',
    descEn: 'Verify received quantities, batch numbers, and warehouse bin locations.',
    descBn: 'প্রাপ্ত পণ্যের পরিমাণ, ব্যাচ নম্বর এবং ওয়্যারহাউস বিন যাচাই করুন।',
  },
  {
    id: 'bill',
    labelEn: 'Supplier Bill',
    labelBn: 'সাপ্লায়ার বিল',
    descEn: 'Match 3-way GRN & PO totals before scheduling vendor payouts.',
    descBn: 'পেমেন্টের আগে GRN ও PO মিলিয়ে সাপ্লায়ার বিল অনুমোদন করুন।',
  },
];

export function ModulesPage() {
  const [lang, setLang] = useState<HomeLanguage>('en');
  const [activeCategory, setActiveCategory] = useState<CategoryId | 'all'>('all');
  const [activeNode, setActiveNode] = useState<string>('sales');
  const [activeSalesStep, setActiveSalesStep] = useState<string>('alloc');
  const [activeProcStep, setActiveProcStep] = useState<string>('po');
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

  const isVisible = (key: ModuleKey) =>
    activeCategory === 'all' || MODULE_CATEGORIES[key].includes(activeCategory);

  const visibleCount = (Object.keys(MODULE_CATEGORIES) as ModuleKey[]).filter(isVisible).length;
  const activeCatObj = CATEGORIES.find((c) => c.id === activeCategory);

  const selectedSalesInfo =
    SALES_FLOW_STEPS.find((s) => s.id === activeSalesStep) ?? SALES_FLOW_STEPS[0];
  const selectedProcInfo =
    PROCUREMENT_FLOW_STEPS.find((s) => s.id === activeProcStep) ?? PROCUREMENT_FLOW_STEPS[0];

  const handleCategoryClick = (catId: CategoryId) => {
    setActiveCategory((prev) => (prev === catId ? 'all' : catId));
  };

  return (
    <div className="home-root modules-page-root">
      <a className="home-skip-link" href="#main">
        {isBn ? 'মূল অংশে যান' : 'Skip to content'}
      </a>

      <SiteHeader
        lang={lang}
        onToggleLanguage={toggleLanguage}
        onOpenModal={setModalKind}
        activePage="modules"
      />

      <main id="main" tabIndex={-1}>
        {/* Hero Section with Hub & Spoke Ecosystem */}
        <section className="hero-section modules-hero">
          <div className="hero-ambient-glow" aria-hidden="true" />
          <BangladeshSkylineBackdrop />

          <div className="home-container hero-grid">
            <div className="hero-copy">
              <div className="hero-badge animate-in">
                <LayersIcon className="hero-badge-icon" />
                <span>{isBn ? 'নির্ভর ERP: প্রোডাক্ট ও মডিউল' : 'Nirvor ERP: Product & Modules'}</span>
              </div>

              <h1 className="hero-title animate-in delay-1">
                {isBn ? 'আপনার ব্যবসার সব মডিউল' : 'Explore the Modules That Power Your'}{' '}
                <span className="hero-title-accent">{isBn ? 'একই সাথে' : 'Business'}</span>
              </h1>

              <p className="hero-subtitle animate-in delay-2">
                {isBn
                  ? 'নির্ভর ERP সেলস, ইনভেন্টরি, অ্যাকাউন্টিং, HR, পারচেজ এবং অপারেশনসকে একটি মডিউলার প্ল্যাটফর্মে যুক্ত করে।'
                  : 'Nirvor ERP connects sales, inventory, accounting, HR, purchasing, and operations in one modular platform — so you can run, grow, and scale your business with confidence.'}
              </p>

              <div className="hero-cta-row animate-in delay-3">
                <Link href="/sign-up" className="btn-primary-pill hero-cta-btn">
                  <span>{isBn ? 'ফ্রি ট্রায়াল শুরু করুন' : 'Start Free Trial'}</span>
                  <ArrowRightIcon className="icon-sm arrow-slide" />
                </Link>
                <button
                  type="button"
                  className="btn-secondary-pill hero-cta-btn"
                  onClick={() => setModalKind('overview')}
                >
                  <PlayCircleIcon className="icon-md play-pulse" />
                  <span>{isBn ? '২-মিনিটের ওভারভিউ দেখুন' : 'Watch 2-Min Overview'}</span>
                </button>
              </div>

              <ul className="hero-trust-list animate-in delay-4">
                <li>
                  <CheckIcon className="trust-check" />
                  <span>{isBn ? 'ক্রেডিট কার্ড প্রয়োজন নেই' : 'No credit card required'}</span>
                </li>
                <li>
                  <CheckIcon className="trust-check" />
                  <span>{isBn ? '৩০ দিনের ফ্রি ট্রায়াল' : '30-day free trial'}</span>
                </li>
                <li>
                  <CheckIcon className="trust-check" />
                  <span>{isBn ? 'কয়েক মিনিটেই সেটআপ' : 'Setup in minutes'}</span>
                </li>
              </ul>
            </div>

            {/* Hub & Spoke Diagram */}
            <div className="hub-stage animate-in delay-2">
              <div className="hub-orbit-ring" aria-hidden="true" />
              <div className="hub-center-node">
                <NirvorLogoMark className="hub-center-logo" />
                <span>Nirvor ERP</span>
              </div>
              {HUB_NODES.map((node) => (
                <button
                  key={node.id}
                  type="button"
                  className={`hub-node pos-${node.pos} ${activeNode === node.id ? 'is-active' : ''}`}
                  onClick={() => setActiveNode(node.id)}
                >
                  <span className="hub-node-dot" aria-hidden="true" />
                  <span>{node.label}</span>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Category Filter Tabs */}
        <section className="category-strip-section">
          <div className="home-container">
            <div className="category-tabs-bar" role="tablist" aria-label="Module categories">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={activeCategory === cat.id}
                  className={`category-tab ${activeCategory === cat.id ? 'is-active' : ''}`}
                  onClick={() => handleCategoryClick(cat.id)}
                >
                  {isBn ? cat.labelBn : cat.labelEn}
                </button>
              ))}
            </div>

            <div className="category-status-bar" aria-live="polite">
              <span>
                {activeCategory === 'all'
                  ? isBn
                    ? `সব ${visibleCount}টি মডিউল দেখানো হচ্ছে`
                    : `Showing all ${visibleCount} modules`
                  : isBn
                    ? `${activeCatObj?.labelBn ?? ''} — ${visibleCount}টি মডিউল পাওয়া গেছে`
                    : `Filtered by ${activeCatObj?.labelEn ?? ''} — ${visibleCount} modules`}
              </span>
              {activeCategory !== 'all' && (
                <button
                  type="button"
                  className="category-reset-btn"
                  onClick={() => setActiveCategory('all')}
                >
                  {isBn ? 'সব মডিউল দেখুন (৭)' : 'Show all (7)'}
                </button>
              )}
            </div>
          </div>
        </section>

        {/* 7 Detailed Module Preview Cards */}
        <section className="modules-grid-section">
          <div className="home-container">
            <div className="section-head-center">
              <p className="section-eyebrow">
                <span className="eyebrow-line" aria-hidden="true" />
                <span>{isBn ? 'নির্ভর ERP মডিউলসমূহ' : 'THE NIRVOR ERP MODULES'}</span>
                <span className="eyebrow-line" aria-hidden="true" />
              </p>
              <h2 className="section-title">
                {isBn ? 'ব্যবসা পরিচালনার মূল' : 'Key Modules to'}{' '}
                <span className="text-brand">
                  {isBn ? 'সমন্বিত সমাধান' : 'Run Your Business End to End'}
                </span>
              </h2>
              <p className="section-subtitle">
                {isBn
                  ? 'সেলস, স্টক, ফাইন্যান্স, কর্মী এবং প্রজেক্ট—সবকিছু একই প্ল্যাটফর্মে।'
                  : 'A connected suite of modules to manage your sales, stock, finance, people and projects — all in one platform.'}
              </p>
            </div>

            <div className="modules-detail-grid">
              {/* 1. Sales & CRM */}
              {isVisible('sales') && (
                <article className="module-detail-card">
                  <div className="mdc-head">
                    <div className="suite-icon-box tone-green">
                      <BarChartIcon className="module-svg" />
                    </div>
                    <div>
                      <h3>Sales &amp; CRM</h3>
                      <p>Manage leads, customers, quotations, sales orders and invoices.</p>
                    </div>
                  </div>
                  <div className="mdc-preview">
                    <div className="mdc-preview-top">
                      <span>Sales Overview</span>
                      <span className="mdc-pill">This Month</span>
                    </div>
                    <div className="mdc-metric-row">
                      <div>
                        <span className="mdc-label">Total Sales</span>
                        <strong className="mdc-val">BDT 12,46,000</strong>
                        <span className="mdc-delta">▲ +12.5%</span>
                      </div>
                      <svg viewBox="0 0 110 38" className="mdc-spark" aria-hidden="true">
                        <path
                          d="M4 32 C22 24, 34 28, 52 19 C70 11, 86 16, 106 5"
                          fill="none"
                          stroke="#08735e"
                          strokeWidth="2.4"
                          strokeLinecap="round"
                        />
                      </svg>
                    </div>
                  </div>
                </article>
              )}

              {/* 2. Inventory */}
              {isVisible('inventory') && (
                <article className="module-detail-card">
                  <div className="mdc-head">
                    <div className="suite-icon-box tone-orange">
                      <BoxIcon className="module-svg" />
                    </div>
                    <div>
                      <h3>Inventory</h3>
                      <p>Track stock, warehouses and movements in real time.</p>
                    </div>
                  </div>
                  <div className="mdc-preview">
                    <div className="mdc-preview-top">
                      <span>Stock Status</span>
                    </div>
                    <div className="mdc-bars">
                      <div className="mdc-bar-row">
                        <span>Raw Material</span>
                        <div className="mdc-bar-track">
                          <div className="mdc-bar-fill w80" />
                        </div>
                        <strong>4,260</strong>
                      </div>
                      <div className="mdc-bar-row">
                        <span>Finished Goods</span>
                        <div className="mdc-bar-track">
                          <div className="mdc-bar-fill w52" />
                        </div>
                        <strong>1,320</strong>
                      </div>
                      <div className="mdc-bar-row">
                        <span>In Transit</span>
                        <div className="mdc-bar-track">
                          <div className="mdc-bar-fill w28" />
                        </div>
                        <strong>480</strong>
                      </div>
                    </div>
                  </div>
                </article>
              )}

              {/* 3. Purchase */}
              {isVisible('purchase') && (
                <article className="module-detail-card">
                  <div className="mdc-head">
                    <div className="suite-icon-box tone-purple">
                      <CartIcon className="module-svg" />
                    </div>
                    <div>
                      <h3>Purchase</h3>
                      <p>Handle purchase requests, orders and supplier management.</p>
                    </div>
                  </div>
                  <div className="mdc-preview">
                    <div className="mdc-preview-top">
                      <span>Recent Purchases</span>
                      <span className="mdc-link-text">View All</span>
                    </div>
                    <div className="mdc-po-list">
                      <div className="mdc-po-row">
                        <span>PO-0258</span>
                        <strong>BDT 3,20,000</strong>
                        <span className="mdc-status ok">Received</span>
                      </div>
                      <div className="mdc-po-row">
                        <span>PO-0257</span>
                        <strong>BDT 2,50,000</strong>
                        <span className="mdc-status warn">In Transit</span>
                      </div>
                    </div>
                  </div>
                </article>
              )}

              {/* 4. Accounting */}
              {isVisible('accounting') && (
                <article className="module-detail-card">
                  <div className="mdc-head">
                    <div className="suite-icon-box tone-amber">
                      <CoinsIcon className="module-svg" />
                    </div>
                    <div>
                      <h3>Accounting</h3>
                      <p>Complete financial management with ledgers, journals and reports.</p>
                    </div>
                  </div>
                  <div className="mdc-preview">
                    <div className="mdc-preview-top">
                      <span>Financial Summary</span>
                      <span className="mdc-pill">This Month</span>
                    </div>
                    <div className="mdc-fin-grid">
                      <div>
                        <span className="mdc-label">Total Income</span>
                        <strong className="mdc-val green">BDT 8,20,500</strong>
                      </div>
                      <div>
                        <span className="mdc-label">Total Expense</span>
                        <strong className="mdc-val red">BDT 6,40,000</strong>
                      </div>
                    </div>
                    <div className="mdc-net-row">
                      <span>Net Profit</span>
                      <strong>BDT 1,80,500</strong>
                    </div>
                  </div>
                </article>
              )}

              {/* 5. HR & Payroll */}
              {isVisible('hr') && (
                <article className="module-detail-card">
                  <div className="mdc-head">
                    <div className="suite-icon-box tone-blue">
                      <UsersIcon className="module-svg" />
                    </div>
                    <div>
                      <h3>HR &amp; Payroll</h3>
                      <p>Manage employees, attendance, leave and payroll — all in one place.</p>
                    </div>
                  </div>
                  <div className="mdc-preview">
                    <div className="mdc-preview-top">
                      <span>Payroll - Jun 2025</span>
                      <span className="mdc-status ok">Processed</span>
                    </div>
                    <div className="mdc-fin-grid">
                      <div>
                        <span className="mdc-label">Total Employees</span>
                        <strong className="mdc-val">148</strong>
                      </div>
                      <div>
                        <span className="mdc-label">Payroll Amount</span>
                        <strong className="mdc-val">BDT 24,80,000</strong>
                      </div>
                    </div>
                  </div>
                </article>
              )}

              {/* 6. Projects */}
              {isVisible('projects') && (
                <article className="module-detail-card">
                  <div className="mdc-head">
                    <div className="suite-icon-box tone-purple">
                      <LayersIcon className="module-svg" />
                    </div>
                    <div>
                      <h3>Projects</h3>
                      <p>Plan, assign and track projects, tasks and progress.</p>
                    </div>
                  </div>
                  <div className="mdc-preview">
                    <div className="mdc-preview-top">
                      <span>Project Progress</span>
                    </div>
                    <div className="mdc-bars">
                      <div className="mdc-bar-row">
                        <span>ERP Implementation</span>
                        <div className="mdc-bar-track">
                          <div className="mdc-bar-fill w76" />
                        </div>
                        <strong>76%</strong>
                      </div>
                      <div className="mdc-bar-row">
                        <span>Warehouse Setup</span>
                        <div className="mdc-bar-track">
                          <div className="mdc-bar-fill w52" />
                        </div>
                        <strong>52%</strong>
                      </div>
                    </div>
                  </div>
                </article>
              )}

              {/* 7. Reports */}
              {isVisible('reports') && (
                <article className="module-detail-card">
                  <div className="mdc-head">
                    <div className="suite-icon-box tone-green">
                      <BarChartIcon className="module-svg" />
                    </div>
                    <div>
                      <h3>Reports</h3>
                      <p>
                        Get real-time business insights with customizable reports and dashboards.
                      </p>
                    </div>
                  </div>
                  <div className="mdc-preview">
                    <div className="mdc-preview-top">
                      <span>Business Summary</span>
                      <span className="mdc-pill">This Month</span>
                    </div>
                    <div className="mdc-summary-3">
                      <div>
                        <span className="mdc-label">Sales</span>
                        <strong>BDT 12,46,000</strong>
                      </div>
                      <div>
                        <span className="mdc-label">Purchase</span>
                        <strong>BDT 8,20,500</strong>
                      </div>
                      <div>
                        <span className="mdc-label">Profit</span>
                        <strong>BDT 1,80,500</strong>
                      </div>
                    </div>
                  </div>
                </article>
              )}
            </div>
          </div>
        </section>

        {/* Connected Workflows */}
        <section id="workflows" className="workflows-section">
          <div className="home-container workflows-layout">
            <div className="workflows-intro">
              <div className="workflow-accent-bar" aria-hidden="true" />
              <h2>
                {isBn
                  ? 'আপনার ব্যবসার কানেক্টেড ওয়ার্কফ্লো'
                  : 'Connected Workflows Across Your Business'}
              </h2>
              <p>
                {isBn
                  ? 'প্রতিটি মডিউল স্বয়ংক্রিয়ভাবে যুক্ত থাকায় অপারেশনস, ইনভেন্টরি ও ফাইন্যান্স সবসময় সিঙ্কে থাকে।'
                  : 'Modules work together seamlessly to keep your operations, inventory, finance and vendor cycle in sync.'}
              </p>
            </div>

            <div className="workflows-rows">
              <div className="workflow-row-card">
                <div className="wf-row-top">
                  <div className="wf-badge">
                    <CartIcon className="icon-sm" />
                    <span>{isBn ? 'সেলস থেকে পেমেন্ট ফ্লো' : 'Sales to Payment Flow'}</span>
                  </div>
                  <div className="wf-steps">
                    {SALES_FLOW_STEPS.map((step, idx, arr) => (
                      <div key={step.id} className="wf-step-group">
                        <button
                          type="button"
                          className={`wf-step-chip ${activeSalesStep === step.id ? 'is-active' : ''}`}
                          onClick={() => setActiveSalesStep(step.id)}
                        >
                          {isBn ? step.labelBn : step.labelEn}
                        </button>
                        {idx < arr.length - 1 && <ArrowRightIcon className="wf-arrow" />}
                      </div>
                    ))}
                  </div>
                </div>
                {selectedSalesInfo && (
                  <p className="wf-step-detail">
                    <strong>{isBn ? selectedSalesInfo.labelBn : selectedSalesInfo.labelEn}:</strong>{' '}
                    {isBn ? selectedSalesInfo.descBn : selectedSalesInfo.descEn}
                  </p>
                )}
              </div>

              <div className="workflow-row-card">
                <div className="wf-row-top">
                  <div className="wf-badge">
                    <BoxIcon className="icon-sm" />
                    <span>{isBn ? 'প্রকিউরমেন্ট ফ্লো' : 'Procurement Flow'}</span>
                  </div>
                  <div className="wf-steps">
                    {PROCUREMENT_FLOW_STEPS.map((step, idx, arr) => (
                      <div key={step.id} className="wf-step-group">
                        <button
                          type="button"
                          className={`wf-step-chip ${activeProcStep === step.id ? 'is-active' : ''}`}
                          onClick={() => setActiveProcStep(step.id)}
                        >
                          {isBn ? step.labelBn : step.labelEn}
                        </button>
                        {idx < arr.length - 1 && <ArrowRightIcon className="wf-arrow" />}
                      </div>
                    ))}
                  </div>
                </div>
                {selectedProcInfo && (
                  <p className="wf-step-detail">
                    <strong>{isBn ? selectedProcInfo.labelBn : selectedProcInfo.labelEn}:</strong>{' '}
                    {isBn ? selectedProcInfo.descBn : selectedProcInfo.descEn}
                  </p>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Built for Real Business Needs */}
        <section className="value-props-section">
          <div className="home-container">
            <div className="section-head-center">
              <p className="section-eyebrow">
                <span className="eyebrow-line" aria-hidden="true" />
                <span>BUILT FOR REAL BUSINESS NEEDS</span>
                <span className="eyebrow-line" aria-hidden="true" />
              </p>
              <h2 className="section-title">
                A Modular, Secure and <span className="text-brand">Bangladesh-Ready ERP</span>
              </h2>
            </div>

            <div className="value-props-grid">
              <div className="value-prop-item">
                <div className="vp-icon-wrap">
                  <LayersIcon className="vp-icon" />
                </div>
                <div>
                  <h3 className="vp-title">Modular &amp; Flexible</h3>
                  <p className="vp-desc">Choose the modules you need and scale anytime.</p>
                </div>
              </div>
              <div className="value-prop-item">
                <div className="vp-icon-wrap">
                  <ShieldCheckIcon className="vp-icon" />
                </div>
                <div>
                  <h3 className="vp-title">Secure &amp; Isolated</h3>
                  <p className="vp-desc">Enterprise-grade security with data isolation.</p>
                </div>
              </div>
              <div className="value-prop-item">
                <div className="vp-icon-wrap">
                  <BoxIcon className="vp-icon" />
                </div>
                <div>
                  <h3 className="vp-title">Branch-Ready Operations</h3>
                  <p className="vp-desc">
                    Run multiple branches, warehouses and locations in one platform.
                  </p>
                </div>
              </div>
              <div className="value-prop-item">
                <div className="vp-icon-wrap">
                  <CheckIcon className="vp-icon" />
                </div>
                <div>
                  <h3 className="vp-title">Bangladesh-Focused</h3>
                  <p className="vp-desc">
                    Compliant with local business, tax and regulatory requirements.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Bottom CTA Banner */}
        <section id="cta-banner" className="cta-section">
          <div className="home-container">
            <div className="cta-banner">
              <div className="cta-banner-left">
                <div className="cta-rocket-box" aria-hidden="true">
                  <RocketIcon className="icon-lg" />
                </div>
                <div className="cta-divider" aria-hidden="true" />
                <div>
                  <h2 className="cta-title">
                    {isBn ? 'নির্ভর ERP লাইভ দেখতে প্রস্তুত?' : 'Ready to See Nirvor ERP in Action?'}
                  </h2>
                  <p className="cta-subtitle">
                    {isBn
                      ? 'আপনার ব্যবসার জন্য পার্সোনালাইজড ডেমো বুক করুন বা ফ্রি ট্রায়াল শুরু করুন।'
                      : 'Book a personalized demo or start your free trial and explore the modules for your business.'}
                  </p>
                </div>
              </div>

              <div className="cta-banner-actions">
                <Link href="/contact" className="btn-banner-white">
                  {isBn ? 'ডেমো বুক করুন' : 'Book a Demo'}
                </Link>
                <Link href="/sign-up" className="btn-banner-cta">
                  <span>{isBn ? 'ফ্রি ট্রায়াল শুরু করুন' : 'Start Free Trial'}</span>
                  <ArrowRightIcon className="icon-sm arrow-slide" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter lang={lang} />
      <MobileAppBar lang={lang} activePage="modules" onOpenModal={setModalKind} />
      <SiteActionModal lang={lang} modalKind={modalKind} onClose={() => setModalKind(null)} />
    </div>
  );
}
