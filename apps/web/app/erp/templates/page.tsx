'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ErpShell } from '../erp-shell';
import '../erp-advanced.css';
import '../erp-stage3-ops.css';

interface IndustryTemplate {
  id: string;
  name: string;
  industry: string;
  description: string;
  modules: string[];
  workflows: number;
  installed: boolean;
}

const INITIAL_TEMPLATES: IndustryTemplate[] = [
  {
    id: 'tpl-trading',
    name: 'Trading & Distribution Pro',
    industry: 'Trading',
    description:
      'Multi-warehouse inventory, dealer credit limits, Mushak-6.3 VAT invoicing, and PO approvals.',
    modules: ['Sales & CRM', 'Purchase', 'Inventory', 'Accounting'],
    workflows: 4,
    installed: true,
  },
  {
    id: 'tpl-mfg',
    name: 'Manufacturing & Garments',
    industry: 'Manufacturing',
    description:
      'Multi-level BOM, work center routing, quality rework/scrap logs, and factory shift payroll.',
    modules: ['Manufacturing', 'Inventory', 'Purchase', 'HR & Payroll'],
    workflows: 6,
    installed: false,
  },
  {
    id: 'tpl-retail',
    name: 'Retail & Multi-Branch POS',
    industry: 'Retail',
    description:
      'Barcode POS billing, bKash/Nagad reconciliation, loyalty points, and branch stock transfers.',
    modules: ['POS (Retail)', 'Inventory', 'Accounting', 'Reports'],
    workflows: 3,
    installed: false,
  },
  {
    id: 'tpl-health',
    name: 'Healthcare & Clinic Suite',
    industry: 'Healthcare',
    description:
      'Patient billing, pharmacy batch expiry tracking, doctor shift schedules, and compliance docs.',
    modules: ['Sales & CRM', 'Inventory', 'HR & Payroll', 'Accounting'],
    workflows: 5,
    installed: false,
  },
  {
    id: 'tpl-edu',
    name: 'Education & Campus ERP',
    industry: 'Education',
    description:
      'Student fee collection, faculty payroll, expense approvals, and campus asset tracking.',
    modules: ['Accounting', 'HR & Payroll', 'Expense', 'Documents'],
    workflows: 4,
    installed: false,
  },
];

export default function TemplatesPage() {
  const [templates, setTemplates] = useState<IndustryTemplate[]>(INITIAL_TEMPLATES);
  const [activeTab, setActiveTab] = useState<'marketplace' | 'installed'>('marketplace');
  const [previewTemplate, setPreviewTemplate] = useState<IndustryTemplate | null>(null);
  const [applyTemplate, setApplyTemplate] = useState<IndustryTemplate | null>(null);
  const [notice, setNotice] = useState('');

  const displayed = activeTab === 'installed' ? templates.filter((t) => t.installed) : templates;

  function handleConfirmApply() {
    if (!applyTemplate) return;
    setTemplates((prev) =>
      prev.map((t) => (t.id === applyTemplate.id ? { ...t, installed: true } : t)),
    );
    setNotice(`Template "${applyTemplate.name}" applied with 0 schema conflicts.`);
    setApplyTemplate(null);
  }

  return (
    <ErpShell searchPlaceholder="Search industry templates, workflows...">
      <div className="adv-page">
        <div className="adv-head">
          <div>
            <nav className="adv-breadcrumb" aria-label="Breadcrumb">
              <Link href="/erp">Organization</Link>
              <span aria-hidden="true">&gt;</span>
              <span>Industry Templates</span>
            </nav>
            <h1 className="adv-title">Industry Templates &amp; Marketplace</h1>
            <p className="adv-subtitle">
              Accelerate setup with pre-configured Bangladesh VAT, workflows, and module packs.
            </p>
          </div>
        </div>

        {notice ? (
          <div
            className="adv-card"
            role="status"
            style={{ background: '#eef9f4', borderColor: '#bfe3d2', padding: '10px 14px' }}
          >
            <strong>{notice}</strong>
          </div>
        ) : null}

        <div className="adv-tabs-row" role="tablist" aria-label="Template views">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'marketplace'}
            className={`adv-tab-btn ${activeTab === 'marketplace' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('marketplace')}
          >
            Template Marketplace ({templates.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'installed'}
            className={`adv-tab-btn ${activeTab === 'installed' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('installed')}
          >
            Installed Templates ({templates.filter((t) => t.installed).length})
          </button>
        </div>

        <section className="s3-tpl-grid" aria-label="Industry templates">
          {displayed.map((tpl) => (
            <article key={tpl.id} className="s3-tpl-card">
              <div>
                <div className="adv-card-head">
                  <span className="adv-pill adv-pill-blue">{tpl.industry}</span>
                  {tpl.installed ? (
                    <span className="adv-pill adv-pill-green">Installed</span>
                  ) : (
                    <span className="adv-pill adv-pill-neutral">{tpl.workflows} Workflows</span>
                  )}
                </div>
                <h2 className="adv-card-title">{tpl.name}</h2>
                <p className="adv-card-sub" style={{ marginTop: 6 }}>
                  {tpl.description}
                </p>
                <div className="s3-tpl-tags" style={{ marginTop: 12 }}>
                  {tpl.modules.map((mod) => (
                    <span key={mod} className="adv-pill adv-pill-neutral">
                      {mod}
                    </span>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  className="adv-btn-secondary"
                  style={{ flex: 1 }}
                  onClick={() => setPreviewTemplate(tpl)}
                >
                  Preview
                </button>
                <button
                  type="button"
                  className="adv-btn-primary"
                  style={{ flex: 1 }}
                  onClick={() => setApplyTemplate(tpl)}
                >
                  {tpl.installed ? 'Re-Apply' : 'Apply Template'}
                </button>
              </div>
            </article>
          ))}
        </section>
      </div>

      {previewTemplate ? (
        <div
          className="adv-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="tpl-prev-title"
        >
          <div className="adv-modal-card">
            <h2 id="tpl-prev-title" className="adv-card-title">
              {previewTemplate.name}
            </h2>
            <p className="adv-card-sub">{previewTemplate.description}</p>
            <div className="adv-meta-grid">
              <div>
                <span className="adv-meta-label">Industry</span>
                <span className="adv-meta-val">{previewTemplate.industry}</span>
              </div>
              <div>
                <span className="adv-meta-label">Automation Workflows</span>
                <span className="adv-meta-val">{previewTemplate.workflows} Included</span>
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button
                type="button"
                className="adv-btn-secondary"
                onClick={() => setPreviewTemplate(null)}
              >
                Close
              </button>
              <button
                type="button"
                className="adv-btn-primary"
                onClick={() => {
                  const target = previewTemplate;
                  setPreviewTemplate(null);
                  setApplyTemplate(target);
                }}
              >
                Apply Template
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {applyTemplate ? (
        <div
          className="adv-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="tpl-apply-title"
        >
          <div className="adv-modal-card">
            <h2 id="tpl-apply-title" className="adv-card-title">
              Apply Template Wizard — {applyTemplate.name}
            </h2>
            <div
              className="adv-card"
              style={{ background: '#eef9f4', borderColor: '#bfe3d2', padding: 12 }}
            >
              <strong>Conflict Check Passed</strong>
              <p className="adv-card-sub" style={{ marginTop: 4 }}>
                Existing Chart of Accounts and active branches will be preserved.{' '}
                {applyTemplate.modules.length} modules and {applyTemplate.workflows} workflows will
                be provisioned.
              </p>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button
                type="button"
                className="adv-btn-secondary"
                onClick={() => setApplyTemplate(null)}
              >
                Cancel
              </button>
              <button type="button" className="adv-btn-primary" onClick={handleConfirmApply}>
                Confirm &amp; Apply
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </ErpShell>
  );
}
