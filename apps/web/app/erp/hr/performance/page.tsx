'use client';

import Link from 'next/link';
import { type FormEvent, useState } from 'react';
import { ErpShell } from '../../erp-shell';
import '../../erp.css';
import '../../erp-modules.css';
import '../../erp-stage2-fin.css';
import '../../erp-stage4-core.css';

interface ReviewItem {
  id: string;
  employee: string;
  department: string;
  cycle: string;
  score: string;
  rating: 'Exceeds' | 'Meets' | 'In Review';
  reviewer: string;
  notes: string;
}

interface Announcement {
  id: string;
  title: string;
  date: string;
  audience: string;
  summary: string;
}

const REVIEWS: ReviewItem[] = [
  {
    id: 'REV-2026-01',
    employee: 'Tanvir Hasan',
    department: 'Management',
    cycle: 'H2 2026 Appraisal',
    score: '4.8 / 5.0',
    rating: 'Exceeds',
    reviewer: 'Board Committee',
    notes: 'Led 18.7% YoY revenue expansion and Dhaka-Chattogram warehouse sync.',
  },
  {
    id: 'REV-2026-02',
    employee: 'Nusrat Jahan',
    department: 'HR & Admin',
    cycle: 'H2 2026 Appraisal',
    score: '4.6 / 5.0',
    rating: 'Exceeds',
    reviewer: 'Tanvir Hasan',
    notes: 'Zero-delay payroll cycles and 94% onboarding satisfaction.',
  },
  {
    id: 'REV-2026-03',
    employee: 'Arif Hossain',
    department: 'Inventory',
    cycle: 'H2 2026 Appraisal',
    score: '4.2 / 5.0',
    rating: 'Meets',
    reviewer: 'Tanvir Hasan',
    notes: 'Reduced stockout incidents by 40% across regional hubs.',
  },
];

const TRAINING_MATRIX = [
  {
    program: 'Bangladesh VAT (Mushak-9.1) Compliance',
    enrolled: 24,
    completed: 22,
    pct: 92,
  },
  {
    program: 'ERP Security & Phishing Defense',
    enrolled: 248,
    completed: 230,
    pct: 93,
  },
  {
    program: 'Warehouse Barcode & FIFO Operations',
    enrolled: 42,
    completed: 36,
    pct: 86,
  },
];

const CONTRACTS_TRANSFERS = [
  {
    emp: 'Sharmin Akter',
    event: 'Branch Transfer → Chattogram Flagship',
    effective: 'Dec 01, 2026',
    type: 'Transfer',
  },
  {
    emp: 'Mithila Roy',
    event: 'Permanent Contract Confirmation',
    effective: 'Nov 15, 2026',
    type: 'Contract',
  },
  {
    emp: 'Jahid Ahmed',
    event: 'Annual Contract Renewal (IT Support)',
    effective: 'Jan 01, 2027',
    type: 'Renewal',
  },
];

const INITIAL_ANNOUNCEMENTS: Announcement[] = [
  {
    id: 'ANN-01',
    title: 'Victory Day Holiday Schedule (Dec 16)',
    date: 'Nov 29, 2026',
    audience: 'All Employees',
    summary: 'Head Office and all regional branches will remain closed on December 16, 2026.',
  },
  {
    id: 'ANN-02',
    title: 'H2 2026 Performance Review Window Open',
    date: 'Nov 25, 2026',
    audience: 'Department Managers',
    summary: 'Please submit final appraisal scores and training nominations by December 15.',
  },
];

export default function HrPerformancePage() {
  const [activeTab, setActiveTab] = useState<
    'reviews' | 'training' | 'contracts' | 'announcements'
  >('reviews');
  const [selectedReviewId, setSelectedReviewId] = useState<string>('REV-2026-01');
  const [announcements, setAnnouncements] = useState<Announcement[]>(INITIAL_ANNOUNCEMENTS);
  const [showAnnModal, setShowAnnModal] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  const [annTitle, setAnnTitle] = useState('');
  const [annAudience, setAnnAudience] = useState('All Employees');
  const [annSummary, setAnnSummary] = useState('');

  const selectedReview = REVIEWS.find((r) => r.id === selectedReviewId) ?? REVIEWS[0];

  const handlePostAnnouncement = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!annTitle.trim()) return;
    const created: Announcement = {
      id: `ANN-0${announcements.length + 1}`,
      title: annTitle.trim(),
      date: 'Dec 01, 2026',
      audience: annAudience,
      summary: annSummary.trim() || 'Posted by HR & Admin.',
    };
    setAnnouncements((prev) => [created, ...prev]);
    setAnnTitle('');
    setAnnSummary('');
    setShowAnnModal(false);
    setToastMsg(`Published announcement "${created.title}".`);
  };

  return (
    <ErpShell searchPlaceholder="Search performance review, training, contract, or announcement...">
      <nav className="erp-breadcrumb" aria-label="Breadcrumb">
        <Link href="/erp/hr">HR &amp; Payroll</Link>
        <span aria-hidden="true">&gt;</span>
        <span>Performance, Training &amp; Contracts</span>
      </nav>

      <header className="erp-page-head">
        <div>
          <h1 className="erp-page-title">HR Performance, Training &amp; Contracts</h1>
          <p className="erp-page-sub">
            Run appraisal cycles, track skill certifications, manage transfers, and post
            announcements.
          </p>
        </div>
        <div className="erp-page-actions">
          <button
            type="button"
            className="erp-btn erp-btn-primary"
            onClick={() => setShowAnnModal(true)}
          >
            + Post Announcement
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

      <div className="erp-subtabs" role="tablist" aria-label="HR performance sections">
        {(
          [
            { id: 'reviews', label: 'Performance Review Cycles' },
            { id: 'training', label: 'Training & Skills Matrix' },
            { id: 'contracts', label: 'Contracts & Transfers' },
            { id: 'announcements', label: 'HR Announcements' },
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

      {activeTab === 'reviews' && (
        <div className="erp-s4-grid-main">
          <div className="erp-card">
            <div className="erp-card-head">
              <h2 className="erp-card-title">H2 2026 Performance Appraisals</h2>
            </div>
            <div className="erp-table-wrap">
              <table className="erp-table">
                <thead>
                  <tr>
                    <th scope="col">Review ID</th>
                    <th scope="col">Employee</th>
                    <th scope="col">Department</th>
                    <th scope="col">Score</th>
                    <th scope="col">Rating</th>
                  </tr>
                </thead>
                <tbody>
                  {REVIEWS.map((rev) => (
                    <tr
                      key={rev.id}
                      className={selectedReview?.id === rev.id ? 'erp-table-row-selected' : ''}
                    >
                      <td>
                        <button
                          type="button"
                          className="erp-row-trigger"
                          onClick={() => setSelectedReviewId(rev.id)}
                        >
                          {rev.id}
                        </button>
                      </td>
                      <td>
                        <strong>{rev.employee}</strong>
                      </td>
                      <td>{rev.department}</td>
                      <td>
                        <span className="erp-s4-score-pill">{rev.score}</span>
                      </td>
                      <td>
                        <span className="erp-badge erp-badge-success">{rev.rating}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {selectedReview && (
            <aside className="erp-drawer-panel erp-s2-drawer-enter">
              <div className="erp-card-head">
                <div>
                  <h2 className="erp-card-title">{selectedReview.employee}</h2>
                  <p className="erp-page-sub">{selectedReview.cycle}</p>
                </div>
                <span className="erp-s4-score-pill">{selectedReview.score}</span>
              </div>
              <div className="erp-kv-list">
                <div className="erp-kv-row">
                  <span>Department</span>
                  <strong>{selectedReview.department}</strong>
                </div>
                <div className="erp-kv-row">
                  <span>Reviewer</span>
                  <strong>{selectedReview.reviewer}</strong>
                </div>
                <div className="erp-kv-row">
                  <span>Final Rating</span>
                  <strong>{selectedReview.rating}</strong>
                </div>
              </div>
              <div className="erp-payslip-sheet" style={{ marginTop: 14 }}>
                <strong style={{ fontSize: 12.5 }}>Manager Evaluation Notes</strong>
                <span className="erp-list-sub">{selectedReview.notes}</span>
              </div>
            </aside>
          )}
        </div>
      )}

      {activeTab === 'training' && (
        <div className="erp-card">
          <div className="erp-card-head">
            <h2 className="erp-card-title">Training &amp; Skills Completion Matrix</h2>
          </div>
          <div className="erp-list-stack">
            {TRAINING_MATRIX.map((t) => (
              <div key={t.program} className="erp-list-row">
                <div>
                  <div className="erp-list-title">{t.program}</div>
                  <div className="erp-list-sub">
                    {t.completed} of {t.enrolled} employees completed
                  </div>
                </div>
                <div className="erp-progress-cell">
                  <span className="erp-progress-label">{t.pct}%</span>
                  <div className="erp-progress-track">
                    <div className="erp-progress-fill" style={{ width: `${t.pct}%` }} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'contracts' && (
        <div className="erp-card">
          <div className="erp-card-head">
            <h2 className="erp-card-title">Employment Contracts &amp; Branch Transfers</h2>
          </div>
          <div className="erp-list-stack">
            {CONTRACTS_TRANSFERS.map((c) => (
              <div key={`${c.emp}-${c.event}`} className="erp-list-row">
                <div>
                  <div className="erp-list-title">
                    {c.emp} — {c.event}
                  </div>
                  <div className="erp-list-sub">Effective: {c.effective}</div>
                </div>
                <span className="erp-badge erp-badge-info">{c.type}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'announcements' && (
        <div className="erp-s4-two-col">
          {announcements.map((a) => (
            <div key={a.id} className="erp-s4-metric-card">
              <div className="erp-kv-row">
                <strong>{a.title}</strong>
                <span className="erp-badge erp-badge-success">{a.audience}</span>
              </div>
              <p className="erp-page-sub" style={{ margin: 0 }}>
                {a.summary}
              </p>
              <div className="erp-list-sub">Posted: {a.date}</div>
            </div>
          ))}
        </div>
      )}

      {showAnnModal && (
        <div
          className="erp-modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ann-modal-title"
        >
          <button
            type="button"
            className="erp-modal-scrim"
            aria-label="Close modal"
            onClick={() => setShowAnnModal(false)}
          />
          <form className="erp-modal-box" onSubmit={handlePostAnnouncement}>
            <div className="erp-modal-head">
              <h2 id="ann-modal-title">Post HR Announcement</h2>
              <button
                type="button"
                className="erp-btn erp-btn-sm"
                onClick={() => setShowAnnModal(false)}
              >
                Close
              </button>
            </div>
            <div className="erp-form-grid">
              <label className="erp-form-field">
                <span>Title</span>
                <input
                  type="text"
                  required
                  value={annTitle}
                  onChange={(e) => setAnnTitle(e.target.value)}
                  placeholder="e.g., Annual Townhall Meeting"
                />
              </label>
              <label className="erp-form-field">
                <span>Target Audience</span>
                <select value={annAudience} onChange={(e) => setAnnAudience(e.target.value)}>
                  <option value="All Employees">All Employees</option>
                  <option value="Department Managers">Department Managers</option>
                  <option value="Dhaka Head Office">Dhaka Head Office</option>
                </select>
              </label>
              <label className="erp-form-field">
                <span>Message</span>
                <input
                  type="text"
                  value={annSummary}
                  onChange={(e) => setAnnSummary(e.target.value)}
                  placeholder="Brief details for staff..."
                />
              </label>
            </div>
            <div className="erp-page-actions">
              <button type="submit" className="erp-btn erp-btn-primary">
                Publish Announcement
              </button>
              <button type="button" className="erp-btn" onClick={() => setShowAnnModal(false)}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </ErpShell>
  );
}
