'use client';

import Link from 'next/link';
import { type FormEvent, useState } from 'react';
import { ErpShell } from '../../erp-shell';
import '../../erp-advanced.css';
import '../../erp-stage4-org.css';

type AccessTab = 'sets' | 'scope' | 'review' | 'bulk';

interface PermissionSet {
  id: string;
  name: string;
  usersCount: number;
  permissions: string[];
}

interface AccessReviewItem {
  id: string;
  user: string;
  role: string;
  branchScope: string;
  status: 'Pending Review' | 'Certified' | 'Revoked';
}

const INITIAL_SETS: PermissionSet[] = [
  {
    id: 'PS-01',
    name: 'Finance & VAT Controller',
    usersCount: 4,
    permissions: ['accounting.read', 'accounting.post', 'vat.mushak.export', 'po.approve'],
  },
  {
    id: 'PS-02',
    name: 'Branch POS Cashier',
    usersCount: 11,
    permissions: ['pos.sell', 'pos.refund.limited', 'inventory.view'],
  },
  {
    id: 'PS-03',
    name: 'Manufacturing Supervisor',
    usersCount: 6,
    permissions: ['mfg.wo.create', 'mfg.bom.read', 'mfg.qc.log'],
  },
];

const INITIAL_REVIEWS: AccessReviewItem[] = [
  {
    id: 'AR-901',
    user: 'Nusrat Jahan',
    role: 'Finance & VAT Controller',
    branchScope: 'All Branches',
    status: 'Pending Review',
  },
  {
    id: 'AR-902',
    user: 'Rifat Karim',
    role: 'Branch POS Cashier',
    branchScope: 'Chattogram Branch',
    status: 'Certified',
  },
  {
    id: 'AR-903',
    user: 'Tanvir Hasan',
    role: 'Project Manager',
    branchScope: 'Head Office, Dhaka',
    status: 'Pending Review',
  },
];

export default function OrganizationAccessPage() {
  const [activeTab, setActiveTab] = useState<AccessTab>('sets');
  const [sets, setSets] = useState<PermissionSet[]>(INITIAL_SETS);
  const [reviews, setReviews] = useState<AccessReviewItem[]>(INITIAL_REVIEWS);
  const [createOpen, setCreateOpen] = useState(false);
  const [newSetName, setNewSetName] = useState('');
  const [newSetPerms, setNewSetPerms] = useState('sales.read, inventory.read');
  const [bulkNotice, setBulkNotice] = useState('');

  function handleCreateSet(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!newSetName.trim()) return;
    setSets((prev) => [
      {
        id: `PS-0${prev.length + 1}`,
        name: newSetName.trim(),
        usersCount: 0,
        permissions: newSetPerms
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      },
      ...prev,
    ]);
    setNewSetName('');
    setCreateOpen(false);
  }

  function handleReviewDecision(id: string, status: 'Certified' | 'Revoked') {
    setReviews((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
  }

  return (
    <ErpShell searchPlaceholder="Search permission sets, users, access reviews...">
      <div className="adv-page">
        <div className="adv-head">
          <div>
            <nav className="adv-breadcrumb" aria-label="Breadcrumb">
              <Link href="/erp">Organization</Link>
              <span aria-hidden="true">&gt;</span>
              <span>Access Control &amp; Reviews</span>
            </nav>
            <h1 className="adv-title">Permission Sets &amp; Access Governance</h1>
            <p className="adv-subtitle">
              Least-privilege RBAC permission sets, branch/department scopes, and periodic access
              certification.
            </p>
          </div>

          <div className="adv-head-actions">
            <button type="button" className="adv-btn-primary" onClick={() => setCreateOpen(true)}>
              + Create Permission Set
            </button>
          </div>
        </div>

        <div className="adv-tabs-row" role="tablist" aria-label="Access governance sections">
          {(
            [
              ['sets', 'Permission Sets Builder'],
              ['scope', 'Branch & Dept Scope Matrix'],
              ['review', 'Periodic Access Review'],
              ['bulk', 'Bulk User Actions'],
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

        {activeTab === 'sets' ? (
          <section className="s4-catalog-grid" aria-label="Permission sets">
            {sets.map((ps) => (
              <article key={ps.id} className="s4-catalog-card">
                <div className="adv-card-head" style={{ marginBottom: 4 }}>
                  <span className="adv-pill adv-pill-neutral">{ps.id}</span>
                  <span className="adv-pill adv-pill-green">{ps.usersCount} Users</span>
                </div>
                <h2 className="adv-card-title">{ps.name}</h2>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 6 }}>
                  {ps.permissions.map((perm) => (
                    <code
                      key={perm}
                      style={{
                        fontSize: 11,
                        padding: '3px 7px',
                        borderRadius: 6,
                        background: '#f2f7f5',
                      }}
                    >
                      {perm}
                    </code>
                  ))}
                </div>
              </article>
            ))}
          </section>
        ) : null}

        {activeTab === 'scope' ? (
          <section className="adv-card">
            <h2 className="adv-card-title" style={{ marginBottom: 12 }}>
              Branch &amp; Department Scope Matrix
            </h2>
            <div className="adv-table-wrap">
              <table className="adv-table">
                <thead>
                  <tr>
                    <th>Role</th>
                    <th>Head Office (Dhaka)</th>
                    <th>Chattogram Branch</th>
                    <th>Uttara Showroom</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>System Admin</td>
                    <td>Full Access</td>
                    <td>Full Access</td>
                    <td>Full Access</td>
                  </tr>
                  <tr>
                    <td>Finance &amp; VAT Controller</td>
                    <td>Read &amp; Post</td>
                    <td>Read &amp; Post</td>
                    <td>Read Only</td>
                  </tr>
                  <tr>
                    <td>Branch POS Cashier</td>
                    <td>No Access</td>
                    <td>POS Only</td>
                    <td>POS Only</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
        ) : null}

        {activeTab === 'review' ? (
          <section className="adv-card">
            <div className="adv-card-head">
              <h2 className="adv-card-title">Quarterly Access Certification</h2>
            </div>
            <div className="adv-table-wrap">
              <table className="adv-table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Permission Set</th>
                    <th>Branch Scope</th>
                    <th>Status</th>
                    <th>Decision</th>
                  </tr>
                </thead>
                <tbody>
                  {reviews.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <strong>{item.user}</strong>
                      </td>
                      <td>{item.role}</td>
                      <td>{item.branchScope}</td>
                      <td>
                        <span
                          className={`adv-pill ${
                            item.status === 'Certified'
                              ? 'adv-pill-green'
                              : item.status === 'Revoked'
                                ? 'adv-pill-red'
                                : 'adv-pill-amber'
                          }`}
                        >
                          {item.status}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button
                            type="button"
                            className="adv-task-move-btn"
                            onClick={() => handleReviewDecision(item.id, 'Certified')}
                          >
                            Certify
                          </button>
                          <button
                            type="button"
                            className="adv-task-move-btn"
                            onClick={() => handleReviewDecision(item.id, 'Revoked')}
                          >
                            Revoke
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ) : null}

        {activeTab === 'bulk' ? (
          <section className="adv-card">
            <h2 className="adv-card-title">Bulk User Actions</h2>
            <p className="adv-card-sub" style={{ marginBottom: 14 }}>
              Apply branch transfers, MFA enforcement, or role updates across selected users.
            </p>
            {bulkNotice ? (
              <div
                className="adv-card"
                role="status"
                style={{ background: '#eef9f4', borderColor: '#bfe3d2', marginBottom: 12 }}
              >
                <strong>{bulkNotice}</strong>
              </div>
            ) : null}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              <button
                type="button"
                className="adv-btn-primary"
                onClick={() => setBulkNotice('Enforced 2FA/MFA policy for 21 active users.')}
              >
                Enforce MFA for All Users
              </button>
              <button
                type="button"
                className="adv-btn-secondary"
                onClick={() => setBulkNotice('Exported RBAC audit CSV for compliance review.')}
              >
                Export Access Audit CSV
              </button>
            </div>
          </section>
        ) : null}
      </div>

      {createOpen ? (
        <div
          className="adv-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ps-modal-title"
        >
          <form className="adv-modal-card" onSubmit={handleCreateSet}>
            <h2 id="ps-modal-title" className="adv-card-title">
              Create Permission Set
            </h2>
            <div className="adv-form-field">
              <label className="adv-form-label" htmlFor="ps-name">
                Permission Set Name
              </label>
              <input
                id="ps-name"
                type="text"
                className="adv-form-input"
                placeholder="Warehouse Auditor"
                value={newSetName}
                onChange={(e) => setNewSetName(e.target.value)}
                required
              />
            </div>
            <div className="adv-form-field">
              <label className="adv-form-label" htmlFor="ps-perms">
                Permission Scopes (comma separated)
              </label>
              <input
                id="ps-perms"
                type="text"
                className="adv-form-input"
                value={newSetPerms}
                onChange={(e) => setNewSetPerms(e.target.value)}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button
                type="button"
                className="adv-btn-secondary"
                onClick={() => setCreateOpen(false)}
              >
                Cancel
              </button>
              <button type="submit" className="adv-btn-primary">
                Create Set
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </ErpShell>
  );
}
