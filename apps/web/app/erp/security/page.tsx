'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { ErpShell } from '../erp-shell';
import '../erp.css';
import '../erp-modules.css';
import '../erp-stage2-fin.css';

type Severity = 'Info' | 'Warning' | 'Critical';

interface AuditEvent {
  id: string;
  timestamp: string;
  actor: string;
  module: string;
  action: string;
  ip: string;
  severity: Severity;
  details: string;
}

interface ActiveSession {
  id: string;
  user: string;
  device: string;
  location: string;
  ip: string;
  lastActive: string;
  current?: boolean;
}

interface SecurityAlert {
  id: string;
  title: string;
  detail: string;
  severity: 'Warning' | 'Critical';
  resolved: boolean;
}

const AUDIT_EVENTS: AuditEvent[] = [
  {
    id: 'AUD-9042',
    timestamp: 'Nov 30, 2026 • 10:42 AM',
    actor: 'Ahmed Rahman',
    module: 'Accounting',
    action: 'Posted Journal Voucher JV-2026-0584',
    ip: '103.112.54.18',
    severity: 'Info',
    details: 'Debit Rent Expense BDT 1,20,000; Tenant: ABC Trading Ltd.',
  },
  {
    id: 'AUD-9041',
    timestamp: 'Nov 30, 2026 • 10:15 AM',
    actor: 'Nusrat Jahan',
    module: 'HR & Payroll',
    action: 'Approved Payroll Run PR-2026-11',
    ip: '103.112.54.22',
    severity: 'Warning',
    details: 'Approved 248 employee payouts totaling BDT 24,80,000.',
  },
  {
    id: 'AUD-9040',
    timestamp: 'Nov 30, 2026 • 09:50 AM',
    actor: 'System Guard',
    module: 'Auth',
    action: 'Blocked 4 failed login attempts',
    ip: '45.134.22.91',
    severity: 'Critical',
    details: 'Rate limit triggered for unknown IP targeting admin@abctrading.com.',
  },
  {
    id: 'AUD-9039',
    timestamp: 'Nov 29, 2026 • 05:18 PM',
    actor: 'Saiful Islam',
    module: 'Procurement',
    action: 'Approved Purchase Order PO-2026-0148',
    ip: '103.112.54.40',
    severity: 'Info',
    details: 'Supplier: M/S Mammun Enterprises • BDT 8,40,000.',
  },
];

const INITIAL_SESSIONS: ActiveSession[] = [
  {
    id: 'ses-1',
    user: 'Ahmed Rahman (System Admin)',
    device: 'Chrome 131 • Windows 11',
    location: 'Dhaka, Bangladesh',
    ip: '103.112.54.18',
    lastActive: 'Active now',
    current: true,
  },
  {
    id: 'ses-2',
    user: 'Nusrat Jahan (HR Manager)',
    device: 'Safari • macOS',
    location: 'Dhaka, Bangladesh',
    ip: '103.112.54.22',
    lastActive: '12 mins ago',
  },
  {
    id: 'ses-3',
    user: 'Arif Hossain (Store Incharge)',
    device: 'Android POS App',
    location: 'Chattogram, Bangladesh',
    ip: '27.147.180.14',
    lastActive: '28 mins ago',
  },
];

const INITIAL_ALERTS: SecurityAlert[] = [
  {
    id: 'alt-1',
    title: 'Brute-force attempt blocked (IP 45.134.22.91)',
    detail: '4 failed sign-in attempts within 2 minutes. Automatic IP cooldown active.',
    severity: 'Critical',
    resolved: false,
  },
  {
    id: 'alt-2',
    title: '2FA not yet enforced for 3 warehouse staff',
    detail: 'Enable mandatory two-factor authentication in Organization Policy.',
    severity: 'Warning',
    resolved: false,
  },
];

function severityBadge(sev: Severity): string {
  if (sev === 'Critical') return 'erp-badge erp-badge-danger';
  if (sev === 'Warning') return 'erp-badge erp-badge-warning';
  return 'erp-badge erp-badge-info';
}

export default function SecurityPage() {
  const [activeTab, setActiveTab] = useState<'audit' | 'sessions' | 'alerts'>('audit');
  const [severityFilter, setSeverityFilter] = useState<'All' | Severity>('All');
  const [moduleFilter, setModuleFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [selectedEventId, setSelectedEventId] = useState<string>(AUDIT_EVENTS[0]?.id ?? 'AUD-9042');
  const [sessions, setSessions] = useState<ActiveSession[]>(INITIAL_SESSIONS);
  const [alerts, setAlerts] = useState<SecurityAlert[]>(INITIAL_ALERTS);
  const [toastMsg, setToastMsg] = useState('');

  const filteredEvents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return AUDIT_EVENTS.filter((ev) => {
      const matchSev = severityFilter === 'All' || ev.severity === severityFilter;
      const matchMod = moduleFilter === 'All' || ev.module === moduleFilter;
      const matchSearch =
        !q ||
        ev.id.toLowerCase().includes(q) ||
        ev.actor.toLowerCase().includes(q) ||
        ev.action.toLowerCase().includes(q);
      return matchSev && matchMod && matchSearch;
    });
  }, [severityFilter, moduleFilter, search]);

  const selectedEvent = AUDIT_EVENTS.find((e) => e.id === selectedEventId) ?? AUDIT_EVENTS[0];

  const handleRevokeSession = (id: string) => {
    setSessions((prev) => prev.filter((s) => s.id !== id));
    setToastMsg('Session revoked and access token invalidated.');
  };

  const handleResolveAlert = (id: string) => {
    setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, resolved: true } : a)));
    setToastMsg('Security alert marked as resolved.');
  };

  return (
    <ErpShell
      searchPlaceholder="Search audit event, actor, or IP address..."
      onSearchChange={setSearch}
    >
      <nav className="erp-breadcrumb" aria-label="Breadcrumb">
        <Link href="/erp">Settings</Link>
        <span aria-hidden="true">&gt;</span>
        <span>Security &amp; Audit Logs</span>
      </nav>

      <header className="erp-page-head">
        <div>
          <h1 className="erp-page-title">Security &amp; Audit Logs</h1>
          <p className="erp-page-sub">
            Monitor immutable tenant audit trails, active user sessions, and security alerts.
          </p>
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

      {/* 4 KPIs */}
      <section className="erp-kpi-grid-4" aria-label="Security metrics">
        <div className="erp-kpi-card">
          <div className="erp-kpi-body">
            <div className="erp-kpi-label">Security Score</div>
            <div className="erp-kpi-value">96 / 100</div>
            <div className="erp-kpi-trend">RLS &amp; TLS enforced</div>
          </div>
        </div>
        <div className="erp-kpi-card">
          <div className="erp-kpi-body">
            <div className="erp-kpi-label">Active Sessions</div>
            <div className="erp-kpi-value">{sessions.length}</div>
            <div className="erp-kpi-trend">Verified devices</div>
          </div>
        </div>
        <div className="erp-kpi-card">
          <div className="erp-kpi-body">
            <div className="erp-kpi-label">Audit Events (24h)</div>
            <div className="erp-kpi-value">1,284</div>
            <div className="erp-kpi-trend">Immutable log</div>
          </div>
        </div>
        <div className="erp-kpi-card erp-kpi-card-warn">
          <div className="erp-kpi-body">
            <div className="erp-kpi-label">Open Security Alerts</div>
            <div className="erp-kpi-value">{alerts.filter((a) => !a.resolved).length}</div>
            <div className="erp-kpi-trend">Review recommended</div>
          </div>
        </div>
      </section>

      <div className="erp-subtabs" role="tablist" aria-label="Security sections">
        {(
          [
            { id: 'audit', label: 'Audit Log Directory' },
            { id: 'sessions', label: 'Active Sessions' },
            { id: 'alerts', label: 'Security Alerts' },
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

      {activeTab === 'audit' && (
        <div className="erp-s2-grid-main">
          <div className="erp-card">
            <div className="erp-filter-bar">
              <div className="erp-filter-search">
                <input
                  type="search"
                  className="erp-input"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search audit ID, user, or action..."
                  aria-label="Search audit events"
                />
              </div>
              <select
                className="erp-select"
                value={severityFilter}
                onChange={(e) => setSeverityFilter(e.target.value as 'All' | Severity)}
                aria-label="Filter by severity"
              >
                <option value="All">All Severities</option>
                <option value="Info">Info</option>
                <option value="Warning">Warning</option>
                <option value="Critical">Critical</option>
              </select>
              <select
                className="erp-select"
                value={moduleFilter}
                onChange={(e) => setModuleFilter(e.target.value)}
                aria-label="Filter by module"
              >
                <option value="All">All Modules</option>
                <option value="Accounting">Accounting</option>
                <option value="HR & Payroll">HR &amp; Payroll</option>
                <option value="Procurement">Procurement</option>
                <option value="Auth">Auth</option>
              </select>
            </div>

            <div className="erp-table-wrap">
              <table className="erp-table">
                <thead>
                  <tr>
                    <th scope="col">Event ID</th>
                    <th scope="col">Timestamp</th>
                    <th scope="col">Actor</th>
                    <th scope="col">Module</th>
                    <th scope="col">Action</th>
                    <th scope="col">Severity</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredEvents.map((ev) => (
                    <tr
                      key={ev.id}
                      className={selectedEvent?.id === ev.id ? 'erp-table-row-selected' : ''}
                    >
                      <td>
                        <button
                          type="button"
                          className="erp-row-trigger"
                          onClick={() => setSelectedEventId(ev.id)}
                        >
                          {ev.id}
                        </button>
                      </td>
                      <td>{ev.timestamp}</td>
                      <td>{ev.actor}</td>
                      <td>{ev.module}</td>
                      <td>{ev.action}</td>
                      <td>
                        <span className={severityBadge(ev.severity)}>{ev.severity}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="erp-mobile-cards">
              {filteredEvents.map((ev) => (
                <button
                  key={ev.id}
                  type="button"
                  className={`erp-mobile-card-btn ${selectedEvent?.id === ev.id ? 'erp-mobile-card-btn-active' : ''}`}
                  onClick={() => setSelectedEventId(ev.id)}
                >
                  <div className="erp-kv-row">
                    <strong>{ev.id}</strong>
                    <span className={severityBadge(ev.severity)}>{ev.severity}</span>
                  </div>
                  <div className="erp-kv-row">
                    <span>{ev.action}</span>
                    <strong>{ev.actor}</strong>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {selectedEvent && (
            <aside className="erp-drawer-panel erp-s2-drawer-enter">
              <div className="erp-card-head">
                <div>
                  <h2 className="erp-card-title">Audit Event Details</h2>
                  <p className="erp-page-sub">{selectedEvent.id}</p>
                </div>
                <span className={severityBadge(selectedEvent.severity)}>
                  {selectedEvent.severity}
                </span>
              </div>
              <div className="erp-kv-list">
                <div className="erp-kv-row">
                  <span>Timestamp</span>
                  <strong>{selectedEvent.timestamp}</strong>
                </div>
                <div className="erp-kv-row">
                  <span>Actor</span>
                  <strong>{selectedEvent.actor}</strong>
                </div>
                <div className="erp-kv-row">
                  <span>Module</span>
                  <strong>{selectedEvent.module}</strong>
                </div>
                <div className="erp-kv-row">
                  <span>Source IP</span>
                  <strong>{selectedEvent.ip}</strong>
                </div>
              </div>
              <div className="erp-payslip-sheet" style={{ marginTop: 14 }}>
                <strong style={{ fontSize: 12.5 }}>{selectedEvent.action}</strong>
                <span className="erp-list-sub">{selectedEvent.details}</span>
              </div>
            </aside>
          )}
        </div>
      )}

      {activeTab === 'sessions' && (
        <div className="erp-card">
          <div className="erp-card-head">
            <h2 className="erp-card-title">Login Activity &amp; Active Sessions</h2>
          </div>
          <div className="erp-s2-three-col">
            {sessions.map((ses) => (
              <div key={ses.id} className="erp-session-card">
                <div className="erp-session-top">
                  <div>
                    <div className="erp-list-title">{ses.user}</div>
                    <div className="erp-list-sub">{ses.device}</div>
                  </div>
                  {ses.current && <span className="erp-badge erp-badge-success">Current</span>}
                </div>
                <div className="erp-kv-list">
                  <div className="erp-kv-row">
                    <span>Location</span>
                    <strong>{ses.location}</strong>
                  </div>
                  <div className="erp-kv-row">
                    <span>IP Address</span>
                    <strong>{ses.ip}</strong>
                  </div>
                  <div className="erp-kv-row">
                    <span>Last Active</span>
                    <strong>{ses.lastActive}</strong>
                  </div>
                </div>
                {!ses.current && (
                  <button
                    type="button"
                    className="erp-btn erp-btn-danger erp-btn-sm"
                    onClick={() => handleRevokeSession(ses.id)}
                  >
                    Revoke Session
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'alerts' && (
        <div className="erp-card">
          <div className="erp-card-head">
            <h2 className="erp-card-title">Security Alerts</h2>
          </div>
          <div className="erp-list-stack">
            {alerts.map((al) => (
              <div key={al.id} className="erp-leave-card">
                <div className="erp-leave-top">
                  <div>
                    <div className="erp-list-title">{al.title}</div>
                    <div className="erp-list-sub">{al.detail}</div>
                  </div>
                  <span
                    className={`erp-badge ${
                      al.resolved
                        ? 'erp-badge-success'
                        : al.severity === 'Critical'
                          ? 'erp-badge-danger'
                          : 'erp-badge-warning'
                    }`}
                  >
                    {al.resolved ? 'Resolved' : al.severity}
                  </span>
                </div>
                {!al.resolved && (
                  <div className="erp-leave-actions">
                    <button
                      type="button"
                      className="erp-btn erp-btn-primary erp-btn-sm"
                      onClick={() => handleResolveAlert(al.id)}
                    >
                      Mark Resolved
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </ErpShell>
  );
}
