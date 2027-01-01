'use client';

import Link from 'next/link';
import { type FormEvent, useState } from 'react';
import { ErpShell } from '../../erp-shell';
import '../../erp-advanced.css';
import '../../erp-stage4-org.css';

type InboxTab = 'inbox' | 'directory' | 'catalog' | 'retry';

interface ApprovalItem {
  id: string;
  title: string;
  requester: string;
  amountBdt: string;
  submittedAt: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  comment: string;
}

interface FailedRun {
  id: string;
  workflow: string;
  error: string;
  failedAt: string;
  retried: boolean;
}

const INITIAL_APPROVALS: ApprovalItem[] = [
  {
    id: 'APR-701',
    title: 'PO-2026-0178 — Bengal Steel Mills',
    requester: 'Rifat Karim',
    amountBdt: 'BDT 1,45,000',
    submittedAt: 'Today, 10:24 AM',
    status: 'Pending',
    comment: 'Raw material restock for Gazipur Line A.',
  },
  {
    id: 'APR-702',
    title: 'Leave Request — 3 Days Annual Leave',
    requester: 'Tanvir Hasan',
    amountBdt: '—',
    submittedAt: 'Yesterday, 03:10 PM',
    status: 'Pending',
    comment: 'Handover completed with Nusrat.',
  },
];

const INITIAL_FAILED: FailedRun[] = [
  {
    id: 'RUN-9941',
    workflow: 'Supplier Webhook Dispatch',
    error: 'HTTP 504 Gateway Timeout from supplier endpoint',
    failedAt: 'Nov 30, 09:12 AM',
    retried: false,
  },
  {
    id: 'RUN-9938',
    workflow: 'bKash Settlement Sync',
    error: 'Rate limit exceeded (429), queued for backoff',
    failedAt: 'Nov 29, 06:40 PM',
    retried: false,
  },
];

export default function WorkflowsInboxPage() {
  const [activeTab, setActiveTab] = useState<InboxTab>('inbox');
  const [approvals, setApprovals] = useState<ApprovalItem[]>(INITIAL_APPROVALS);
  const [selectedId, setSelectedId] = useState<string>(INITIAL_APPROVALS[0]?.id ?? '');
  const [commentInput, setCommentInput] = useState('');
  const [failedRuns, setFailedRuns] = useState<FailedRun[]>(INITIAL_FAILED);

  const selected = approvals.find((a) => a.id === selectedId) ?? approvals[0];

  function handleDecision(event: FormEvent<HTMLFormElement>, decision: 'Approved' | 'Rejected') {
    event.preventDefault();
    if (!selected) return;
    setApprovals((prev) =>
      prev.map((a) =>
        a.id === selected.id
          ? {
              ...a,
              status: decision,
              comment: commentInput.trim() || a.comment,
            }
          : a,
      ),
    );
    setCommentInput('');
  }

  function handleRetryRun(runId: string) {
    setFailedRuns((prev) => prev.map((r) => (r.id === runId ? { ...r, retried: true } : r)));
  }

  return (
    <ErpShell searchPlaceholder="Search approvals, workflows, retry queue...">
      <div className="adv-page">
        <div className="adv-head">
          <div>
            <nav className="adv-breadcrumb" aria-label="Breadcrumb">
              <Link href="/erp/workflows">Workflows</Link>
              <span aria-hidden="true">&gt;</span>
              <span>Approval Inbox &amp; Retry Queue</span>
            </nav>
            <h1 className="adv-title">Approval Inbox &amp; Execution Operations</h1>
            <p className="adv-subtitle">
              Review pending approvals, browse trigger/action catalogs, and retry failed runs.
            </p>
          </div>
        </div>

        <div className="adv-tabs-row" role="tablist" aria-label="Workflow operations">
          {(
            [
              [
                'inbox',
                `Approval Inbox (${approvals.filter((a) => a.status === 'Pending').length})`,
              ],
              ['directory', 'Workflow Directory'],
              ['catalog', 'Trigger & Action Catalogs'],
              ['retry', `Retry Queue (${failedRuns.filter((r) => !r.retried).length})`],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={activeTab === id}
              className={`adv-tab-btn ${activeTab === id ? 'is-active' : ''}`}
              onClick={() => setActiveTab(id)}
            >
              {label}
            </button>
          ))}
        </div>

        {activeTab === 'inbox' ? (
          <div className="adv-main-split">
            <section className="adv-card">
              <h2 className="adv-card-title" style={{ marginBottom: 12 }}>
                Pending &amp; Recent Approvals
              </h2>
              <div className="adv-table-wrap">
                <table className="adv-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Request</th>
                      <th>Requester</th>
                      <th>Amount</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {approvals.map((item) => (
                      <tr key={item.id}>
                        <td>
                          <button
                            type="button"
                            className="adv-row-btn"
                            onClick={() => setSelectedId(item.id)}
                          >
                            {item.id}
                          </button>
                        </td>
                        <td>{item.title}</td>
                        <td>{item.requester}</td>
                        <td>{item.amountBdt}</td>
                        <td>
                          <span
                            className={`adv-pill ${
                              item.status === 'Approved'
                                ? 'adv-pill-green'
                                : item.status === 'Rejected'
                                  ? 'adv-pill-red'
                                  : 'adv-pill-amber'
                            }`}
                          >
                            {item.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {selected ? (
              <aside className="adv-card" aria-label="Approval decision drawer">
                <div className="adv-card-head">
                  <span className="adv-pill adv-pill-neutral">{selected.id}</span>
                  <span className="adv-pill adv-pill-amber">{selected.status}</span>
                </div>
                <h2 className="adv-card-title">{selected.title}</h2>
                <p className="adv-card-sub" style={{ marginTop: 6 }}>
                  Requested by <strong>{selected.requester}</strong> &middot; {selected.submittedAt}
                </p>
                <p style={{ fontSize: 13, marginTop: 10 }}>{selected.comment}</p>

                <form
                  onSubmit={(e) => handleDecision(e, 'Approved')}
                  style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 14 }}
                >
                  <div className="adv-form-field">
                    <label className="adv-form-label" htmlFor="apr-comment">
                      Decision Note
                    </label>
                    <input
                      id="apr-comment"
                      type="text"
                      className="adv-form-input"
                      placeholder="Optional approval or rejection note..."
                      value={commentInput}
                      onChange={(e) => setCommentInput(e.target.value)}
                    />
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button type="submit" className="adv-btn-primary" style={{ flex: 1 }}>
                      Approve
                    </button>
                    <button
                      type="button"
                      className="adv-btn-secondary"
                      style={{ flex: 1 }}
                      onClick={(e) =>
                        handleDecision(e as unknown as FormEvent<HTMLFormElement>, 'Rejected')
                      }
                    >
                      Reject
                    </button>
                  </div>
                </form>
              </aside>
            ) : null}
          </div>
        ) : null}

        {activeTab === 'directory' ? (
          <section className="adv-card">
            <h2 className="adv-card-title" style={{ marginBottom: 12 }}>
              Active Workflows Directory
            </h2>
            <div className="adv-table-wrap">
              <table className="adv-table">
                <thead>
                  <tr>
                    <th>Workflow</th>
                    <th>Trigger</th>
                    <th>Version</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Purchase Order Approval</td>
                    <td>PO Created (&ge; BDT 50,000)</td>
                    <td>v1.2</td>
                    <td>
                      <span className="adv-pill adv-pill-green">Active</span>
                    </td>
                  </tr>
                  <tr>
                    <td>Leave Request Approval</td>
                    <td>ESS Leave Submitted</td>
                    <td>v1.0</td>
                    <td>
                      <span className="adv-pill adv-pill-green">Active</span>
                    </td>
                  </tr>
                  <tr>
                    <td>Low Stock Reorder Alert</td>
                    <td>Inventory Below Reorder Point</td>
                    <td>v2.1</td>
                    <td>
                      <span className="adv-pill adv-pill-green">Active</span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
        ) : null}

        {activeTab === 'catalog' ? (
          <section className="s4-catalog-grid">
            <article className="s4-catalog-card">
              <span className="adv-pill adv-pill-green">Trigger</span>
              <h2 className="adv-card-title">Document Created / Updated</h2>
              <p className="adv-card-sub">Sales Order, Purchase Order, Invoice, Work Order.</p>
            </article>
            <article className="s4-catalog-card">
              <span className="adv-pill adv-pill-blue">Action</span>
              <h2 className="adv-card-title">Send Slack / WhatsApp / Email</h2>
              <p className="adv-card-sub">
                Notify approvers, suppliers, or customers automatically.
              </p>
            </article>
            <article className="s4-catalog-card">
              <span className="adv-pill adv-pill-amber">Condition</span>
              <h2 className="adv-card-title">Numeric &amp; Role Branching</h2>
              <p className="adv-card-sub">Route by BDT amount, branch, or department head.</p>
            </article>
          </section>
        ) : null}

        {activeTab === 'retry' ? (
          <section className="adv-card">
            <h2 className="adv-card-title" style={{ marginBottom: 12 }}>
              Failed Execution Retry Queue
            </h2>
            <div className="adv-table-wrap">
              <table className="adv-table">
                <thead>
                  <tr>
                    <th>Run ID</th>
                    <th>Workflow</th>
                    <th>Error</th>
                    <th>Failed At</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {failedRuns.map((run) => (
                    <tr key={run.id}>
                      <td>
                        <strong>{run.id}</strong>
                      </td>
                      <td>{run.workflow}</td>
                      <td>{run.error}</td>
                      <td>{run.failedAt}</td>
                      <td>
                        {run.retried ? (
                          <span className="adv-pill adv-pill-green">Queued for Retry</span>
                        ) : (
                          <button
                            type="button"
                            className="adv-task-move-btn"
                            onClick={() => handleRetryRun(run.id)}
                          >
                            Retry Now
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ) : null}
      </div>
    </ErpShell>
  );
}
