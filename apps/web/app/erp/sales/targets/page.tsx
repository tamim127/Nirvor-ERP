'use client';

import Link from 'next/link';
import { type FormEvent, useState } from 'react';
import { ErpShell } from '../../erp-shell';
import '../../erp.css';
import '../../erp-modules.css';
import '../../erp-stage2-fin.css';
import '../../erp-stage4-core.css';

interface PromoRule {
  code: string;
  title: string;
  tier: string;
  discount: string;
  validity: string;
  status: 'Active' | 'Scheduled';
}

const INITIAL_PROMOS: PromoRule[] = [
  {
    code: 'CORP-Q4',
    title: 'Corporate Volume Rebate',
    tier: 'Enterprise',
    discount: '8% Off',
    validity: 'Dec 31, 2026',
    status: 'Active',
  },
  {
    code: 'BD-WINTER',
    title: 'Winter Retail Campaign',
    tier: 'Retail & POS',
    discount: 'BDT 1,500 Off',
    validity: 'Jan 15, 2027',
    status: 'Active',
  },
  {
    code: 'DEALER-10',
    title: 'Dealer Early Settlement',
    tier: 'Wholesale',
    discount: '3.5% Cashback',
    validity: 'Dec 20, 2026',
    status: 'Scheduled',
  },
];

const CHANNELS = [
  {
    name: 'Direct B2B Corporate',
    revenue: 'BDT 54,20,000',
    share: '50.1%',
    growth: '+18.4%',
  },
  {
    name: 'Retail & POS Outlets',
    revenue: 'BDT 32,80,000',
    share: '30.3%',
    growth: '+14.2%',
  },
  {
    name: 'E-Commerce & Social',
    revenue: 'BDT 14,90,000',
    share: '13.8%',
    growth: '+26.5%',
  },
  {
    name: 'Dealer Network',
    revenue: 'BDT 6,30,000',
    share: '5.8%',
    growth: '+9.1%',
  },
];

const LEADERBOARD = [
  {
    rep: 'Tanvir Hasan',
    region: 'Dhaka North',
    target: 'BDT 25,00,000',
    achieved: 'BDT 27,40,000',
    pct: 110,
    commission: 'BDT 82,200',
  },
  {
    rep: 'Nusrat Jahan',
    region: 'Corporate Key',
    target: 'BDT 22,00,000',
    achieved: 'BDT 21,50,000',
    pct: 98,
    commission: 'BDT 53,750',
  },
  {
    rep: 'Sharmin Akter',
    region: 'Chattogram',
    target: 'BDT 18,00,000',
    achieved: 'BDT 16,20,000',
    pct: 90,
    commission: 'BDT 32,400',
  },
  {
    rep: 'Rifat Karim',
    region: 'Sylhet & East',
    target: 'BDT 14,00,000',
    achieved: 'BDT 11,90,000',
    pct: 85,
    commission: 'BDT 23,800',
  },
];

const COMMISSION_RULES = [
  {
    tier: 'Tier 1 (< 85% Quota)',
    rate: '1.5% of Net Sales',
    accelerator: 'Standard',
  },
  {
    tier: 'Tier 2 (85% – 99% Quota)',
    rate: '2.0% of Net Sales',
    accelerator: 'On-Target',
  },
  {
    tier: 'Tier 3 (100%+ Quota)',
    rate: '3.0% of Net Sales',
    accelerator: '1.5x Accelerator',
  },
];

export default function SalesTargetsPage() {
  const [activeTab, setActiveTab] = useState<'pricing' | 'channels' | 'team' | 'commissions'>(
    'pricing',
  );
  const [promos, setPromos] = useState<PromoRule[]>(INITIAL_PROMOS);
  const [showPromoModal, setShowPromoModal] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  const [promoCode, setPromoCode] = useState('');
  const [promoTitle, setPromoTitle] = useState('');
  const [promoTier, setPromoTier] = useState('Enterprise');
  const [promoDiscount, setPromoDiscount] = useState('10% Off');

  const handleCreatePromo = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!promoCode.trim() || !promoTitle.trim()) return;
    const created: PromoRule = {
      code: promoCode.trim().toUpperCase(),
      title: promoTitle.trim(),
      tier: promoTier,
      discount: promoDiscount,
      validity: 'Jan 31, 2027',
      status: 'Active',
    };
    setPromos((prev) => [created, ...prev]);
    setPromoCode('');
    setPromoTitle('');
    setShowPromoModal(false);
    setToastMsg(`Created promo rule ${created.code}.`);
  };

  return (
    <ErpShell searchPlaceholder="Search pricing tier, promo code, sales rep, or channel...">
      <nav className="erp-breadcrumb" aria-label="Breadcrumb">
        <Link href="/erp/sales">Sales &amp; CRM</Link>
        <span aria-hidden="true">&gt;</span>
        <span>Pricing, Channels &amp; Targets</span>
      </nav>

      <header className="erp-page-head">
        <div>
          <h1 className="erp-page-title">Sales Pricing, Channels, Targets &amp; Commissions</h1>
          <p className="erp-page-sub">
            Configure customer price tiers, promo codes, omnichannel revenue, and rep commissions.
          </p>
        </div>
        <div className="erp-page-actions">
          <button
            type="button"
            className="erp-btn erp-btn-primary"
            onClick={() => setShowPromoModal(true)}
          >
            + Create Promo
          </button>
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

      <div className="erp-subtabs" role="tablist" aria-label="Sales targets sections">
        {(
          [
            { id: 'pricing', label: 'Customer Pricing & Discounts' },
            { id: 'channels', label: 'Sales Channels' },
            { id: 'team', label: 'Sales Team Performance' },
            { id: 'commissions', label: 'Targets & Commission Rules' },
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

      {activeTab === 'pricing' && (
        <div className="erp-card">
          <div className="erp-card-head">
            <h2 className="erp-card-title">Active Price Lists &amp; Promotional Discounts</h2>
          </div>
          <div className="erp-table-wrap">
            <table className="erp-table">
              <thead>
                <tr>
                  <th scope="col">Promo Code</th>
                  <th scope="col">Campaign / Rule</th>
                  <th scope="col">Customer Tier</th>
                  <th scope="col">Discount</th>
                  <th scope="col">Valid Until</th>
                  <th scope="col">Status</th>
                </tr>
              </thead>
              <tbody>
                {promos.map((p) => (
                  <tr key={p.code}>
                    <td>
                      <span className="erp-code-pill">{p.code}</span>
                    </td>
                    <td>
                      <strong>{p.title}</strong>
                    </td>
                    <td>{p.tier}</td>
                    <td>{p.discount}</td>
                    <td>{p.validity}</td>
                    <td>
                      <span
                        className={`erp-badge ${p.status === 'Active' ? 'erp-badge-success' : 'erp-badge-info'}`}
                      >
                        {p.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'channels' && (
        <div className="erp-s4-two-col">
          {CHANNELS.map((ch) => (
            <div key={ch.name} className="erp-s4-metric-card">
              <div className="erp-kv-row">
                <strong>{ch.name}</strong>
                <span className="erp-badge erp-badge-success">{ch.growth}</span>
              </div>
              <div className="erp-kpi-value">{ch.revenue}</div>
              <div className="erp-list-sub">Revenue Share: {ch.share}</div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'team' && (
        <div className="erp-card">
          <div className="erp-card-head">
            <h2 className="erp-card-title">Sales Team Performance Leaderboard (Nov 2026)</h2>
          </div>
          <div className="erp-table-wrap">
            <table className="erp-table">
              <thead>
                <tr>
                  <th scope="col">Sales Rep</th>
                  <th scope="col">Territory</th>
                  <th scope="col">Target</th>
                  <th scope="col">Achieved</th>
                  <th scope="col">Quota %</th>
                  <th scope="col">Est. Commission</th>
                </tr>
              </thead>
              <tbody>
                {LEADERBOARD.map((row) => (
                  <tr key={row.rep}>
                    <td>
                      <strong>{row.rep}</strong>
                    </td>
                    <td>{row.region}</td>
                    <td>{row.target}</td>
                    <td>{row.achieved}</td>
                    <td>
                      <span className="erp-s4-score-pill">{row.pct}%</span>
                    </td>
                    <td>
                      <strong>{row.commission}</strong>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'commissions' && (
        <div className="erp-card">
          <div className="erp-card-head">
            <h2 className="erp-card-title">Target Tiers &amp; Commission Rules</h2>
          </div>
          <div className="erp-list-stack">
            {COMMISSION_RULES.map((rule) => (
              <div key={rule.tier} className="erp-list-row">
                <div>
                  <div className="erp-list-title">{rule.tier}</div>
                  <div className="erp-list-sub">{rule.accelerator}</div>
                </div>
                <strong className="erp-tabular">{rule.rate}</strong>
              </div>
            ))}
          </div>
        </div>
      )}

      {showPromoModal && (
        <div
          className="erp-modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="promo-modal-title"
        >
          <button
            type="button"
            className="erp-modal-scrim"
            aria-label="Close modal"
            onClick={() => setShowPromoModal(false)}
          />
          <form className="erp-modal-box" onSubmit={handleCreatePromo}>
            <div className="erp-modal-head">
              <h2 id="promo-modal-title">Create Promotional Discount</h2>
              <button
                type="button"
                className="erp-btn erp-btn-sm"
                onClick={() => setShowPromoModal(false)}
              >
                Close
              </button>
            </div>
            <div className="erp-form-grid">
              <label className="erp-form-field">
                <span>Promo Code</span>
                <input
                  type="text"
                  required
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value)}
                  placeholder="e.g., EID-VIP-15"
                />
              </label>
              <label className="erp-form-field">
                <span>Campaign Title</span>
                <input
                  type="text"
                  required
                  value={promoTitle}
                  onChange={(e) => setPromoTitle(e.target.value)}
                  placeholder="e.g., Enterprise Annual Discount"
                />
              </label>
              <label className="erp-form-field">
                <span>Customer Tier</span>
                <select value={promoTier} onChange={(e) => setPromoTier(e.target.value)}>
                  <option value="Enterprise">Enterprise</option>
                  <option value="Retail & POS">Retail &amp; POS</option>
                  <option value="Wholesale">Wholesale</option>
                </select>
              </label>
              <label className="erp-form-field">
                <span>Discount Value</span>
                <input
                  type="text"
                  required
                  value={promoDiscount}
                  onChange={(e) => setPromoDiscount(e.target.value)}
                />
              </label>
            </div>
            <div className="erp-page-actions">
              <button type="submit" className="erp-btn erp-btn-primary">
                Save Promo Rule
              </button>
              <button type="button" className="erp-btn" onClick={() => setShowPromoModal(false)}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </ErpShell>
  );
}
