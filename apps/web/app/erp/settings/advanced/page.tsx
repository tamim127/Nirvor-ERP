'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ErpShell } from '../../erp-shell';
import '../../erp-stage4-sec.css';

interface CustomField {
  id: string;
  module: string;
  label: string;
  type: 'Text' | 'Number' | 'Date' | 'Select';
  required: boolean;
}

const INITIAL_FIELDS: CustomField[] = [
  { id: 'cf1', module: 'Sales Order', label: 'BIN / Mushak Ref', type: 'Text', required: true },
  { id: 'cf2', module: 'Customer', label: 'Trade License No.', type: 'Text', required: false },
  {
    id: 'cf3',
    module: 'Inventory Product',
    label: 'Warranty Months',
    type: 'Number',
    required: false,
  },
  { id: 'cf4', module: 'Employee', label: 'NID Number', type: 'Text', required: true },
];

const SWATCHES = ['#0a8f5b', '#0f766e', '#1d4ed8', '#7c3aed', '#b45309'];

export default function AdvancedSettingsPage() {
  const [activeTab, setActiveTab] = useState<
    'Branding & Theme' | 'Custom Fields' | 'Data Import/Export' | 'Backup & Retention'
  >('Branding & Theme');
  const [primaryColor, setPrimaryColor] = useState('#0a8f5b');
  const [invoiceFooter, setInvoiceFooter] = useState(
    'Thank you for doing business with ABC Trading Ltd.',
  );
  const [fields, setFields] = useState<CustomField[]>(INITIAL_FIELDS);
  const [fieldModalOpen, setFieldModalOpen] = useState(false);
  const [newFieldModule, setNewFieldModule] = useState('Sales Order');
  const [newFieldLabel, setNewFieldLabel] = useState('Delivery Challan No.');
  const [newFieldType, setNewFieldType] = useState<CustomField['type']>('Text');
  const [importEntity, setImportEntity] = useState('Products & Inventory');
  const [retentionDays, setRetentionDays] = useState('365 Days');
  const [autoBackup, setAutoBackup] = useState(true);
  const [toast, setToast] = useState<string | null>(null);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  };

  const handleAddField = (event: React.FormEvent) => {
    event.preventDefault();
    const created: CustomField = {
      id: `cf${Date.now()}`,
      module: newFieldModule,
      label: newFieldLabel.trim() || 'Custom Field',
      type: newFieldType,
      required: false,
    };
    setFields((prev) => [created, ...prev]);
    setFieldModalOpen(false);
    notify(`Added custom field "${created.label}"`);
  };

  return (
    <ErpShell searchPlaceholder="Search branding, custom fields, backup...">
      <div className="erp-breadcrumb">
        <Link href="/erp/organization/settings">Settings</Link>
        <span>›</span>
        <span>Advanced Settings</span>
      </div>

      <div className="erp-page-header">
        <div>
          <h1 className="erp-page-title">Branding, Custom Fields, Import &amp; Backup</h1>
          <p className="erp-page-sub">
            Customize workspace branding, extend entity schemas, run bulk exports and manage
            backups.
          </p>
        </div>
        <div className="erp-header-actions">
          <button
            type="button"
            className="erp-btn erp-btn-primary"
            onClick={() => setFieldModalOpen(true)}
          >
            + Add Custom Field
          </button>
        </div>
      </div>

      <div className="erp-subtabs" role="tablist" aria-label="Advanced settings tabs">
        {(
          ['Branding & Theme', 'Custom Fields', 'Data Import/Export', 'Backup & Retention'] as const
        ).map((tab) => (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={activeTab === tab}
            className={`erp-subtab ${activeTab === tab ? 'erp-subtab-active' : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === 'Branding & Theme' ? (
        <section className="erp-card" aria-label="Branding and theme">
          <div className="erp-sec-grid">
            <div className="erp-list-stack">
              <div className="erp-list-title">Primary Brand Accent</div>
              <div className="erp-swatch-row">
                {SWATCHES.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    aria-label={`Select color ${hex}`}
                    className={`erp-swatch-btn ${primaryColor === hex ? 'erp-swatch-btn-active' : ''}`}
                    style={{ background: hex }}
                    onClick={() => setPrimaryColor(hex)}
                  />
                ))}
              </div>
              <label className="erp-form-field">
                <span>Invoice &amp; Receipt Footer Note</span>
                <input
                  type="text"
                  className="erp-input"
                  value={invoiceFooter}
                  onChange={(e) => setInvoiceFooter(e.target.value)}
                />
              </label>
            </div>
            <div
              className="erp-list-row"
              style={{ flexDirection: 'column', alignItems: 'stretch' }}
            >
              <div className="erp-list-title">Live Invoice Header Preview</div>
              <div
                style={{
                  padding: '14px',
                  borderRadius: '10px',
                  background: primaryColor,
                  color: '#ffffff',
                  fontWeight: 700,
                }}
              >
                ABC Trading Ltd. • Official Tax Invoice (Mushak 6.3)
              </div>
              <div className="erp-list-sub">{invoiceFooter}</div>
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '14px' }}>
            <button
              type="button"
              className="erp-btn erp-btn-primary"
              onClick={() => notify('Saved branding preferences')}
            >
              Save Branding
            </button>
          </div>
        </section>
      ) : null}

      {activeTab === 'Custom Fields' ? (
        <section className="erp-card" aria-label="Custom fields builder">
          <div className="erp-table-wrap">
            <table className="erp-table">
              <thead>
                <tr>
                  <th>Module</th>
                  <th>Field Label</th>
                  <th>Type</th>
                  <th>Required</th>
                </tr>
              </thead>
              <tbody>
                {fields.map((f) => (
                  <tr key={f.id}>
                    <td>
                      <span className="erp-badge erp-badge-info">{f.module}</span>
                    </td>
                    <td>
                      <strong>{f.label}</strong>
                    </td>
                    <td>{f.type}</td>
                    <td>
                      <span
                        className={`erp-badge ${f.required ? 'erp-badge-success' : 'erp-badge-neutral'}`}
                      >
                        {f.required ? 'Required' : 'Optional'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      {activeTab === 'Data Import/Export' ? (
        <section className="erp-card" aria-label="Data import and export wizard">
          <div className="erp-sec-grid">
            <div className="erp-list-stack">
              <h2 className="erp-card-title">Bulk Data Export</h2>
              <label className="erp-form-field">
                <span>Select Dataset</span>
                <select
                  className="erp-select"
                  value={importEntity}
                  onChange={(e) => setImportEntity(e.target.value)}
                >
                  <option>Products &amp; Inventory</option>
                  <option>Sales Orders &amp; Invoices</option>
                  <option>Customers &amp; Leads</option>
                  <option>Chart of Accounts</option>
                </select>
              </label>
              <button
                type="button"
                className="erp-btn erp-btn-primary"
                onClick={() => notify(`Exported ${importEntity} (CSV)`)}
              >
                ↓ Export CSV / Excel
              </button>
            </div>
            <div className="erp-list-stack">
              <h2 className="erp-card-title">Bulk CSV Import</h2>
              <div className="erp-list-row">
                <span className="erp-list-sub">
                  Validate columns, SKU uniqueness, and BDT formats before commit.
                </span>
              </div>
              <button
                type="button"
                className="erp-btn"
                onClick={() => notify(`Validated & imported ${importEntity} template`)}
              >
                ↑ Run Dry-Run Import
              </button>
            </div>
          </div>
        </section>
      ) : null}

      {activeTab === 'Backup & Retention' ? (
        <section className="erp-card" aria-label="Backup and retention policy">
          <div className="erp-sec-grid">
            <div className="erp-list-row">
              <div>
                <div className="erp-list-title">Automated Daily Encrypted Backups</div>
                <div className="erp-list-sub">Last backup: Today at 03:00 AM BST (142 MB)</div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={autoBackup}
                aria-label="Toggle automated daily backups"
                className={`erp-toggle-btn ${autoBackup ? 'erp-toggle-btn-on' : ''}`}
                onClick={() => setAutoBackup((v) => !v)}
              >
                <span className="erp-toggle-knob" />
              </button>
            </div>
            <label className="erp-form-field">
              <span>Audit &amp; Snapshot Retention</span>
              <select
                className="erp-select"
                value={retentionDays}
                onChange={(e) => setRetentionDays(e.target.value)}
              >
                <option>90 Days</option>
                <option>180 Days</option>
                <option>365 Days</option>
                <option>7 Years (Statutory)</option>
              </select>
            </label>
          </div>
          <div
            style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '14px' }}
          >
            <button
              type="button"
              className="erp-btn"
              onClick={() => notify('Triggered manual snapshot backup')}
            >
              Run Backup Now
            </button>
            <button
              type="button"
              className="erp-btn erp-btn-primary"
              onClick={() => notify(`Saved retention: ${retentionDays}`)}
            >
              Save Policy
            </button>
          </div>
        </section>
      ) : null}

      {fieldModalOpen ? (
        <div className="erp-modal-backdrop">
          <section className="erp-modal" aria-label="Add custom field">
            <div className="erp-card-head" style={{ marginBottom: 0 }}>
              <h2 className="erp-card-title">Add Custom Field</h2>
              <button
                type="button"
                className="erp-btn erp-btn-sm"
                onClick={() => setFieldModalOpen(false)}
              >
                Close
              </button>
            </div>
            <form onSubmit={handleAddField} className="erp-form-grid">
              <label className="erp-form-field">
                <span>Module</span>
                <select
                  className="erp-select"
                  value={newFieldModule}
                  onChange={(e) => setNewFieldModule(e.target.value)}
                >
                  <option>Sales Order</option>
                  <option>Customer</option>
                  <option>Inventory Product</option>
                  <option>Employee</option>
                </select>
              </label>
              <label className="erp-form-field">
                <span>Field Type</span>
                <select
                  className="erp-select"
                  value={newFieldType}
                  onChange={(e) => setNewFieldType(e.target.value as CustomField['type'])}
                >
                  <option value="Text">Text</option>
                  <option value="Number">Number</option>
                  <option value="Date">Date</option>
                  <option value="Select">Select</option>
                </select>
              </label>
              <label className="erp-form-field erp-form-field-full">
                <span>Field Label</span>
                <input
                  type="text"
                  className="erp-input"
                  value={newFieldLabel}
                  onChange={(e) => setNewFieldLabel(e.target.value)}
                  required
                />
              </label>
              <div
                className="erp-form-field-full"
                style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}
              >
                <button type="button" className="erp-btn" onClick={() => setFieldModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="erp-btn erp-btn-primary">
                  Add Field
                </button>
              </div>
            </form>
          </section>
        </div>
      ) : null}

      {toast ? (
        <div className="erp-toast" role="status" aria-live="polite">
          {toast}
        </div>
      ) : null}
    </ErpShell>
  );
}
