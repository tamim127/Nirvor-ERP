'use client';

import Link from 'next/link';
import { type FormEvent, useState } from 'react';
import { ApiError, apiCreatePayrollRun } from '../../lib/api-client';
import { getCachedAuthSession } from '../../lib/auth-session';
import { ErpShell } from '../erp-shell';
import '../erp.css';
import '../erp-modules.css';
import '../erp-stage2-fin.css';

type RunStatus = 'Disbursed' | 'Approved' | 'Draft';

interface PayrollRun {
  id: string;
  period: string;
  payDate: string;
  employees: number;
  grossBdt: string;
  deductionsBdt: string;
  netBdt: string;
  status: RunStatus;
  bankBatch: string;
}

interface SalaryStructure {
  grade: string;
  role: string;
  basic: string;
  houseRent: string;
  medical: string;
  conveyance: string;
  gross: string;
}

const INITIAL_RUNS: PayrollRun[] = [
  {
    id: 'PR-2026-11',
    period: 'November 2026',
    payDate: 'Nov 30, 2026',
    employees: 248,
    grossBdt: 'BDT 28,40,000',
    deductionsBdt: 'BDT 3,60,000',
    netBdt: 'BDT 24,80,000',
    status: 'Approved',
    bankBatch: 'DBBL-PAY-20261130',
  },
  {
    id: 'PR-2026-10',
    period: 'October 2026',
    payDate: 'Oct 31, 2026',
    employees: 244,
    grossBdt: 'BDT 27,95,000',
    deductionsBdt: 'BDT 3,52,000',
    netBdt: 'BDT 24,43,000',
    status: 'Disbursed',
    bankBatch: 'DBBL-PAY-20261031',
  },
  {
    id: 'PR-2026-09',
    period: 'September 2026',
    payDate: 'Sep 30, 2026',
    employees: 241,
    grossBdt: 'BDT 27,50,000',
    deductionsBdt: 'BDT 3,45,000',
    netBdt: 'BDT 24,05,000',
    status: 'Disbursed',
    bankBatch: 'DBBL-PAY-20260930',
  },
  {
    id: 'PR-2026-08',
    period: 'August 2026',
    payDate: 'Aug 31, 2026',
    employees: 238,
    grossBdt: 'BDT 27,10,000',
    deductionsBdt: 'BDT 3,40,000',
    netBdt: 'BDT 23,70,000',
    status: 'Disbursed',
    bankBatch: 'DBBL-PAY-20260831',
  },
];

const SALARY_STRUCTURES: SalaryStructure[] = [
  {
    grade: 'Grade A1',
    role: 'Executive & Management',
    basic: 'BDT 85,000',
    houseRent: 'BDT 42,500',
    medical: 'BDT 8,500',
    conveyance: 'BDT 6,000',
    gross: 'BDT 1,42,000',
  },
  {
    grade: 'Grade B2',
    role: 'Department Managers',
    basic: 'BDT 52,000',
    houseRent: 'BDT 26,000',
    medical: 'BDT 5,200',
    conveyance: 'BDT 4,800',
    gross: 'BDT 88,000',
  },
  {
    grade: 'Grade C1',
    role: 'Officers & Analysts',
    basic: 'BDT 30,000',
    houseRent: 'BDT 15,000',
    medical: 'BDT 3,500',
    conveyance: 'BDT 3,500',
    gross: 'BDT 52,000',
  },
  {
    grade: 'Grade D1',
    role: 'Support & Store Staff',
    basic: 'BDT 16,000',
    houseRent: 'BDT 8,000',
    medical: 'BDT 2,000',
    conveyance: 'BDT 2,000',
    gross: 'BDT 28,000',
  },
];

const LOANS_AND_TAX = [
  {
    emp: 'Tanvir Hasan (EMP-001)',
    item: 'TDS Income Tax (Monthly)',
    amount: 'BDT 14,200',
    status: 'Auto-Deducted',
  },
  {
    emp: 'Nusrat Jahan (EMP-002)',
    item: 'Provident Fund (10% Match)',
    amount: 'BDT 8,800',
    status: 'Matched',
  },
  {
    emp: 'Arif Hossain (EMP-005)',
    item: 'Staff Festival Advance (3/6)',
    amount: 'BDT 5,000',
    status: 'Active Loan',
  },
  {
    emp: 'Saiful Islam (EMP-006)',
    item: 'TDS Income Tax (Monthly)',
    amount: 'BDT 4,100',
    status: 'Auto-Deducted',
  },
];

function runBadgeClass(status: RunStatus): string {
  if (status === 'Disbursed') return 'erp-badge erp-badge-success';
  if (status === 'Approved') return 'erp-badge erp-badge-info';
  return 'erp-badge erp-badge-warning';
}

export default function PayrollPage() {
  const [runs, setRuns] = useState<PayrollRun[]>(INITIAL_RUNS);
  const [activeTab, setActiveTab] = useState<'runs' | 'structures' | 'loans'>('runs');
  const [selectedRunId, setSelectedRunId] = useState<string>(INITIAL_RUNS[0]?.id ?? 'PR-2026-11');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showPayslipModal, setShowPayslipModal] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncStatus, setSyncStatus] = useState<{
    mode: 'live' | 'preview';
    message: string;
  } | null>(null);

  const [newPeriod, setNewPeriod] = useState('December 2026');
  const [newPayDate, setNewPayDate] = useState('Dec 31, 2026');
  const [newEmployees, setNewEmployees] = useState('250');

  const selectedRun = runs.find((r) => r.id === selectedRunId) ?? runs[0];

  const handleCreateRun = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextIdx = 12 + runs.length - INITIAL_RUNS.length;
    const previewId = `PR-2026-${nextIdx}`;
    const employeeCount = Number(newEmployees) || 248;
    const created: PayrollRun = {
      id: previewId,
      period: newPeriod,
      payDate: newPayDate,
      employees: employeeCount,
      grossBdt: 'BDT 28,65,000',
      deductionsBdt: 'BDT 3,65,000',
      netBdt: 'BDT 25,00,000',
      status: 'Draft',
      bankBatch: `DBBL-PAY-2026${nextIdx}`,
    };
    setRuns((prev) => [created, ...prev]);
    setSelectedRunId(created.id);
    setShowCreateModal(false);
    setIsSyncing(true);

    const session = getCachedAuthSession();
    const scope = {
      ...(session?.tenantId ? { tenantId: session.tenantId } : {}),
      ...(session?.branchId ? { branchId: session.branchId } : {}),
    };

    try {
      const response = await apiCreatePayrollRun(
        {
          commandId: crypto.randomUUID(),
          period: created.period,
          payDate: created.payDate,
          employeeCount,
        },
        scope,
      );
      const savedId = response.payrollRunId || previewId;
      setRuns((prev) => prev.map((r) => (r.id === previewId ? { ...r, id: savedId } : r)));
      setSelectedRunId(savedId);
      setSyncStatus({
        mode: 'live',
        message: `Synced with live API — payroll run ${savedId} saved for ${created.period}.`,
      });
      setToastMsg(`Created draft payroll run ${savedId} for ${created.period}.`);
    } catch (error) {
      const reason =
        error instanceof ApiError
          ? error.status === 0
            ? 'API offline'
            : error.status === 401 || error.status === 403
              ? 'unauthenticated'
              : error.message
          : 'API unavailable';
      setSyncStatus({
        mode: 'preview',
        message: `Local preview mode (${reason}) — ${previewId} is shown locally and not persisted to the server.`,
      });
      setToastMsg('');
    } finally {
      setIsSyncing(false);
    }
  };

  const updateRunStatus = (id: string, status: RunStatus) => {
    setRuns((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
    setToastMsg(`Payroll run ${id} marked as ${status}.`);
  };

  return (
    <ErpShell searchPlaceholder="Search payroll run, salary grade, or employee...">
      <nav className="erp-breadcrumb" aria-label="Breadcrumb">
        <Link href="/erp/hr">HR &amp; Payroll</Link>
        <span aria-hidden="true">&gt;</span>
        <span>Payroll Management</span>
      </nav>

      <header className="erp-page-head">
        <div>
          <h1 className="erp-page-title">Payroll Management</h1>
          <p className="erp-page-sub">
            Process monthly salary runs, BDT payslips, TDS income tax, and staff loans.
          </p>
        </div>
        <div className="erp-page-actions">
          <button type="button" className="erp-btn" onClick={() => setShowPayslipModal(true)}>
            Preview Payslip
          </button>
          <button
            type="button"
            className="erp-btn erp-btn-primary"
            onClick={() => setShowCreateModal(true)}
          >
            + Create Payroll Run
          </button>
        </div>
      </header>

      {syncStatus && (
        <div
          className="erp-toast-banner"
          role="status"
          aria-live="polite"
          style={{
            borderColor: syncStatus.mode === 'live' ? '#86efac' : '#fcd34d',
            background: syncStatus.mode === 'live' ? '#f0fdf4' : '#fffbeb',
            color: syncStatus.mode === 'live' ? '#166534' : '#92400e',
          }}
        >
          <span>{syncStatus.message}</span>
          <button
            type="button"
            className="erp-btn erp-btn-sm"
            onClick={() => setSyncStatus(null)}
            aria-label="Dismiss sync status"
          >
            Dismiss
          </button>
        </div>
      )}

      {toastMsg && !syncStatus && (
        <div className="erp-toast-banner" role="status">
          <span>{toastMsg}</span>
          <button type="button" className="erp-btn erp-btn-sm" onClick={() => setToastMsg('')}>
            Dismiss
          </button>
        </div>
      )}

      {/* 4 KPIs */}
      <section className="erp-kpi-grid-4" aria-label="Payroll metrics">
        <div className="erp-kpi-card">
          <div className="erp-kpi-body">
            <div className="erp-kpi-label">Monthly Net Payroll</div>
            <div className="erp-kpi-value">BDT 24,80,000</div>
            <div className="erp-kpi-trend">248 employees</div>
          </div>
        </div>
        <div className="erp-kpi-card">
          <div className="erp-kpi-body">
            <div className="erp-kpi-label">Net Disbursed (YTD)</div>
            <div className="erp-kpi-value">BDT 2,64,20,000</div>
            <div className="erp-kpi-trend">100% on-time</div>
          </div>
        </div>
        <div className="erp-kpi-card">
          <div className="erp-kpi-body">
            <div className="erp-kpi-label">TDS Tax &amp; PF (MTD)</div>
            <div className="erp-kpi-value">BDT 3,60,000</div>
            <div className="erp-kpi-trend">NBR compliant</div>
          </div>
        </div>
        <div className="erp-kpi-card">
          <div className="erp-kpi-body">
            <div className="erp-kpi-label">Salary Structures</div>
            <div className="erp-kpi-value">4 Grades</div>
            <div className="erp-kpi-trend">Active across org</div>
          </div>
        </div>
      </section>

      <div className="erp-subtabs" role="tablist" aria-label="Payroll sections">
        {(
          [
            { id: 'runs', label: 'Payroll Runs' },
            { id: 'structures', label: 'Salary Structures' },
            { id: 'loans', label: 'Loans & Tax Summary' },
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

      {activeTab === 'runs' && (
        <div className="erp-s2-grid-main">
          <div className="erp-card">
            <div className="erp-card-head">
              <h2 className="erp-card-title">Payroll Periods &amp; Runs</h2>
            </div>

            <div className="erp-table-wrap">
              <table className="erp-table">
                <thead>
                  <tr>
                    <th scope="col">Run ID</th>
                    <th scope="col">Period</th>
                    <th scope="col">Pay Date</th>
                    <th scope="col">Headcount</th>
                    <th scope="col">Gross (BDT)</th>
                    <th scope="col">Net Pay (BDT)</th>
                    <th scope="col">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {runs.map((run) => (
                    <tr
                      key={run.id}
                      className={selectedRun?.id === run.id ? 'erp-table-row-selected' : ''}
                    >
                      <td>
                        <button
                          type="button"
                          className="erp-row-trigger"
                          onClick={() => setSelectedRunId(run.id)}
                        >
                          {run.id}
                        </button>
                      </td>
                      <td>{run.period}</td>
                      <td>{run.payDate}</td>
                      <td>{run.employees}</td>
                      <td>{run.grossBdt}</td>
                      <td>
                        <strong>{run.netBdt}</strong>
                      </td>
                      <td>
                        <span className={runBadgeClass(run.status)}>{run.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="erp-mobile-cards">
              {runs.map((run) => (
                <button
                  key={run.id}
                  type="button"
                  className={`erp-mobile-card-btn ${selectedRun?.id === run.id ? 'erp-mobile-card-btn-active' : ''}`}
                  onClick={() => setSelectedRunId(run.id)}
                >
                  <div className="erp-kv-row">
                    <strong>{run.period}</strong>
                    <span className={runBadgeClass(run.status)}>{run.status}</span>
                  </div>
                  <div className="erp-kv-row">
                    <span>
                      {run.id} • {run.employees} staff
                    </span>
                    <strong>{run.netBdt}</strong>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {selectedRun && (
            <aside className="erp-drawer-panel erp-s2-drawer-enter">
              <div className="erp-card-head">
                <div>
                  <h2 className="erp-card-title">{selectedRun.period}</h2>
                  <p className="erp-page-sub">{selectedRun.id}</p>
                </div>
                <span className={runBadgeClass(selectedRun.status)}>{selectedRun.status}</span>
              </div>

              <div className="erp-kv-list">
                <div className="erp-kv-row">
                  <span>Pay Date</span>
                  <strong>{selectedRun.payDate}</strong>
                </div>
                <div className="erp-kv-row">
                  <span>Employees</span>
                  <strong>{selectedRun.employees}</strong>
                </div>
                <div className="erp-kv-row">
                  <span>Gross Earnings</span>
                  <strong>{selectedRun.grossBdt}</strong>
                </div>
                <div className="erp-kv-row">
                  <span>Total Deductions</span>
                  <strong>{selectedRun.deductionsBdt}</strong>
                </div>
                <div className="erp-kv-row">
                  <span>Net Payable</span>
                  <strong>{selectedRun.netBdt}</strong>
                </div>
                <div className="erp-kv-row">
                  <span>Bank Batch</span>
                  <strong>{selectedRun.bankBatch}</strong>
                </div>
              </div>

              <div className="erp-page-actions" style={{ marginTop: 16 }}>
                {selectedRun.status === 'Draft' && (
                  <button
                    type="button"
                    className="erp-btn erp-btn-primary erp-btn-sm"
                    onClick={() => updateRunStatus(selectedRun.id, 'Approved')}
                  >
                    Approve Run
                  </button>
                )}
                {selectedRun.status === 'Approved' && (
                  <button
                    type="button"
                    className="erp-btn erp-btn-primary erp-btn-sm"
                    onClick={() => updateRunStatus(selectedRun.id, 'Disbursed')}
                  >
                    Disburse Payroll
                  </button>
                )}
                <button
                  type="button"
                  className="erp-btn erp-btn-sm"
                  onClick={() => setShowPayslipModal(true)}
                >
                  Payslip Preview
                </button>
              </div>
            </aside>
          )}
        </div>
      )}

      {activeTab === 'structures' && (
        <div className="erp-card">
          <div className="erp-card-head">
            <h2 className="erp-card-title">Salary Structures (Bangladesh Standard)</h2>
          </div>
          <div className="erp-table-wrap">
            <table className="erp-table">
              <thead>
                <tr>
                  <th scope="col">Grade</th>
                  <th scope="col">Role Band</th>
                  <th scope="col">Basic (50%)</th>
                  <th scope="col">House Rent</th>
                  <th scope="col">Medical</th>
                  <th scope="col">Conveyance</th>
                  <th scope="col">Gross Salary</th>
                </tr>
              </thead>
              <tbody>
                {SALARY_STRUCTURES.map((s) => (
                  <tr key={s.grade}>
                    <td>
                      <span className="erp-code-pill">{s.grade}</span>
                    </td>
                    <td>{s.role}</td>
                    <td>{s.basic}</td>
                    <td>{s.houseRent}</td>
                    <td>{s.medical}</td>
                    <td>{s.conveyance}</td>
                    <td>
                      <strong>{s.gross}</strong>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'loans' && (
        <div className="erp-card">
          <div className="erp-card-head">
            <h2 className="erp-card-title">Employee Loans, Provident Fund &amp; TDS Summary</h2>
          </div>
          <div className="erp-list-stack">
            {LOANS_AND_TAX.map((item) => (
              <div key={`${item.emp}-${item.item}`} className="erp-list-row">
                <div>
                  <div className="erp-list-title">{item.emp}</div>
                  <div className="erp-list-sub">{item.item}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <strong className="erp-tabular">{item.amount}</strong>
                  <div className="erp-list-sub">{item.status}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Create Payroll Run Modal */}
      {showCreateModal && (
        <div
          className="erp-modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pr-modal-title"
        >
          <button
            type="button"
            className="erp-modal-scrim"
            aria-label="Close modal"
            onClick={() => setShowCreateModal(false)}
          />
          <form className="erp-modal-box" onSubmit={handleCreateRun}>
            <div className="erp-modal-head">
              <h2 id="pr-modal-title">Create Payroll Run</h2>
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
                <span>Payroll Period</span>
                <input
                  type="text"
                  required
                  value={newPeriod}
                  onChange={(e) => setNewPeriod(e.target.value)}
                />
              </label>
              <label className="erp-form-field">
                <span>Pay Date</span>
                <input
                  type="text"
                  required
                  value={newPayDate}
                  onChange={(e) => setNewPayDate(e.target.value)}
                />
              </label>
              <label className="erp-form-field">
                <span>Eligible Employees</span>
                <input
                  type="number"
                  required
                  value={newEmployees}
                  onChange={(e) => setNewEmployees(e.target.value)}
                />
              </label>
            </div>
            <div className="erp-page-actions">
              <button type="submit" className="erp-btn erp-btn-primary" disabled={isSyncing}>
                {isSyncing ? 'Generating...' : 'Generate Draft Run'}
              </button>
              <button type="button" className="erp-btn" onClick={() => setShowCreateModal(false)}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Payslip Preview Modal */}
      {showPayslipModal && (
        <div
          className="erp-modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="payslip-title"
        >
          <button
            type="button"
            className="erp-modal-scrim"
            aria-label="Close modal"
            onClick={() => setShowPayslipModal(false)}
          />
          <div className="erp-modal-box">
            <div className="erp-modal-head">
              <h2 id="payslip-title">Payslip Preview</h2>
              <button
                type="button"
                className="erp-btn erp-btn-sm"
                onClick={() => setShowPayslipModal(false)}
              >
                Close
              </button>
            </div>
            <div className="erp-payslip-sheet">
              <div className="erp-payslip-head">
                <div>
                  <strong>ABC Trading Ltd. (Dhaka)</strong>
                  <div className="erp-list-sub">Employee: Tanvir Hasan (EMP-001)</div>
                </div>
                <span className="erp-badge erp-badge-success">
                  {selectedRun?.period ?? 'Nov 2026'}
                </span>
              </div>

              <div className="erp-kv-list">
                <div className="erp-kv-row">
                  <span>Basic Salary</span>
                  <strong>BDT 85,000</strong>
                </div>
                <div className="erp-kv-row">
                  <span>House Rent Allowance</span>
                  <strong>BDT 42,500</strong>
                </div>
                <div className="erp-kv-row">
                  <span>Medical &amp; Conveyance</span>
                  <strong>BDT 14,500</strong>
                </div>
                <div className="erp-kv-row">
                  <span>TDS Income Tax</span>
                  <strong>- BDT 14,200</strong>
                </div>
                <div className="erp-kv-row">
                  <span>Provident Fund (10%)</span>
                  <strong>- BDT 8,500</strong>
                </div>
              </div>

              <div className="erp-payslip-net">
                <span>Net Salary Payable</span>
                <span>BDT 1,19,300</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </ErpShell>
  );
}
