'use client';

import { type FormEvent, useMemo, useState } from 'react';
import type { HomeLanguage } from '../home/home-copy';
import {
  MobileAppBar,
  type ModalKind,
  SiteActionModal,
  SiteFooter,
  SiteHeader,
} from '../home/site-chrome';
import '../home/home.css';
import './support.css';

interface KnowledgeArticle {
  id: string;
  category: string;
  title: string;
  summary: string;
  readTime: string;
  steps: string[];
}

interface SupportTicket {
  id: string;
  subject: string;
  category: string;
  priority: 'High' | 'Medium' | 'Low';
  status: 'Open' | 'In Review' | 'Resolved';
  updatedAt: string;
  messages: { author: string; text: string; time: string }[];
}

const KB_CATEGORIES = [
  'All Topics',
  'Getting Started',
  'Sales & POS',
  'Accounting & VAT',
  'HR & Payroll',
  'Integrations & API',
];

const KB_ARTICLES: KnowledgeArticle[] = [
  {
    id: 'kb1',
    category: 'Getting Started',
    title: 'How to configure branches & fiscal year in Bangladesh',
    summary:
      'Set up Head Office Dhaka, Chattogram Branch, BDT currency, and July/January fiscal cycles.',
    readTime: '3 min read',
    steps: [
      'Open Organization Setup or Settings > Branches.',
      'Select Asia/Dhaka (GMT+06:00) and BDT – Bangladeshi Taka.',
      'Add each warehouse or retail branch and assign a branch manager.',
    ],
  },
  {
    id: 'kb2',
    category: 'Accounting & VAT',
    title: 'Generating Mushak-6.3 & 15% VAT reports',
    summary:
      'Configure tax rules on products and export monthly Bangladesh NBR-ready VAT summaries.',
    readTime: '4 min read',
    steps: [
      'Ensure products have VAT (15%) or Zero-rated tax groups assigned.',
      'Verify sales invoices and purchase bills in Accounting > Tax Ledger.',
      'Export the Mushak-6.3 summary from Document Center or Reports.',
    ],
  },
  {
    id: 'kb3',
    category: 'Sales & POS',
    title: 'Using Offline-Ready POS with bKash & Nagad',
    summary: 'Accept mobile wallet payments and sync stock automatically across branches.',
    readTime: '3 min read',
    steps: [
      'Connect bKash or Nagad in Organization > Integrations & API.',
      'Open Point of Sale (/erp/pos) and scan product barcodes.',
      'Select bKash/Nagad at checkout to record verified payment references.',
    ],
  },
  {
    id: 'kb4',
    category: 'HR & Payroll',
    title: 'Employee Self-Service (ESS) Leave & Payslips',
    summary: 'Empower staff to clock in, request leave, and download monthly BDT payslips.',
    readTime: '2 min read',
    steps: [
      'Share the /ess portal link with employees.',
      'Configure Annual, Sick, and Casual leave policies.',
      'Run monthly payroll to publish payslips directly to /ess.',
    ],
  },
];

const INITIAL_TICKETS: SupportTicket[] = [
  {
    id: 'TKT-2041',
    subject: 'bKash webhook retry configuration for Chattogram POS',
    category: 'Integrations & API',
    priority: 'High',
    status: 'In Review',
    updatedAt: 'Today, 10:15 AM',
    messages: [
      {
        author: 'Ahmed Rahman',
        text: 'We want to confirm automatic retry intervals for bKash payment.success webhooks.',
        time: '10:02 AM',
      },
      {
        author: 'Nirvor Support',
        text: 'Webhook retries run with exponential backoff (1m, 5m, 30m) and dead-letter logging.',
        time: '10:15 AM',
      },
    ],
  },
  {
    id: 'TKT-2038',
    subject: 'Adding custom Mushak-6.3 footer note on PDF invoices',
    category: 'Accounting & VAT',
    priority: 'Medium',
    status: 'Resolved',
    updatedAt: 'Yesterday',
    messages: [
      {
        author: 'Nusrat Jahan',
        text: 'Need to include BIN number in the invoice PDF footer.',
        time: 'Yesterday, 02:30 PM',
      },
    ],
  },
];

export default function SupportPage() {
  const [lang, setLang] = useState<HomeLanguage>('en');
  const [modalKind, setModalKind] = useState<ModalKind>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All Topics');
  const [selectedArticle, setSelectedArticle] = useState<KnowledgeArticle | null>(null);

  const [tickets, setTickets] = useState<SupportTicket[]>(INITIAL_TICKETS);
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [createTicketOpen, setCreateTicketOpen] = useState(false);

  // Create Ticket Form
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketCategory, setTicketCategory] = useState('Getting Started');
  const [ticketPriority, setTicketPriority] = useState<'High' | 'Medium' | 'Low'>('Medium');
  const [ticketDesc, setTicketDesc] = useState('');
  const [replyText, setReplyText] = useState('');

  const filteredArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return KB_ARTICLES.filter((art) => {
      const matchesCat = activeCategory === 'All Topics' || art.category === activeCategory;
      const matchesQuery =
        !q ||
        art.title.toLowerCase().includes(q) ||
        art.summary.toLowerCase().includes(q) ||
        art.category.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [searchQuery, activeCategory]);

  const selectedTicket = tickets.find((t) => t.id === selectedTicketId) ?? null;

  function handleCreateTicket(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!ticketSubject.trim()) return;
    const created: SupportTicket = {
      id: `TKT-${2042 + tickets.length}`,
      subject: ticketSubject.trim(),
      category: ticketCategory,
      priority: ticketPriority,
      status: 'Open',
      updatedAt: 'Just now',
      messages: [
        {
          author: 'You',
          text: ticketDesc.trim() || ticketSubject.trim(),
          time: 'Just now',
        },
      ],
    };
    setTickets((prev) => [created, ...prev]);
    setTicketSubject('');
    setTicketDesc('');
    setCreateTicketOpen(false);
    setSelectedTicketId(created.id);
  }

  function handleSendReply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedTicket || !replyText.trim()) return;
    setTickets((prev) =>
      prev.map((t) =>
        t.id === selectedTicket.id
          ? {
              ...t,
              updatedAt: 'Just now',
              messages: [
                ...t.messages,
                { author: 'You', text: replyText.trim(), time: 'Just now' },
              ],
            }
          : t,
      ),
    );
    setReplyText('');
  }

  return (
    <div className="home-root sup-root">
      <SiteHeader
        lang={lang}
        onToggleLanguage={() => setLang((prev) => (prev === 'en' ? 'bn' : 'en'))}
        onOpenModal={setModalKind}
      />

      <section className="sup-hero" aria-label="Help Center search">
        <div className="sup-hero-inner">
          <h1 className="sup-hero-title">Nirvor ERP Support &amp; Help Center</h1>
          <p className="sup-hero-sub">
            Search guides for Bangladesh VAT, POS, HR &amp; Payroll, or manage your support tickets.
          </p>
          <div className="sup-search-box">
            <input
              type="search"
              aria-label="Search Knowledge Base"
              className="sup-search-input"
              placeholder="Search articles (e.g., Mushak-6.3, bKash, Leave, Payroll)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <button
              type="button"
              className="sup-btn-primary"
              onClick={() => setCreateTicketOpen(true)}
            >
              + Create Support Ticket
            </button>
          </div>
        </div>
      </section>

      <main className="sup-main">
        {/* System Status */}
        <section className="sup-status-strip" aria-label="System status">
          <div className="sup-status-pill">
            <span>
              <span className="sup-status-dot" aria-hidden="true" />
              ERP Core API
            </span>
            <span>99.99%</span>
          </div>
          <div className="sup-status-pill">
            <span>
              <span className="sup-status-dot" aria-hidden="true" />
              bKash &amp; Nagad Gateway
            </span>
            <span>Operational</span>
          </div>
          <div className="sup-status-pill">
            <span>
              <span className="sup-status-dot" aria-hidden="true" />
              Bangladesh VAT Engine
            </span>
            <span>Operational</span>
          </div>
        </section>

        {/* Knowledge Base */}
        <section aria-label="Knowledge base">
          <div className="sup-card-head">
            <h2 className="sup-kb-title" style={{ fontSize: '1.25rem' }}>
              Knowledge Base
            </h2>
          </div>

          <div className="sup-cat-row" role="tablist" aria-label="Help categories">
            {KB_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={activeCategory === cat}
                className={`sup-cat-btn ${activeCategory === cat ? 'is-active' : ''}`}
                onClick={() => setActiveCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="sup-kb-grid" style={{ marginTop: 14 }}>
            {filteredArticles.map((art) => (
              <button
                key={art.id}
                type="button"
                className="sup-kb-card"
                onClick={() => setSelectedArticle(art)}
              >
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--sup-brand)' }}>
                  {art.category} &middot; {art.readTime}
                </span>
                <h3 className="sup-kb-title">{art.title}</h3>
                <p className="sup-kb-desc">{art.summary}</p>
              </button>
            ))}
          </div>
        </section>

        {/* Support Ticket Directory */}
        <section className="sup-card" aria-label="Support ticket directory">
          <div className="sup-card-head">
            <h2 className="sup-kb-title" style={{ fontSize: '1.15rem' }}>
              Support Ticket Directory ({tickets.length})
            </h2>
            <button
              type="button"
              className="sup-btn-primary"
              onClick={() => setCreateTicketOpen(true)}
            >
              + New Ticket
            </button>
          </div>

          <div className="sup-table-wrap">
            <table className="sup-table">
              <thead>
                <tr>
                  <th>Ticket ID</th>
                  <th>Subject</th>
                  <th>Category</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Updated</th>
                </tr>
              </thead>
              <tbody>
                {tickets.map((tkt) => (
                  <tr key={tkt.id}>
                    <td>
                      <button
                        type="button"
                        className="sup-btn-secondary"
                        style={{ minHeight: 34, padding: '4px 10px', fontSize: '0.78rem' }}
                        onClick={() => setSelectedTicketId(tkt.id)}
                      >
                        {tkt.id}
                      </button>
                    </td>
                    <td>
                      <strong>{tkt.subject}</strong>
                    </td>
                    <td>{tkt.category}</td>
                    <td>{tkt.priority}</td>
                    <td>{tkt.status}</td>
                    <td>{tkt.updatedAt}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      {/* Article Detail Modal */}
      {selectedArticle ? (
        <div
          className="sup-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="kb-modal-title"
        >
          <div className="sup-modal-card">
            <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--sup-brand)' }}>
              {selectedArticle.category} &middot; {selectedArticle.readTime}
            </span>
            <h2 id="kb-modal-title" className="sup-kb-title" style={{ fontSize: '1.2rem' }}>
              {selectedArticle.title}
            </h2>
            <p className="sup-kb-desc">{selectedArticle.summary}</p>
            <ol
              style={{ margin: 0, paddingLeft: 18, display: 'grid', gap: 6, fontSize: '0.88rem' }}
            >
              {selectedArticle.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
            <button
              type="button"
              className="sup-btn-primary"
              onClick={() => setSelectedArticle(null)}
            >
              Close Article
            </button>
          </div>
        </div>
      ) : null}

      {/* Create Ticket Modal */}
      {createTicketOpen ? (
        <div
          className="sup-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="tkt-create-title"
        >
          <form className="sup-modal-card" onSubmit={handleCreateTicket}>
            <h2 id="tkt-create-title" className="sup-kb-title" style={{ fontSize: '1.2rem' }}>
              Create Support Ticket
            </h2>
            <div className="sup-field">
              <label htmlFor="tkt-subject" style={{ fontSize: '0.82rem', fontWeight: 700 }}>
                Subject
              </label>
              <input
                id="tkt-subject"
                type="text"
                className="sup-input"
                placeholder="Describe your issue briefly"
                value={ticketSubject}
                onChange={(e) => setTicketSubject(e.target.value)}
                required
              />
            </div>
            <div className="sup-field">
              <label htmlFor="tkt-cat" style={{ fontSize: '0.82rem', fontWeight: 700 }}>
                Category
              </label>
              <select
                id="tkt-cat"
                className="sup-input"
                value={ticketCategory}
                onChange={(e) => setTicketCategory(e.target.value)}
              >
                <option value="Getting Started">Getting Started</option>
                <option value="Sales & POS">Sales &amp; POS</option>
                <option value="Accounting & VAT">Accounting &amp; VAT</option>
                <option value="Integrations & API">Integrations &amp; API</option>
              </select>
            </div>
            <div className="sup-field">
              <label htmlFor="tkt-priority" style={{ fontSize: '0.82rem', fontWeight: 700 }}>
                Priority
              </label>
              <select
                id="tkt-priority"
                className="sup-input"
                value={ticketPriority}
                onChange={(e) => setTicketPriority(e.target.value as 'High' | 'Medium' | 'Low')}
              >
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>
            <div className="sup-field">
              <label htmlFor="tkt-desc" style={{ fontSize: '0.82rem', fontWeight: 700 }}>
                Details
              </label>
              <textarea
                id="tkt-desc"
                rows={3}
                className="sup-input"
                style={{ minHeight: 84 }}
                placeholder="Steps to reproduce or workspace details..."
                value={ticketDesc}
                onChange={(e) => setTicketDesc(e.target.value)}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button
                type="button"
                className="sup-btn-secondary"
                onClick={() => setCreateTicketOpen(false)}
              >
                Cancel
              </button>
              <button type="submit" className="sup-btn-primary">
                Submit Ticket
              </button>
            </div>
          </form>
        </div>
      ) : null}

      {/* Ticket Details Modal */}
      {selectedTicket ? (
        <div
          className="sup-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="tkt-detail-title"
        >
          <div className="sup-modal-card">
            <h2 id="tkt-detail-title" className="sup-kb-title" style={{ fontSize: '1.15rem' }}>
              {selectedTicket.id}: {selectedTicket.subject}
            </h2>
            <div style={{ display: 'grid', gap: 8, maxHeight: 220, overflowY: 'auto' }}>
              {selectedTicket.messages.map((msg) => (
                <div
                  key={`${msg.author}-${msg.time}-${msg.text.slice(0, 12)}`}
                  style={{
                    padding: 10,
                    borderRadius: 10,
                    background: '#f4f8f7',
                    fontSize: '0.84rem',
                  }}
                >
                  <strong>{msg.author}</strong>{' '}
                  <span style={{ fontSize: '0.75rem', color: 'var(--sup-muted)' }}>{msg.time}</span>
                  <div style={{ marginTop: 4 }}>{msg.text}</div>
                </div>
              ))}
            </div>
            <form onSubmit={handleSendReply} style={{ display: 'flex', gap: 8 }}>
              <input
                type="text"
                aria-label="Reply to ticket"
                className="sup-input"
                style={{ flex: 1 }}
                placeholder="Write a reply..."
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
              />
              <button type="submit" className="sup-btn-primary">
                Send
              </button>
            </form>
            <button
              type="button"
              className="sup-btn-secondary"
              onClick={() => setSelectedTicketId(null)}
            >
              Close
            </button>
          </div>
        </div>
      ) : null}

      <SiteFooter lang={lang} />
      <MobileAppBar lang={lang} onOpenModal={setModalKind} />
      <SiteActionModal lang={lang} modalKind={modalKind} onClose={() => setModalKind(null)} />
    </div>
  );
}
