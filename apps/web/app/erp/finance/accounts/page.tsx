'use client';

import Link from 'next/link';
import { type FormEvent, useMemo, useState } from 'react';
import { ErpShell } from '../../erp-shell';
import '../../erp.css';
import '../../erp-modules.css';
import '../../erp-stage2-fin.css';

type AccountType = 'Asset' | 'Liability' | 'Equity' | 'Revenue' | 'Expense';

interface LedgerAccount {
  code: string;
  name: string;
  type: AccountType;
  parent: string;
  balance: string;
  status: 'Active' | 'Archived';
}

const INITIAL_ACCOUNTS: LedgerAccount[] = [
  {
    code: '1010',
    name: 'Cash in Hand',
    type: 'Asset',
    parent: 'Current Assets',
    balance: 'BDT 12,50,000',
    status: 'Active',
  },
  {
    code: '1020',
    name: 'Dutch-Bangla Bank (A/C-1023)',
    type: 'Asset',
    parent: 'Bank Accounts',
    balance: 'BDT 68,20,000',
    status: 'Active',
  },
  {
    code: '1100',
    name: 'Accounts Receivable',
    type: 'Asset',
    parent: 'Current Assets',
    balance: 'BDT 68,40,000',
    status: 'Active',
  },
  {
    code: '2010',
    name: 'Accounts Payable',
    type: 'Liability',
    parent: 'Current Liabilities',
    balance: 'BDT 42,10,000',
    status: 'Active',
  },
  {
    code: '2150',
    name: 'VAT Payable (15% Mushak)',
    type: 'Liability',
    parent: 'Tax Liabilities',
    balance: 'BDT 6,45,000',
    status: 'Active',
  },
  {
    code: '3010',
    name: 'Owner Paid-in Capital',
    type: 'Equity',
    parent: 'Shareholders Equity',
    balance: 'BDT 80,00,000',
    status: 'Active',
  },
  {
    code: '4010',
    name: 'Product Sales Revenue',
    type: 'Revenue',
    parent: 'Operating Revenue',
    balance: 'BDT 2,18,40,000',
    status: 'Active',
  },
  {
    code: '5010',
    name: 'Cost of Goods Sold',
    type: 'Expense',
    parent: 'Direct Costs',
    balance: 'BDT 1,22,10,000',
    status: 'Active',
  },
  {
    code: '5210',
    name: 'Office Rent & Utilities',
    type: 'Expense',
    parent: 'Operating Expenses',
    balance: 'BDT 39,40,000',
    status: 'Active',
  },
];

const GENERAL_LEDGER_LINES = [
  {
    date: 'Nov 30, 2026',
    ref: 'JV-2026-0584',
    account: '5210 • Office Rent & Utilities',
    debit: '1,20,000',
    credit: '—',
    balance: '39,40,000 Dr',
  },
  {
    date: 'Nov 29, 2026',
    ref: 'RV-2026-0218',
    account: '1100 • Accounts Receivable',
    debit: '—',
    credit: '9,00,000',
    balance: '68,40,000 Dr',
  },
  {
    date: 'Nov 28, 2026',
    ref: 'PV-2026-0146',
    account: '2010 • Accounts Payable',
    debit: '4,80,000',
    credit: '—',
    balance: '42,10,000 Cr',
  },
  {
    date: 'Nov 27, 2026',
    ref: 'SI-2026-0412',
    account: '4010 • Product Sales Revenue',
    debit: '—',
    credit: '14,50,000',
    balance: '2,18,40,000 Cr',
  },
];

export default function AccountsPage() {
  const [accounts, setAccounts] = useState<LedgerAccount[]>(INITIAL_ACCOUNTS);
  const [activeTab, setActiveTab] = useState<'coa' | 'gl' | 'tb' | 'pl' | 'bs'>('coa');
  const [typeFilter, setTypeFilter] = useState<'All' | AccountType>('All');
  const [search, setSearch] = useState('');
  const [selectedCode, setSelectedCode] = useState<string>('1010');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  const [newCode, setNewCode] = useState('5290');
  const [newName, setNewName] = useState('Marketing & Digital Ads');
  const [newType, setNewType] = useState<AccountType>('Expense');
  const [newParent, setNewParent] = useState('Operating Expenses');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return accounts.filter((a) => {
      const matchType = typeFilter === 'All' || a.type === typeFilter;
      const matchSearch =
        !q ||
        a.code.includes(q) ||
        a.name.toLowerCase().includes(q) ||
        a.parent.toLowerCase().includes(q);
      return matchType && matchSearch;
    });
  }, [accounts, typeFilter, search]);

  const selectedAccount = accounts.find((a) => a.code === selectedCode) ?? accounts[0];

  const handleCreateAccount = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!newCode.trim() || !newName.trim()) return;
    const created: LedgerAccount = {
      code: newCode.trim(),
      name: newName.trim(),
      type: newType,
      parent: newParent.trim(),
      balance: 'BDT 0',
      status: 'Active',
    };
    setAccounts((prev) => [...prev, created]);
    setSelectedCode(created.code);
    setShowCreateModal(false);
    setToastMsg(`Created account ${created.code} — ${created.name}.`);
  };

  return (
    <ErpShell
      searchPlaceholder="Search account code, name, or statement..."
      onSearchChange={setSearch}
    >
      <nav className="erp-breadcrumb" aria-label="Breadcrumb">
        <Link href="/erp/finance">Accounting</Link>
        <span aria-hidden="true">&gt;</span>
        <span>Chart of Accounts &amp; Statements</span>
      </nav>

      <header className="erp-page-head">
        <div>
          <h1 className="erp-page-title">Chart of Accounts &amp; Financial Statements</h1>
          <p className="erp-page-sub">
            Manage general ledger accounts, trial balance, P&amp;L, and balance sheet.
          </p>
        </div>
        <div className="erp-page-actions">
          <button
            type="button"
            className="erp-btn erp-btn-primary"
            onClick={() => setShowCreateModal(true)}
          >
            + Create Account
          </button>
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

      <div className="erp-subtabs" role="tablist" aria-label="Accounting views">
        {(
          [
            { id: 'coa', label: 'Chart of Accounts' },
            { id: 'gl', label: 'General Ledger' },
            { id: 'tb', label: 'Trial Balance' },
            { id: 'pl', label: 'P&L Statement' },
            { id: 'bs', label: 'Balance Sheet' },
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

      {activeTab === 'coa' && (
        <div className="erp-s2-grid-main">
          <div className="erp-card">
            <div className="erp-filter-bar">
              <div className="erp-filter-search">
                <input
                  type="search"
                  className="erp-input"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search account code or name..."
                  aria-label="Search accounts"
                />
              </div>
              <select
                className="erp-select"
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value as 'All' | AccountType)}
                aria-label="Filter by account type"
              >
                <option value="All">All Types</option>
                <option value="Asset">Asset</option>
                <option value="Liability">Liability</option>
                <option value="Equity">Equity</option>
                <option value="Revenue">Revenue</option>
                <option value="Expense">Expense</option>
              </select>
            </div>

            <div className="erp-table-wrap">
              <table className="erp-table">
                <thead>
                  <tr>
                    <th scope="col">Code</th>
                    <th scope="col">Account Name</th>
                    <th scope="col">Type</th>
                    <th scope="col">Parent Group</th>
                    <th scope="col">Balance</th>
                    <th scope="col">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((acc) => (
                    <tr
                      key={acc.code}
                      className={selectedAccount?.code === acc.code ? 'erp-table-row-selected' : ''}
                    >
                      <td>
                        <button
                          type="button"
                          className="erp-row-trigger"
                          onClick={() => setSelectedCode(acc.code)}
                        >
                          {acc.code}
                        </button>
                      </td>
                      <td>
                        <strong>{acc.name}</strong>
                      </td>
                      <td>{acc.type}</td>
                      <td>{acc.parent}</td>
                      <td>{acc.balance}</td>
                      <td>
                        <span className="erp-badge erp-badge-success">{acc.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="erp-mobile-cards">
              {filtered.map((acc) => (
                <button
                  key={acc.code}
                  type="button"
                  className={`erp-mobile-card-btn ${selectedAccount?.code === acc.code ? 'erp-mobile-card-btn-active' : ''}`}
                  onClick={() => setSelectedCode(acc.code)}
                >
                  <div className="erp-kv-row">
                    <strong>
                      {acc.code} • {acc.name}
                    </strong>
                    <span className="erp-badge erp-badge-info">{acc.type}</span>
                  </div>
                  <div className="erp-kv-row">
                    <span>{acc.parent}</span>
                    <strong>{acc.balance}</strong>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {selectedAccount && (
            <aside className="erp-drawer-panel erp-s2-drawer-enter">
              <div className="erp-card-head">
                <div>
                  <h2 className="erp-card-title">{selectedAccount.name}</h2>
                  <p className="erp-page-sub">Account Code: {selectedAccount.code}</p>
                </div>
                <span className="erp-badge erp-badge-info">{selectedAccount.type}</span>
              </div>
              <div className="erp-kv-list">
                <div className="erp-kv-row">
                  <span>Parent Group</span>
                  <strong>{selectedAccount.parent}</strong>
                </div>
                <div className="erp-kv-row">
                  <span>Current Balance</span>
                  <strong>{selectedAccount.balance}</strong>
                </div>
                <div className="erp-kv-row">
                  <span>Currency</span>
                  <strong>BDT (৳)</strong>
                </div>
                <div className="erp-kv-row">
                  <span>Status</span>
                  <strong>{selectedAccount.status}</strong>
                </div>
              </div>
            </aside>
          )}
        </div>
      )}

      {activeTab === 'gl' && (
        <div className="erp-card">
          <div className="erp-card-head">
            <h2 className="erp-card-title">General Ledger Activity</h2>
          </div>
          <div className="erp-table-wrap">
            <table className="erp-table">
              <thead>
                <tr>
                  <th scope="col">Date</th>
                  <th scope="col">Reference</th>
                  <th scope="col">Account</th>
                  <th scope="col">Debit (BDT)</th>
                  <th scope="col">Credit (BDT)</th>
                  <th scope="col">Running Balance</th>
                </tr>
              </thead>
              <tbody>
                {GENERAL_LEDGER_LINES.map((row) => (
                  <tr key={row.ref}>
                    <td>{row.date}</td>
                    <td>
                      <strong>{row.ref}</strong>
                    </td>
                    <td>{row.account}</td>
                    <td>{row.debit}</td>
                    <td>{row.credit}</td>
                    <td>
                      <strong>{row.balance}</strong>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'tb' && (
        <div className="erp-card">
          <div className="erp-card-head">
            <h2 className="erp-card-title">Trial Balance (As of Nov 30, 2026)</h2>
            <span className="erp-badge erp-badge-success">Balanced</span>
          </div>
          <div className="erp-table-wrap">
            <table className="erp-table">
              <thead>
                <tr>
                  <th scope="col">Account</th>
                  <th scope="col">Type</th>
                  <th scope="col">Debit (BDT)</th>
                  <th scope="col">Credit (BDT)</th>
                </tr>
              </thead>
              <tbody>
                {accounts.map((acc) => {
                  const isDebit = acc.type === 'Asset' || acc.type === 'Expense';
                  return (
                    <tr key={acc.code}>
                      <td>
                        {acc.code} • {acc.name}
                      </td>
                      <td>{acc.type}</td>
                      <td>{isDebit ? acc.balance : '—'}</td>
                      <td>{!isDebit ? acc.balance : '—'}</td>
                    </tr>
                  );
                })}
                <tr className="erp-stmt-total-row">
                  <td colSpan={2}>Total Trial Balance</td>
                  <td>BDT 3,10,60,000</td>
                  <td>BDT 3,10,60,000</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'pl' && (
        <div className="erp-card">
          <div className="erp-card-head">
            <h2 className="erp-card-title">Profit &amp; Loss Statement (YTD)</h2>
            <span className="erp-badge erp-badge-info">26.1% Net Margin</span>
          </div>
          <div className="erp-kv-list">
            <div className="erp-kv-row">
              <span>Operating Revenue (Product Sales)</span>
              <strong>BDT 2,18,40,000</strong>
            </div>
            <div className="erp-kv-row">
              <span>Cost of Goods Sold (COGS)</span>
              <strong>- BDT 1,22,10,000</strong>
            </div>
            <div className="erp-kv-row">
              <span>Gross Profit</span>
              <strong>BDT 96,30,000</strong>
            </div>
            <div className="erp-kv-row">
              <span>Operating Expenses (Rent, Payroll, Utilities)</span>
              <strong>- BDT 39,40,000</strong>
            </div>
            <div className="erp-bank-total-row">
              <span>Net Profit (YTD)</span>
              <span>BDT 56,90,000</span>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'bs' && (
        <div className="erp-s2-two-col">
          <div className="erp-card">
            <div className="erp-card-head">
              <h2 className="erp-card-title">Assets</h2>
            </div>
            <div className="erp-kv-list">
              <div className="erp-kv-row">
                <span>Cash &amp; Bank Balances</span>
                <strong>BDT 1,42,80,000</strong>
              </div>
              <div className="erp-kv-row">
                <span>Accounts Receivable (AR)</span>
                <strong>BDT 68,40,000</strong>
              </div>
              <div className="erp-kv-row">
                <span>Inventory Valuation</span>
                <strong>BDT 46,20,000</strong>
              </div>
              <div className="erp-bank-total-row">
                <span>Total Assets</span>
                <span>BDT 2,57,40,000</span>
              </div>
            </div>
          </div>

          <div className="erp-card">
            <div className="erp-card-head">
              <h2 className="erp-card-title">Liabilities &amp; Equity</h2>
            </div>
            <div className="erp-kv-list">
              <div className="erp-kv-row">
                <span>Accounts Payable (AP)</span>
                <strong>BDT 42,10,000</strong>
              </div>
              <div className="erp-kv-row">
                <span>VAT &amp; Tax Payable</span>
                <strong>BDT 6,45,000</strong>
              </div>
              <div className="erp-kv-row">
                <span>Owner Capital &amp; Retained Earnings</span>
                <strong>BDT 2,08,85,000</strong>
              </div>
              <div className="erp-bank-total-row">
                <span>Total Liabilities &amp; Equity</span>
                <span>BDT 2,57,40,000</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {showCreateModal && (
        <div
          className="erp-modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="coa-modal-title"
        >
          <button
            type="button"
            className="erp-modal-scrim"
            aria-label="Close modal"
            onClick={() => setShowCreateModal(false)}
          />
          <form className="erp-modal-box" onSubmit={handleCreateAccount}>
            <div className="erp-modal-head">
              <h2 id="coa-modal-title">Create Ledger Account</h2>
              <button
                type="button"
                className="erp-btn erp-btn-sm"
                onClick={() => setShowCreateModal(false)}
              >
                Close
              </button>
            </div>
            <div className="erp-form-grid">
              <label className="erp-form-field">
                <span>Account Code</span>
                <input
                  type="text"
                  required
                  value={newCode}
                  onChange={(e) => setNewCode(e.target.value)}
                />
              </label>
              <label className="erp-form-field">
                <span>Account Name</span>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                />
              </label>
              <label className="erp-form-field">
                <span>Account Type</span>
                <select value={newType} onChange={(e) => setNewType(e.target.value as AccountType)}>
                  <option value="Asset">Asset</option>
                  <option value="Liability">Liability</option>
                  <option value="Equity">Equity</option>
                  <option value="Revenue">Revenue</option>
                  <option value="Expense">Expense</option>
                </select>
              </label>
              <label className="erp-form-field">
                <span>Parent Group</span>
                <input
                  type="text"
                  required
                  value={newParent}
                  onChange={(e) => setNewParent(e.target.value)}
                />
              </label>
            </div>
            <div className="erp-page-actions">
              <button type="submit" className="erp-btn erp-btn-primary">
                Save Account
              </button>
              <button type="button" className="erp-btn" onClick={() => setShowCreateModal(false)}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </ErpShell>
  );
}
