'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ErpShell } from '../../erp-shell';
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

const SETTINGS_TABS: { title: SettingsTab; sub: string }[] = [
  { title: 'General Settings', sub: 'Business profile, locale, fiscal year' },
  { title: 'Modules & Features', sub: 'Enable or configure modules' },
  { title: 'Notification Preferences', sub: 'Email, in-app and alerts' },
  { title: 'Document & Numbering', sub: 'Prefixes, sequences and formats' },
  { title: 'Customization', sub: 'Brand, logo, theme and more' },
  { title: 'Integrations', sub: 'Payments, SMS, email, etc.' },
  { title: 'Security & Audit', sub: 'Access, policies and activity logs' },
  { title: 'Advanced', sub: 'Regional, API and developer options' },
];

export default function OrganizationSettingsPage() {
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

  const handleSave = (event: React.FormEvent) => {
    event.preventDefault();
    setToast(`Settings saved for ${orgName}`);
    setTimeout(() => setToast(null), 2600);
  };

  const handleDiscard = () => {
    setOrgName('ABC Trading Ltd.');
    setTinNo('TIN-3456789012');
    setCountry('Bangladesh');
    setTimezone('Asia/Dhaka (GMT+06:00)');
    setCurrency('BDT – Bangladeshi Taka (৳)');
    setToast('Reverted unsaved changes');
    setTimeout(() => setToast(null), 2200);
  };

  return (
    <ErpShell searchPlaceholder="Search anything... (e.g., invoice, employee, report, setting)">
      <div className="erp-breadcrumb">
        <Link href="/erp">Organization</Link>
        <span>›</span>
        <span>Settings</span>
      </div>

      <div className="erp-page-header">
        <div>
          <h1 className="erp-page-title">Organization Settings</h1>
          <p className="erp-page-sub">
            Manage your organization profile, localization, fiscal year, notifications and other
            preferences.
          </p>
        </div>
      </div>

      <div className="erp-settings-grid">
        <aside className="erp-card" aria-label="Settings categories">
          <h2 className="erp-card-title" style={{ marginBottom: '10px' }}>
            Settings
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
                  <span className="erp-settings-tab-title">{tab.title}</span>
                  <span className="erp-settings-tab-sub">{tab.sub}</span>
                </button>
              );
            })}
          </div>
        </aside>

        <form onSubmit={handleSave} className="erp-card">
          <div className="erp-card-head">
            <div>
              <h2 className="erp-card-title">{activeTab}</h2>
              <div className="erp-list-sub">
                Manage your core organization information and system preferences.
              </div>
            </div>
          </div>

          <div className="erp-settings-sections">
            <section className="erp-card erp-settings-full" style={{ boxShadow: 'none' }}>
              <div className="erp-card-head">
                <div>
                  <h3 className="erp-card-title">Business Profile</h3>
                  <div className="erp-list-sub">Your organization&apos;s basic information.</div>
                </div>
                <span className="erp-badge erp-badge-success">{orgName}</span>
              </div>

              <div className="erp-form-grid">
                <label className="erp-form-field">
                  <span>Organization Name *</span>
                  <input
                    type="text"
                    className="erp-input"
                    value={orgName}
                    onChange={(e) => setOrgName(e.target.value)}
                    required
                  />
                </label>
                <label className="erp-form-field">
                  <span>Registration / TIN No.</span>
                  <input
                    type="text"
                    className="erp-input"
                    value={tinNo}
                    onChange={(e) => setTinNo(e.target.value)}
                  />
                </label>
                <label className="erp-form-field">
                  <span>Business Type *</span>
                  <select
                    className="erp-select"
                    value={businessType}
                    onChange={(e) => setBusinessType(e.target.value)}
                  >
                    <option>Trading &amp; Distribution</option>
                    <option>Manufacturing</option>
                    <option>Retail &amp; E-Commerce</option>
                    <option>Services &amp; Agency</option>
                  </select>
                </label>
                <label className="erp-form-field">
                  <span>Industry</span>
                  <select
                    className="erp-select"
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                  >
                    <option>General Trading</option>
                    <option>Electronics &amp; IT</option>
                    <option>Garments &amp; Textiles</option>
                    <option>FMCG</option>
                  </select>
                </label>
                <label className="erp-form-field erp-form-field-full">
                  <span>Website</span>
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
                Localization
              </h3>
              <div className="erp-form-grid">
                <label className="erp-form-field">
                  <span>Country *</span>
                  <select
                    className="erp-select"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                  >
                    <option>Bangladesh</option>
                    <option>Singapore</option>
                    <option>United Arab Emirates</option>
                  </select>
                </label>
                <label className="erp-form-field">
                  <span>Language *</span>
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
                  <span>Timezone *</span>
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
                  <span>Currency *</span>
                  <select
                    className="erp-select"
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                  >
                    <option>BDT – Bangladeshi Taka (৳)</option>
                    <option>USD – US Dollar ($)</option>
                  </select>
                </label>
              </div>
            </section>

            <section className="erp-card" style={{ boxShadow: 'none' }}>
              <h3 className="erp-card-title" style={{ marginBottom: '10px' }}>
                Fiscal Year
              </h3>
              <div className="erp-form-grid">
                <label className="erp-form-field">
                  <span>Fiscal Year Start *</span>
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
                  <span>Fiscal Year End *</span>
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
                  Fiscal Year:{' '}
                  <strong>
                    {fiscalStart} – {fiscalEnd}
                  </strong>
                </span>
              </div>
            </section>

            <section className="erp-card erp-settings-full" style={{ boxShadow: 'none' }}>
              <div className="erp-card-head">
                <div>
                  <h3 className="erp-card-title">Notification Preferences</h3>
                  <div className="erp-list-sub">
                    Choose when and how your organization receives notifications.
                  </div>
                </div>
                <button type="button" className="erp-btn erp-btn-sm">
                  Configure Email Templates
                </button>
              </div>

              <div className="erp-form-grid">
                <div className="erp-list-stack">
                  <div className="erp-list-row">
                    <div>
                      <div className="erp-list-title">Email Notifications</div>
                      <div className="erp-list-sub">
                        Receive important updates, approvals and reports via email.
                      </div>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={emailNotif}
                      aria-label="Toggle email notifications"
                      className={`erp-toggle-btn ${emailNotif ? 'erp-toggle-btn-on' : ''}`}
                      onClick={() => setEmailNotif((v) => !v)}
                    >
                      <span className="erp-toggle-knob" />
                    </button>
                  </div>

                  <div className="erp-list-row">
                    <div>
                      <div className="erp-list-title">In-App Notifications</div>
                      <div className="erp-list-sub">Show real-time alerts inside Nirvor ERP.</div>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={inAppNotif}
                      aria-label="Toggle in-app notifications"
                      className={`erp-toggle-btn ${inAppNotif ? 'erp-toggle-btn-on' : ''}`}
                      onClick={() => setInAppNotif((v) => !v)}
                    >
                      <span className="erp-toggle-knob" />
                    </button>
                  </div>

                  <div className="erp-list-row">
                    <div>
                      <div className="erp-list-title">Transactional Alerts</div>
                      <div className="erp-list-sub">
                        Invoice, purchase, payment and key transaction updates.
                      </div>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={txAlerts}
                      aria-label="Toggle transactional alerts"
                      className={`erp-toggle-btn ${txAlerts ? 'erp-toggle-btn-on' : ''}`}
                      onClick={() => setTxAlerts((v) => !v)}
                    >
                      <span className="erp-toggle-knob" />
                    </button>
                  </div>
                </div>

                <div className="erp-list-stack">
                  <div className="erp-list-title">Notify Me About</div>
                  {[
                    {
                      label: 'Approval requests (purchase, leave, expense)',
                      checked: notifyApprovals,
                      set: setNotifyApprovals,
                    },
                    {
                      label: 'Subscription & billing updates',
                      checked: notifyBilling,
                      set: setNotifyBilling,
                    },
                    {
                      label: 'System updates & new features',
                      checked: notifyUpdates,
                      set: setNotifyUpdates,
                    },
                    {
                      label: 'Important security alerts',
                      checked: notifySecurity,
                      set: setNotifySecurity,
                    },
                    {
                      label: 'Marketing updates and product tips',
                      checked: notifyMarketing,
                      set: setNotifyMarketing,
                    },
                  ].map((item) => (
                    <label
                      key={item.label}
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
              Discard Changes
            </button>
            <button type="submit" className="erp-btn erp-btn-primary">
              Save Settings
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
