'use client';

import Link from 'next/link';
import { type FormEvent, useEffect, useState } from 'react';
import type { HomeLanguage } from '../home/home-copy';
import {
  ArrowRightIcon,
  BangladeshSkylineBackdrop,
  BarChartIcon,
  BoltIcon,
  BoxIcon,
  CartIcon,
  CheckIcon,
  CoinsIcon,
  FactoryChartIcon,
  HeadsetIcon,
  LayersIcon,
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
import './contact.css';

interface DemoModuleOption {
  id: string;
  labelEn: string;
  labelBn: string;
}

const DEMO_MODULES: DemoModuleOption[] = [
  { id: 'sales', labelEn: 'Sales & CRM', labelBn: 'সেলস ও CRM' },
  { id: 'inventory', labelEn: 'Inventory', labelBn: 'ইনভেন্টরি' },
  { id: 'accounting', labelEn: 'Accounting', labelBn: 'অ্যাকাউন্টিং' },
  { id: 'hr', labelEn: 'HR & Payroll', labelBn: 'HR ও পে-রোল' },
  { id: 'manufacturing', labelEn: 'Manufacturing', labelBn: 'ম্যানুফ্যাকচারিং' },
  { id: 'purchase', labelEn: 'Purchase', labelBn: 'পারচেজ' },
  { id: 'pos', labelEn: 'POS', labelBn: 'POS' },
  { id: 'project', labelEn: 'Project', labelBn: 'প্রজেক্ট' },
];

const INDUSTRY_OPTIONS = [
  'Manufacturing',
  'Retail & POS',
  'Trading & Distribution',
  'Service Business',
  'Education',
  'Healthcare',
  'Construction & Real Estate',
  'Other',
];

const COMPANY_SIZES = ['1–10 employees', '11–50 employees', '51–200 employees', '200+ employees'];

function renderModuleIcon(id: string) {
  switch (id) {
    case 'sales':
      return <BarChartIcon className="icon-xs" />;
    case 'inventory':
      return <BoxIcon className="icon-xs" />;
    case 'accounting':
      return <CoinsIcon className="icon-xs" />;
    case 'hr':
      return <UsersIcon className="icon-xs" />;
    case 'manufacturing':
      return <FactoryChartIcon className="icon-xs" />;
    case 'purchase':
    case 'pos':
      return <CartIcon className="icon-xs" />;
    default:
      return <LayersIcon className="icon-xs" />;
  }
}

export function ContactPage() {
  const [lang, setLang] = useState<HomeLanguage>('en');
  const [modalKind, setModalKind] = useState<ModalKind>(null);

  const [fullName, setFullName] = useState('');
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [industry, setIndustry] = useState('');
  const [companySize, setCompanySize] = useState('');
  const [selectedModules, setSelectedModules] = useState<string[]>(['sales', 'inventory']);
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitted, setSubmitted] = useState(false);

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

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!fullName.trim() || !company.trim() || !email.trim() || !phone.trim() || !industry) {
      setErrorMsg(
        lang === 'bn'
          ? 'অনুগ্রহ করে সকল আবশ্যক (*) তথ্য পূরণ করুন।'
          : 'Please complete all required (*) fields before submitting.',
      );
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMsg(
        lang === 'bn'
          ? 'অনুগ্রহ করে একটি সঠিক ইমেইল ঠিকানা লিখুন।'
          : 'Please enter a valid email address.',
      );
      return;
    }
    if (selectedModules.length === 0) {
      setErrorMsg(
        lang === 'bn'
          ? 'অনুগ্রহ করে অন্তত একটি আগ্রহী মডিউল নির্বাচন করুন।'
          : 'Please select at least one interested module.',
      );
      return;
    }
    setErrorMsg('');
    setSubmitted(true);
  };

  const resetForm = () => {
    setFullName('');
    setCompany('');
    setEmail('');
    setPhone('');
    setIndustry('');
    setCompanySize('');
    setSelectedModules(['sales', 'inventory']);
    setNotes('');
    setErrorMsg('');
    setSubmitted(false);
  };

  const isBn = lang === 'bn';

  return (
    <div className="home-root contact-page-root">
      <a className="home-skip-link" href="#main">
        {isBn ? 'মূল অংশে যান' : 'Skip to content'}
      </a>

      <SiteHeader lang={lang} onToggleLanguage={toggleLanguage} onOpenModal={setModalKind} />

      <main id="main" tabIndex={-1}>
        <section className="contact-hero-section">
          <div className="hero-ambient-glow" aria-hidden="true" />
          <BangladeshSkylineBackdrop />

          <div className="home-container contact-split-grid">
            {/* Left Column: Intro + Laptop Preview + Reach Us */}
            <div className="contact-left-col">
              <nav className="contact-breadcrumb animate-in" aria-label="Breadcrumb">
                <Link href="/">{isBn ? 'হোম' : 'Home'}</Link>
                <span aria-hidden="true">&gt;</span>
                <span>{isBn ? 'যোগাযোগ ও ডেমো' : 'Contact & Demo'}</span>
              </nav>

              <h1 className="contact-title animate-in delay-1">
                {isBn ? 'যোগাযোগ করুন বা' : 'Get in Touch or'}
                <br />
                {isBn ? 'বুক করুন ' : 'Book a '}
                <span className="contact-title-accent">
                  {isBn ? 'লাইভ ডেমো' : 'Live Demo'}
                  <svg
                    className="live-demo-underline"
                    viewBox="0 0 220 14"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M3 10C58 3.5 148 2.5 217 8"
                      stroke="#10b981"
                      strokeWidth="4"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              </h1>

              <p className="contact-subtitle animate-in delay-2">
                {isBn
                  ? 'দেখুন কীভাবে নির্ভর ERP আপনার ব্যবসার কার্যক্রম সহজ করে, দক্ষতা বাড়ায় এবং প্রবৃদ্ধিতে সহায়তা করে।'
                  : 'See how Nirvor ERP can streamline your operations, improve efficiency and support your business growth.'}
              </p>

              <div className="contact-highlights-and-laptop">
                <div className="contact-highlights-list">
                  <div className="contact-highlight-item">
                    <span className="contact-hl-icon">
                      <LayersIcon className="icon-sm" />
                    </span>
                    <div>
                      <h2>{isBn ? 'পার্সোনালাইজড ডেমো' : 'Personalized Demo'}</h2>
                      <p>
                        {isBn
                          ? 'আপনার ব্যবসার উপযোগী মডিউলগুলো দেখুন।'
                          : 'See the modules that fit your business.'}
                      </p>
                    </div>
                  </div>

                  <div className="contact-highlight-item">
                    <span className="contact-hl-icon">
                      <HeadsetIcon className="icon-sm" />
                    </span>
                    <div>
                      <h2>{isBn ? 'এক্সপার্ট পরামর্শ' : 'Expert Consultation'}</h2>
                      <p>
                        {isBn
                          ? 'আমাদের ERP বিশেষজ্ঞদের কাছ থেকে পরামর্শ নিন।'
                          : 'Get advice from our ERP specialists.'}
                      </p>
                    </div>
                  </div>

                  <div className="contact-highlight-item">
                    <span className="contact-hl-icon">
                      <BoltIcon className="icon-sm" />
                    </span>
                    <div>
                      <h2>{isBn ? 'ইমপ্লিমেন্টেশন সাপোর্ট' : 'Implementation Support'}</h2>
                      <p>
                        {isBn
                          ? 'সেটআপ থেকে গো-লাইভ পর্যন্ত আমরা সাথে আছি।'
                          : "From setup to go-live, we're with you."}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Laptop Preview Card */}
                <div className="contact-laptop-card" aria-hidden="true">
                  <div className="laptop-sidebar">
                    <span className="laptop-brand">Nirvor ERP</span>
                    <span className="laptop-nav is-on">Dashboard</span>
                    <span className="laptop-nav">Sales</span>
                    <span className="laptop-nav">Inventory</span>
                    <span className="laptop-nav">Accounting</span>
                    <span className="laptop-nav">HR &amp; Payroll</span>
                  </div>
                  <div className="laptop-main">
                    <div className="laptop-greeting">
                      <strong>Good Morning, Ahmed</strong>
                      <span className="laptop-chip">This Month</span>
                    </div>
                    <div className="laptop-kpis">
                      <div className="laptop-kpi">
                        <small>Total Sales</small>
                        <strong>৳ 12,46,000</strong>
                      </div>
                      <div className="laptop-kpi">
                        <small>Total Purchase</small>
                        <strong>৳ 8,20,500</strong>
                      </div>
                      <div className="laptop-kpi">
                        <small>Receivable</small>
                        <strong>৳ 6,40,000</strong>
                      </div>
                    </div>
                    <div className="laptop-bottom">
                      <div className="laptop-trend">
                        <small>Sales Trend</small>
                        <svg viewBox="0 0 140 46" className="laptop-trend-svg" aria-hidden="true">
                          <path
                            d="M4 38 L28 32 L54 34 L82 22 L110 15 L136 9"
                            fill="none"
                            stroke="#08735e"
                            strokeWidth="2.2"
                            strokeLinecap="round"
                          />
                        </svg>
                      </div>
                      <div className="laptop-target">
                        <svg viewBox="0 0 42 42" className="laptop-donut-svg" aria-hidden="true">
                          <circle
                            cx="21"
                            cy="21"
                            r="15"
                            fill="none"
                            stroke="#e2e8f0"
                            strokeWidth="5"
                          />
                          <circle
                            cx="21"
                            cy="21"
                            r="15"
                            fill="none"
                            stroke="#08735e"
                            strokeWidth="5"
                            strokeDasharray="75 25"
                            strokeDashoffset="25"
                          />
                        </svg>
                        <span>75%</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Other Ways to Reach Us */}
              <div className="reach-us-block">
                <h2 className="reach-us-heading">
                  {isBn ? 'যোগাযোগের অন্যান্য মাধ্যম' : 'Other Ways to Reach Us'}
                </h2>
                <div className="reach-us-grid">
                  <div className="reach-card">
                    <span className="reach-icon">
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.9"
                        aria-hidden="true"
                        className="icon-sm"
                      >
                        <path
                          d="M5 4H9L11 9L8.5 10.5C9.6 12.8 11.2 14.4 13.5 15.5L15 13L20 15V19C20 20.1 19.1 21 18 21C10.8 21 3 13.2 3 6C3 4.9 3.9 4 5 4Z"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </span>
                    <div>
                      <small>{isBn ? 'কল করুন' : 'Call Us'}</small>
                      <strong>+880 1741 000 123</strong>
                      <span>Sun – Thu, 9:00 AM – 6:00 PM</span>
                    </div>
                  </div>

                  <div className="reach-card">
                    <span className="reach-icon">
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.9"
                        aria-hidden="true"
                        className="icon-sm"
                      >
                        <rect x="3" y="5" width="18" height="14" rx="2" />
                        <path d="M3 7L12 13L21 7" strokeLinejoin="round" />
                      </svg>
                    </span>
                    <div>
                      <small>{isBn ? 'ইমেইল করুন' : 'Email Us'}</small>
                      <strong>hello@nirvorerp.com</strong>
                      <span>We usually reply within 1 business day.</span>
                    </div>
                  </div>

                  <div className="reach-card">
                    <span className="reach-icon">
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.9"
                        aria-hidden="true"
                        className="icon-sm"
                      >
                        <path d="M12 21C15.5 17.2 19 13.8 19 10A7 7 0 1 0 5 10C5 13.8 8.5 17.2 12 21Z" />
                        <circle cx="12" cy="10" r="2.5" />
                      </svg>
                    </span>
                    <div>
                      <small>{isBn ? 'আমাদের অফিস' : 'Our Office'}</small>
                      <strong>Dhaka, Bangladesh</strong>
                      <span>Visit us for a detailed discussion.</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Book a Demo Form Card */}
            <div className="contact-form-card">
              {submitted ? (
                <div className="demo-confirmation-box" role="status" aria-live="polite">
                  <span className="confirm-check-circle">
                    <CheckIcon className="icon-lg" />
                  </span>
                  <h2>{isBn ? 'ডেমো রিকোয়েস্ট সম্পন্ন হয়েছে!' : 'Demo Request Received!'}</h2>
                  <p>
                    {isBn
                      ? `ধন্যবাদ, ${fullName}। আমাদের ঢাকা অফিসের ERP টিম শীঘ্রই ${email} ঠিকানায় যোগাযোগ করবে।`
                      : `Thank you, ${fullName}. Our Dhaka ERP specialists will reach out to ${email} within 1 business day to confirm your live session.`}
                  </p>
                  <div className="confirm-summary-card">
                    <div>
                      <small>{isBn ? 'প্রতিষ্ঠান' : 'Company'}</small>
                      <strong>{company}</strong>
                    </div>
                    <div>
                      <small>{isBn ? 'ইন্ডাস্ট্রি' : 'Industry'}</small>
                      <strong>{industry}</strong>
                    </div>
                    <div>
                      <small>{isBn ? 'নির্বাচিত মডিউল' : 'Selected Modules'}</small>
                      <strong>
                        {selectedModules
                          .map((id) => DEMO_MODULES.find((m) => m.id === id)?.labelEn ?? id)
                          .join(', ')}
                      </strong>
                    </div>
                  </div>
                  <div className="confirm-actions">
                    <Link href="/erp" className="btn-primary-pill">
                      <span>{isBn ? 'ERP ওয়ার্কস্পেস দেখুন' : 'Open ERP Workspace'}</span>
                      <ArrowRightIcon className="icon-sm" />
                    </Link>
                    <button type="button" className="btn-secondary-pill" onClick={resetForm}>
                      <span>{isBn ? 'আরেকটি ডেমো বুক করুন' : 'Book Another Demo'}</span>
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate>
                  <div className="demo-form-header">
                    <span className="demo-form-icon" aria-hidden="true">
                      <LayersIcon className="icon-md" />
                    </span>
                    <h2>{isBn ? 'ডেমো বুক করুন' : 'Book a Demo'}</h2>
                  </div>
                  <p className="demo-form-desc">
                    {isBn
                      ? 'আপনার ব্যবসার কিছু তথ্য দিন—আমাদের টিম একটি লাইভ ডেমো শিডিউল করবে।'
                      : 'Fill in a few details and our team will schedule a live demo based on your business needs.'}
                  </p>

                  {errorMsg && (
                    <div className="demo-error-banner" role="alert">
                      {errorMsg}
                    </div>
                  )}

                  <div className="demo-fields-grid">
                    <label className="demo-field">
                      <span>
                        {isBn ? 'পূর্ণ নাম' : 'Full Name'} <em>*</em>
                      </span>
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder={isBn ? 'আপনার নাম লিখুন' : 'Enter your name'}
                      />
                    </label>

                    <label className="demo-field">
                      <span>
                        {isBn ? 'প্রতিষ্ঠানের নাম' : 'Company / Organization'} <em>*</em>
                      </span>
                      <input
                        type="text"
                        required
                        value={company}
                        onChange={(e) => setCompany(e.target.value)}
                        placeholder={isBn ? 'প্রতিষ্ঠানের নাম লিখুন' : 'Enter company name'}
                      />
                    </label>

                    <label className="demo-field">
                      <span>
                        {isBn ? 'ইমেইল ঠিকানা' : 'Email Address'} <em>*</em>
                      </span>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@company.com"
                      />
                    </label>

                    <label className="demo-field">
                      <span>
                        {isBn ? 'ফোন নম্বর' : 'Phone Number'} <em>*</em>
                      </span>
                      <div className="phone-input-wrap">
                        <span className="bd-flag-chip" aria-hidden="true">
                          BD
                        </span>
                        <input
                          type="tel"
                          required
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+880 1XXXXXXXXX"
                        />
                      </div>
                    </label>

                    <label className="demo-field">
                      <span>
                        {isBn ? 'ইন্ডাস্ট্রি / ব্যবসার ধরন' : 'Industry / Business Type'} <em>*</em>
                      </span>
                      <select
                        required
                        value={industry}
                        onChange={(e) => setIndustry(e.target.value)}
                      >
                        <option value="">
                          {isBn ? 'ইন্ডাস্ট্রি নির্বাচন করুন' : 'Select your industry'}
                        </option>
                        {INDUSTRY_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="demo-field">
                      <span>{isBn ? 'প্রতিষ্ঠানের আকার' : 'Company Size'}</span>
                      <select value={companySize} onChange={(e) => setCompanySize(e.target.value)}>
                        <option value="">
                          {isBn ? 'আকার নির্বাচন করুন' : 'Select company size'}
                        </option>
                        {COMPANY_SIZES.map((size) => (
                          <option key={size} value={size}>
                            {size}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>

                  <div className="demo-modules-section">
                    <span className="demo-modules-label">
                      <strong>{isBn ? 'আগ্রহী মডিউলসমূহ' : 'Interested Modules'}</strong>{' '}
                      <small>{isBn ? '(এক বা একাধিক নির্বাচন করুন)' : '(Select one or more)'}</small>
                    </span>

                    <div className="demo-modules-grid">
                      {DEMO_MODULES.map((mod) => {
                        const isChecked = selectedModules.includes(mod.id);
                        return (
                          <button
                            key={mod.id}
                            type="button"
                            aria-pressed={isChecked}
                            className={`demo-mod-chip ${isChecked ? 'is-checked' : ''}`}
                            onClick={() => toggleModule(mod.id)}
                          >
                            <span className={`demo-mod-box ${isChecked ? 'is-checked' : ''}`}>
                              {isChecked && <CheckIcon className="icon-xs" />}
                            </span>
                            <span className="demo-mod-icon">{renderModuleIcon(mod.id)}</span>
                            <span>{isBn ? mod.labelBn : mod.labelEn}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <label className="demo-field demo-notes-field">
                    <span>
                      {isBn ? 'অতিরিক্ত চাহিদা' : 'Additional Requirements'}{' '}
                      <small>{isBn ? '(ঐচ্ছিক)' : '(Optional)'}</small>
                    </span>
                    <textarea
                      rows={3}
                      maxLength={500}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder={
                        isBn
                          ? 'আপনার ব্যবসার প্রয়োজন, চ্যালেঞ্জ বা বিশেষ চাহিদা লিখুন...'
                          : 'Tell us about your business needs, challenges, or specific requirements...'
                      }
                    />
                    <span className="demo-char-count">{notes.length} / 500</span>
                  </label>

                  <button type="submit" className="demo-submit-btn">
                    <span>{isBn ? 'আমার ডেমো বুক করুন' : 'Book My Demo'}</span>
                    <ArrowRightIcon className="icon-sm" />
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>

        {/* Bottom Trust Bar */}
        <section id="cta-banner" className="contact-trust-strip-section">
          <div className="home-container">
            <div className="contact-trust-strip">
              <div className="trust-strip-item">
                <span className="trust-strip-icon">
                  <ShieldCheckIcon className="icon-md" />
                </span>
                <div>
                  <strong>{isBn ? 'সুরক্ষিত ও নির্ভরযোগ্য' : 'Secure & Reliable'}</strong>
                  <small>
                    {isBn ? 'এন্টারপ্রাইজ-গ্রেড ডেটা নিরাপত্তা' : 'Enterprise-grade data security'}
                  </small>
                </div>
              </div>

              <div className="trust-strip-item">
                <span className="trust-strip-icon">
                  <LayersIcon className="icon-md" />
                </span>
                <div>
                  <strong>{isBn ? 'মডিউলার ও ফ্লেক্সিবল' : 'Modular & Flexible'}</strong>
                  <small>{isBn ? 'শুধু প্রয়োজনীয় মডিউল বেছে নিন' : 'Choose only what you need'}</small>
                </div>
              </div>

              <div className="trust-strip-item">
                <span className="trust-strip-icon">
                  <BoltIcon className="icon-md" />
                </span>
                <div>
                  <strong>{isBn ? 'দ্রুত ইমপ্লিমেন্টেশন' : 'Quick Implementation'}</strong>
                  <small>{isBn ? 'স্বল্প সময়েই শুরু করুন' : 'Get started in a short time'}</small>
                </div>
              </div>

              <div className="trust-strip-item">
                <span className="trust-strip-icon">
                  <HeadsetIcon className="icon-md" />
                </span>
                <div>
                  <strong>{isBn ? 'চলমান সাপোর্ট' : 'Ongoing Support'}</strong>
                  <small>{isBn ? 'ডেডিকেটেড এক্সপার্ট সহায়তা' : 'Dedicated expert assistance'}</small>
                </div>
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
