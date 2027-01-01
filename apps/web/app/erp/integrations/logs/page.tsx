'use client';

import Link from 'next/link';
import { type FormEvent, useState } from 'react';
import { ErpShell } from '../../erp-shell';
import '../../erp-advanced.css';
import '../../erp-stage4-org.css';

type DevTab = 'keys' | 'logs' | 'limits' | 'docs';

interface ApiKeyRecord {
  id: string;
  label: string;
  prefix: string;
  scope: string;
  created: string;
  status: 'Active' | 'Revoked';
}

interface WebhookDelivery {
  id: string;
  event: string;
  endpoint: string;
  code: number;
  latency: string;
  payload: string;
}

const INITIAL_KEYS: ApiKeyRecord[] = [
  {
    id: 'key_01',
    label: 'Production ERP Sync',
    prefix: 'nr_live_7f2b...8d1a',
    scope: 'orders:write, inventory:read',
    created: 'Nov 01, 2026',
    status: 'Active',
  },
  {
    id: 'key_02',
    label: 'POS Terminal Gateway',
    prefix: 'nr_live_4a9c...2e01',
    scope: 'pos:write, payments:read',
    created: 'Oct 15, 2026',
    status: 'Active',
  },
];

const INITIAL_LOGS: WebhookDelivery[] = [
  {
    id: 'dlv_801',
    event: 'payment.success',
    endpoint: 'https://app.abc.com/webhooks/payment',
    code: 200,
    latency: '142 ms',
    payload: '{"event":"payment.success","provider":"bkash","amountBdt":12450,"txId":"BK99201"}',
  },
  {
    id: 'dlv_802',
    event: 'invoice.created',
    endpoint: 'https://app.abc.com/webhooks/invoice',
    code: 502,
    latency: '1,210 ms',
    payload: '{"event":"invoice.created","invoiceId":"INV-2026-0891","vatPercent":15}',
  },
];

export default function IntegrationsLogsPage() {
  const [activeTab, setActiveTab] = useState<DevTab>('keys');
  const [keys, setKeys] = useState<ApiKeyRecord[]>(INITIAL_KEYS);
  const [logs, setLogs] = useState<WebhookDelivery[]>(INITIAL_LOGS);
  const [selectedLog, setSelectedLog] = useState<WebhookDelivery | null>(INITIAL_LOGS[0] ?? null);
  const [createKeyOpen, setCreateKeyOpen] = useState(false);
  const [newKeyLabel, setNewKeyLabel] = useState('');
  const [newKeyScope, setNewKeyScope] = useState('inventory:read, orders:read');

  function handleCreateKey(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!newKeyLabel.trim()) return;
    setKeys((prev) => [
      {
        id: `key_0${prev.length + 1}`,
        label: newKeyLabel.trim(),
        prefix: `nr_live_${Math.random().toString(16).slice(2, 6)}...9f4c`,
        scope: newKeyScope,
        created: 'Today',
        status: 'Active',
      },
      ...prev,
    ]);
    setNewKeyLabel('');
    setCreateKeyOpen(false);
  }

  function handleRetryWebhook(id: string) {
    setLogs((prev) =>
      prev.map((log) => (log.id === id ? { ...log, code: 200, latency: '118 ms' } : log)),
    );
  }

  return (
    <ErpShell searchPlaceholder="Search API keys, webhook logs, developer docs...">
      <div className="adv-page">
        <div className="adv-head">
          <div>
            <nav className="adv-breadcrumb" aria-label="Breadcrumb">
              <Link href="/erp/integrations">Integrations &amp; API</Link>
              <span aria-hidden="true">&gt;</span>
              <span>API Keys, Logs &amp; Docs</span>
            </nav>
            <h1 className="adv-title">Developer Console &amp; Webhook Logs</h1>
            <p className="adv-subtitle">
              Manage scoped API keys, inspect webhook delivery payloads, monitor rate limits, and
              browse REST endpoints.
            </p>
          </div>

          <div className="adv-head-actions">
            <button
              type="button"
              className="adv-btn-primary"
              onClick={() => setCreateKeyOpen(true)}
            >
              + Create API Key
            </button>
          </div>
        </div>

        <div className="adv-tabs-row" role="tablist" aria-label="Developer console sections">
          {(
            [
              ['keys', 'API Keys'],
              ['logs', 'Webhook Delivery Logs'],
              ['limits', 'API Usage & Rate Limits'],
              ['docs', 'Interactive Developer Docs'],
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

        {activeTab === 'keys' ? (
          <section className="adv-card">
            <h2 className="adv-card-title" style={{ marginBottom: 12 }}>
              Scoped API Keys ({keys.length})
            </h2>
            <div className="adv-table-wrap">
              <table className="adv-table">
                <thead>
                  <tr>
                    <th>Label</th>
                    <th>Key Prefix</th>
                    <th>Scopes</th>
                    <th>Created</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {keys.map((k) => (
                    <tr key={k.id}>
                      <td>
                        <strong>{k.label}</strong>
                      </td>
                      <td>
                        <code>{k.prefix}</code>
                      </td>
                      <td>{k.scope}</td>
                      <td>{k.created}</td>
                      <td>
                        <span className="adv-pill adv-pill-green">{k.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ) : null}

        {activeTab === 'logs' ? (
          <div className="adv-main-split">
            <section className="adv-card">
              <h2 className="adv-card-title" style={{ marginBottom: 12 }}>
                Recent Webhook Deliveries
              </h2>
              <div className="adv-table-wrap">
                <table className="adv-table">
                  <thead>
                    <tr>
                      <th>Delivery ID</th>
                      <th>Event</th>
                      <th>HTTP</th>
                      <th>Latency</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {logs.map((log) => (
                      <tr key={log.id}>
                        <td>
                          <button
                            type="button"
                            className="adv-row-btn"
                            onClick={() => setSelectedLog(log)}
                          >
                            {log.id}
                          </button>
                        </td>
                        <td>
                          <code>{log.event}</code>
                        </td>
                        <td>
                          <span
                            className={`adv-pill ${
                              log.code < 300 ? 'adv-pill-green' : 'adv-pill-red'
                            }`}
                          >
                            {log.code}
                          </span>
                        </td>
                        <td>{log.latency}</td>
                        <td>
                          {log.code >= 300 ? (
                            <button
                              type="button"
                              className="adv-task-move-btn"
                              onClick={() => handleRetryWebhook(log.id)}
                            >
                              Retry
                            </button>
                          ) : (
                            <span style={{ fontSize: 12, color: 'var(--erp-muted)' }}>
                              Delivered
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {selectedLog ? (
              <aside className="adv-card" aria-label="Webhook payload inspector">
                <h2 className="adv-card-title">Payload Inspector — {selectedLog.id}</h2>
                <p className="adv-card-sub" style={{ marginBottom: 10 }}>
                  {selectedLog.endpoint}
                </p>
                <pre className="s4-code-block">{selectedLog.payload}</pre>
              </aside>
            ) : null}
          </div>
        ) : null}

        {activeTab === 'limits' ? (
          <section className="adv-card">
            <h2 className="adv-card-title" style={{ marginBottom: 12 }}>
              API Usage &amp; Rate Limits
            </h2>
            <div className="adv-meta-grid">
              <div>
                <span className="adv-meta-label">30-Day Requests</span>
                <span className="adv-meta-val">124,560 / 500,000</span>
              </div>
              <div>
                <span className="adv-meta-label">Burst Rate Limit</span>
                <span className="adv-meta-val">120 req / sec</span>
              </div>
              <div>
                <span className="adv-meta-label">Avg Response Time</span>
                <span className="adv-meta-val">68 ms</span>
              </div>
              <div>
                <span className="adv-meta-label">4xx / 5xx Error Rate</span>
                <span className="adv-meta-val">0.04%</span>
              </div>
            </div>
          </section>
        ) : null}

        {activeTab === 'docs' ? (
          <section className="adv-card">
            <h2 className="adv-card-title">REST API Quickstart</h2>
            <p className="adv-card-sub" style={{ marginBottom: 10 }}>
              Authenticate requests using your Bearer API key in the Authorization header.
            </p>
            <pre className="s4-code-block">
              {`curl -X GET "https://api.nirvorerp.com/v1/sales/orders" \\
  -H "Authorization: Bearer nr_live_7f2b9c4e8d1a" \\
  -H "X-Tenant-Branch: head-office-dhaka"`}
            </pre>
          </section>
        ) : null}
      </div>

      {createKeyOpen ? (
        <div
          className="adv-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="key-modal-title"
        >
          <form className="adv-modal-card" onSubmit={handleCreateKey}>
            <h2 id="key-modal-title" className="adv-card-title">
              Create Scoped API Key
            </h2>
            <div className="adv-form-field">
              <label className="adv-form-label" htmlFor="key-label">
                Key Label
              </label>
              <input
                id="key-label"
                type="text"
                className="adv-form-input"
                placeholder="Shopify Bangladesh Connector"
                value={newKeyLabel}
                onChange={(e) => setNewKeyLabel(e.target.value)}
                required
              />
            </div>
            <div className="adv-form-field">
              <label className="adv-form-label" htmlFor="key-scope">
                Scopes
              </label>
              <input
                id="key-scope"
                type="text"
                className="adv-form-input"
                value={newKeyScope}
                onChange={(e) => setNewKeyScope(e.target.value)}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button
                type="button"
                className="adv-btn-secondary"
                onClick={() => setCreateKeyOpen(false)}
              >
                Cancel
              </button>
              <button type="submit" className="adv-btn-primary">
                Generate Key
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </ErpShell>
  );
}
