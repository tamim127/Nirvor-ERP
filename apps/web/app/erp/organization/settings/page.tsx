'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ErpShell } from '../../erp-shell';
import { type AppLocale, getInitialLocale, readStoredLocale } from '../../../lib/i18n';
import '../../erp-org.css';

type SettingsTab =
  | 'General Settings'
  | 'Modules & Features'
  | 'Notification Preferences'
  | 'Document & Numbering'
  | 'Customization'
  | 'Integrations'
  | 'Security & Audit'
  | 'Advanced';

const SETTINGS_TABS: { title: SettingsTab; titleBn: string; sub: string; subBn: string }[] = [
  {
    title: 'General Settings',
    titleBn: 'সাধারণ সেটিংস',
    sub: 'Business profile, locale, fiscal year',
    subBn: 'ব্যবসার তথ্য, ভাষা ও অর্থবছর',
  },
  {
    title: 'Modules & Features',
    titleBn: 'মডিউল ও ফিচার',
    sub: 'Enable or configure modules',
    subBn: 'মডিউল চালু বা কনফিগার করুন',
  },
  {
    title: 'Notification Preferences',
    titleBn: 'নোটিফিকেশন পছন্দসমূহ',
    sub: 'Email, in-app and alerts',
    subBn: 'ইমেইল, ইন-অ্যাপ এবং অ্যালার্ট',
  },
  {
    title: 'Document & Numbering',
    titleBn: 'ডকুমেন্ট ও নাম্বারিং',
    sub: 'Prefixes, sequences and formats',
    subBn: 'প্রিফিক্স, সিকোয়েন্স ও ফরম্যাট',
  },
  {
    title: 'Customization',
    titleBn: 'কাস্টমাইজেশন',
    sub: 'Brand, logo, theme and more',
    subBn: 'ব্র্যান্ড, লোগো, থিম ও অন্যান্য',
  },
  {
    title: 'Integrations',
    titleBn: 'ইন্টিগ্রেশন',
    sub: 'Payments, SMS, email, etc.',
    subBn: 'পেমেন্ট, SMS, ইমেইল ইত্যাদি',
  },
  {
    title: 'Security & Audit',
    titleBn: 'সিকিউরিটি ও অডিট',
    sub: 'Access, policies and activity logs',
    subBn: 'অ্যাক্সেস, পলিসি ও অ্যাক্টিভিটি লগ',
  },
  {
    title: 'Advanced',
    titleBn: 'অ্যাডভান্সড',
    sub: 'Regional, API and developer options',
    subBn: 'আঞ্চলিক, API ও ডেভেলপার অপশন',
  },
];

export default function OrganizationSettingsPage() {
  const [locale, setLocale] = useState<AppLocale>(() => getInitialLocale());
  const bn = locale === 'bn';
  const [activeTab, setActiveTab] = useState<SettingsTab>('General Settings');
  const [orgName, setOrgName] = useState('ABC Trading Ltd.');
  const [tinNo, setTinNo] = useState('TIN-3456789012');
  const [businessType, setBusinessType] = useState('Trading & Distribution');
  const [industry, setIndustry] = useState('General Trading');
  const [website, setWebsite] = useState('https://www.abctrading.com');
  const [country, setCountry] = useState('Bangladesh');
  const [language, setLanguage] = useState('English (EN)');
  const [timezone, setTimezone] = useState('Asia/Dhaka (GMT+06:00)');
  const [currency, setCurrency] = useState('BDT – Bangladeshi Taka (৳)');
  const [fiscalStart, setFiscalStart] = useState('Jul 1, 2026');
  const [fiscalEnd, setFiscalEnd] = useState('Jun 30, 2027');
  const [emailNotif, setEmailNotif] = useState(true);
  const [inAppNotif, setInAppNotif] = useState(true);
  const [txAlerts, setTxAlerts] = useState(true);
  const [notifyApprovals, setNotifyApprovals] = useState(true);
  const [notifyBilling, setNotifyBilling] = useState(true);
  const [notifyUpdates, setNotifyUpdates] = useState(true);
  const [notifySecurity, setNotifySecurity] = useState(true);
  const [notifyMarketing, setNotifyMarketing] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    setLocale(readStoredLocale());
    const onLocale = (e: Event) => {
      const next = (e as CustomEvent<AppLocale>).detail;
      if (next === 'en' || next === 'bn') setLocale(next);
    };
    window.addEventListener('nirvor:localechange', onLocale);
    return () => window.removeEventListener('nirvor:localechange', onLocale);
  }, []);

  const activeTabMeta = SETTINGS_TABS.find((t) => t.title === activeTab) ?? SETTINGS_TABS[0]!;

  const handleSave = (event: React.FormEvent) => {
    event.preventDefault();
    setToast(bn ? `${orgName}-এর সেটিংস সংরক্ষিত হয়েছে` : `Settings saved for ${orgName}`);
    setTimeout(() => setToast(null), 2600);
  };

  const handleDiscard = () => {
    setOrgName('ABC Trading Ltd.');
    setTinNo('TIN-3456789012');
    setCountry('Bangladesh');
    setTimezone('Asia/Dhaka (GMT+06:00)');
    setCurrency('BDT – Bangladeshi Taka (৳)');
    setToast(bn ? 'অসংরক্ষিত পরিবর্তন বাতিল করা হয়েছে' : 'Reverted unsaved changes');
    setTimeout(() => setToast(null), 2200);
  };

  return (
    <ErpShell
      searchPlaceholder={
        bn
          ? 'যেকোনো কিছু খুঁজুন... (যেমন: ইনভয়েস, কর্মী, রিপোর্ট, সেটিং)'
          : 'Search anything... (e.g., invoice, employee, report, setting)'
      }
    >
      <div className="erp-breadcrumb">
        <Link href="/erp">{bn ? 'অর্গানাইজেশন' : 'Organization'}</Link>
        <span>›</span>
        <span>{bn ? 'সেটিংস' : 'Settings'}</span>
      </div>

      <div className="erp-page-header">
        <div>
          <h1 className="erp-page-title">{bn ? 'অর্গানাইজেশন সেটিংস' : 'Organization Settings'}</h1>
          <p className="erp-page-sub">
            {bn
              ? 'আপনার প্রতিষ্ঠানের প্রোফাইল, ভাষা, অর্থবছর, নোটিফিকেশন ও অন্যান্য পছন্দসমূহ পরিচালনা করুন।'
              : 'Manage your organization profile, localization, fiscal year, notifications and other preferences.'}
          </p>
        </div>
      </div>

      <div className="erp-settings-grid">
        <aside className="erp-card" aria-label={bn ? 'সেটিংস বিভাগসমূহ' : 'Settings categories'}>
          <h2 className="erp-card-title" style={{ marginBottom: '10px' }}>
            {bn ? 'সেটিংস' : 'Settings'}
          </h2>
          <div className="erp-settings-nav">
            {SETTINGS_TABS.map((tab) => {
              const active = activeTab === tab.title;
              return (
                <button
                  key={tab.title}
                  type="button"
                  className={`erp-settings-tab ${active ? 'erp-settings-tab-active' : ''}`}
                  onClick={() => setActiveTab(tab.title)}
                >
                  <span className="erp-settings-tab-title">{bn ? tab.titleBn : tab.title}</span>
                  <span className="erp-settings-tab-sub">{bn ? tab.subBn : tab.sub}</span>
                </button>
              );
            })}
          </div>
        </aside>

        <form onSubmit={handleSave} className="erp-card">
          <div className="erp-card-head">
            <div>
              <h2 className="erp-card-title">{bn ? activeTabMeta.titleBn : activeTab}</h2>
              <div className="erp-list-sub">
                {bn
                  ? 'আপনার প্রতিষ্ঠানের মূল তথ্য এবং সিস্টেম পছন্দসমূহ পরিচালনা করুন।'
                  : 'Manage your core organization information and system preferences.'}
              </div>
            </div>
          </div>

          <div className="erp-settings-sections">
            <section className="erp-card erp-settings-full" style={{ boxShadow: 'none' }}>
              <div className="erp-card-head">
                <div>
                  <h3 className="erp-card-title">{bn ? 'ব্যবসায়িক প্রোফাইল' : 'Business Profile'}</h3>
                  <div className="erp-list-sub">
                    {bn
                      ? 'আপনার প্রতিষ্ঠানের প্রাথমিক তথ্য।'
                      : "Your organization's basic information."}
                  </div>
                </div>
                <span className="erp-badge erp-badge-success">{orgName}</span>
              </div>

              <div className="erp-form-grid">
                <label className="erp-form-field">
                  <span>{bn ? 'প্রতিষ্ঠানের নাম *' : 'Organization Name *'}</span>
                  <input
                    type="text"
                    className="erp-input"
                    value={orgName}
                    onChange={(e) => setOrgName(e.target.value)}
                    required
                  />
                </label>
                <label className="erp-form-field">
                  <span>{bn ? 'রেজিস্ট্রেশন / TIN নম্বর' : 'Registration / TIN No.'}</span>
                  <input
                    type="text"
                    className="erp-input"
                    value={tinNo}
                    onChange={(e) => setTinNo(e.target.value)}
                  />
                </label>
                <label className="erp-form-field">
                  <span>{bn ? 'ব্যবসার ধরন *' : 'Business Type *'}</span>
                  <select
                    className="erp-select"
                    value={businessType}
                    onChange={(e) => setBusinessType(e.target.value)}
                  >
                    <option value="Trading & Distribution">
                      {bn ? 'ট্রেডিং ও ডিস্ট্রিবিউশন' : 'Trading & Distribution'}
                    </option>
                    <option value="Manufacturing">{bn ? 'ম্যানুফ্যাকচারিং' : 'Manufacturing'}</option>
                    <option value="Retail & E-Commerce">
                      {bn ? 'রিটেইল ও ই-কমার্স' : 'Retail & E-Commerce'}
                    </option>
                    <option value="Services & Agency">
                      {bn ? 'সার্ভিসেস ও এজেন্সি' : 'Services & Agency'}
                    </option>
                  </select>
                </label>
                <label className="erp-form-field">
                  <span>{bn ? 'ইন্ডাস্ট্রি' : 'Industry'}</span>
                  <select
                    className="erp-select"
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                  >
                    <option value="General Trading">
                      {bn ? 'জেনারেল ট্রেডিং' : 'General Trading'}
                    </option>
                    <option value="Electronics & IT">
                      {bn ? 'ইলেকট্রনিক্স ও IT' : 'Electronics & IT'}
                    </option>
                    <option value="Garments & Textiles">
                      {bn ? 'গার্মেন্টস ও টেক্সটাইল' : 'Garments & Textiles'}
                    </option>
                    <option value="FMCG">{bn ? 'FMCG' : 'FMCG'}</option>
                  </select>
                </label>
                <label className="erp-form-field erp-form-field-full">
                  <span>{bn ? 'ওয়েবসাইট' : 'Website'}</span>
                  <input
                    type="url"
                    className="erp-input"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                  />
                </label>
              </div>
            </section>

            <section className="erp-card" style={{ boxShadow: 'none' }}>
              <h3 className="erp-card-title" style={{ marginBottom: '10px' }}>
                {bn ? 'লোকালাইজেশন' : 'Localization'}
              </h3>
              <div className="erp-form-grid">
                <label className="erp-form-field">
                  <span>{bn ? 'দেশ *' : 'Country *'}</span>
                  <select
                    className="erp-select"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                  >
                    <option value="Bangladesh">{bn ? 'বাংলাদেশ' : 'Bangladesh'}</option>
                    <option value="Singapore">{bn ? 'সিঙ্গাপুর' : 'Singapore'}</option>
                    <option value="United Arab Emirates">
                      {bn ? 'সংযুক্ত আরব আমিরাত' : 'United Arab Emirates'}
                    </option>
                  </select>
                </label>
                <label className="erp-form-field">
                  <span>{bn ? 'ভাষা *' : 'Language *'}</span>
                  <select
                    className="erp-select"
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                  >
                    <option>English (EN)</option>
                    <option>বাংলা (BN)</option>
                  </select>
                </label>
                <label className="erp-form-field">
                  <span>{bn ? 'টাইমজোন *' : 'Timezone *'}</span>
                  <select
                    className="erp-select"
                    value={timezone}
                    onChange={(e) => setTimezone(e.target.value)}
                  >
                    <option>Asia/Dhaka (GMT+06:00)</option>
                    <option>Asia/Singapore (GMT+08:00)</option>
                  </select>
                </label>
                <label className="erp-form-field">
                  <span>{bn ? 'মুদ্রা *' : 'Currency *'}</span>
                  <select
                    className="erp-select"
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                  >
                    <option value="BDT – Bangladeshi Taka (৳)">
                      {bn ? 'BDT – বাংলাদেশি টাকা (৳)' : 'BDT – Bangladeshi Taka (৳)'}
                    </option>
                    <option value="USD – US Dollar ($)">
                      {bn ? 'USD – মার্কিন ডলার ($)' : 'USD – US Dollar ($)'}
                    </option>
                  </select>
                </label>
              </div>
            </section>

            <section className="erp-card" style={{ boxShadow: 'none' }}>
              <h3 className="erp-card-title" style={{ marginBottom: '10px' }}>
                {bn ? 'অর্থবছর' : 'Fiscal Year'}
              </h3>
              <div className="erp-form-grid">
                <label className="erp-form-field">
                  <span>{bn ? 'অর্থবছর শুরু *' : 'Fiscal Year Start *'}</span>
                  <select
                    className="erp-select"
                    value={fiscalStart}
                    onChange={(e) => setFiscalStart(e.target.value)}
                  >
                    <option>Jul 1, 2026</option>
                    <option>Jan 1, 2026</option>
                  </select>
                </label>
                <label className="erp-form-field">
                  <span>{bn ? 'অর্থবছর শেষ *' : 'Fiscal Year End *'}</span>
                  <select
                    className="erp-select"
                    value={fiscalEnd}
                    onChange={(e) => setFiscalEnd(e.target.value)}
                  >
                    <option>Jun 30, 2027</option>
                    <option>Dec 31, 2026</option>
                  </select>
                </label>
              </div>
              <div
                className="erp-list-row"
                style={{ marginTop: '12px', background: '#e6f6ef', borderColor: '#bfe6d4' }}
              >
                <span style={{ fontSize: '12.5px', color: '#066d45' }}>
                  {bn ? 'অর্থবছর:' : 'Fiscal Year:'}{' '}
                  <strong>
                    {fiscalStart} – {fiscalEnd}
                  </strong>
                </span>
              </div>
            </section>

            <section className="erp-card erp-settings-full" style={{ boxShadow: 'none' }}>
              <div className="erp-card-head">
                <div>
                  <h3 className="erp-card-title">
                    {bn ? 'নোটিফিকেশন পছন্দসমূহ' : 'Notification Preferences'}
                  </h3>
                  <div className="erp-list-sub">
                    {bn
                      ? 'আপনার প্রতিষ্ঠান কখন এবং কীভাবে নোটিফিকেশন পাবে তা নির্ধারণ করুন।'
                      : 'Choose when and how your organization receives notifications.'}
                  </div>
                </div>
                <button type="button" className="erp-btn erp-btn-sm">
                  {bn ? 'ইমেইল টেমপ্লেট কনফিগার করুন' : 'Configure Email Templates'}
                </button>
              </div>

              <div className="erp-form-grid">
                <div className="erp-list-stack">
                  <div className="erp-list-row">
                    <div>
                      <div className="erp-list-title">
                        {bn ? 'ইমেইল নোটিফিকেশন' : 'Email Notifications'}
                      </div>
                      <div className="erp-list-sub">
                        {bn
                          ? 'গুরুত্বপূর্ণ আপডেট, অনুমোদন ও রিপোর্ট ইমেইলে পান।'
                          : 'Receive important updates, approvals and reports via email.'}
                      </div>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={emailNotif}
                      aria-label={bn ? 'ইমেইল নোটিফিকেশন টগল করুন' : 'Toggle email notifications'}
                      className={`erp-toggle-btn ${emailNotif ? 'erp-toggle-btn-on' : ''}`}
                      onClick={() => setEmailNotif((v) => !v)}
                    >
                      <span className="erp-toggle-knob" />
                    </button>
                  </div>

                  <div className="erp-list-row">
                    <div>
                      <div className="erp-list-title">
                        {bn ? 'ইন-অ্যাপ নোটিফিকেশন' : 'In-App Notifications'}
                      </div>
                      <div className="erp-list-sub">
                        {bn
                          ? 'নির্ভর ERP-এর ভেতরে রিয়েল-টাইম অ্যালার্ট দেখান।'
                          : 'Show real-time alerts inside Nirvor ERP.'}
                      </div>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={inAppNotif}
                      aria-label={bn ? 'ইন-অ্যাপ নোটিফিকেশন টগল করুন' : 'Toggle in-app notifications'}
                      className={`erp-toggle-btn ${inAppNotif ? 'erp-toggle-btn-on' : ''}`}
                      onClick={() => setInAppNotif((v) => !v)}
                    >
                      <span className="erp-toggle-knob" />
                    </button>
                  </div>

                  <div className="erp-list-row">
                    <div>
                      <div className="erp-list-title">
                        {bn ? 'লেনদেন সংক্রান্ত অ্যালার্ট' : 'Transactional Alerts'}
                      </div>
                      <div className="erp-list-sub">
                        {bn
                          ? 'ইনভয়েস, ক্রয়, পেমেন্ট ও মূল লেনদেনের আপডেট।'
                          : 'Invoice, purchase, payment and key transaction updates.'}
                      </div>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={txAlerts}
                      aria-label={bn ? 'লেনদেন অ্যালার্ট টগল করুন' : 'Toggle transactional alerts'}
                      className={`erp-toggle-btn ${txAlerts ? 'erp-toggle-btn-on' : ''}`}
                      onClick={() => setTxAlerts((v) => !v)}
                    >
                      <span className="erp-toggle-knob" />
                    </button>
                  </div>
                </div>

                <div className="erp-list-stack">
                  <div className="erp-list-title">
                    {bn ? 'আমাকে যেসব বিষয়ে জানান' : 'Notify Me About'}
                  </div>
                  {[
                    {
                      key: 'approvals',
                      label: bn
                        ? 'অনুমোদনের অনুরোধ (ক্রয়, ছুটি, খরচ)'
                        : 'Approval requests (purchase, leave, expense)',
                      checked: notifyApprovals,
                      set: setNotifyApprovals,
                    },
                    {
                      key: 'billing',
                      label: bn ? 'সাবস্ক্রিপশন ও বিলিং আপডেট' : 'Subscription & billing updates',
                      checked: notifyBilling,
                      set: setNotifyBilling,
                    },
                    {
                      key: 'updates',
                      label: bn ? 'সিস্টেম আপডেট ও নতুন ফিচার' : 'System updates & new features',
                      checked: notifyUpdates,
                      set: setNotifyUpdates,
                    },
                    {
                      key: 'security',
                      label: bn ? 'গুরুত্বপূর্ণ নিরাপত্তা সতর্কতা' : 'Important security alerts',
                      checked: notifySecurity,
                      set: setNotifySecurity,
                    },
                    {
                      key: 'marketing',
                      label: bn
                        ? 'মার্কেটিং আপডেট ও প্রোডাক্ট টিপস'
                        : 'Marketing updates and product tips',
                      checked: notifyMarketing,
                      set: setNotifyMarketing,
                    },
                  ].map((item) => (
                    <label
                      key={item.key}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        fontSize: '13px',
                        cursor: 'pointer',
                      }}
                    >
                      <input
                        type="checkbox"
                        className="erp-rbac-check"
                        checked={item.checked}
                        onChange={(e) => item.set(e.target.checked)}
                      />
                      <span>{item.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            </section>
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'flex-end',
              gap: '10px',
              marginTop: '16px',
              flexWrap: 'wrap',
            }}
          >
            <button type="button" className="erp-btn" onClick={handleDiscard}>
              {bn ? 'পরিবর্তন বাতিল করুন' : 'Discard Changes'}
            </button>
            <button type="submit" className="erp-btn erp-btn-primary">
              {bn ? 'সেটিংস সংরক্ষণ করুন' : 'Save Settings'}
            </button>
          </div>
        </form>
      </div>

      {toast ? (
        <div className="erp-toast" role="status" aria-live="polite">
          {toast}
        </div>
      ) : null}
    </ErpShell>
  );
}
