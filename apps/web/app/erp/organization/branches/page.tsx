'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { ErpShell } from '../../erp-shell';
import '../../erp-org.css';

interface Branch {
  id: string;
  code: string;
  name: string;
  location: string;
  type: string;
  region: string;
  openedOn: string;
  costCenter: string;
  manager: string;
  employees: number;
  sales: string;
  purchase: string;
  inventory: string;
  address: string;
  phone: string;
  status: 'Active' | 'Inactive';
}

const INITIAL_BRANCHES: Branch[] = [
  {
    id: 'b1',
    code: 'BR-001',
    name: 'Head Office',
    location: 'Dhaka',
    type: 'Main Branch',
    region: 'Dhaka',
    openedOn: 'Jan 15, 2024',
    costCenter: 'CC-1001',
    manager: 'Tanvir Hasan',
    employees: 56,
    sales: 'BDT 72,40,000',
    purchase: 'BDT 51,20,000',
    inventory: 'BDT 14,60,000',
    address: '123, Mirpur Road, Dhaka-1216',
    phone: '+880 2 9876 5432',
    status: 'Active',
  },
  {
    id: 'b2',
    code: 'BR-002',
    name: 'Gulshan Branch',
    location: 'Dhaka',
    type: 'Sales Outlet',
    region: 'Dhaka North',
    openedOn: 'May 10, 2024',
    costCenter: 'CC-1002',
    manager: 'Nusrat Islam',
    employees: 18,
    sales: 'BDT 24,80,000',
    purchase: 'BDT 16,40,000',
    inventory: 'BDT 6,10,000',
    address: '45 Gulshan Ave, Dhaka-1212',
    phone: '+880 1711 220 330',
    status: 'Active',
  },
  {
    id: 'b3',
    code: 'BR-003',
    name: 'Uttara Branch',
    location: 'Dhaka',
    type: 'Retail & Hub',
    region: 'Dhaka North',
    openedOn: 'Aug 01, 2024',
    costCenter: 'CC-1003',
    manager: 'Rafiq Khan',
    employees: 16,
    sales: 'BDT 18,20,000',
    purchase: 'BDT 12,10,000',
    inventory: 'BDT 4,80,000',
    address: 'Sector 7, Uttara, Dhaka-1230',
    phone: '+880 1812 334 455',
    status: 'Active',
  },
  {
    id: 'b4',
    code: 'BR-004',
    name: 'Chattogram Branch',
    location: 'Chattogram',
    type: 'Regional Depot',
    region: 'Chattogram',
    openedOn: 'Nov 12, 2024',
    costCenter: 'CC-1004',
    manager: 'Shamima Akter',
    employees: 24,
    sales: 'BDT 22,60,000',
    purchase: 'BDT 15,80,000',
    inventory: 'BDT 5,90,000',
    address: '78 Agrabad C/A, Chattogram',
    phone: '+880 1914 552 310',
    status: 'Active',
  },
  {
    id: 'b5',
    code: 'BR-005',
    name: 'Sylhet Branch',
    location: 'Sylhet',
    type: 'Satellite Branch',
    region: 'Sylhet',
    openedOn: 'Mar 20, 2025',
    costCenter: 'CC-1005',
    manager: 'Mahmud Mia',
    employees: 10,
    sales: 'BDT 4,60,000',
    purchase: 'BDT 2,90,000',
    inventory: 'BDT 1,50,000',
    address: 'Zindabazar, Sylhet-3100',
    phone: '+880 1755 901 234',
    status: 'Inactive',
  },
];

export default function OrganizationBranchesPage() {
  const [branches, setBranches] = useState<Branch[]>(INITIAL_BRANCHES);
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState(INITIAL_BRANCHES[0]?.id ?? 'b1');
  const [drawerTab, setDrawerTab] = useState<'Overview' | 'Settings' | 'Team'>('Overview');
  const [addOpen, setAddOpen] = useState(false);
  const [newName, setNewName] = useState('Rajshahi Branch');
  const [newLocation, setNewLocation] = useState('Rajshahi');
  const [newManager, setNewManager] = useState('Karim Uddin');
  const [newEmployees, setNewEmployees] = useState(12);
  const [toast, setToast] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return branches.filter(
      (b) =>
        !q ||
        b.name.toLowerCase().includes(q) ||
        b.code.toLowerCase().includes(q) ||
        b.location.toLowerCase().includes(q),
    );
  }, [branches, search]);

  const selectedBranch = branches.find((b) => b.id === selectedId) ?? filtered[0] ?? branches[0];
  if (!selectedBranch) return null;

  const handleAddBranch = (event: React.FormEvent) => {
    event.preventDefault();
    const nextIdx = branches.length + 1;
    const code = `BR-00${nextIdx}`;
    const id = `b${Date.now()}`;
    const created: Branch = {
      id,
      code,
      name: newName.trim() || 'New Branch',
      location: newLocation.trim() || 'Dhaka',
      type: 'Regional Branch',
      region: newLocation.trim() || 'Dhaka',
      openedOn: 'Nov 30, 2026',
      costCenter: `CC-100${nextIdx}`,
      manager: newManager.trim() || 'Branch Manager',
      employees: Math.max(1, newEmployees),
      sales: 'BDT 0',
      purchase: 'BDT 0',
      inventory: 'BDT 0',
      address: `${newLocation}, Bangladesh`,
      phone: '+880 1711 000 999',
      status: 'Active',
    };
    setBranches((prev) => [...prev, created]);
    setSelectedId(id);
    setAddOpen(false);
    setToast(`Added branch ${created.name} (${code})`);
    setTimeout(() => setToast(null), 2600);
  };

  return (
    <ErpShell searchPlaceholder="Search branch, employee, invoice..." onSearchChange={setSearch}>
      <div className="erp-breadcrumb">
        <Link href="/erp">Organization</Link>
        <span>›</span>
        <span>Branches</span>
      </div>

      <div className="erp-page-header">
        <div>
          <h1 className="erp-page-title">Organization &amp; Branches</h1>
          <p className="erp-page-sub">
            Manage your organization structure, branches and their performance.
          </p>
        </div>

        <div className="erp-header-actions">
          <button type="button" className="erp-btn">
            Import Branches
          </button>
          <button
            type="button"
            className="erp-btn erp-btn-primary"
            onClick={() => setAddOpen(true)}
          >
            + Add Branch
          </button>
        </div>
      </div>

      <section className="erp-kpi-grid-4" aria-label="Branch KPIs">
        <article className="erp-kpi-card">
          <div className="erp-kpi-icon" aria-hidden="true">
            ⌂
          </div>
          <div className="erp-kpi-body">
            <div className="erp-kpi-label">Total Branches</div>
            <div className="erp-kpi-value">{branches.length}</div>
            <div className="erp-kpi-trend">
              {branches.filter((b) => b.status === 'Active').length} Active •{' '}
              <span>{branches.filter((b) => b.status === 'Inactive').length} Inactive</span>
            </div>
          </div>
        </article>
        <article className="erp-kpi-card">
          <div className="erp-kpi-icon" aria-hidden="true">
            ৳
          </div>
          <div className="erp-kpi-body">
            <div className="erp-kpi-label">Total Sales</div>
            <div className="erp-kpi-value">BDT 1,42,60,000</div>
            <div className="erp-kpi-trend">
              ↑ +14.8% <span>vs. last month</span>
            </div>
          </div>
        </article>
        <article className="erp-kpi-card">
          <div className="erp-kpi-icon" aria-hidden="true">
            🛒
          </div>
          <div className="erp-kpi-body">
            <div className="erp-kpi-label">Total Purchase</div>
            <div className="erp-kpi-value">BDT 98,40,000</div>
            <div className="erp-kpi-trend">
              ↑ +9.3% <span>vs. last month</span>
            </div>
          </div>
        </article>
        <article className="erp-kpi-card">
          <div className="erp-kpi-icon" aria-hidden="true">
            👥
          </div>
          <div className="erp-kpi-body">
            <div className="erp-kpi-label">Total Employees</div>
            <div className="erp-kpi-value">{branches.reduce((s, b) => s + b.employees, 0)}</div>
            <div className="erp-kpi-trend">
              ↑ +6.9% <span>vs. last month</span>
            </div>
          </div>
        </article>
      </section>

      <div className="erp-branch-grid">
        {/* Branch Hierarchy Tree */}
        <aside className="erp-card" aria-label="Branch hierarchy">
          <h2 className="erp-card-title">Branch Hierarchy</h2>
          <div className="erp-list-row" style={{ marginTop: '10px' }}>
            <strong>ABC Trading Ltd.</strong>
            <span className="erp-badge erp-badge-neutral">{branches.length}</span>
          </div>
          <div className="erp-tree-list">
            {branches.map((branch) => {
              const active = branch.id === selectedBranch.id;
              return (
                <button
                  key={branch.id}
                  type="button"
                  className={`erp-tree-btn ${active ? 'erp-tree-btn-active' : ''}`}
                  onClick={() => setSelectedId(branch.id)}
                >
                  <span
                    className="erp-legend-dot"
                    style={{ background: branch.status === 'Active' ? '#0a8f5b' : '#9aa8a4' }}
                  />
                  <span>{branch.name}</span>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Branches Table / Cards */}
        <section className="erp-card" aria-label="Branches directory">
          <div className="erp-filter-bar">
            <h2 className="erp-card-title">Branches</h2>
            <div className="erp-filter-search">
              <span className="erp-search-icon" aria-hidden="true">
                ⌕
              </span>
              <input
                type="search"
                className="erp-input"
                placeholder="Search branches..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Filter branches"
              />
            </div>
          </div>

          <div className="erp-table-wrap erp-table-desktop">
            <table className="erp-table">
              <thead>
                <tr>
                  <th>Branch Name</th>
                  <th>Location</th>
                  <th>Employees</th>
                  <th>Sales (This Month)</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((branch) => {
                  const selected = branch.id === selectedBranch.id;
                  return (
                    <tr key={branch.id} className={selected ? 'erp-table-row-selected' : ''}>
                      <td>
                        <button
                          type="button"
                          className="erp-row-trigger"
                          onClick={() => setSelectedId(branch.id)}
                        >
                          {branch.name}
                        </button>
                        <div className="erp-list-sub">{branch.code}</div>
                      </td>
                      <td>{branch.location}</td>
                      <td>{branch.employees}</td>
                      <td>
                        <strong>{branch.sales}</strong>
                      </td>
                      <td>
                        <span
                          className={`erp-badge ${branch.status === 'Active' ? 'erp-badge-success' : 'erp-badge-neutral'}`}
                        >
                          {branch.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="erp-mobile-cards">
            {filtered.map((branch) => {
              const selected = branch.id === selectedBranch.id;
              return (
                <button
                  key={branch.id}
                  type="button"
                  className={`erp-mobile-card-btn ${selected ? 'erp-mobile-card-btn-active' : ''}`}
                  onClick={() => setSelectedId(branch.id)}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                    <strong>
                      {branch.name} ({branch.code})
                    </strong>
                    <span
                      className={`erp-badge ${branch.status === 'Active' ? 'erp-badge-success' : 'erp-badge-neutral'}`}
                    >
                      {branch.status}
                    </span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                    <span className="erp-list-sub">
                      {branch.location} • {branch.employees} staff
                    </span>
                    <strong>{branch.sales}</strong>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Branch Detail Drawer */}
        <aside className="erp-drawer-panel" aria-label="Branch details">
          <div className="erp-card-head" style={{ marginBottom: '4px' }}>
            <div>
              <h2 className="erp-card-title">{selectedBranch.name}</h2>
              <div className="erp-list-sub">
                {selectedBranch.code} • {selectedBranch.address}
              </div>
            </div>
            <span
              className={`erp-badge ${selectedBranch.status === 'Active' ? 'erp-badge-success' : 'erp-badge-neutral'}`}
            >
              {selectedBranch.status}
            </span>
          </div>

          <div className="erp-drawer-tabs" role="tablist" aria-label="Branch detail tabs">
            {(['Overview', 'Settings', 'Team'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={drawerTab === tab}
                className={`erp-drawer-tab ${drawerTab === tab ? 'erp-drawer-tab-active' : ''}`}
                onClick={() => setDrawerTab(tab)}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="erp-list-stack">
            <div className="erp-list-row">
              <div>
                <div className="erp-list-sub">Sales</div>
                <strong className="erp-tabular">{selectedBranch.sales}</strong>
              </div>
              <div>
                <div className="erp-list-sub">Purchase</div>
                <strong className="erp-tabular">{selectedBranch.purchase}</strong>
              </div>
              <div>
                <div className="erp-list-sub">Inventory</div>
                <strong className="erp-tabular">{selectedBranch.inventory}</strong>
              </div>
            </div>

            <svg
              viewBox="0 0 300 95"
              className="erp-chart-svg"
              role="img"
              aria-label="Branch 6 month performance"
            >
              <defs>
                <linearGradient id="erpBranchGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0ea469" stopOpacity="0.3" />
                  <stop offset="100%" stopColor="#0ea469" stopOpacity="0.02" />
                </linearGradient>
              </defs>
              <path
                d="M 16 74 L 68 58 L 122 46 L 176 52 L 230 34 L 284 24 L 284 82 L 16 82 Z"
                fill="url(#erpBranchGrad)"
              />
              <path
                d="M 16 74 L 68 58 L 122 46 L 176 52 L 230 34 L 284 24"
                fill="none"
                stroke="#0a8f5b"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <circle cx="284" cy="24" r="4" fill="#0a8f5b" />
            </svg>

            <div className="erp-kv-list">
              <div className="erp-kv-row">
                <span>Type</span>
                <strong>{selectedBranch.type}</strong>
              </div>
              <div className="erp-kv-row">
                <span>Region</span>
                <strong>{selectedBranch.region}</strong>
              </div>
              <div className="erp-kv-row">
                <span>Opened On</span>
                <strong>{selectedBranch.openedOn}</strong>
              </div>
              <div className="erp-kv-row">
                <span>Cost Center</span>
                <strong>{selectedBranch.costCenter}</strong>
              </div>
              <div className="erp-kv-row">
                <span>Manager</span>
                <strong>{selectedBranch.manager}</strong>
              </div>
              <div className="erp-kv-row">
                <span>Employees</span>
                <strong>{selectedBranch.employees}</strong>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <Link
                href="/erp/organization/users"
                className="erp-btn erp-btn-sm"
                style={{ flex: 1 }}
              >
                Manage Users
              </Link>
              <Link href="/erp" className="erp-btn erp-btn-sm erp-btn-primary">
                View Reports
              </Link>
            </div>
          </div>
        </aside>
      </div>

      {addOpen ? (
        <div className="erp-modal-backdrop">
          <section className="erp-modal" aria-label="Add new branch">
            <div className="erp-card-head" style={{ marginBottom: 0 }}>
              <h2 className="erp-card-title">Add Branch</h2>
              <button
                type="button"
                className="erp-btn erp-btn-sm"
                onClick={() => setAddOpen(false)}
              >
                Close
              </button>
            </div>
            <form onSubmit={handleAddBranch} className="erp-form-grid">
              <label className="erp-form-field erp-form-field-full">
                <span>Branch Name</span>
                <input
                  type="text"
                  className="erp-input"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  required
                />
              </label>
              <label className="erp-form-field">
                <span>Location / City</span>
                <input
                  type="text"
                  className="erp-input"
                  value={newLocation}
                  onChange={(e) => setNewLocation(e.target.value)}
                  required
                />
              </label>
              <label className="erp-form-field">
                <span>Branch Manager</span>
                <input
                  type="text"
                  className="erp-input"
                  value={newManager}
                  onChange={(e) => setNewManager(e.target.value)}
                  required
                />
              </label>
              <label className="erp-form-field erp-form-field-full">
                <span>Initial Employees</span>
                <input
                  type="number"
                  min={1}
                  className="erp-input"
                  value={newEmployees}
                  onChange={(e) => setNewEmployees(Number(e.target.value) || 1)}
                  required
                />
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
                <button type="button" className="erp-btn" onClick={() => setAddOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="erp-btn erp-btn-primary">
                  Create Branch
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
