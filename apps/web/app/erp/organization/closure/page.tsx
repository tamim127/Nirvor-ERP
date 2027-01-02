'use client';

import Link from 'next/link';
import { type FormEvent, useEffect, useState } from 'react';
import { DEFAULT_DEMO_SESSION, getAuthSession } from '../../../lib/auth-session';
import { ErpShell } from '../../erp-shell';
import '../../erp-advanced.css';

const EXPORT_MODULES = [
  { id: 'sales', label: 'Sales & Invoices' },
  { id: 'inventory', label: 'Inventory & Warehouses' },
  { id: 'accounting', label: 'Accounting & VAT Ledgers' },
  { id: 'hr', label: 'HR & Payroll' },
  { id: 'audit', label: 'Security & Audit Logs' },
] as const;

export default function OrganizationClosurePage() {
  const [lang, setLang] = useState<'en' | 'bn'>('en');
  const [orgName, setOrgName] = useState(DEFAULT_DEMO_SESSION.organizationName);
  const [selectedModules, setSelectedModules] = useState<string[]>([
    'sales',
    'inventory',
    'accounting',
  ]);
  const [exportFormat, setExportFormat] = useState<'JSON' | 'CSV' | 'XLSX'>('XLSX');
  const [exportQueued, setExportQueued] = useState(false);

  const [confirmationText, setConfirmationText] = useState('');
  const [closureSubmitted, setClosureSubmitted] = useState(false);

  useEffect(() => {
    const session = getAuthSession();
    if (session?.organizationName) {
      setOrgName(session.organizationName);
    }
  }, []);

  const expectedPhrase = `DELETE ${orgName}`;
  const isConfirmed = confirmationText.trim() === expectedPhrase;

  function handleToggleModule(id: string) {
    setSelectedModules((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }

  function handleQueueExport(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (selectedModules.length === 0) return;
    setExportQueued(true);
  }

  function handleRequestClosure(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isConfirmed) return;
    setClosureSubmitted(true);
  }

  return (
    <ErpShell searchPlaceholder="Search data export, retention policy, closure...">
      <div className="adv-page">
        <div className="adv-head">
          <div>
            <nav className="adv-breadcrumb" aria-label="Breadcrumb">
              <Link href="/erp">Organization</Link>
              <span aria-hidden="true">&gt;</span>
              <span>Data Export &amp; Account Closure</span>
            </nav>
            <h1 className="adv-title">
              {lang === 'en'
                ? 'Data Export & Organization Closure'
                : 'তথ্য এক্সপোর্ট ও অর্গানাইজেশন ক্লোজার'}
            </h1>
            <p className="adv-subtitle">
              {lang === 'en'
                ? 'Download a complete archive of your ERP records or submit a verified closure request.'
                : 'আপনার ইআরপি তথ্যের সম্পূর্ণ আর্কাইভ ডাউনলোড করুন অথবা যাচাইকৃত অ্যাকাউন্ট বন্ধের অনুরোধ জমা দিন।'}
            </p>
          </div>

          <div className="adv-head-actions">
            <button
              type="button"
              className="adv-btn-secondary"
              onClick={() => setLang((prev) => (prev === 'en' ? 'bn' : 'en'))}
            >
              {lang === 'en' ? 'বাংলা (BN)' : 'English (EN)'}
            </button>
          </div>
        </div>

        <div className="adv-main-split">
          <div className="adv-left-col">
            {/* Data Export Archive */}
            <section className="adv-card" aria-labelledby="export-heading">
              <div className="adv-card-head">
                <div>
                  <h2 id="export-heading" className="adv-card-title">
                    Data Export Archive
                  </h2>
                  <p className="adv-card-sub">
                    Select the modules and archive format for your portable tenant backup.
                  </p>
                </div>
                {exportQueued ? (
                  <span className="adv-pill adv-pill-green">Archive Queued ({exportFormat})</span>
                ) : null}
              </div>

              <form onSubmit={handleQueueExport} style={{ display: 'grid', gap: 14 }}>
                <ul className="adv-check-list">
                  {EXPORT_MODULES.map((mod) => {
                    const checked = selectedModules.includes(mod.id);
                    return (
                      <li key={mod.id}>
                        <button
                          type="button"
                          className="adv-check-btn"
                          onClick={() => handleToggleModule(mod.id)}
                          aria-pressed={checked}
                        >
                          <span>{mod.label}</span>
                          <span
                            className={`adv-pill ${checked ? 'adv-pill-green' : 'adv-pill-neutral'}`}
                          >
                            {checked ? 'Included' : 'Excluded'}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>

                <div className="adv-form-field" style={{ maxWidth: 260 }}>
                  <label className="adv-form-label" htmlFor="export-format-select">
                    Export Format
                  </label>
                  <select
                    id="export-format-select"
                    className="adv-form-input"
                    value={exportFormat}
                    onChange={(e) => setExportFormat(e.target.value as 'JSON' | 'CSV' | 'XLSX')}
                  >
                    <option value="XLSX">XLSX (Excel Workbook)</option>
                    <option value="CSV">CSV (UTF-8 Archive)</option>
                    <option value="JSON">JSON (Structured Dump)</option>
                  </select>
                </div>

                {exportQueued ? (
                  <div
                    className="adv-card"
                    role="status"
                    style={{ background: '#eef9f4', borderColor: '#bfe3d2', padding: 12 }}
                  >
                    <strong>Export Job #EXP-2027-01 Queued</strong>
                    <p className="adv-card-sub" style={{ marginTop: 4 }}>
                      Packaging {selectedModules.length} module datasets as {exportFormat}. A signed
                      download link will appear in your Notification Center.
                    </p>
                  </div>
                ) : null}

                <button
                  type="submit"
                  className="adv-btn-primary"
                  style={{ width: 'fit-content' }}
                  disabled={selectedModules.length === 0}
                >
                  Generate Export Archive
                </button>
              </form>
            </section>

            {/* Account Closure Request */}
            <section
              className="adv-card"
              aria-labelledby="closure-heading"
              style={{ borderColor: '#fecaca' }}
            >
              <div className="adv-card-head">
                <div>
                  <h2 id="closure-heading" className="adv-card-title" style={{ color: '#b4232c' }}>
                    Request Organization Account Closure
                  </h2>
                  <p className="adv-card-sub">
                    This initiates a 30-day scheduled closure review. Export your data first.
                  </p>
                </div>
                <span className="adv-pill adv-pill-red">Irreversible After Grace Period</span>
              </div>

              {closureSubmitted ? (
                <div
                  className="adv-card"
                  role="status"
                  style={{ background: '#fef2f2', borderColor: '#fecaca', padding: 14 }}
                >
                  <strong>Closure Request Recorded (Preview Mode)</strong>
                  <p className="adv-card-sub" style={{ marginTop: 4 }}>
                    Confirmation phrase verified for <strong>{orgName}</strong>. No live workspace
                    data was mutated; an administrator approval email would be dispatched in
                    production.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleRequestClosure} style={{ display: 'grid', gap: 12 }}>
                  <div className="adv-form-field">
                    <label className="adv-form-label" htmlFor="closure-confirm-input">
                      Type <code>{expectedPhrase}</code> to confirm
                    </label>
                    <input
                      id="closure-confirm-input"
                      type="text"
                      className="adv-form-input"
                      placeholder={expectedPhrase}
                      value={confirmationText}
                      onChange={(e) => setConfirmationText(e.target.value)}
                    />
                  </div>

                  <button
                    type="submit"
                    className="adv-btn-primary"
                    style={{
                      width: 'fit-content',
                      background: isConfirmed ? '#b4232c' : '#9ca3af',
                      boxShadow: 'none',
                      cursor: isConfirmed ? 'pointer' : 'not-allowed',
                    }}
                    disabled={!isConfirmed}
                  >
                    Submit Account Closure Request
                  </button>
                </form>
              )}
            </section>
          </div>

          <aside className="adv-right-col" aria-label="Retention policy">
            <section className="adv-card">
              <h2 className="adv-card-title">Data Retention Policy</h2>
              <p className="adv-card-sub" style={{ marginTop: 8, lineHeight: 1.55 }}>
                Under Bangladesh NBR VAT &amp; Mushak compliance guidelines, statutory tax and
                financial ledgers should be archived for at least 6 years before permanent tenant
                purging.
              </p>
              <div className="adv-meta-grid" style={{ marginTop: 12 }}>
                <div>
                  <span className="adv-meta-label">Grace Period</span>
                  <span className="adv-meta-val">30 Days</span>
                </div>
                <div>
                  <span className="adv-meta-label">Archive Validity</span>
                  <span className="adv-meta-val">7 Days</span>
                </div>
              </div>
            </section>
          </aside>
        </div>
      </div>
    </ErpShell>
  );
}
