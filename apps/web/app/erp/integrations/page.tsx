'use client';

import Link from 'next/link';
import { type FormEvent, useMemo, useState } from 'react';
import { ErpShell } from '../erp-shell';
import '../erp-advanced.css';

interface IntegrationApp {
  id: string;
  name: string;
  category: string;
  description: string;
  connected: boolean;
  connectedOn: string;
  lastSync: string;
  badgeColor: string;
  initials: string;
}

interface WebhookItem {
  id: string;
  event: string;
  endpoint: string;
  status: 'Active';
}

const CATEGORIES = [
  'All Integrations',
  'Payments',
  'Accounting & Finance',
  'Communication',
  'Storage & Documents',
  'Productivity',
];

const INITIAL_APPS: IntegrationApp[] = [
  {
    id: 'bkash',
    name: 'bKash',
    category: 'Payments',
    description: 'Receive payments and reconcile automatically.',
    connected: true,
    connectedOn: 'Nov 10, 2026',
    lastSync: 'Nov 30, 2026, 10:24 AM',
    badgeColor: '#e2136e',
    initials: 'bK',
  },
  {
    id: 'nagad',
    name: 'Nagad',
    category: 'Payments',
    description: 'Receive payments and reconcile automatically.',
    connected: false,
    connectedOn: '—',
    lastSync: 'Not synced',
    badgeColor: '#f26522',
    initials: 'Ng',
  },
  {
    id: 'stripe',
    name: 'Stripe',
    category: 'Payments',
    description: 'Accept online payments and manage transactions.',
    connected: false,
    connectedOn: '—',
    lastSync: 'Not synced',
    badgeColor: '#635bff',
    initials: 'St',
  },
  {
    id: 'quickbooks',
    name: 'QuickBooks',
    category: 'Accounting & Finance',
    description: 'Sync accounts, invoices and financial data.',
    connected: false,
    connectedOn: '—',
    lastSync: 'Not synced',
    badgeColor: '#2ca01c',
    initials: 'QB',
  },
  {
    id: 'gdrive',
    name: 'Google Drive',
    category: 'Storage & Documents',
    description: 'Backup and share documents with your team.',
    connected: true,
    connectedOn: 'Oct 28, 2026',
    lastSync: 'Nov 30, 2026, 09:15 AM',
    badgeColor: '#0f9d58',
    initials: 'GD',
  },
  {
    id: 'slack',
    name: 'Slack',
    category: 'Communication',
    description: 'Get real-time notifications and updates in Slack.',
    connected: true,
    connectedOn: 'Oct 20, 2026',
    lastSync: 'Nov 29, 2026, 06:42 PM',
    badgeColor: '#4a154b',
    initials: 'SL',
  },
  {
    id: 'whatsapp',
    name: 'WhatsApp Business',
    category: 'Communication',
    description: 'Send automated order & invoice updates.',
    connected: true,
    connectedOn: 'Oct 12, 2026',
    lastSync: 'Nov 29, 2026, 02:17 PM',
    badgeColor: '#25d366',
    initials: 'WA',
  },
  {
    id: 'm365',
    name: 'Microsoft 365',
    category: 'Productivity',
    description: 'SSO sign-in, calendar sync and Excel exports.',
    connected: true,
    connectedOn: 'Oct 05, 2026',
    lastSync: 'Nov 28, 2026, 11:09 AM',
    badgeColor: '#0078d4',
    initials: 'M3',
  },
];

const INITIAL_WEBHOOKS: WebhookItem[] = [
  {
    id: 'wh1',
    event: 'invoice.created',
    endpoint: 'https://app.abc.com/webhooks/invoice',
    status: 'Active',
  },
  {
    id: 'wh2',
    event: 'payment.success',
    endpoint: 'https://app.abc.com/webhooks/payment',
    status: 'Active',
  },
  {
    id: 'wh3',
    event: 'purchase.order',
    endpoint: 'https://app.abc.com/webhooks/po',
    status: 'Active',
  },
];

export default function IntegrationsPage() {
  const [apps, setApps] = useState<IntegrationApp[]>(INITIAL_APPS);
  const [webhooks, setWebhooks] = useState<WebhookItem[]>(INITIAL_WEBHOOKS);
  const [activeCategory, setActiveCategory] = useState('All Integrations');
  const [searchQuery, setSearchQuery] = useState('');
  const [revealSecret, setRevealSecret] = useState(false);
  const [copyNotice, setCopyNotice] = useState('');
  const [webhookModalOpen, setWebhookModalOpen] = useState(false);
  const [newEvent, setNewEvent] = useState('sales.order.created');
  const [newEndpoint, setNewEndpoint] = useState('');

  const filteredApps = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return apps.filter((app) => {
      const matchesCat = activeCategory === 'All Integrations' || app.category === activeCategory;
      const matchesQuery =
        !q || app.name.toLowerCase().includes(q) || app.category.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [apps, activeCategory, searchQuery]);

  const connectedApps = apps.filter((app) => app.connected);

  function handleToggleConnect(appId: string) {
    setApps((prev) =>
      prev.map((app) => {
        if (app.id !== appId) return app;
        const nextConnected = !app.connected;
        return {
          ...app,
          connected: nextConnected,
          connectedOn: nextConnected ? 'Today' : '—',
          lastSync: nextConnected ? 'Just now' : 'Not synced',
        };
      }),
    );
  }

  function handleCopy(label: string, value: string) {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      void navigator.clipboard.writeText(value);
    }
    setCopyNotice(`${label} copied to clipboard.`);
  }

  function handleAddWebhook(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!newEndpoint.trim()) return;
    setWebhooks((prev) => [
      {
        id: `wh-${Date.now()}`,
        event: newEvent,
        endpoint: newEndpoint.trim(),
        status: 'Active',
      },
      ...prev,
    ]);
    setNewEndpoint('');
    setWebhookModalOpen(false);
  }

  return (
    <ErpShell
      searchPlaceholder="Search integration, API, webhook, payment..."
      onSearchChange={setSearchQuery}
    >
      <div className="adv-page">
        <div className="adv-head">
          <div>
            <nav className="adv-breadcrumb" aria-label="Breadcrumb">
              <Link href="/erp">Organization</Link>
              <span aria-hidden="true">&gt;</span>
              <span>Integrations &amp; API</span>
            </nav>
            <h1 className="adv-title">Integrations &amp; API</h1>
            <p className="adv-subtitle">
              Connect Nirvor ERP with your favorite tools, automate workflows and build with our
              API.
            </p>
          </div>
        </div>

        {/* 4 KPIs */}
        <section className="adv-kpi-grid" aria-label="Integrations KPIs">
          <div className="adv-kpi-card">
            <div className="adv-kpi-top">Connected Integrations</div>
            <div className="adv-kpi-value">{connectedApps.length}</div>
            <div className="adv-kpi-delta">Live sync active</div>
          </div>
          <div className="adv-kpi-card">
            <div className="adv-kpi-top">Available Integrations</div>
            <div className="adv-kpi-value">24</div>
            <div className="adv-kpi-delta">Marketplace ready</div>
          </div>
          <div className="adv-kpi-card">
            <div className="adv-kpi-top">Active Webhooks</div>
            <div className="adv-kpi-value">{webhooks.length}</div>
            <div className="adv-kpi-delta">99.98% delivery</div>
          </div>
          <div className="adv-kpi-card">
            <div className="adv-kpi-top">API Requests (30 Days)</div>
            <div className="adv-kpi-value">124,560</div>
            <div className="adv-kpi-delta">+18.4% growth</div>
          </div>
        </section>

        <div className="adv-main-split">
          <div className="adv-left-col">
            <section className="adv-card" aria-label="Integration marketplace">
              <div className="adv-card-head">
                <h2 className="adv-card-title">Integration Marketplace</h2>
                <span className="adv-pill adv-pill-neutral">{filteredApps.length} Shown</span>
              </div>

              <div className="adv-int-layout">
                <nav className="adv-cat-list" aria-label="Integration categories">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      className={`adv-cat-btn ${activeCategory === cat ? 'is-active' : ''}`}
                      onClick={() => setActiveCategory(cat)}
                    >
                      <span>{cat}</span>
                    </button>
                  ))}
                </nav>

                <div className="adv-market-grid">
                  {filteredApps.map((app) => (
                    <article key={app.id} className="adv-app-card">
                      <div>
                        <div className="adv-app-head">
                          <span
                            className="adv-app-badge"
                            style={{ background: app.badgeColor }}
                            aria-hidden="true"
                          >
                            {app.initials}
                          </span>
                          <div>
                            <h3 className="adv-card-title">{app.name}</h3>
                            <p className="adv-card-sub">{app.category}</p>
                          </div>
                        </div>
                        <p className="adv-card-sub" style={{ marginTop: 10 }}>
                          {app.description}
                        </p>
                      </div>

                      <button
                        type="button"
                        className={app.connected ? 'adv-btn-secondary' : 'adv-btn-primary'}
                        style={{ minHeight: 38 }}
                        onClick={() => handleToggleConnect(app.id)}
                      >
                        {app.connected ? 'Connected (Disconnect)' : '+ Connect'}
                      </button>
                    </article>
                  ))}
                </div>
              </div>
            </section>

            {/* Connected Integrations Table */}
            <section className="adv-card" aria-label="Connected integrations">
              <div className="adv-card-head">
                <h2 className="adv-card-title">Connected Integrations ({connectedApps.length})</h2>
              </div>
              <div className="adv-table-wrap">
                <table className="adv-table">
                  <thead>
                    <tr>
                      <th>Integration</th>
                      <th>Category</th>
                      <th>Connected On</th>
                      <th>Last Sync</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {connectedApps.map((app) => (
                      <tr key={app.id}>
                        <td>
                          <strong>{app.name}</strong>
                        </td>
                        <td>{app.category}</td>
                        <td>{app.connectedOn}</td>
                        <td>{app.lastSync}</td>
                        <td>
                          <span className="adv-pill adv-pill-green">Connected</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>

          {/* Right Column: API Credentials & Webhooks */}
          <aside className="adv-right-col" aria-label="API credentials and webhooks">
            <section className="adv-card">
              <div className="adv-card-head">
                <h2 className="adv-card-title">REST API Credentials</h2>
                <span className="adv-pill adv-pill-green">Active</span>
              </div>

              {copyNotice ? (
                <p
                  role="status"
                  style={{
                    fontSize: 12,
                    fontWeight: 700,
                    color: 'var(--erp-emerald-dark)',
                    margin: '0 0 10px',
                  }}
                >
                  {copyNotice}
                </p>
              ) : null}

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div>
                  <span className="adv-meta-label">Client ID</span>
                  <div className="adv-cred-box">
                    <span>nr_7f2b9c4e8d1a</span>
                    <button
                      type="button"
                      className="adv-task-move-btn"
                      onClick={() => handleCopy('Client ID', 'nr_7f2b9c4e8d1a')}
                    >
                      Copy
                    </button>
                  </div>
                </div>

                <div>
                  <span className="adv-meta-label">Client Secret</span>
                  <div className="adv-cred-box">
                    <span>
                      {revealSecret ? 'nr_sec_9a8f12c4e7b3091d' : '••••••••••••••••••••••'}
                    </span>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        type="button"
                        className="adv-task-move-btn"
                        onClick={() => setRevealSecret((prev) => !prev)}
                      >
                        {revealSecret ? 'Hide' : 'Reveal'}
                      </button>
                      <button
                        type="button"
                        className="adv-task-move-btn"
                        onClick={() => handleCopy('Client Secret', 'nr_sec_9a8f12c4e7b3091d')}
                      >
                        Copy
                      </button>
                    </div>
                  </div>
                </div>

                <div>
                  <span className="adv-meta-label">Base URL</span>
                  <div className="adv-cred-box">
                    <span>https://api.nirvorerp.com/v1</span>
                    <button
                      type="button"
                      className="adv-task-move-btn"
                      onClick={() => handleCopy('Base URL', 'https://api.nirvorerp.com/v1')}
                    >
                      Copy
                    </button>
                  </div>
                </div>
              </div>
            </section>

            <section className="adv-card">
              <div className="adv-card-head">
                <h2 className="adv-card-title">Webhooks</h2>
                <button
                  type="button"
                  className="adv-btn-primary"
                  style={{ minHeight: 36, padding: '6px 12px', fontSize: 12 }}
                  onClick={() => setWebhookModalOpen(true)}
                >
                  + Add Webhook
                </button>
              </div>
              <div className="adv-table-wrap">
                <table className="adv-table">
                  <thead>
                    <tr>
                      <th>Event</th>
                      <th>Endpoint</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {webhooks.map((wh) => (
                      <tr key={wh.id}>
                        <td>
                          <code>{wh.event}</code>
                        </td>
                        <td style={{ maxWidth: 130, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {wh.endpoint}
                        </td>
                        <td>
                          <span className="adv-pill adv-pill-green">{wh.status}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </aside>
        </div>
      </div>

      {webhookModalOpen ? (
        <div
          className="adv-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="new-wh-title"
        >
          <form className="adv-modal-card" onSubmit={handleAddWebhook}>
            <h2 id="new-wh-title" className="adv-card-title">
              Add Webhook Endpoint
            </h2>
            <div className="adv-form-field">
              <label className="adv-form-label" htmlFor="wh-event">
                Event Trigger
              </label>
              <select
                id="wh-event"
                className="adv-form-input"
                value={newEvent}
                onChange={(e) => setNewEvent(e.target.value)}
              >
                <option value="sales.order.created">sales.order.created</option>
                <option value="invoice.created">invoice.created</option>
                <option value="payment.success">payment.success</option>
                <option value="inventory.low_stock">inventory.low_stock</option>
              </select>
            </div>
            <div className="adv-form-field">
              <label className="adv-form-label" htmlFor="wh-endpoint">
                HTTPS Endpoint URL
              </label>
              <input
                id="wh-endpoint"
                type="url"
                className="adv-form-input"
                placeholder="https://app.company.com/webhooks/nirvor"
                value={newEndpoint}
                onChange={(e) => setNewEndpoint(e.target.value)}
                required
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button
                type="button"
                className="adv-btn-secondary"
                onClick={() => setWebhookModalOpen(false)}
              >
                Cancel
              </button>
              <button type="submit" className="adv-btn-primary">
                Save Webhook
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </ErpShell>
  );
}
