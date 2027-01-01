'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { ErpShell } from '../../erp-shell';
import '../../erp-org.css';

interface OrgUser {
  id: string;
  name: string;
  initials: string;
  email: string;
  role: string;
  branch: string;
  department: string;
  status: 'Active' | 'Inactive';
}

type PermKey = 'view' | 'create' | 'edit' | 'delete';

interface RoleModulePerm {
  module: string;
  view: boolean;
  create: boolean;
  edit: boolean;
  delete: boolean;
}

const INITIAL_USERS: OrgUser[] = [
  {
    id: 'u1',
    name: 'Ahmed Rahman',
    initials: 'AR',
    email: 'ahmed@abctrading.com',
    role: 'System Admin',
    branch: 'Head Office',
    department: 'IT',
    status: 'Active',
  },
  {
    id: 'u2',
    name: 'Tanvir Hasan',
    initials: 'TH',
    email: 'tanvir@abctrading.com',
    role: 'Branch Manager',
    branch: 'Gulshan Branch',
    department: 'Operations',
    status: 'Active',
  },
  {
    id: 'u3',
    name: 'Shamima Akter',
    initials: 'SA',
    email: 'shamima@abctrading.com',
    role: 'HR Manager',
    branch: 'Head Office',
    department: 'HR',
    status: 'Active',
  },
  {
    id: 'u4',
    name: 'Rafiq Khan',
    initials: 'RK',
    email: 'rafiq@abctrading.com',
    role: 'Accounts Officer',
    branch: 'Uttara Branch',
    department: 'Accounts',
    status: 'Active',
  },
  {
    id: 'u5',
    name: 'Nusrat Islam',
    initials: 'NI',
    email: 'nusrat@abctrading.com',
    role: 'Sales Executive',
    branch: 'Chattogram Branch',
    department: 'Sales',
    status: 'Active',
  },
  {
    id: 'u6',
    name: 'Mahmud Mia',
    initials: 'MM',
    email: 'mahmud@abctrading.com',
    role: 'Inventory Officer',
    branch: 'Head Office',
    department: 'Inventory',
    status: 'Inactive',
  },
];

const INITIAL_PERMS: Record<string, RoleModulePerm[]> = {
  'Branch Manager': [
    { module: 'Sales & CRM', view: true, create: true, edit: true, delete: false },
    { module: 'Purchase', view: true, create: true, edit: true, delete: false },
    { module: 'Inventory', view: true, create: true, edit: true, delete: false },
    { module: 'Accounting', view: true, create: false, edit: false, delete: false },
    { module: 'HR & Payroll', view: true, create: false, edit: false, delete: false },
    { module: 'Reports & Analytics', view: true, create: true, edit: false, delete: false },
    { module: 'Organization (Branch)', view: true, create: false, edit: false, delete: false },
  ],
  'System Admin': [
    { module: 'Sales & CRM', view: true, create: true, edit: true, delete: true },
    { module: 'Purchase', view: true, create: true, edit: true, delete: true },
    { module: 'Inventory', view: true, create: true, edit: true, delete: true },
    { module: 'Accounting', view: true, create: true, edit: true, delete: true },
    { module: 'HR & Payroll', view: true, create: true, edit: true, delete: true },
    { module: 'Reports & Analytics', view: true, create: true, edit: true, delete: true },
    { module: 'Organization (Branch)', view: true, create: true, edit: true, delete: true },
  ],
  'Accounts Officer': [
    { module: 'Sales & CRM', view: true, create: false, edit: false, delete: false },
    { module: 'Purchase', view: true, create: true, edit: false, delete: false },
    { module: 'Inventory', view: true, create: false, edit: false, delete: false },
    { module: 'Accounting', view: true, create: true, edit: true, delete: false },
    { module: 'HR & Payroll', view: true, create: false, edit: false, delete: false },
    { module: 'Reports & Analytics', view: true, create: true, edit: false, delete: false },
    { module: 'Organization (Branch)', view: false, create: false, edit: false, delete: false },
  ],
};

export default function OrganizationUsersPage() {
  const [users, setUsers] = useState<OrgUser[]>(INITIAL_USERS);
  const [search, setSearch] = useState('');
  const [branchFilter, setBranchFilter] = useState('All');
  const [deptFilter, setDeptFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [subTab, setSubTab] = useState<'Users' | 'Roles' | 'Permissions' | 'Invitations'>('Users');
  const [selectedRole, setSelectedRole] = useState('Branch Manager');
  const [rolePerms, setRolePerms] = useState<Record<string, RoleModulePerm[]>>(INITIAL_PERMS);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteName, setInviteName] = useState('Farhana Yasmin');
  const [inviteEmail, setInviteEmail] = useState('farhana@abctrading.com');
  const [inviteRole, setInviteRole] = useState('Sales Executive');
  const [inviteBranch, setInviteBranch] = useState('Head Office');
  const [toast, setToast] = useState<string | null>(null);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      const matchesQ =
        !q ||
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q);
      const matchesBranch = branchFilter === 'All' || u.branch === branchFilter;
      const matchesDept = deptFilter === 'All' || u.department === deptFilter;
      const matchesStatus = statusFilter === 'All' || u.status === statusFilter;
      return matchesQ && matchesBranch && matchesDept && matchesStatus;
    });
  }, [users, search, branchFilter, deptFilter, statusFilter]);

  const activeMatrix = rolePerms[selectedRole] ?? INITIAL_PERMS['Branch Manager'] ?? [];

  const togglePerm = (moduleName: string, key: PermKey) => {
    setRolePerms((prev) => ({
      ...prev,
      [selectedRole]: (prev[selectedRole] ?? []).map((row) =>
        row.module === moduleName ? { ...row, [key]: !row[key] } : row,
      ),
    }));
    setToast(`Updated ${selectedRole} (${moduleName} • ${key})`);
    setTimeout(() => setToast(null), 1800);
  };

  const handleInvite = (event: React.FormEvent) => {
    event.preventDefault();
    const name = inviteName.trim() || 'Invited User';
    const parts = name.split(/\s+/);
    const initials = `${parts[0]?.[0] ?? 'U'}${parts[1]?.[0] ?? ''}`.toUpperCase();
    const created: OrgUser = {
      id: `u${Date.now()}`,
      name,
      initials,
      email: inviteEmail.trim() || 'user@abctrading.com',
      role: inviteRole,
      branch: inviteBranch,
      department: 'Operations',
      status: 'Active',
    };
    setUsers((prev) => [created, ...prev]);
    setInviteOpen(false);
    setToast(`Invited ${created.name} as ${created.role}`);
    setTimeout(() => setToast(null), 2600);
  };

  return (
    <ErpShell
      searchPlaceholder="Search user, role, permission, module..."
      onSearchChange={setSearch}
    >
      <div className="erp-breadcrumb">
        <Link href="/erp">Organization</Link>
        <span>›</span>
        <span>Users &amp; Access</span>
      </div>

      <div className="erp-page-header">
        <div>
          <h1 className="erp-page-title">Users, Roles &amp; Permissions</h1>
          <p className="erp-page-sub">
            Manage your team, define roles and control access across the organization and branches.
          </p>
        </div>
        <div className="erp-header-actions">
          <button type="button" className="erp-btn">
            Bulk Import
          </button>
          <button
            type="button"
            className="erp-btn erp-btn-primary"
            onClick={() => setInviteOpen(true)}
          >
            + Invite User
          </button>
        </div>
      </div>

      <div className="erp-subtabs" role="tablist" aria-label="Users and access tabs">
        {(['Users', 'Roles', 'Permissions', 'Invitations'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={subTab === tab}
            className={`erp-subtab ${subTab === tab ? 'erp-subtab-active' : ''}`}
            onClick={() => setSubTab(tab)}
          >
            {tab}
          </button>
        ))}
      </div>

      <section className="erp-kpi-grid-4" aria-label="User access KPIs">
        <article className="erp-kpi-card">
          <div className="erp-kpi-icon" aria-hidden="true">
            👥
          </div>
          <div className="erp-kpi-body">
            <div className="erp-kpi-label">Total Users</div>
            <div className="erp-kpi-value">124</div>
          </div>
        </article>
        <article className="erp-kpi-card">
          <div className="erp-kpi-icon" aria-hidden="true">
            ✓
          </div>
          <div className="erp-kpi-body">
            <div className="erp-kpi-label">Active Users</div>
            <div className="erp-kpi-value">
              118 <span className="erp-badge erp-badge-success">95.2%</span>
            </div>
          </div>
        </article>
        <article className="erp-kpi-card">
          <div className="erp-kpi-icon erp-kpi-icon-amber" aria-hidden="true">
            ✉
          </div>
          <div className="erp-kpi-body">
            <div className="erp-kpi-label">Pending Invitations</div>
            <div className="erp-kpi-value">6</div>
          </div>
        </article>
        <article className="erp-kpi-card">
          <div className="erp-kpi-icon" aria-hidden="true">
            ⛨
          </div>
          <div className="erp-kpi-body">
            <div className="erp-kpi-label">Total Roles</div>
            <div className="erp-kpi-value">8</div>
          </div>
        </article>
      </section>

      <div className="erp-split-grid">
        {/* Users Table */}
        <section className="erp-card" aria-label="Organization users">
          <div className="erp-filter-bar">
            <div className="erp-filter-search">
              <span className="erp-search-icon" aria-hidden="true">
                ⌕
              </span>
              <input
                type="search"
                className="erp-input"
                placeholder="Search users by name, email or role..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Filter users"
              />
            </div>
            <select
              className="erp-select"
              value={branchFilter}
              onChange={(e) => setBranchFilter(e.target.value)}
              aria-label="Filter by branch"
            >
              <option value="All">All Branches</option>
              <option value="Head Office">Head Office</option>
              <option value="Gulshan Branch">Gulshan Branch</option>
              <option value="Uttara Branch">Uttara Branch</option>
              <option value="Chattogram Branch">Chattogram Branch</option>
            </select>
            <select
              className="erp-select"
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              aria-label="Filter by department"
            >
              <option value="All">All Departments</option>
              <option value="IT">IT</option>
              <option value="Operations">Operations</option>
              <option value="HR">HR</option>
              <option value="Accounts">Accounts</option>
              <option value="Sales">Sales</option>
              <option value="Inventory">Inventory</option>
            </select>
            <select
              className="erp-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by status"
            >
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>

          <div className="erp-table-wrap erp-table-desktop">
            <table className="erp-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Role</th>
                  <th>Branch / Scope</th>
                  <th>Department</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span
                          className="erp-avatar"
                          style={{ width: '28px', height: '28px', fontSize: '11px' }}
                        >
                          {user.initials}
                        </span>
                        <div>
                          <div className="erp-list-title">{user.name}</div>
                          <div className="erp-list-sub">{user.email}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="erp-badge erp-badge-info">{user.role}</span>
                    </td>
                    <td>{user.branch}</td>
                    <td>{user.department}</td>
                    <td>
                      <span
                        className={`erp-badge ${user.status === 'Active' ? 'erp-badge-success' : 'erp-badge-neutral'}`}
                      >
                        {user.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="erp-mobile-cards">
            {filteredUsers.map((user) => (
              <div key={user.id} className="erp-mobile-card-btn">
                <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                  <strong>{user.name}</strong>
                  <span
                    className={`erp-badge ${user.status === 'Active' ? 'erp-badge-success' : 'erp-badge-neutral'}`}
                  >
                    {user.status}
                  </span>
                </div>
                <div className="erp-list-sub">{user.email}</div>
                <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                  <span className="erp-badge erp-badge-info">{user.role}</span>
                  <span className="erp-list-sub">{user.branch}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Role Editor RBAC Matrix */}
        <aside className="erp-drawer-panel" aria-label="Role editor">
          <div className="erp-card-head">
            <div>
              <h2 className="erp-card-title">Role Editor</h2>
              <div className="erp-list-sub">
                Create and manage roles with module-level permissions.
              </div>
            </div>
          </div>

          <div className="erp-form-field" style={{ marginBottom: '12px' }}>
            <span>Select Role</span>
            <select
              className="erp-select"
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
            >
              <option value="Branch Manager">Branch Manager</option>
              <option value="System Admin">System Admin</option>
              <option value="Accounts Officer">Accounts Officer</option>
            </select>
          </div>

          <div className="erp-list-row" style={{ marginBottom: '12px' }}>
            <div>
              <div className="erp-list-title">{selectedRole}</div>
              <div className="erp-list-sub">
                Manages daily operations and assigned branch modules.
              </div>
            </div>
          </div>

          <table className="erp-rbac-table" aria-label="Role permissions matrix">
            <thead>
              <tr>
                <th>Module / Feature</th>
                <th>View</th>
                <th>Create</th>
                <th>Edit</th>
                <th>Delete</th>
              </tr>
            </thead>
            <tbody>
              {activeMatrix.map((row) => (
                <tr key={row.module}>
                  <td>{row.module}</td>
                  {(['view', 'create', 'edit', 'delete'] as const).map((permKey) => (
                    <td key={permKey}>
                      <input
                        type="checkbox"
                        className="erp-rbac-check"
                        checked={row[permKey]}
                        aria-label={`${row.module} ${permKey}`}
                        onChange={() => togglePerm(row.module, permKey)}
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </aside>
      </div>

      {inviteOpen ? (
        <div className="erp-modal-backdrop">
          <section className="erp-modal" aria-label="Invite user">
            <div className="erp-card-head" style={{ marginBottom: 0 }}>
              <h2 className="erp-card-title">Invite User</h2>
              <button
                type="button"
                className="erp-btn erp-btn-sm"
                onClick={() => setInviteOpen(false)}
              >
                Close
              </button>
            </div>
            <form onSubmit={handleInvite} className="erp-form-grid">
              <label className="erp-form-field erp-form-field-full">
                <span>Full Name</span>
                <input
                  type="text"
                  className="erp-input"
                  value={inviteName}
                  onChange={(e) => setInviteName(e.target.value)}
                  required
                />
              </label>
              <label className="erp-form-field erp-form-field-full">
                <span>Email Address</span>
                <input
                  type="email"
                  className="erp-input"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  required
                />
              </label>
              <label className="erp-form-field">
                <span>Role</span>
                <select
                  className="erp-select"
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value)}
                >
                  <option>Sales Executive</option>
                  <option>Branch Manager</option>
                  <option>Accounts Officer</option>
                  <option>Inventory Officer</option>
                </select>
              </label>
              <label className="erp-form-field">
                <span>Branch</span>
                <select
                  className="erp-select"
                  value={inviteBranch}
                  onChange={(e) => setInviteBranch(e.target.value)}
                >
                  <option>Head Office</option>
                  <option>Gulshan Branch</option>
                  <option>Uttara Branch</option>
                  <option>Chattogram Branch</option>
                </select>
              </label>
              <div
                className="erp-form-field-full"
                style={{
                  display: 'flex',
                  gap: '8px',
                  justifyContent: 'flex-end',
                  marginTop: '6px',
                }}
              >
                <button type="button" className="erp-btn" onClick={() => setInviteOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="erp-btn erp-btn-primary">
                  Send Invitation
                </button>
              </div>
            </form>
          </section>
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
