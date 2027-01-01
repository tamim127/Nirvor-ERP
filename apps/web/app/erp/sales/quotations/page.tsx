'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { ErpShell } from '../../erp-shell';
import '../../erp-stage2-ops.css';

type QuoteStatus = 'Draft' | 'Sent' | 'Approved' | 'Converted';
type InvoiceStatus = 'Paid' | 'Due' | 'Overdue' | 'Credit Note';

interface Quotation {
  id: string;
  customer: string;
  contact: string;
  date: string;
  validUntil: string;
  amount: number;
  status: QuoteStatus;
  itemsSummary: string;
}

interface SalesInvoice {
  id: string;
  customer: string;
  orderRef: string;
  date: string;
  dueDate: string;
  amount: number;
  status: InvoiceStatus;
}

interface Customer {
  id: string;
  name: string;
  type: string;
  phone: string;
  email: string;
  city: string;
  creditLimit: number;
  outstanding: number;
  ordersCount: number;
}

const INITIAL_QUOTES: Quotation[] = [
  {
    id: 'QT-2026-084',
    customer: 'Rupayan Group',
    contact: 'Md. Faisal Karim',
    date: 'Nov 30, 2026',
    validUntil: 'Dec 15, 2026',
    amount: 900000,
    status: 'Sent',
    itemsSummary: '10× Laptop i5, 10× Wireless Mouse',
  },
  {
    id: 'QT-2026-083',
    customer: 'Green Agro Ltd.',
    contact: 'Tariq Mahmud',
    date: 'Nov 28, 2026',
    validUntil: 'Dec 12, 2026',
    amount: 540000,
    status: 'Approved',
    itemsSummary: '20× Monitor 24" FHD, 10× Printer',
  },
  {
    id: 'QT-2026-082',
    customer: 'Delta Pharma',
    contact: 'Dr. Ashfaq Ahmed',
    date: 'Nov 26, 2026',
    validUntil: 'Dec 10, 2026',
    amount: 720000,
    status: 'Converted',
    itemsSummary: '9× Laptop i5 (16GB, 512GB)',
  },
  {
    id: 'QT-2026-081',
    customer: 'Metro Food & Beverage',
    contact: 'Kamrul Islam',
    date: 'Nov 25, 2026',
    validUntil: 'Dec 09, 2026',
    amount: 320000,
    status: 'Draft',
    itemsSummary: '50× Mechanical Keyboard, 50× USB-C Hub',
  },
];

const INITIAL_INVOICES: SalesInvoice[] = [
  {
    id: 'INV-2026-0346',
    customer: 'Rupayan Group',
    orderRef: 'SO-2026-0148',
    date: 'Nov 30, 2026',
    dueDate: 'Dec 15, 2026',
    amount: 900000,
    status: 'Due',
  },
  {
    id: 'INV-2026-0345',
    customer: 'Delta Pharma',
    orderRef: 'SO-2026-0145',
    date: 'Nov 27, 2026',
    dueDate: 'Dec 12, 2026',
    amount: 720000,
    status: 'Paid',
  },
  {
    id: 'INV-2026-0344',
    customer: 'Bright Electronics',
    orderRef: 'SO-2026-0143',
    date: 'Nov 25, 2026',
    dueDate: 'Nov 25, 2026',
    amount: 670000,
    status: 'Paid',
  },
  {
    id: 'INV-2026-0343',
    customer: 'City Super Store',
    orderRef: 'SO-2026-0142',
    date: 'Nov 18, 2026',
    dueDate: 'Nov 25, 2026',
    amount: 185000,
    status: 'Overdue',
  },
];

const INITIAL_CUSTOMERS: Customer[] = [
  {
    id: 'c1',
    name: 'Rupayan Group',
    type: 'Corporate',
    phone: '+880 1712 345 678',
    email: 'faisal@rupayangroup.com',
    city: 'Gulshan, Dhaka',
    creditLimit: 2500000,
    outstanding: 900000,
    ordersCount: 14,
  },
  {
    id: 'c2',
    name: 'Green Agro Ltd.',
    type: 'Enterprise',
    phone: '+880 1811 224 890',
    email: 'tariq@greenagro.bd',
    city: 'Motijheel, Dhaka',
    creditLimit: 1500000,
    outstanding: 240000,
    ordersCount: 9,
  },
  {
    id: 'c3',
    name: 'Delta Pharma',
    type: 'Corporate',
    phone: '+880 1715 908 112',
    email: 'ashfaq@deltapharma.com',
    city: 'Tejgaon, Dhaka',
    creditLimit: 3000000,
    outstanding: 0,
    ordersCount: 22,
  },
  {
    id: 'c4',
    name: 'Metro Food & Beverage',
    type: 'Wholesale',
    phone: '+880 1914 552 310',
    email: 'kamrul@metrofood.bd',
    city: 'Agrabad, Chattogram',
    creditLimit: 1000000,
    outstanding: 185000,
    ordersCount: 7,
  },
];

function fmtBdt(n: number): string {
  return `BDT ${n.toLocaleString('en-IN')}`;
}

function quoteBadge(status: QuoteStatus): string {
  switch (status) {
    case 'Approved':
      return 'erp-badge erp-badge-success';
    case 'Converted':
      return 'erp-badge erp-badge-info';
    case 'Sent':
      return 'erp-badge erp-badge-warning';
    case 'Draft':
      return 'erp-badge erp-badge-neutral';
  }
}

function invBadge(status: InvoiceStatus): string {
  switch (status) {
    case 'Paid':
      return 'erp-badge erp-badge-success';
    case 'Due':
      return 'erp-badge erp-badge-warning';
    case 'Overdue':
      return 'erp-badge erp-badge-danger';
    case 'Credit Note':
      return 'erp-badge erp-badge-info';
  }
}

export default function SalesQuotationsPage() {
  const [activeTab, setActiveTab] = useState<'Quotations' | 'Sales Invoices' | 'Customers'>(
    'Quotations',
  );
  const [search, setSearch] = useState('');
  const [quotes, setQuotes] = useState<Quotation[]>(INITIAL_QUOTES);
  const [invoices, setInvoices] = useState<SalesInvoice[]>(INITIAL_INVOICES);
  const [selectedQuoteId, setSelectedQuoteId] = useState(INITIAL_QUOTES[0]?.id ?? 'QT-2026-084');
  const [selectedInvoiceId, setSelectedInvoiceId] = useState(
    INITIAL_INVOICES[0]?.id ?? 'INV-2026-0346',
  );
  const [selectedCustomerId, setSelectedCustomerId] = useState(INITIAL_CUSTOMERS[0]?.id ?? 'c1');
  const [createQuoteOpen, setCreateQuoteOpen] = useState(false);
  const [qCustomer, setQCustomer] = useState('Nova Garments Ltd.');
  const [qContact, setQContact] = useState('Sadia Afrin');
  const [qItems, setQItems] = useState('15× Printer All-in-One, 15× Paper Pack');
  const [qAmount, setQAmount] = useState(265000);
  const [toast, setToast] = useState<string | null>(null);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  };

  const filteredQuotes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return quotes.filter(
      (item) => !q || item.id.toLowerCase().includes(q) || item.customer.toLowerCase().includes(q),
    );
  }, [quotes, search]);

  const filteredInvoices = useMemo(() => {
    const q = search.trim().toLowerCase();
    return invoices.filter(
      (item) => !q || item.id.toLowerCase().includes(q) || item.customer.toLowerCase().includes(q),
    );
  }, [invoices, search]);

  const filteredCustomers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return INITIAL_CUSTOMERS.filter(
      (item) => !q || item.name.toLowerCase().includes(q) || item.city.toLowerCase().includes(q),
    );
  }, [search]);

  const selectedQuote =
    quotes.find((q) => q.id === selectedQuoteId) ?? filteredQuotes[0] ?? quotes[0];
  const selectedInvoice =
    invoices.find((i) => i.id === selectedInvoiceId) ?? filteredInvoices[0] ?? invoices[0];
  const selectedCustomer =
    INITIAL_CUSTOMERS.find((c) => c.id === selectedCustomerId) ??
    filteredCustomers[0] ??
    INITIAL_CUSTOMERS[0];

  const handleCreateQuote = (event: React.FormEvent) => {
    event.preventDefault();
    const id = `QT-2026-0${85 + (quotes.length - INITIAL_QUOTES.length)}`;
    const created: Quotation = {
      id,
      customer: qCustomer.trim() || 'New Client',
      contact: qContact.trim() || 'Primary Contact',
      date: 'Nov 30, 2026',
      validUntil: 'Dec 15, 2026',
      amount: Math.max(1000, qAmount),
      status: 'Sent',
      itemsSummary: qItems.trim() || 'Standard ERP Bundle',
    };
    setQuotes((prev) => [created, ...prev]);
    setSelectedQuoteId(id);
    setCreateQuoteOpen(false);
    notify(`Created quotation ${id}`);
  };

  return (
    <ErpShell searchPlaceholder="Search quotation, invoice, customer..." onSearchChange={setSearch}>
      <div className="erp-breadcrumb">
        <Link href="/erp/sales">Sales &amp; CRM</Link>
        <span>›</span>
        <span>Quotations, Invoices &amp; Customers</span>
      </div>

      <div className="erp-page-header">
        <div>
          <h1 className="erp-page-title">Quotations, Invoices &amp; Customers</h1>
          <p className="erp-page-sub">
            Manage commercial quotes, convert to orders, issue credit notes and track customer
            credit.
          </p>
        </div>
        <div className="erp-header-actions">
          <Link href="/erp/sales" className="erp-btn">
            Sales Orders
          </Link>
          <button
            type="button"
            className="erp-btn erp-btn-primary"
            onClick={() => setCreateQuoteOpen(true)}
          >
            + Create Quotation
          </button>
        </div>
      </div>

      <section className="erp-kpi-grid-4" aria-label="Commercial KPIs">
        <article className="erp-kpi-card">
          <div className="erp-kpi-icon" aria-hidden="true">
            ▤
          </div>
          <div className="erp-kpi-body">
            <div className="erp-kpi-label">Active Quotations</div>
            <div className="erp-kpi-value">{quotes.length}</div>
            <div className="erp-kpi-trend">
              BDT 24,80,000 <span>quoted</span>
            </div>
          </div>
        </article>
        <article className="erp-kpi-card">
          <div className="erp-kpi-icon" aria-hidden="true">
            ↗
          </div>
          <div className="erp-kpi-body">
            <div className="erp-kpi-label">Quote Conversion</div>
            <div className="erp-kpi-value">68.4%</div>
            <div className="erp-kpi-trend">↑ +4.2%</div>
          </div>
        </article>
        <article className="erp-kpi-card">
          <div className="erp-kpi-icon erp-kpi-icon-amber" aria-hidden="true">
            ৳
          </div>
          <div className="erp-kpi-body">
            <div className="erp-kpi-label">Invoices Due</div>
            <div className="erp-kpi-value">BDT 10,85,000</div>
          </div>
        </article>
        <article className="erp-kpi-card">
          <div className="erp-kpi-icon" aria-hidden="true">
            👥
          </div>
          <div className="erp-kpi-body">
            <div className="erp-kpi-label">Active Customers</div>
            <div className="erp-kpi-value">{INITIAL_CUSTOMERS.length}</div>
          </div>
        </article>
      </section>

      <div className="erp-subtabs" role="tablist" aria-label="Sales commercial tabs">
        {(['Quotations', 'Sales Invoices', 'Customers'] as const).map((tab) => (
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

      {activeTab === 'Quotations' && selectedQuote ? (
        <div className="erp-split-grid erp-animate-in">
          <section className="erp-card" aria-label="Quotations list">
            <div className="erp-table-wrap erp-table-desktop">
              <table className="erp-table">
                <thead>
                  <tr>
                    <th>Quote No.</th>
                    <th>Customer</th>
                    <th>Valid Until</th>
                    <th>Amount</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredQuotes.map((q) => (
                    <tr
                      key={q.id}
                      className={q.id === selectedQuote.id ? 'erp-table-row-selected' : ''}
                    >
                      <td>
                        <button
                          type="button"
                          className="erp-row-trigger"
                          onClick={() => setSelectedQuoteId(q.id)}
                        >
                          {q.id}
                        </button>
                      </td>
                      <td>
                        <div className="erp-list-title">{q.customer}</div>
                        <div className="erp-list-sub">{q.contact}</div>
                      </td>
                      <td>{q.validUntil}</td>
                      <td>
                        <strong>{fmtBdt(q.amount)}</strong>
                      </td>
                      <td>
                        <span className={quoteBadge(q.status)}>{q.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="erp-mobile-cards">
              {filteredQuotes.map((q) => (
                <button
                  key={q.id}
                  type="button"
                  className={`erp-mobile-card-btn ${q.id === selectedQuote.id ? 'erp-mobile-card-btn-active' : ''}`}
                  onClick={() => setSelectedQuoteId(q.id)}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                    <strong>{q.id}</strong>
                    <span className={quoteBadge(q.status)}>{q.status}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                    <span>{q.customer}</span>
                    <strong>{fmtBdt(q.amount)}</strong>
                  </div>
                </button>
              ))}
            </div>
          </section>

          <aside className="erp-drawer-panel" aria-label="Quotation details">
            <div className="erp-card-head">
              <div>
                <h2 className="erp-card-title">{selectedQuote.id}</h2>
                <div className="erp-list-sub">{selectedQuote.customer}</div>
              </div>
              <span className={quoteBadge(selectedQuote.status)}>{selectedQuote.status}</span>
            </div>
            <div className="erp-kv-list" style={{ marginBottom: '12px' }}>
              <div className="erp-kv-row">
                <span>Contact</span>
                <strong>{selectedQuote.contact}</strong>
              </div>
              <div className="erp-kv-row">
                <span>Issued</span>
                <strong>{selectedQuote.date}</strong>
              </div>
              <div className="erp-kv-row">
                <span>Valid Until</span>
                <strong>{selectedQuote.validUntil}</strong>
              </div>
              <div className="erp-kv-row">
                <span>Items</span>
                <strong>{selectedQuote.itemsSummary}</strong>
              </div>
            </div>
            <div
              className="erp-list-row"
              style={{ background: '#e6f6ef', borderColor: '#bfe6d4', marginBottom: '12px' }}
            >
              <strong style={{ color: '#066d45' }}>Quoted Total</strong>
              <strong className="erp-tabular" style={{ fontSize: '16px', color: '#066d45' }}>
                {fmtBdt(selectedQuote.amount)}
              </strong>
            </div>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="erp-btn erp-btn-sm"
                onClick={() => {
                  setQuotes((prev) =>
                    prev.map((x) => (x.id === selectedQuote.id ? { ...x, status: 'Approved' } : x)),
                  );
                  notify(`Approved ${selectedQuote.id}`);
                }}
              >
                Approve Quote
              </button>
              <button
                type="button"
                className="erp-btn erp-btn-sm erp-btn-primary"
                style={{ flex: 1 }}
                onClick={() => {
                  setQuotes((prev) =>
                    prev.map((x) =>
                      x.id === selectedQuote.id ? { ...x, status: 'Converted' } : x,
                    ),
                  );
                  notify(`Converted ${selectedQuote.id} to Sales Order`);
                }}
              >
                Convert to Order →
              </button>
            </div>
          </aside>
        </div>
      ) : null}

      {activeTab === 'Sales Invoices' && selectedInvoice ? (
        <div className="erp-split-grid erp-animate-in">
          <section className="erp-card" aria-label="Sales invoices list">
            <div className="erp-table-wrap erp-table-desktop">
              <table className="erp-table">
                <thead>
                  <tr>
                    <th>Invoice No.</th>
                    <th>Customer</th>
                    <th>Order Ref</th>
                    <th>Due Date</th>
                    <th>Amount</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredInvoices.map((inv) => (
                    <tr
                      key={inv.id}
                      className={inv.id === selectedInvoice.id ? 'erp-table-row-selected' : ''}
                    >
                      <td>
                        <button
                          type="button"
                          className="erp-row-trigger"
                          onClick={() => setSelectedInvoiceId(inv.id)}
                        >
                          {inv.id}
                        </button>
                      </td>
                      <td>{inv.customer}</td>
                      <td>{inv.orderRef}</td>
                      <td>{inv.dueDate}</td>
                      <td>
                        <strong>{fmtBdt(inv.amount)}</strong>
                      </td>
                      <td>
                        <span className={invBadge(inv.status)}>{inv.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="erp-mobile-cards">
              {filteredInvoices.map((inv) => (
                <button
                  key={inv.id}
                  type="button"
                  className={`erp-mobile-card-btn ${inv.id === selectedInvoice.id ? 'erp-mobile-card-btn-active' : ''}`}
                  onClick={() => setSelectedInvoiceId(inv.id)}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                    <strong>{inv.id}</strong>
                    <span className={invBadge(inv.status)}>{inv.status}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                    <span>{inv.customer}</span>
                    <strong>{fmtBdt(inv.amount)}</strong>
                  </div>
                </button>
              ))}
            </div>
          </section>

          <aside className="erp-drawer-panel" aria-label="Invoice details and credit note">
            <div className="erp-card-head">
              <div>
                <h2 className="erp-card-title">{selectedInvoice.id}</h2>
                <div className="erp-list-sub">
                  {selectedInvoice.customer} • {selectedInvoice.orderRef}
                </div>
              </div>
              <span className={invBadge(selectedInvoice.status)}>{selectedInvoice.status}</span>
            </div>
            <div className="erp-kv-list" style={{ marginBottom: '12px' }}>
              <div className="erp-kv-row">
                <span>Invoice Date</span>
                <strong>{selectedInvoice.date}</strong>
              </div>
              <div className="erp-kv-row">
                <span>Due Date</span>
                <strong>{selectedInvoice.dueDate}</strong>
              </div>
              <div className="erp-kv-row">
                <span>VAT (15% Included)</span>
                <strong>{fmtBdt(Math.round(selectedInvoice.amount * 0.15))}</strong>
              </div>
              <div className="erp-kv-row">
                <span>Total Amount</span>
                <strong>{fmtBdt(selectedInvoice.amount)}</strong>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="erp-btn erp-btn-sm"
                onClick={() => {
                  setInvoices((prev) =>
                    prev.map((x) =>
                      x.id === selectedInvoice.id ? { ...x, status: 'Credit Note' } : x,
                    ),
                  );
                  notify(`Credit Note issued for ${selectedInvoice.id}`);
                }}
              >
                Issue Credit Note
              </button>
              <button
                type="button"
                className="erp-btn erp-btn-sm erp-btn-primary"
                style={{ flex: 1 }}
                onClick={() => {
                  setInvoices((prev) =>
                    prev.map((x) => (x.id === selectedInvoice.id ? { ...x, status: 'Paid' } : x)),
                  );
                  notify(`Marked ${selectedInvoice.id} as Paid`);
                }}
              >
                Record Payment
              </button>
            </div>
          </aside>
        </div>
      ) : null}

      {activeTab === 'Customers' && selectedCustomer ? (
        <div className="erp-split-grid erp-animate-in">
          <section className="erp-card" aria-label="Customer directory">
            <div className="erp-table-wrap erp-table-desktop">
              <table className="erp-table">
                <thead>
                  <tr>
                    <th>Customer</th>
                    <th>Type</th>
                    <th>City</th>
                    <th>Orders</th>
                    <th>Outstanding</th>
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
                        <div className="erp-list-sub">{c.phone}</div>
                      </td>
                      <td>
                        <span className="erp-badge erp-badge-neutral">{c.type}</span>
                      </td>
                      <td>{c.city}</td>
                      <td>{c.ordersCount}</td>
                      <td>
                        <strong>{fmtBdt(c.outstanding)}</strong>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="erp-mobile-cards">
              {filteredCustomers.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className={`erp-mobile-card-btn ${c.id === selectedCustomer.id ? 'erp-mobile-card-btn-active' : ''}`}
                  onClick={() => setSelectedCustomerId(c.id)}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                    <strong>{c.name}</strong>
                    <span className="erp-badge erp-badge-neutral">{c.type}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                    <span className="erp-list-sub">{c.city}</span>
                    <strong>{fmtBdt(c.outstanding)}</strong>
                  </div>
                </button>
              ))}
            </div>
          </section>

          <aside className="erp-drawer-panel" aria-label="Customer details">
            <div className="erp-card-head">
              <div>
                <h2 className="erp-card-title">{selectedCustomer.name}</h2>
                <div className="erp-list-sub">
                  {selectedCustomer.type} • {selectedCustomer.city}
                </div>
              </div>
            </div>
            <div className="erp-kv-list" style={{ marginBottom: '12px' }}>
              <div className="erp-kv-row">
                <span>Phone</span>
                <strong>{selectedCustomer.phone}</strong>
              </div>
              <div className="erp-kv-row">
                <span>Email</span>
                <strong>{selectedCustomer.email}</strong>
              </div>
              <div className="erp-kv-row">
                <span>Credit Limit</span>
                <strong>{fmtBdt(selectedCustomer.creditLimit)}</strong>
              </div>
              <div className="erp-kv-row">
                <span>Outstanding</span>
                <strong>{fmtBdt(selectedCustomer.outstanding)}</strong>
              </div>
              <div className="erp-kv-row">
                <span>Total Orders</span>
                <strong>{selectedCustomer.ordersCount}</strong>
              </div>
            </div>
            <Link href="/erp/sales" className="erp-btn erp-btn-sm erp-btn-primary erp-btn-full">
              View Customer Orders →
            </Link>
          </aside>
        </div>
      ) : null}

      {createQuoteOpen ? (
        <div className="erp-modal-backdrop">
          <section className="erp-modal" aria-label="Create Quotation">
            <div className="erp-card-head" style={{ marginBottom: 0 }}>
              <h2 className="erp-card-title">Create Quotation</h2>
              <button
                type="button"
                className="erp-btn erp-btn-sm"
                onClick={() => setCreateQuoteOpen(false)}
              >
                Close
              </button>
            </div>
            <form onSubmit={handleCreateQuote} className="erp-form-grid">
              <label className="erp-form-field">
                <span>Customer</span>
                <input
                  type="text"
                  className="erp-input"
                  value={qCustomer}
                  onChange={(e) => setQCustomer(e.target.value)}
                  required
                />
              </label>
              <label className="erp-form-field">
                <span>Contact Person</span>
                <input
                  type="text"
                  className="erp-input"
                  value={qContact}
                  onChange={(e) => setQContact(e.target.value)}
                  required
                />
              </label>
              <label className="erp-form-field erp-form-field-full">
                <span>Items Summary</span>
                <input
                  type="text"
                  className="erp-input"
                  value={qItems}
                  onChange={(e) => setQItems(e.target.value)}
                  required
                />
              </label>
              <label className="erp-form-field erp-form-field-full">
                <span>Quoted Amount (BDT)</span>
                <input
                  type="number"
                  min={1000}
                  className="erp-input"
                  value={qAmount}
                  onChange={(e) => setQAmount(Number(e.target.value) || 1000)}
                  required
                />
              </label>
              <div
                className="erp-form-field-full"
                style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}
              >
                <button type="button" className="erp-btn" onClick={() => setCreateQuoteOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="erp-btn erp-btn-primary">
                  Save Quotation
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
