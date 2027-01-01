'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { ErpShell } from '../../erp-shell';
import '../../erp-stage3-admin.css';

interface CrmLead {
  id: string;
  company: string;
  contact: string;
  source: string;
  score: number;
  status: 'Hot' | 'Warm' | 'New';
  owner: string;
}

interface CrmCustomer {
  id: string;
  name: string;
  segment: 'Enterprise' | 'Mid-Market' | 'SME Retail';
  city: string;
  ltvBdt: number;
  orders: number;
  contact: string;
  email: string;
  phone: string;
}

const INITIAL_LEADS: CrmLead[] = [
  {
    id: 'ld1',
    company: 'Rupayan Group',
    contact: 'Md. Faisal Karim',
    source: 'Website Demo',
    score: 92,
    status: 'Hot',
    owner: 'Shamima A.',
  },
  {
    id: 'ld2',
    company: 'Delta Pharma',
    contact: 'Dr. Ashfaq Ahmed',
    source: 'Partner Referral',
    score: 84,
    status: 'Hot',
    owner: 'Tanvir H.',
  },
  {
    id: 'ld3',
    company: 'Green Agro Ltd.',
    contact: 'Tariq Mahmud',
    source: 'LinkedIn',
    score: 71,
    status: 'Warm',
    owner: 'Nusrat I.',
  },
  {
    id: 'ld4',
    company: 'Rahim Textiles Ltd.',
    contact: 'Md. Rahim Uddin',
    source: 'Inbound Call',
    score: 54,
    status: 'New',
    owner: 'Rafiq K.',
  },
];

const INITIAL_CUSTOMERS: CrmCustomer[] = [
  {
    id: 'cu1',
    name: 'Bashundhara Foods',
    segment: 'Enterprise',
    city: 'Dhaka',
    ltvBdt: 3840000,
    orders: 28,
    contact: 'Ashraful Alam',
    email: 'ashraful@bfoods.com',
    phone: '+880 1711 998 877',
  },
  {
    id: 'cu2',
    name: 'Nova Garments Ltd.',
    segment: 'Enterprise',
    city: 'Uttara, Dhaka',
    ltvBdt: 2150000,
    orders: 19,
    contact: 'Sadia Afrin',
    email: 'sadia@novagarments.com',
    phone: '+880 1612 773 440',
  },
  {
    id: 'cu3',
    name: 'Bright Electronics',
    segment: 'Mid-Market',
    city: 'Dhaka',
    ltvBdt: 1420000,
    orders: 14,
    contact: 'Imran Hossain',
    email: 'imran@brightbd.com',
    phone: '+880 1733 654 210',
  },
  {
    id: 'cu4',
    name: 'City Super Store',
    segment: 'SME Retail',
    city: 'Mirpur, Dhaka',
    ltvBdt: 680000,
    orders: 11,
    contact: 'Zahid Hasan',
    email: 'zahid@citysuper.bd',
    phone: '+880 1790 112 233',
  },
];

const SCORING_RULES = [
  { rule: 'Requested live product demo', points: '+35 pts', active: true },
  { rule: 'Company size > 50 employees', points: '+25 pts', active: true },
  { rule: 'Opened pricing or proposal twice', points: '+20 pts', active: true },
  { rule: 'Corporate domain email verified', points: '+15 pts', active: true },
];

export default function CrmCustomersPage() {
  const [activeTab, setActiveTab] = useState<
    'Lead Directory' | 'Lead Scoring' | 'Customer Directory' | 'Segmentation'
  >('Lead Directory');
  const [leads, setLeads] = useState<CrmLead[]>(INITIAL_LEADS);
  const [customers, setCustomers] = useState<CrmCustomer[]>(INITIAL_CUSTOMERS);
  const [selectedCustomerId, setSelectedCustomerId] = useState(INITIAL_CUSTOMERS[0]?.id ?? 'cu1');
  const [search, setSearch] = useState('');
  const [importOpen, setImportOpen] = useState(false);
  const [custModalOpen, setCustModalOpen] = useState(false);
  const [newCustName, setNewCustName] = useState('Kazi Farms Group');
  const [newCustCity, setNewCustCity] = useState('Dhanmondi, Dhaka');
  const [newCustSegment, setNewCustSegment] = useState<CrmCustomer['segment']>('Enterprise');
  const [toast, setToast] = useState<string | null>(null);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  };

  const filteredLeads = useMemo(() => {
    const q = search.trim().toLowerCase();
    return leads.filter(
      (l) => !q || l.company.toLowerCase().includes(q) || l.contact.toLowerCase().includes(q),
    );
  }, [leads, search]);

  const filteredCustomers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return customers.filter(
      (c) => !q || c.name.toLowerCase().includes(q) || c.city.toLowerCase().includes(q),
    );
  }, [customers, search]);

  const selectedCustomer =
    customers.find((c) => c.id === selectedCustomerId) ?? filteredCustomers[0] ?? customers[0];

  const handleImportSample = () => {
    const imported: CrmLead = {
      id: `ld${Date.now()}`,
      company: 'Square Agrovet Ltd.',
      contact: 'Mahbub Alam',
      source: 'CSV Import',
      score: 78,
      status: 'Warm',
      owner: 'Tanvir H.',
    };
    setLeads((prev) => [imported, ...prev]);
    setImportOpen(false);
    notify('Imported 1 lead from CSV');
  };

  const handleCreateCustomer = (event: React.FormEvent) => {
    event.preventDefault();
    const id = `cu${Date.now()}`;
    const created: CrmCustomer = {
      id,
      name: newCustName.trim() || 'New Customer',
      segment: newCustSegment,
      city: newCustCity.trim() || 'Dhaka',
      ltvBdt: 0,
      orders: 0,
      contact: 'Primary Contact',
      email: 'info@customer.com.bd',
      phone: '+880 1711 000 333',
    };
    setCustomers((prev) => [created, ...prev]);
    setSelectedCustomerId(id);
    setCustModalOpen(false);
    setActiveTab('Customer Directory');
    notify(`Added customer ${created.name}`);
  };

  return (
    <ErpShell searchPlaceholder="Search leads, customers, segments..." onSearchChange={setSearch}>
      <div className="erp-breadcrumb">
        <Link href="/erp/crm">Sales &amp; CRM</Link>
        <span>›</span>
        <span>Leads, Customers &amp; Segments</span>
      </div>

      <div className="erp-page-header">
        <div>
          <h1 className="erp-page-title">CRM Leads, Customers &amp; Segments</h1>
          <p className="erp-page-sub">
            Qualify inbound leads with automated scoring and inspect 360° customer lifetime value.
          </p>
        </div>
        <div className="erp-header-actions">
          <button type="button" className="erp-btn" onClick={() => setImportOpen(true)}>
            ↑ Import Leads
          </button>
          <button
            type="button"
            className="erp-btn erp-btn-primary"
            onClick={() => setCustModalOpen(true)}
          >
            + Create Customer
          </button>
        </div>
      </div>

      <div className="erp-subtabs" role="tablist" aria-label="CRM directory sections">
        {(['Lead Directory', 'Lead Scoring', 'Customer Directory', 'Segmentation'] as const).map(
          (tab) => (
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
          ),
        )}
      </div>

      {activeTab === 'Lead Directory' ? (
        <section className="erp-card" aria-label="Lead directory">
          <div className="erp-table-wrap">
            <table className="erp-table">
              <thead>
                <tr>
                  <th>Company</th>
                  <th>Contact</th>
                  <th>Source</th>
                  <th>Score</th>
                  <th>Status</th>
                  <th>Owner</th>
                </tr>
              </thead>
              <tbody>
                {filteredLeads.map((l) => (
                  <tr key={l.id}>
                    <td>
                      <strong>{l.company}</strong>
                    </td>
                    <td>{l.contact}</td>
                    <td>{l.source}</td>
                    <td>
                      <span
                        className={`erp-score-pill ${l.score >= 80 ? 'erp-score-high' : 'erp-score-mid'}`}
                      >
                        {l.score}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`erp-badge ${l.status === 'Hot' ? 'erp-badge-success' : l.status === 'Warm' ? 'erp-badge-warning' : 'erp-badge-info'}`}
                      >
                        {l.status}
                      </span>
                    </td>
                    <td>{l.owner}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      {activeTab === 'Lead Scoring' ? (
        <section className="erp-card" aria-label="Lead scoring rules">
          <div className="erp-list-stack">
            {SCORING_RULES.map((r) => (
              <div key={r.rule} className="erp-list-row">
                <div>
                  <div className="erp-list-title">{r.rule}</div>
                  <div className="erp-list-sub">Automated CRM scoring weight</div>
                </div>
                <span className="erp-badge erp-badge-success">{r.points}</span>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {activeTab === 'Customer Directory' && selectedCustomer ? (
        <div className="erp-split-grid">
          <section className="erp-card" aria-label="Customer directory">
            <div className="erp-table-wrap">
              <table className="erp-table">
                <thead>
                  <tr>
                    <th>Customer</th>
                    <th>Segment</th>
                    <th>City</th>
                    <th>Orders</th>
                    <th>Lifetime Value</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCustomers.map((c) => (
                    <tr
                      key={c.id}
                      className={c.id === selectedCustomer.id ? 'erp-table-row-selected' : ''}
                    >
                      <td>
                        <button
                          type="button"
                          className="erp-row-trigger"
                          onClick={() => setSelectedCustomerId(c.id)}
                        >
                          {c.name}
                        </button>
                      </td>
                      <td>
                        <span className="erp-badge erp-badge-info">{c.segment}</span>
                      </td>
                      <td>{c.city}</td>
                      <td>{c.orders}</td>
                      <td>
                        <strong>BDT {c.ltvBdt.toLocaleString('en-IN')}</strong>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <aside className="erp-drawer-panel" aria-label="360 Customer Details">
            <div className="erp-card-head">
              <div>
                <h2 className="erp-card-title">{selectedCustomer.name}</h2>
                <div className="erp-list-sub">
                  {selectedCustomer.segment} • {selectedCustomer.city}
                </div>
              </div>
            </div>
            <div className="erp-kv-list" style={{ marginBottom: '12px' }}>
              <div className="erp-kv-row">
                <span>Contact</span>
                <strong>{selectedCustomer.contact}</strong>
              </div>
              <div className="erp-kv-row">
                <span>Email</span>
                <strong>{selectedCustomer.email}</strong>
              </div>
              <div className="erp-kv-row">
                <span>Phone</span>
                <strong>{selectedCustomer.phone}</strong>
              </div>
              <div className="erp-kv-row">
                <span>Total Orders</span>
                <strong>{selectedCustomer.orders}</strong>
              </div>
              <div className="erp-kv-row">
                <span>Lifetime Value</span>
                <strong>BDT {selectedCustomer.ltvBdt.toLocaleString('en-IN')}</strong>
              </div>
            </div>
            <Link href="/erp/sales" className="erp-btn erp-btn-sm erp-btn-primary erp-btn-full">
              View Sales History →
            </Link>
          </aside>
        </div>
      ) : null}

      {activeTab === 'Segmentation' ? (
        <section className="erp-stage3-grid" aria-label="Customer segmentation">
          {(['Enterprise', 'Mid-Market', 'SME Retail'] as const).map((seg) => {
            const list = customers.filter((c) => c.segment === seg);
            const total = list.reduce((s, c) => s + c.ltvBdt, 0);
            return (
              <article key={seg} className="erp-segment-card">
                <div className="erp-card-head" style={{ marginBottom: 0 }}>
                  <h2 className="erp-card-title">{seg}</h2>
                  <span className="erp-badge erp-badge-success">{list.length} accounts</span>
                </div>
                <div className="erp-kpi-value">BDT {total.toLocaleString('en-IN')}</div>
                <div className="erp-list-sub">Combined lifetime value</div>
              </article>
            );
          })}
        </section>
      ) : null}

      {importOpen ? (
        <div className="erp-modal-backdrop">
          <section className="erp-modal" aria-label="Import leads">
            <div className="erp-card-head" style={{ marginBottom: 0 }}>
              <h2 className="erp-card-title">Import Leads (CSV)</h2>
              <button
                type="button"
                className="erp-btn erp-btn-sm"
                onClick={() => setImportOpen(false)}
              >
                Close
              </button>
            </div>
            <p className="erp-list-sub">
              Import corporate leads from a CSV spreadsheet with automatic Bangladesh phone
              normalization.
            </p>
            <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
              <button type="button" className="erp-btn" onClick={() => setImportOpen(false)}>
                Cancel
              </button>
              <button
                type="button"
                className="erp-btn erp-btn-primary"
                onClick={handleImportSample}
              >
                Import Sample Lead
              </button>
            </div>
          </section>
        </div>
      ) : null}

      {custModalOpen ? (
        <div className="erp-modal-backdrop">
          <section className="erp-modal" aria-label="Create customer">
            <div className="erp-card-head" style={{ marginBottom: 0 }}>
              <h2 className="erp-card-title">Create Customer</h2>
              <button
                type="button"
                className="erp-btn erp-btn-sm"
                onClick={() => setCustModalOpen(false)}
              >
                Close
              </button>
            </div>
            <form onSubmit={handleCreateCustomer} className="erp-form-grid">
              <label className="erp-form-field erp-form-field-full">
                <span>Customer Name</span>
                <input
                  type="text"
                  className="erp-input"
                  value={newCustName}
                  onChange={(e) => setNewCustName(e.target.value)}
                  required
                />
              </label>
              <label className="erp-form-field">
                <span>Segment</span>
                <select
                  className="erp-select"
                  value={newCustSegment}
                  onChange={(e) => setNewCustSegment(e.target.value as CrmCustomer['segment'])}
                >
                  <option value="Enterprise">Enterprise</option>
                  <option value="Mid-Market">Mid-Market</option>
                  <option value="SME Retail">SME Retail</option>
                </select>
              </label>
              <label className="erp-form-field">
                <span>City</span>
                <input
                  type="text"
                  className="erp-input"
                  value={newCustCity}
                  onChange={(e) => setNewCustCity(e.target.value)}
                  required
                />
              </label>
              <div
                className="erp-form-field-full"
                style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}
              >
                <button type="button" className="erp-btn" onClick={() => setCustModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="erp-btn erp-btn-primary">
                  Save Customer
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
