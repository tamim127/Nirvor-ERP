'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ErpShell } from '../../erp-shell';
import '../../erp.css';
import '../../erp-modules.css';
import '../../erp-stage2-fin.css';
import '../../erp-stage4-core.css';

const SALARY_COMPONENTS = [
  {
    name: 'Basic Pay',
    kind: 'Earning',
    formula: '50% of Gross',
    taxable: 'Yes',
  },
  {
    name: 'House Rent Allowance',
    kind: 'Earning',
    formula: '50% of Basic',
    taxable: 'Exempt up to limit',
  },
  {
    name: 'Medical Allowance',
    kind: 'Earning',
    formula: '10% of Basic',
    taxable: 'Exempt up to limit',
  },
  {
    name: 'Conveyance Allowance',
    kind: 'Earning',
    formula: 'Fixed BDT 3,500–6,000',
    taxable: 'Exempt up to limit',
  },
  {
    name: 'Provident Fund (Employee)',
    kind: 'Deduction',
    formula: '10% of Basic',
    taxable: 'Tax Rebate',
  },
  {
    name: 'TDS Income Tax',
    kind: 'Deduction',
    formula: 'NBR Slab Progressive',
    taxable: 'Statutory',
  },
];

export default function PayrollRulesPage() {
  const [activeTab, setActiveTab] = useState<'structures' | 'allowances' | 'overtime' | 'bank'>(
    'structures',
  );
  const [basicPct, setBasicPct] = useState(50);
  const [otMultiplier, setOtMultiplier] = useState('2.0x');
  const [eidBonusPct, setEidBonusPct] = useState('100% of Basic');
  const [bankFormat, setBankFormat] = useState<'BEFTN' | 'NPSB'>('BEFTN');
  const [toastMsg, setToastMsg] = useState('');

  return (
    <ErpShell searchPlaceholder="Search salary rule, allowance, overtime, or BEFTN export...">
      <nav className="erp-breadcrumb" aria-label="Breadcrumb">
        <Link href="/erp/payroll">Payroll</Link>
        <span aria-hidden="true">&gt;</span>
        <span>Rules, Overtime &amp; Bank Files</span>
      </nav>

      <header className="erp-page-head">
        <div>
          <h1 className="erp-page-title">Payroll Structures, Overtime, Bonus &amp; Bank Files</h1>
          <p className="erp-page-sub">
            Configure Bangladesh salary components, Eid festival bonuses, and BEFTN/NPSB bank
            exports.
          </p>
        </div>
      </header>

      {toastMsg && (
        <div className="erp-toast-banner" role="status">
          <span>{toastMsg}</span>
          <button type="button" className="erp-btn erp-btn-sm" onClick={() => setToastMsg('')}>
            Dismiss
          </button>
        </div>
      )}

      <div className="erp-subtabs" role="tablist" aria-label="Payroll rule tabs">
        {(
          [
            { id: 'structures', label: 'Salary Structure Editor' },
            { id: 'allowances', label: 'Allowances & Deductions' },
            { id: 'overtime', label: 'Overtime & Bonus Rules' },
            { id: 'bank', label: 'Bank File Export & Tax' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            className={`erp-subtab ${activeTab === tab.id ? 'erp-subtab-active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'structures' && (
        <div className="erp-card">
          <div className="erp-card-head">
            <h2 className="erp-card-title">Salary Structure Editor (Gross Split)</h2>
            <button
              type="button"
              className="erp-btn erp-btn-primary erp-btn-sm"
              onClick={() => setToastMsg(`Saved salary structure (${basicPct}% Basic split).`)}
            >
              Save Structure
            </button>
          </div>
          <div className="erp-s4-two-col">
            <label className="erp-form-field">
              <span>Basic Salary Percentage ({basicPct}% of Gross)</span>
              <input
                type="number"
                min={40}
                max={70}
                value={basicPct}
                onChange={(e) => setBasicPct(Number(e.target.value) || 50)}
              />
            </label>
            <div className="erp-s4-metric-card">
              <div className="erp-kv-row">
                <span>Sample Gross BDT 1,00,000</span>
                <span className="erp-badge erp-badge-success">Live Preview</span>
              </div>
              <div className="erp-kv-list">
                <div className="erp-kv-row">
                  <span>Basic Pay ({basicPct}%)</span>
                  <strong>BDT {(basicPct * 1000).toLocaleString('en-US')}</strong>
                </div>
                <div className="erp-kv-row">
                  <span>Allowances ({100 - basicPct}%)</span>
                  <strong>BDT {((100 - basicPct) * 1000).toLocaleString('en-US')}</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'allowances' && (
        <div className="erp-card">
          <div className="erp-card-head">
            <h2 className="erp-card-title">Allowances &amp; Statutory Deductions</h2>
          </div>
          <div className="erp-table-wrap">
            <table className="erp-table">
              <thead>
                <tr>
                  <th scope="col">Component</th>
                  <th scope="col">Type</th>
                  <th scope="col">Calculation Formula</th>
                  <th scope="col">Tax Treatment</th>
                </tr>
              </thead>
              <tbody>
                {SALARY_COMPONENTS.map((c) => (
                  <tr key={c.name}>
                    <td>
                      <strong>{c.name}</strong>
                    </td>
                    <td>
                      <span
                        className={`erp-badge ${c.kind === 'Earning' ? 'erp-badge-success' : 'erp-badge-warning'}`}
                      >
                        {c.kind}
                      </span>
                    </td>
                    <td>{c.formula}</td>
                    <td>{c.taxable}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'overtime' && (
        <div className="erp-card">
          <div className="erp-card-head">
            <h2 className="erp-card-title">Overtime &amp; Festival Bonus Rules</h2>
            <button
              type="button"
              className="erp-btn erp-btn-primary erp-btn-sm"
              onClick={() =>
                setToastMsg(`Updated OT (${otMultiplier}) and Bonus (${eidBonusPct}) rules.`)
              }
            >
              Save Rules
            </button>
          </div>
          <div className="erp-s4-two-col">
            <label className="erp-form-field">
              <span>Overtime Hourly Rate (Bangladesh Labor Act)</span>
              <select value={otMultiplier} onChange={(e) => setOtMultiplier(e.target.value)}>
                <option value="2.0x">2.0x Basic Hourly Rate</option>
                <option value="1.5x">1.5x Basic Hourly Rate</option>
              </select>
            </label>
            <label className="erp-form-field">
              <span>Eid-ul-Fitr &amp; Eid-ul-Adha Bonus</span>
              <select value={eidBonusPct} onChange={(e) => setEidBonusPct(e.target.value)}>
                <option value="100% of Basic">100% of Basic Salary (2x/yr)</option>
                <option value="50% of Gross">50% of Gross Salary (2x/yr)</option>
              </select>
            </label>
          </div>
        </div>
      )}

      {activeTab === 'bank' && (
        <div className="erp-s4-two-col">
          <div className="erp-card">
            <div className="erp-card-head">
              <h2 className="erp-card-title">Bank Transfer File Export (BEFTN / NPSB)</h2>
            </div>
            <div className="erp-s4-two-col" style={{ marginBottom: 14 }}>
              {(['BEFTN', 'NPSB'] as const).map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  className={`erp-s4-radio-card ${bankFormat === fmt ? 'is-selected' : ''}`}
                  onClick={() => setBankFormat(fmt)}
                >
                  <strong>{fmt} Batch File</strong>
                  <span className="erp-list-sub">
                    {fmt === 'BEFTN' ? 'Next-day interbank clearing' : 'Instant bank transfer'}
                  </span>
                </button>
              ))}
            </div>
            <button
              type="button"
              className="erp-btn erp-btn-primary"
              onClick={() =>
                setToastMsg(
                  `Generated ${bankFormat} salary batch file (BDT 24,80,000 • 248 staff).`,
                )
              }
            >
              Export {bankFormat} Bank File
            </button>
          </div>

          <div className="erp-card">
            <div className="erp-card-head">
              <h2 className="erp-card-title">Payroll Tax (TDS) Summary</h2>
            </div>
            <div className="erp-kv-list">
              <div className="erp-kv-row">
                <span>Monthly TDS Withheld</span>
                <strong>BDT 2,14,000</strong>
              </div>
              <div className="erp-kv-row">
                <span>Provident Fund Contribution</span>
                <strong>BDT 1,46,000</strong>
              </div>
              <div className="erp-bank-total-row">
                <span>Total Statutory Remittance</span>
                <span>BDT 3,60,000</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </ErpShell>
  );
}
