'use client';

import Link from 'next/link';
import { type FormEvent, useState } from 'react';
import { ErpShell } from '../../erp-shell';
import '../../erp-advanced.css';
import '../../erp-stage5-ops.css';

type CustomizeTab = 'widgets' | 'saved' | 'drilldown' | 'preferences';

interface WidgetConfig {
  id: string;
  name: string;
  category: string;
  metric: string;
  enabled: boolean;
}

const INITIAL_WIDGETS: WidgetConfig[] = [
  {
    id: 'w1',
    name: 'Total Sales & VAT',
    category: 'Finance',
    metric: 'BDT 12,46,000',
    enabled: true,
  },
  {
    id: 'w2',
    name: 'Inventory Low Stock',
    category: 'Inventory',
    metric: '28 SKUs',
    enabled: true,
  },
  {
    id: 'w3',
    name: 'Pending Approvals',
    category: 'Workflows',
    metric: '4 Requests',
    enabled: true,
  },
  {
    id: 'w4',
    name: 'bKash & Nagad Settlement',
    category: 'E-commerce',
    metric: 'BDT 3,24,500',
    enabled: false,
  },
  {
    id: 'w5',
    name: 'Production Plan vs Actual',
    category: 'Manufacturing',
    metric: '96.4%',
    enabled: true,
  },
  {
    id: 'w6',
    name: 'Project Billable Hours',
    category: 'Projects',
    metric: '142.5 hrs',
    enabled: false,
  },
];

const SAVED_VIEWS = [
  {
    id: 'v1',
    name: 'Executive Daily Overview',
    owner: 'Ahmed Rahman',
    widgets: 4,
    defaultView: true,
  },
  {
    id: 'v2',
    name: 'Finance & NBR VAT Close',
    owner: 'Nusrat Jahan',
    widgets: 5,
    defaultView: false,
  },
  {
    id: 'v3',
    name: 'Gazipur Factory Floor',
    owner: 'Tanvir Hasan',
    widgets: 3,
    defaultView: false,
  },
];

export default function DashboardCustomizePage() {
  const [activeTab, setActiveTab] = useState<CustomizeTab>('widgets');
  const [widgets, setWidgets] = useState<WidgetConfig[]>(INITIAL_WIDGETS);
  const [activeViewId, setActiveViewId] = useState('v1');
  const [refreshInterval, setRefreshInterval] = useState('Every 5 minutes');
  const [defaultBranch, setDefaultBranch] = useState('Head Office, Dhaka');
  const [savedNotice, setSavedNotice] = useState('');

  const enabledWidgets = widgets.filter((w) => w.enabled);

  function handleToggleWidget(id: string) {
    setWidgets((prev) => prev.map((w) => (w.id === id ? { ...w, enabled: !w.enabled } : w)));
  }

  function handleSavePrefs(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSavedNotice(`Saved personal dashboard preferences (${defaultBranch}, ${refreshInterval}).`);
  }

  return (
    <ErpShell searchPlaceholder="Search dashboard widgets, saved views, KPIs...">
      <div className="adv-page">
        <div className="adv-head">
          <div>
            <nav className="adv-breadcrumb" aria-label="Breadcrumb">
              <Link href="/erp">Dashboard</Link>
              <span aria-hidden="true">&gt;</span>
              <span>Customize Workspace</span>
            </nav>
            <h1 className="adv-title">Dashboard Customization &amp; KPIs</h1>
            <p className="adv-subtitle">
              Configure your widget library, switch saved executive views, and inspect KPI
              drilldowns.
            </p>
          </div>
        </div>

        {savedNotice ? (
          <div
            className="adv-card"
            role="status"
            style={{ background: '#eef9f4', borderColor: '#bfe3d2', padding: '10px 14px' }}
          >
            <strong>{savedNotice}</strong>
          </div>
        ) : null}

        <div className="adv-tabs-row" role="tablist" aria-label="Dashboard customization sections">
          {(
            [
              ['widgets', `Widget Library (${enabledWidgets.length} active)`],
              ['saved', 'Saved Dashboards'],
              ['drilldown', 'KPI Drilldown Inspector'],
              ['preferences', 'Personal Preferences'],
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

        {activeTab === 'widgets' ? (
          <div className="adv-main-split">
            <section className="adv-card">
              <h2 className="adv-card-title" style={{ marginBottom: 12 }}>
                Toggle Dashboard Widgets
              </h2>
              <ul className="adv-check-list">
                {widgets.map((w) => (
                  <li key={w.id}>
                    <button
                      type="button"
                      className="adv-check-btn"
                      onClick={() => handleToggleWidget(w.id)}
                    >
                      <span>
                        {w.name}{' '}
                        <span style={{ fontSize: 12, color: 'var(--erp-muted)' }}>
                          ({w.category})
                        </span>
                      </span>
                      <span
                        className={`adv-pill ${w.enabled ? 'adv-pill-green' : 'adv-pill-neutral'}`}
                      >
                        {w.enabled ? 'Enabled' : 'Hidden'}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>

            <aside className="adv-card" aria-label="Live layout preview">
              <h2 className="adv-card-title" style={{ marginBottom: 12 }}>
                Live Layout Preview ({enabledWidgets.length})
              </h2>
              <div className="s5-preview-grid">
                {enabledWidgets.map((w) => (
                  <div key={w.id} className="s5-widget-tile">
                    <span style={{ fontSize: 11.5, color: 'var(--erp-muted)' }}>{w.category}</span>
                    <strong style={{ fontSize: 13.5 }}>{w.name}</strong>
                    <span
                      style={{ fontSize: 16, fontWeight: 800, color: 'var(--erp-emerald-dark)' }}
                    >
                      {w.metric}
                    </span>
                  </div>
                ))}
              </div>
            </aside>
          </div>
        ) : null}

        {activeTab === 'saved' ? (
          <section className="adv-card">
            <h2 className="adv-card-title" style={{ marginBottom: 12 }}>
              Saved Dashboards Switcher
            </h2>
            <div className="adv-table-wrap">
              <table className="adv-table">
                <thead>
                  <tr>
                    <th>Dashboard Name</th>
                    <th>Owner</th>
                    <th>Widgets</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {SAVED_VIEWS.map((view) => (
                    <tr key={view.id}>
                      <td>
                        <strong>{view.name}</strong>
                      </td>
                      <td>{view.owner}</td>
                      <td>{view.widgets}</td>
                      <td>
                        <button
                          type="button"
                          className={
                            activeViewId === view.id ? 'adv-btn-primary' : 'adv-btn-secondary'
                          }
                          style={{ minHeight: 34, padding: '4px 12px', fontSize: 12 }}
                          onClick={() => setActiveViewId(view.id)}
                        >
                          {activeViewId === view.id ? 'Active View' : 'Activate'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ) : null}

        {activeTab === 'drilldown' ? (
          <section className="adv-card">
            <h2 className="adv-card-title" style={{ marginBottom: 12 }}>
              KPI Drilldown — Total Sales (BDT 12,46,000)
            </h2>
            <div className="adv-table-wrap">
              <table className="adv-table">
                <thead>
                  <tr>
                    <th>Channel</th>
                    <th>Orders</th>
                    <th>Revenue</th>
                    <th>Share</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>POS (Retail)</td>
                    <td>142</td>
                    <td>BDT 5,23,320</td>
                    <td>42%</td>
                  </tr>
                  <tr>
                    <td>Online Storefront</td>
                    <td>84</td>
                    <td>BDT 3,48,880</td>
                    <td>28%</td>
                  </tr>
                  <tr>
                    <td>Wholesale B2B</td>
                    <td>26</td>
                    <td>BDT 2,49,200</td>
                    <td>20%</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
        ) : null}

        {activeTab === 'preferences' ? (
          <section className="adv-card">
            <h2 className="adv-card-title" style={{ marginBottom: 12 }}>
              Personal Dashboard Preferences
            </h2>
            <form onSubmit={handleSavePrefs} style={{ display: 'grid', gap: 14, maxWidth: 480 }}>
              <div className="adv-form-field">
                <label className="adv-form-label" htmlFor="pref-branch">
                  Default Branch Filter
                </label>
                <select
                  id="pref-branch"
                  className="adv-form-input"
                  value={defaultBranch}
                  onChange={(e) => setDefaultBranch(e.target.value)}
                >
                  <option value="Head Office, Dhaka">Head Office, Dhaka</option>
                  <option value="Chattogram Branch">Chattogram Branch</option>
                  <option value="All Branches">All Branches</option>
                </select>
              </div>
              <div className="adv-form-field">
                <label className="adv-form-label" htmlFor="pref-refresh">
                  Auto-Refresh Cadence
                </label>
                <select
                  id="pref-refresh"
                  className="adv-form-input"
                  value={refreshInterval}
                  onChange={(e) => setRefreshInterval(e.target.value)}
                >
                  <option value="Every 5 minutes">Every 5 minutes</option>
                  <option value="Every 15 minutes">Every 15 minutes</option>
                  <option value="Manual only">Manual only</option>
                </select>
              </div>
              <button type="submit" className="adv-btn-primary" style={{ width: 'fit-content' }}>
                Save Preferences
              </button>
            </form>
          </section>
        ) : null}
      </div>
    </ErpShell>
  );
}
