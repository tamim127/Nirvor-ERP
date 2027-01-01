'use client';

import Link from 'next/link';
import { useState } from 'react';
import { AdminShell } from '../admin-shell';

interface PlatformAdminUser {
  id: string;
  name: string;
  email: string;
  role: 'Super Admin' | 'Support Engineer' | 'Billing Operator' | 'Security Auditor';
  mfa: boolean;
  lastActive: string;
}

interface Incident {
  id: string;
  title: string;
  service: string;
  severity: 'High' | 'Medium' | 'Low';
  status: 'Investigating' | 'Resolved';
  openedAt: string;
}

const INITIAL_ADMINS: PlatformAdminUser[] = [
  {
    id: 'pa1',
    name: 'Ahmed Rahman',
    email: 'ahmed@nirvorerp.com',
    role: 'Super Admin',
    mfa: true,
    lastActive: 'Online now',
  },
  {
    id: 'pa2',
    name: 'Tahmid Karim',
    email: 'tahmid@nirvorerp.com',
    role: 'Support Engineer',
    mfa: true,
    lastActive: '14 mins ago',
  },
  {
    id: 'pa3',
    name: 'Raisa Sultana',
    email: 'raisa@nirvorerp.com',
    role: 'Billing Operator',
    mfa: true,
    lastActive: '1 hour ago',
  },
  {
    id: 'pa4',
    name: 'Nabil Hasan',
    email: 'nabil@nirvorerp.com',
    role: 'Security Auditor',
    mfa: false,
    lastActive: 'Yesterday',
  },
];

const INITIAL_INCIDENTS: Incident[] = [
  {
    id: 'INC-402',
    title: 'Elevated API latency on Dhaka-1 gateway',
    service: 'API Gateway',
    severity: 'Medium',
    status: 'Investigating',
    openedAt: 'Today, 09:45 AM',
  },
  {
    id: 'INC-401',
    title: 'bKash webhook retry spike',
    service: 'Billing Webhooks',
    severity: 'Low',
    status: 'Resolved',
    openedAt: 'Nov 28, 2026',
  },
];

const PLATFORM_ROLES = [
  {
    name: 'Super Admin',
    scope: 'Full platform control, tenant lifecycle, billing & security',
    members: 2,
  },
  {
    name: 'Support Engineer',
    scope: 'Time-boxed tenant troubleshooting & read-only diagnostics',
    members: 5,
  },
  {
    name: 'Billing Operator',
    scope: 'Plan catalog, invoices, refunds & payout reconciliation',
    members: 3,
  },
  { name: 'Security Auditor', scope: 'Audit logs, MFA compliance & incident history', members: 2 },
];

export default function AdminUsersPage() {
  const [activeTab, setActiveTab] = useState<
    'Platform Users' | 'Roles & Access' | 'System Health & Incidents'
  >('Platform Users');
  const [admins, setAdmins] = useState<PlatformAdminUser[]>(INITIAL_ADMINS);
  const [incidents, setIncidents] = useState<Incident[]>(INITIAL_INCIDENTS);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [incidentOpen, setIncidentOpen] = useState(false);
  const [admName, setAdmName] = useState('Sabbir Hossain');
  const [admEmail, setAdmEmail] = useState('sabbir@nirvorerp.com');
  const [admRole, setAdmRole] = useState<PlatformAdminUser['role']>('Support Engineer');
  const [incTitle, setIncTitle] = useState('Worker queue delay on PDF invoices');
  const [incService, setIncService] = useState('BullMQ Workers');
  const [incSeverity, setIncSeverity] = useState<Incident['severity']>('Medium');
  const [toast, setToast] = useState<string | null>(null);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  };

  const handleInviteAdmin = (event: React.FormEvent) => {
    event.preventDefault();
    const created: PlatformAdminUser = {
      id: `pa${Date.now()}`,
      name: admName.trim() || 'Platform User',
      email: admEmail.trim() || 'operator@nirvorerp.com',
      role: admRole,
      mfa: true,
      lastActive: 'Invited',
    };
    setAdmins((prev) => [created, ...prev]);
    setInviteOpen(false);
    notify(`Invited ${created.name} (${created.role})`);
  };

  const handleCreateIncident = (event: React.FormEvent) => {
    event.preventDefault();
    const id = `INC-${403 + (incidents.length - INITIAL_INCIDENTS.length)}`;
    const created: Incident = {
      id,
      title: incTitle.trim() || 'Platform Incident',
      service: incService.trim() || 'Core API',
      severity: incSeverity,
      status: 'Investigating',
      openedAt: 'Just now',
    };
    setIncidents((prev) => [created, ...prev]);
    setIncidentOpen(false);
    setActiveTab('System Health & Incidents');
    notify(`Logged incident ${id}`);
  };

  return (
    <AdminShell searchPlaceholder="Search platform operators, roles, incidents...">
      <div className="adm-breadcrumb">
        <Link href="/admin">Super Admin</Link>
        <span>›</span>
        <span>Platform Users &amp; Incidents</span>
      </div>

      <div className="adm-page-header">
        <div>
          <h1 className="adm-page-title">Platform Users, Roles &amp; Incidents</h1>
          <p className="adm-page-sub">
            Manage Nirvor SaaS operators, RBAC access policies, and live service incidents.
          </p>
        </div>
        <div className="adm-header-actions">
          <button type="button" className="adm-btn" onClick={() => setIncidentOpen(true)}>
            + Log Incident
          </button>
          <button
            type="button"
            className="adm-btn adm-btn-primary"
            onClick={() => setInviteOpen(true)}
          >
            + Invite Admin
          </button>
        </div>
      </div>

      <div
        style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}
        role="tablist"
        aria-label="Admin users sections"
      >
        {(['Platform Users', 'Roles & Access', 'System Health & Incidents'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={activeTab === tab}
            className={`adm-btn adm-btn-sm ${activeTab === tab ? 'adm-btn-primary' : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === 'Platform Users' ? (
        <section className="adm-card" aria-label="Platform user directory">
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Operator</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>MFA</th>
                  <th>Last Active</th>
                </tr>
              </thead>
              <tbody>
                {admins.map((u) => (
                  <tr key={u.id}>
                    <td>
                      <strong>{u.name}</strong>
                    </td>
                    <td>{u.email}</td>
                    <td>
                      <span className="adm-badge adm-badge-info">{u.role}</span>
                    </td>
                    <td>
                      <span
                        className={`adm-badge ${u.mfa ? 'adm-badge-success' : 'adm-badge-warning'}`}
                      >
                        {u.mfa ? 'Enabled' : 'Pending'}
                      </span>
                    </td>
                    <td>{u.lastActive}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      {activeTab === 'Roles & Access' ? (
        <section
          className="adm-kpi-5"
          style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))' }}
          aria-label="Platform roles"
        >
          {PLATFORM_ROLES.map((r) => (
            <article key={r.name} className="adm-card">
              <div className="adm-card-head">
                <h2 className="adm-card-title">{r.name}</h2>
                <span className="adm-badge adm-badge-success">{r.members} users</span>
              </div>
              <p className="adm-list-sub" style={{ margin: 0 }}>
                {r.scope}
              </p>
            </article>
          ))}
        </section>
      ) : null}

      {activeTab === 'System Health & Incidents' ? (
        <section className="adm-card" aria-label="System incidents">
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Incident</th>
                  <th>Service</th>
                  <th>Severity</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {incidents.map((inc) => (
                  <tr key={inc.id}>
                    <td>
                      <strong>{inc.id}</strong>
                    </td>
                    <td>
                      <div className="adm-list-title">{inc.title}</div>
                      <div className="adm-list-sub">{inc.openedAt}</div>
                    </td>
                    <td>{inc.service}</td>
                    <td>
                      <span
                        className={`adm-badge ${inc.severity === 'High' ? 'adm-badge-danger' : inc.severity === 'Medium' ? 'adm-badge-warning' : 'adm-badge-neutral'}`}
                      >
                        {inc.severity}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`adm-badge ${inc.status === 'Resolved' ? 'adm-badge-success' : 'adm-badge-warning'}`}
                      >
                        {inc.status}
                      </span>
                    </td>
                    <td>
                      {inc.status === 'Investigating' ? (
                        <button
                          type="button"
                          className="adm-btn adm-btn-sm adm-btn-primary"
                          onClick={() => {
                            setIncidents((prev) =>
                              prev.map((x) => (x.id === inc.id ? { ...x, status: 'Resolved' } : x)),
                            );
                            notify(`Resolved ${inc.id}`);
                          }}
                        >
                          Resolve
                        </button>
                      ) : (
                        <span className="adm-list-sub">Closed</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      {inviteOpen ? (
        <div className="adm-modal-backdrop">
          <section className="adm-modal" aria-label="Invite platform admin">
            <div className="adm-card-head" style={{ marginBottom: 0 }}>
              <h2 className="adm-card-title">Invite Platform Admin</h2>
              <button
                type="button"
                className="adm-btn adm-btn-sm"
                onClick={() => setInviteOpen(false)}
              >
                Close
              </button>
            </div>
            <form onSubmit={handleInviteAdmin} className="adm-form-grid">
              <label className="adm-form-field adm-form-full">
                <span>Full Name</span>
                <input
                  type="text"
                  className="adm-input"
                  value={admName}
                  onChange={(e) => setAdmName(e.target.value)}
                  required
                />
              </label>
              <label className="adm-form-field adm-form-full">
                <span>Email</span>
                <input
                  type="email"
                  className="adm-input"
                  value={admEmail}
                  onChange={(e) => setAdmEmail(e.target.value)}
                  required
                />
              </label>
              <label className="adm-form-field adm-form-full">
                <span>Platform Role</span>
                <select
                  className="adm-select"
                  value={admRole}
                  onChange={(e) => setAdmRole(e.target.value as PlatformAdminUser['role'])}
                >
                  <option value="Support Engineer">Support Engineer</option>
                  <option value="Billing Operator">Billing Operator</option>
                  <option value="Security Auditor">Security Auditor</option>
                  <option value="Super Admin">Super Admin</option>
                </select>
              </label>
              <div
                className="adm-form-full"
                style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}
              >
                <button type="button" className="adm-btn" onClick={() => setInviteOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="adm-btn adm-btn-primary">
                  Send Invite
                </button>
              </div>
            </form>
          </section>
        </div>
      ) : null}

      {incidentOpen ? (
        <div className="adm-modal-backdrop">
          <section className="adm-modal" aria-label="Log incident">
            <div className="adm-card-head" style={{ marginBottom: 0 }}>
              <h2 className="adm-card-title">Log Service Incident</h2>
              <button
                type="button"
                className="adm-btn adm-btn-sm"
                onClick={() => setIncidentOpen(false)}
              >
                Close
              </button>
            </div>
            <form onSubmit={handleCreateIncident} className="adm-form-grid">
              <label className="adm-form-field adm-form-full">
                <span>Incident Title</span>
                <input
                  type="text"
                  className="adm-input"
                  value={incTitle}
                  onChange={(e) => setIncTitle(e.target.value)}
                  required
                />
              </label>
              <label className="adm-form-field">
                <span>Service</span>
                <input
                  type="text"
                  className="adm-input"
                  value={incService}
                  onChange={(e) => setIncService(e.target.value)}
                  required
                />
              </label>
              <label className="adm-form-field">
                <span>Severity</span>
                <select
                  className="adm-select"
                  value={incSeverity}
                  onChange={(e) => setIncSeverity(e.target.value as Incident['severity'])}
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </label>
              <div
                className="adm-form-full"
                style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}
              >
                <button type="button" className="adm-btn" onClick={() => setIncidentOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="adm-btn adm-btn-primary">
                  Log Incident
                </button>
              </div>
            </form>
          </section>
        </div>
      ) : null}

      {toast ? (
        <div className="adm-toast" role="status" aria-live="polite">
          {toast}
        </div>
      ) : null}
    </AdminShell>
  );
}
