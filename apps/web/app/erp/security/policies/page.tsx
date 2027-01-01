'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ErpShell } from '../../erp-shell';
import '../../erp-stage4-sec.css';

interface SecurityIncident {
  id: string;
  title: string;
  actor: string;
  ip: string;
  severity: 'High' | 'Medium' | 'Low';
  status: 'Open' | 'Resolved';
  time: string;
  detail: string;
}

const LOGIN_LOG = [
  {
    id: 'lg1',
    user: 'Ahmed Rahman',
    device: 'Chrome • Windows 11',
    location: 'Dhaka, BD',
    ip: '103.112.54.18',
    time: 'Today, 09:02 AM',
    status: 'Success',
  },
  {
    id: 'lg2',
    user: 'Tanvir Hasan',
    device: 'Safari • iPhone 15',
    location: 'Gulshan, Dhaka',
    ip: '103.112.54.92',
    time: 'Today, 08:45 AM',
    status: 'Success',
  },
  {
    id: 'lg3',
    user: 'Unknown Attempt',
    device: 'Firefox • Linux',
    location: 'Singapore',
    ip: '45.64.210.11',
    time: 'Yesterday, 11:14 PM',
    status: 'Blocked',
  },
];

const DATA_ACCESS = [
  {
    id: 'da1',
    user: 'Ahmed Rahman',
    action: 'Exported Payroll Summary (Nov 2026)',
    scope: 'HR & Payroll',
    time: 'Today, 10:12 AM',
  },
  {
    id: 'da2',
    user: 'Shamima Akter',
    action: 'Viewed Customer Credit Limits',
    scope: 'Sales & CRM',
    time: 'Today, 09:30 AM',
  },
  {
    id: 'da3',
    user: 'Rafiq Khan',
    action: 'Updated VAT Rate on Category',
    scope: 'Inventory Catalog',
    time: 'Yesterday',
  },
];

const INITIAL_INCIDENTS: SecurityIncident[] = [
  {
    id: 'SEC-109',
    title: 'Multiple failed login attempts blocked',
    actor: 'Unknown IP',
    ip: '45.64.210.11',
    severity: 'Medium',
    status: 'Open',
    time: 'Yesterday, 11:14 PM',
    detail: 'Rate limiter blocked 6 consecutive password attempts from an unrecognized ASN.',
  },
  {
    id: 'SEC-108',
    title: 'New device verified via 2FA',
    actor: 'Tanvir Hasan',
    ip: '103.112.54.92',
    severity: 'Low',
    status: 'Resolved',
    time: 'Nov 28, 2026',
    detail: 'User completed TOTP verification and marked device as trusted.',
  },
];

export default function SecurityPoliciesPage() {
  const [activeTab, setActiveTab] = useState<
    'Security Policies' | 'Login Activity' | 'Data Access History' | 'Security Incidents'
  >('Security Policies');
  const [requireMfa, setRequireMfa] = useState(true);
  const [ipAllowlistEnabled, setIpAllowlistEnabled] = useState(false);
  const [minPassLength, setMinPassLength] = useState('12 characters');
  const [sessionTimeout, setSessionTimeout] = useState('8 hours');
  const [incidents, setIncidents] = useState<SecurityIncident[]>(INITIAL_INCIDENTS);
  const [selectedIncId, setSelectedIncId] = useState(INITIAL_INCIDENTS[0]?.id ?? 'SEC-109');
  const [toast, setToast] = useState<string | null>(null);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  };

  const selectedIncident = incidents.find((i) => i.id === selectedIncId) ?? incidents[0];

  return (
    <ErpShell searchPlaceholder="Search security policies, IP logs, incidents...">
      <div className="erp-breadcrumb">
        <Link href="/erp/organization/settings">Organization</Link>
        <span>›</span>
        <span>Security Policies &amp; Audit</span>
      </div>

      <div className="erp-page-header">
        <div>
          <h1 className="erp-page-title">Security Policies, Login &amp; Access Audit</h1>
          <p className="erp-page-sub">
            Enforce MFA, password complexity, IP allowlists and inspect real-time data access logs.
          </p>
        </div>
        <div className="erp-header-actions">
          <Link href="/security/2fa" className="erp-btn erp-btn-primary">
            Open 2FA &amp; Device Flow →
          </Link>
        </div>
      </div>

      <div className="erp-subtabs" role="tablist" aria-label="Security tabs">
        {(
          [
            'Security Policies',
            'Login Activity',
            'Data Access History',
            'Security Incidents',
          ] as const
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

      {activeTab === 'Security Policies' ? (
        <section className="erp-card" aria-label="Security policy configuration">
          <div className="erp-sec-grid">
            <div className="erp-list-row">
              <div>
                <div className="erp-list-title">Enforce Two-Factor Auth (2FA)</div>
                <div className="erp-list-sub">Required for all Admin, Finance &amp; HR users</div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={requireMfa}
                aria-label="Toggle 2FA enforcement"
                className={`erp-toggle-btn ${requireMfa ? 'erp-toggle-btn-on' : ''}`}
                onClick={() => setRequireMfa((v) => !v)}
              >
                <span className="erp-toggle-knob" />
              </button>
            </div>
            <div className="erp-list-row">
              <div>
                <div className="erp-list-title">Office IP Allowlist</div>
                <div className="erp-list-sub">
                  Restrict admin logins to Dhaka &amp; Chattogram IPs
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={ipAllowlistEnabled}
                aria-label="Toggle IP allowlist"
                className={`erp-toggle-btn ${ipAllowlistEnabled ? 'erp-toggle-btn-on' : ''}`}
                onClick={() => setIpAllowlistEnabled((v) => !v)}
              >
                <span className="erp-toggle-knob" />
              </button>
            </div>
            <label className="erp-form-field">
              <span>Minimum Password Length</span>
              <select
                className="erp-select"
                value={minPassLength}
                onChange={(e) => setMinPassLength(e.target.value)}
              >
                <option>8 characters</option>
                <option>12 characters</option>
                <option>16 characters</option>
              </select>
            </label>
            <label className="erp-form-field">
              <span>Idle Session Timeout</span>
              <select
                className="erp-select"
                value={sessionTimeout}
                onChange={(e) => setSessionTimeout(e.target.value)}
              >
                <option>1 hour</option>
                <option>4 hours</option>
                <option>8 hours</option>
              </select>
            </label>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '14px' }}>
            <button
              type="button"
              className="erp-btn erp-btn-primary"
              onClick={() => notify('Saved security policies')}
            >
              Save Security Policies
            </button>
          </div>
        </section>
      ) : null}

      {activeTab === 'Login Activity' ? (
        <section className="erp-card" aria-label="Login activity log">
          <div className="erp-table-wrap">
            <table className="erp-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Device</th>
                  <th>Location</th>
                  <th>IP Address</th>
                  <th>Time</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {LOGIN_LOG.map((row) => (
                  <tr key={row.id}>
                    <td>
                      <strong>{row.user}</strong>
                    </td>
                    <td>{row.device}</td>
                    <td>{row.location}</td>
                    <td>
                      <span className="erp-ip-pill">{row.ip}</span>
                    </td>
                    <td>{row.time}</td>
                    <td>
                      <span
                        className={`erp-badge ${row.status === 'Success' ? 'erp-badge-success' : 'erp-badge-danger'}`}
                      >
                        {row.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      {activeTab === 'Data Access History' ? (
        <section className="erp-card" aria-label="Data access history">
          <div className="erp-list-stack">
            {DATA_ACCESS.map((item) => (
              <div key={item.id} className="erp-list-row">
                <div>
                  <div className="erp-list-title">{item.action}</div>
                  <div className="erp-list-sub">
                    {item.user} • {item.scope}
                  </div>
                </div>
                <span className="erp-list-sub">{item.time}</span>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {activeTab === 'Security Incidents' && selectedIncident ? (
        <div className="erp-split-grid">
          <section className="erp-card" aria-label="Security incidents">
            <div className="erp-table-wrap">
              <table className="erp-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Incident</th>
                    <th>Severity</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {incidents.map((inc) => (
                    <tr
                      key={inc.id}
                      className={inc.id === selectedIncident.id ? 'erp-table-row-selected' : ''}
                    >
                      <td>
                        <button
                          type="button"
                          className="erp-row-trigger"
                          onClick={() => setSelectedIncId(inc.id)}
                        >
                          {inc.id}
                        </button>
                      </td>
                      <td>{inc.title}</td>
                      <td>
                        <span
                          className={`erp-badge ${inc.severity === 'Medium' ? 'erp-badge-warning' : 'erp-badge-neutral'}`}
                        >
                          {inc.severity}
                        </span>
                      </td>
                      <td>
                        <span
                          className={`erp-badge ${inc.status === 'Resolved' ? 'erp-badge-success' : 'erp-badge-warning'}`}
                        >
                          {inc.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <aside className="erp-drawer-panel" aria-label="Incident details">
            <div className="erp-card-head">
              <div>
                <h2 className="erp-card-title">{selectedIncident.id}</h2>
                <div className="erp-list-sub">{selectedIncident.time}</div>
              </div>
              <span
                className={`erp-badge ${selectedIncident.status === 'Resolved' ? 'erp-badge-success' : 'erp-badge-warning'}`}
              >
                {selectedIncident.status}
              </span>
            </div>
            <div className="erp-kv-list" style={{ marginBottom: '12px' }}>
              <div className="erp-kv-row">
                <span>Actor</span>
                <strong>{selectedIncident.actor}</strong>
              </div>
              <div className="erp-kv-row">
                <span>Source IP</span>
                <strong>{selectedIncident.ip}</strong>
              </div>
            </div>
            <p className="erp-list-sub" style={{ marginBottom: '12px' }}>
              {selectedIncident.detail}
            </p>
            {selectedIncident.status === 'Open' ? (
              <button
                type="button"
                className="erp-btn erp-btn-primary erp-btn-full"
                onClick={() => {
                  setIncidents((prev) =>
                    prev.map((x) =>
                      x.id === selectedIncident.id ? { ...x, status: 'Resolved' } : x,
                    ),
                  );
                  notify(`Resolved ${selectedIncident.id}`);
                }}
              >
                Mark Incident Resolved
              </button>
            ) : null}
          </aside>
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
