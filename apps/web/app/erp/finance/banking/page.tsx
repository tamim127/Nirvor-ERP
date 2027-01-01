'use client';

import Link from 'next/link';
import { type FormEvent, useState } from 'react';
import { ErpShell } from '../../erp-shell';
import '../../erp.css';
import '../../erp-modules.css';
import '../../erp-stage2-fin.css';
import '../../erp-stage3-fin.css';

interface BankAccount {
  id: string;
  bankName: string;
  branch: string;
  accountNo: string;
  balance: string;
  lastReconciled: string;
  status: 'Active' | 'Primary';
}

interface ReconLine {
  id: string;
  date: string;
  bankDesc: string;
  ledgerRef: string;
  amount: string;
  matched: boolean;
}

interface BudgetRow {
  id: string;
  costCenter: string;
  fiscalYear: string;
  allocated: string;
  utilized: string;
  pct: number;
}

interface FixedAsset {
  id: string;
  name: string;
  category: string;
  cost: string;
  accumDepr: string;
  nbv: string;
  rate: string;
}

const INITIAL_BANKS: BankAccount[] = [
  {
    id: 'bnk-1',
    bankName: 'Dutch-Bangla Bank PLC',
    branch: 'Gulshan Branch, Dhaka',
    accountNo: 'A/C •••• 1023',
    balance: 'BDT 68,20,000',
    lastReconciled: 'Nov 29, 2026',
    status: 'Primary',
  },
  {
    id: 'bnk-2',
    bankName: 'BRAC Bank PLC',
    branch: 'Banani Branch, Dhaka',
    accountNo: 'A/C •••• 5501',
    balance: 'BDT 48,10,000',
    lastReconciled: 'Nov 28, 2026',
    status: 'Active',
  },
  {
    id: 'bnk-3',
    bankName: 'Islami Bank Bangladesh',
    branch: 'Agrabad, Chattogram',
    accountNo: 'A/C •••• 7789',
    balance: 'BDT 14,00,000',
    lastReconciled: 'Nov 27, 2026',
    status: 'Active',
  },
];

const INITIAL_RECON: ReconLine[] = [
  {
    id: 'rec-1',
    date: 'Nov 30, 2026',
    bankDesc: 'BEFTN CR • Rupayan Group',
    ledgerRef: 'RV-2026-0218',
    amount: 'BDT 9,00,000',
    matched: true,
  },
  {
    id: 'rec-2',
    date: 'Nov 29, 2026',
    bankDesc: 'RTGS DR • TechZone BD',
    ledgerRef: 'PV-2026-0146',
    amount: 'BDT 4,80,000',
    matched: false,
  },
  {
    id: 'rec-3',
    date: 'Nov 28, 2026',
    bankDesc: 'CHQ #88412 • Office Rent',
    ledgerRef: 'JV-2026-0584',
    amount: 'BDT 1,20,000',
    matched: false,
  },
];

const INITIAL_BUDGETS: BudgetRow[] = [
  {
    id: 'bdg-1',
    costCenter: 'Head Office Operations (Dhaka)',
    fiscalYear: 'FY 2026–27',
    allocated: 'BDT 48,00,000',
    utilized: 'BDT 31,20,000',
    pct: 65,
  },
  {
    id: 'bdg-2',
    costCenter: 'Chattogram Distribution Hub',
    fiscalYear: 'FY 2026–27',
    allocated: 'BDT 24,00,000',
    utilized: 'BDT 18,00,000',
    pct: 75,
  },
  {
    id: 'bdg-3',
    costCenter: 'IT & Cloud Infrastructure',
    fiscalYear: 'FY 2026–27',
    allocated: 'BDT 12,00,000',
    utilized: 'BDT 5,40,000',
    pct: 45,
  },
];

const INITIAL_ASSETS: FixedAsset[] = [
  {
    id: 'FA-101',
    name: 'Delivery Van (Toyota Hiace)',
    category: 'Vehicles',
    cost: 'BDT 32,00,000',
    accumDepr: 'BDT 6,40,000',
    nbv: 'BDT 25,60,000',
    rate: '20% SL',
  },
  {
    id: 'FA-102',
    name: 'Warehouse Forklift & Racking',
    category: 'Plant & Equipment',
    cost: 'BDT 18,50,000',
    accumDepr: 'BDT 2,77,500',
    nbv: 'BDT 15,72,500',
    rate: '15% SL',
  },
  {
    id: 'FA-103',
    name: 'Enterprise Server & POS Terminals',
    category: 'IT Hardware',
    cost: 'BDT 14,00,000',
    accumDepr: 'BDT 3,50,000',
    nbv: 'BDT 10,50,000',
    rate: '25% SL',
  },
];

export default function BankingPage() {
  const [activeTab, setActiveTab] = useState<'banks' | 'recon' | 'budgets' | 'assets'>('banks');
  const [banks, setBanks] = useState<BankAccount[]>(INITIAL_BANKS);
  const [reconLines, setReconLines] = useState<ReconLine[]>(INITIAL_RECON);
  const [budgets, setBudgets] = useState<BudgetRow[]>(INITIAL_BUDGETS);
  const [assets] = useState<FixedAsset[]>(INITIAL_ASSETS);
  const [toastMsg, setToastMsg] = useState('');

  const [showBankModal, setShowBankModal] = useState(false);
  const [showBudgetModal, setShowBudgetModal] = useState(false);
  const [showStmtModal, setShowStmtModal] = useState(false);

  const [bankName, setBankName] = useState('');
  const [bankBranch, setBankBranch] = useState('');
  const [bankAccNo, setBankAccNo] = useState('');
  const [bankBalance, setBankBalance] = useState('10,00,000');

  const [costCenter, setCostCenter] = useState('');
  const [budgetAmt, setBudgetAmt] = useState('15,00,000');

  const handleAddBank = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!bankName.trim()) return;
    const created: BankAccount = {
      id: `bnk-${Date.now()}`,
      bankName: bankName.trim(),
      branch: bankBranch.trim() || 'Dhaka Main Branch',
      accountNo: bankAccNo.trim() || 'A/C •••• 9901',
      balance: `BDT ${bankBalance}`,
      lastReconciled: 'Pending',
      status: 'Active',
    };
    setBanks((prev) => [...prev, created]);
    setBankName('');
    setBankBranch('');
    setBankAccNo('');
    setShowBankModal(false);
    setToastMsg(`Added ${created.bankName} to cash & banking.`);
  };

  const handleToggleMatch = (id: string) => {
    setReconLines((prev) => prev.map((l) => (l.id === id ? { ...l, matched: !l.matched } : l)));
    setToastMsg('Bank reconciliation status updated.');
  };

  const handleImportStatement = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const newLine: ReconLine = {
      id: `rec-${Date.now()}`,
      date: 'Dec 01, 2026',
      bankDesc: 'BEFTN CR • Delta Pharma Settlement',
      ledgerRef: 'RV-2026-0217',
      amount: 'BDT 5,40,000',
      matched: false,
    };
    setReconLines((prev) => [newLine, ...prev]);
    setShowStmtModal(false);
    setToastMsg('Imported 1 new statement line from bank CSV.');
  };

  const handleCreateBudget = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!costCenter.trim()) return;
    const created: BudgetRow = {
      id: `bdg-${Date.now()}`,
      costCenter: costCenter.trim(),
      fiscalYear: 'FY 2026–27',
      allocated: `BDT ${budgetAmt}`,
      utilized: 'BDT 0',
      pct: 0,
    };
    setBudgets((prev) => [...prev, created]);
    setCostCenter('');
    setShowBudgetModal(false);
    setToastMsg(`Created budget for ${created.costCenter}.`);
  };

  return (
    <ErpShell searchPlaceholder="Search bank account, statement line, budget, or asset...">
      <nav className="erp-breadcrumb" aria-label="Breadcrumb">
        <Link href="/erp/finance">Accounting</Link>
        <span aria-hidden="true">&gt;</span>
        <span>Banking, Budgets &amp; Fixed Assets</span>
      </nav>

      <header className="erp-page-head">
        <div>
          <h1 className="erp-page-title">Banking, Reconciliation, Budgets &amp; Assets</h1>
          <p className="erp-page-sub">
            Manage Bangladesh bank accounts, statement matching, cost-center budgets, and
            depreciation.
          </p>
        </div>
        <div className="erp-page-actions">
          <button type="button" className="erp-btn" onClick={() => setShowStmtModal(true)}>
            Import Statement
          </button>
          <button
            type="button"
            className="erp-btn erp-btn-primary"
            onClick={() => setShowBankModal(true)}
          >
            + Add Bank Account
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

      <div className="erp-subtabs" role="tablist" aria-label="Banking and asset modules">
        {(
          [
            { id: 'banks', label: 'Bank Accounts' },
            { id: 'recon', label: 'Bank Reconciliation' },
            { id: 'budgets', label: 'Budgets & Cost Centers' },
            { id: 'assets', label: 'Fixed Assets & Depreciation' },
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

      {activeTab === 'banks' && (
        <div className="erp-s3-three-col">
          {banks.map((b) => (
            <article key={b.id} className="erp-s3-bank-card">
              <div className="erp-s3-bank-head">
                <div>
                  <strong style={{ fontSize: 15 }}>{b.bankName}</strong>
                  <div className="erp-list-sub">{b.branch}</div>
                </div>
                <span className="erp-badge erp-badge-success">{b.status}</span>
              </div>
              <div className="erp-s3-bank-balance">{b.balance}</div>
              <div className="erp-kv-list">
                <div className="erp-kv-row">
                  <span>Account No.</span>
                  <strong>{b.accountNo}</strong>
                </div>
                <div className="erp-kv-row">
                  <span>Last Reconciled</span>
                  <strong>{b.lastReconciled}</strong>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {activeTab === 'recon' && (
        <div className="erp-card">
          <div className="erp-card-head">
            <div>
              <h2 className="erp-card-title">Bank Statement vs. Ledger Matching</h2>
              <p className="erp-page-sub">
                {reconLines.filter((l) => l.matched).length} of {reconLines.length} lines matched
              </p>
            </div>
            <button
              type="button"
              className="erp-btn erp-btn-sm"
              onClick={() => setShowStmtModal(true)}
            >
              Import Statement
            </button>
          </div>
          <div className="erp-table-wrap">
            <table className="erp-table">
              <thead>
                <tr>
                  <th scope="col">Date</th>
                  <th scope="col">Bank Statement Description</th>
                  <th scope="col">Ledger Ref</th>
                  <th scope="col">Amount</th>
                  <th scope="col">Status</th>
                  <th scope="col">Action</th>
                </tr>
              </thead>
              <tbody>
                {reconLines.map((line) => (
                  <tr key={line.id}>
                    <td>{line.date}</td>
                    <td>
                      <strong>{line.bankDesc}</strong>
                    </td>
                    <td>
                      <span className="erp-code-pill">{line.ledgerRef}</span>
                    </td>
                    <td>{line.amount}</td>
                    <td>
                      <span
                        className={`erp-badge ${line.matched ? 'erp-badge-success' : 'erp-badge-warning'}`}
                      >
                        {line.matched ? 'Matched' : 'Unmatched'}
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className={`erp-btn erp-btn-sm ${line.matched ? '' : 'erp-btn-primary'}`}
                        onClick={() => handleToggleMatch(line.id)}
                      >
                        {line.matched ? 'Unmatch' : 'Match Line'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'budgets' && (
        <div className="erp-card">
          <div className="erp-card-head">
            <h2 className="erp-card-title">Budgets &amp; Cost Centers</h2>
            <button
              type="button"
              className="erp-btn erp-btn-primary erp-btn-sm"
              onClick={() => setShowBudgetModal(true)}
            >
              + Create Budget
            </button>
          </div>
          <div className="erp-table-wrap">
            <table className="erp-table">
              <thead>
                <tr>
                  <th scope="col">Cost Center</th>
                  <th scope="col">Fiscal Year</th>
                  <th scope="col">Allocated</th>
                  <th scope="col">Utilized</th>
                  <th scope="col">Utilization</th>
                </tr>
              </thead>
              <tbody>
                {budgets.map((b) => (
                  <tr key={b.id}>
                    <td>
                      <strong>{b.costCenter}</strong>
                    </td>
                    <td>{b.fiscalYear}</td>
                    <td>{b.allocated}</td>
                    <td>{b.utilized}</td>
                    <td>
                      <div className="erp-progress-cell">
                        <span className="erp-progress-label">{b.pct}%</span>
                        <div className="erp-progress-track">
                          <div className="erp-progress-fill" style={{ width: `${b.pct}%` }} />
                        </div>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'assets' && (
        <div className="erp-card">
          <div className="erp-card-head">
            <h2 className="erp-card-title">Fixed Assets &amp; Depreciation Register</h2>
            <button
              type="button"
              className="erp-btn erp-btn-primary erp-btn-sm"
              onClick={() => setToastMsg('Posted monthly depreciation run (BDT 87,500) to GL.')}
            >
              Run Monthly Depreciation
            </button>
          </div>
          <div className="erp-table-wrap">
            <table className="erp-table">
              <thead>
                <tr>
                  <th scope="col">Asset ID</th>
                  <th scope="col">Asset Name</th>
                  <th scope="col">Category</th>
                  <th scope="col">Acquisition Cost</th>
                  <th scope="col">Accum. Depr.</th>
                  <th scope="col">Net Book Value</th>
                  <th scope="col">Method</th>
                </tr>
              </thead>
              <tbody>
                {assets.map((a) => (
                  <tr key={a.id}>
                    <td>
                      <span className="erp-code-pill">{a.id}</span>
                    </td>
                    <td>
                      <strong>{a.name}</strong>
                    </td>
                    <td>{a.category}</td>
                    <td>{a.cost}</td>
                    <td>{a.accumDepr}</td>
                    <td>
                      <strong>{a.nbv}</strong>
                    </td>
                    <td>{a.rate}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Bank Modal */}
      {showBankModal && (
        <div
          className="erp-modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="bnk-modal-title"
        >
          <button
            type="button"
            className="erp-modal-scrim"
            aria-label="Close modal"
            onClick={() => setShowBankModal(false)}
          />
          <form className="erp-modal-box" onSubmit={handleAddBank}>
            <div className="erp-modal-head">
              <h2 id="bnk-modal-title">Add Bank Account</h2>
              <button
                type="button"
                className="erp-btn erp-btn-sm"
                onClick={() => setShowBankModal(false)}
              >
                Close
              </button>
            </div>
            <div className="erp-form-grid">
              <label className="erp-form-field">
                <span>Bank Name</span>
                <input
                  type="text"
                  required
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  placeholder="e.g., City Bank PLC"
                />
              </label>
              <label className="erp-form-field">
                <span>Branch</span>
                <input
                  type="text"
                  value={bankBranch}
                  onChange={(e) => setBankBranch(e.target.value)}
                  placeholder="e.g., Motijheel Branch"
                />
              </label>
              <label className="erp-form-field">
                <span>Account Number</span>
                <input
                  type="text"
                  value={bankAccNo}
                  onChange={(e) => setBankAccNo(e.target.value)}
                  placeholder="e.g., A/C •••• 4420"
                />
              </label>
              <label className="erp-form-field">
                <span>Opening Balance (BDT)</span>
                <input
                  type="text"
                  required
                  value={bankBalance}
                  onChange={(e) => setBankBalance(e.target.value)}
                />
              </label>
            </div>
            <div className="erp-page-actions">
              <button type="submit" className="erp-btn erp-btn-primary">
                Save Bank Account
              </button>
              <button type="button" className="erp-btn" onClick={() => setShowBankModal(false)}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Import Statement Modal */}
      {showStmtModal && (
        <div
          className="erp-modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="stmt-modal-title"
        >
          <button
            type="button"
            className="erp-modal-scrim"
            aria-label="Close modal"
            onClick={() => setShowStmtModal(false)}
          />
          <form className="erp-modal-box" onSubmit={handleImportStatement}>
            <div className="erp-modal-head">
              <h2 id="stmt-modal-title">Import Bank Statement</h2>
              <button
                type="button"
                className="erp-btn erp-btn-sm"
                onClick={() => setShowStmtModal(false)}
              >
                Close
              </button>
            </div>
            <p className="erp-page-sub">
              Simulate importing a BEFTN / RTGS statement batch from Dutch-Bangla Bank PLC.
            </p>
            <div className="erp-page-actions">
              <button type="submit" className="erp-btn erp-btn-primary">
                Import Sample Statement Line
              </button>
              <button type="button" className="erp-btn" onClick={() => setShowStmtModal(false)}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Create Budget Modal */}
      {showBudgetModal && (
        <div
          className="erp-modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="bdg-modal-title"
        >
          <button
            type="button"
            className="erp-modal-scrim"
            aria-label="Close modal"
            onClick={() => setShowBudgetModal(false)}
          />
          <form className="erp-modal-box" onSubmit={handleCreateBudget}>
            <div className="erp-modal-head">
              <h2 id="bdg-modal-title">Create Cost Center Budget</h2>
              <button
                type="button"
                className="erp-btn erp-btn-sm"
                onClick={() => setShowBudgetModal(false)}
              >
                Close
              </button>
            </div>
            <div className="erp-form-grid">
              <label className="erp-form-field">
                <span>Cost Center Name</span>
                <input
                  type="text"
                  required
                  value={costCenter}
                  onChange={(e) => setCostCenter(e.target.value)}
                  placeholder="e.g., Sylhet Sales Office"
                />
              </label>
              <label className="erp-form-field">
                <span>Allocated Budget (BDT)</span>
                <input
                  type="text"
                  required
                  value={budgetAmt}
                  onChange={(e) => setBudgetAmt(e.target.value)}
                />
              </label>
            </div>
            <div className="erp-page-actions">
              <button type="submit" className="erp-btn erp-btn-primary">
                Save Budget
              </button>
              <button type="button" className="erp-btn" onClick={() => setShowBudgetModal(false)}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </ErpShell>
  );
}
