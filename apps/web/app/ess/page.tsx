'use client';

import { type FormEvent, useState } from 'react';
import { EssShell, type EssTab } from './ess-shell';

interface LeaveRequest {
  id: string;
  type: string;
  dates: string;
  days: number;
  status: 'Approved' | 'Pending';
  reason: string;
}

interface AttendanceEntry {
  date: string;
  checkIn: string;
  checkOut: string;
  hours: string;
  status: 'Present' | 'Late' | 'Correction Pending';
}

interface PayslipRecord {
  id: string;
  month: string;
  basic: number;
  allowances: number;
  deductions: number;
  netPay: number;
  paidOn: string;
}

interface ExpenseClaim {
  id: string;
  title: string;
  category: string;
  amount: number;
  date: string;
  status: 'Approved' | 'Pending';
}

const INITIAL_LEAVES: LeaveRequest[] = [
  {
    id: 'LV-2026-041',
    type: 'Annual Leave',
    dates: 'Dec 10 – Dec 12, 2026',
    days: 3,
    status: 'Approved',
    reason: 'Family travel to Sylhet',
  },
  {
    id: 'LV-2026-038',
    type: 'Casual Leave',
    dates: 'Nov 14, 2026',
    days: 1,
    status: 'Approved',
    reason: 'Personal bank errand',
  },
];

const INITIAL_ATTENDANCE: AttendanceEntry[] = [
  {
    date: 'Nov 30, 2026',
    checkIn: '09:04 AM',
    checkOut: '06:12 PM',
    hours: '9h 08m',
    status: 'Present',
  },
  {
    date: 'Nov 29, 2026',
    checkIn: '09:28 AM',
    checkOut: '06:05 PM',
    hours: '8h 37m',
    status: 'Late',
  },
  {
    date: 'Nov 28, 2026',
    checkIn: '08:57 AM',
    checkOut: '06:00 PM',
    hours: '9h 03m',
    status: 'Present',
  },
];

const PAYSLIPS: PayslipRecord[] = [
  {
    id: 'PS-2026-11',
    month: 'November 2026',
    basic: 55000,
    allowances: 25000,
    deductions: 5500,
    netPay: 74500,
    paidOn: 'Nov 30, 2026',
  },
  {
    id: 'PS-2026-10',
    month: 'October 2026',
    basic: 55000,
    allowances: 25000,
    deductions: 5500,
    netPay: 74500,
    paidOn: 'Oct 31, 2026',
  },
];

const INITIAL_EXPENSES: ExpenseClaim[] = [
  {
    id: 'EXP-108',
    title: 'Client Visit Transport (Gulshan)',
    category: 'Travel',
    amount: 1450,
    date: 'Nov 27, 2026',
    status: 'Approved',
  },
  {
    id: 'EXP-109',
    title: 'Team Lunch — Sprint Review',
    category: 'Meals',
    amount: 3200,
    date: 'Nov 29, 2026',
    status: 'Pending',
  },
];

function formatBdt(amount: number): string {
  return `BDT ${amount.toLocaleString('en-US')}`;
}

export default function EssPage() {
  const [activeTab, setActiveTab] = useState<EssTab>('home');
  const [clockedIn, setClockedIn] = useState(true);
  const [lastPunch, setLastPunch] = useState('09:04 AM • Head Office, Dhaka');

  const [leaves, setLeaves] = useState<LeaveRequest[]>(INITIAL_LEAVES);
  const [attendance, setAttendance] = useState<AttendanceEntry[]>(INITIAL_ATTENDANCE);
  const [expenses, setExpenses] = useState<ExpenseClaim[]>(INITIAL_EXPENSES);

  // Modals
  const [leaveModalOpen, setLeaveModalOpen] = useState(false);
  const [leaveType, setLeaveType] = useState('Annual Leave');
  const [leaveDates, setLeaveDates] = useState('');
  const [leaveReason, setLeaveReason] = useState('');

  const [correctionModalOpen, setCorrectionModalOpen] = useState(false);
  const [corrDate, setCorrDate] = useState('Nov 29, 2026');
  const [corrCheckIn, setCorrCheckIn] = useState('09:00 AM');

  const [selectedPayslip, setSelectedPayslip] = useState<PayslipRecord | null>(null);

  const [expenseModalOpen, setExpenseModalOpen] = useState(false);
  const [expTitle, setExpTitle] = useState('');
  const [expCategory, setExpCategory] = useState('Travel');
  const [expAmount, setExpAmount] = useState('');

  function handleClockToggle() {
    const next = !clockedIn;
    setClockedIn(next);
    setLastPunch(next ? 'Just now • Clocked In (Dhaka)' : 'Just now • Clocked Out');
  }

  function handleApplyLeave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!leaveDates.trim()) return;
    setLeaves((prev) => [
      {
        id: `LV-2026-0${42 + prev.length}`,
        type: leaveType,
        dates: leaveDates.trim(),
        days: 1,
        status: 'Pending',
        reason: leaveReason.trim() || 'Requested via ESS',
      },
      ...prev,
    ]);
    setLeaveDates('');
    setLeaveReason('');
    setLeaveModalOpen(false);
    setActiveTab('leave');
  }

  function handleRequestCorrection(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAttendance((prev) => [
      {
        date: corrDate,
        checkIn: corrCheckIn,
        checkOut: '06:00 PM',
        hours: '9h 00m',
        status: 'Correction Pending',
      },
      ...prev,
    ]);
    setCorrectionModalOpen(false);
    setActiveTab('attendance');
  }

  function handleSubmitExpense(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!expTitle.trim()) return;
    const amt = Math.max(10, Number.parseInt(expAmount, 10) || 500);
    setExpenses((prev) => [
      {
        id: `EXP-${110 + prev.length}`,
        title: expTitle.trim(),
        category: expCategory,
        amount: amt,
        date: 'Today',
        status: 'Pending',
      },
      ...prev,
    ]);
    setExpTitle('');
    setExpAmount('');
    setExpenseModalOpen(false);
    setActiveTab('expenses');
  }

  return (
    <>
      <EssShell activeTab={activeTab} onSelectTab={setActiveTab}>
        {(session) => (
          <>
            {activeTab === 'home' ? (
              <>
                <section className="ess-hero-card">
                  <div>
                    <h1 className="ess-hero-title">Good Morning, {session.fullName}</h1>
                    <p className="ess-hero-sub">
                      {session.role} &middot; {session.organizationName} &middot;{' '}
                      {session.branchName}
                    </p>
                  </div>

                  <div className="ess-clock-box">
                    <div>
                      <div style={{ fontSize: '0.78rem', opacity: 0.85 }}>
                        Today&apos;s Attendance
                      </div>
                      <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>
                        {clockedIn ? 'Clocked In' : 'Clocked Out'} &middot; {lastPunch}
                      </div>
                    </div>
                    <button type="button" className="ess-clock-btn" onClick={handleClockToggle}>
                      {clockedIn ? 'Clock Out' : 'Clock In'}
                    </button>
                  </div>
                </section>

                <section className="ess-card" aria-label="Quick actions">
                  <div className="ess-card-head">
                    <h2 className="ess-card-title">Quick Actions</h2>
                  </div>
                  <div className="ess-quick-grid">
                    <button
                      type="button"
                      className="ess-quick-btn"
                      onClick={() => setLeaveModalOpen(true)}
                    >
                      <span>+ Apply for Leave</span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--ess-muted)' }}>
                        14 days remaining
                      </span>
                    </button>
                    <button
                      type="button"
                      className="ess-quick-btn"
                      onClick={() => setCorrectionModalOpen(true)}
                    >
                      <span>Attendance Correction</span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--ess-muted)' }}>
                        Fix punch time
                      </span>
                    </button>
                    <button
                      type="button"
                      className="ess-quick-btn"
                      onClick={() => setSelectedPayslip(PAYSLIPS[0] ?? null)}
                    >
                      <span>Latest Payslip</span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--ess-muted)' }}>
                        BDT 74,500 Net
                      </span>
                    </button>
                    <button
                      type="button"
                      className="ess-quick-btn"
                      onClick={() => setExpenseModalOpen(true)}
                    >
                      <span>+ Submit Expense</span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--ess-muted)' }}>
                        Reimbursement claim
                      </span>
                    </button>
                  </div>
                </section>
              </>
            ) : null}

            {activeTab === 'leave' ? (
              <>
                <section className="ess-stats-grid" aria-label="Leave balances">
                  <div className="ess-stat-card">
                    <div className="ess-stat-label">Annual Leave</div>
                    <div className="ess-stat-val">14 Days</div>
                  </div>
                  <div className="ess-stat-card">
                    <div className="ess-stat-label">Sick Leave</div>
                    <div className="ess-stat-val">10 Days</div>
                  </div>
                  <div className="ess-stat-card">
                    <div className="ess-stat-label">Casual Leave</div>
                    <div className="ess-stat-val">6 Days</div>
                  </div>
                </section>

                <section className="ess-card">
                  <div className="ess-card-head">
                    <h2 className="ess-card-title">My Leave Requests</h2>
                    <button
                      type="button"
                      className="ess-btn-primary"
                      onClick={() => setLeaveModalOpen(true)}
                    >
                      + Apply for Leave
                    </button>
                  </div>
                  <div className="ess-table-wrap">
                    <table className="ess-table">
                      <thead>
                        <tr>
                          <th>ID</th>
                          <th>Type</th>
                          <th>Dates</th>
                          <th>Days</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {leaves.map((lv) => (
                          <tr key={lv.id}>
                            <td>{lv.id}</td>
                            <td>{lv.type}</td>
                            <td>{lv.dates}</td>
                            <td>{lv.days}</td>
                            <td>
                              <span
                                className={`ess-pill ${
                                  lv.status === 'Approved' ? 'ess-pill-green' : 'ess-pill-amber'
                                }`}
                              >
                                {lv.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              </>
            ) : null}

            {activeTab === 'attendance' ? (
              <section className="ess-card">
                <div className="ess-card-head">
                  <h2 className="ess-card-title">My Attendance Log</h2>
                  <button
                    type="button"
                    className="ess-btn-primary"
                    onClick={() => setCorrectionModalOpen(true)}
                  >
                    + Correction Request
                  </button>
                </div>
                <div className="ess-table-wrap">
                  <table className="ess-table">
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Check In</th>
                        <th>Check Out</th>
                        <th>Hours</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {attendance.map((row) => (
                        <tr key={`${row.date}-${row.checkIn}`}>
                          <td>{row.date}</td>
                          <td>{row.checkIn}</td>
                          <td>{row.checkOut}</td>
                          <td>{row.hours}</td>
                          <td>
                            <span
                              className={`ess-pill ${
                                row.status === 'Present' ? 'ess-pill-green' : 'ess-pill-amber'
                              }`}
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

            {activeTab === 'payslips' ? (
              <section className="ess-card">
                <div className="ess-card-head">
                  <h2 className="ess-card-title">My Payslips</h2>
                </div>
                <div className="ess-table-wrap">
                  <table className="ess-table">
                    <thead>
                      <tr>
                        <th>Month</th>
                        <th>Gross</th>
                        <th>Deductions</th>
                        <th>Net Pay</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {PAYSLIPS.map((ps) => (
                        <tr key={ps.id}>
                          <td>{ps.month}</td>
                          <td>{formatBdt(ps.basic + ps.allowances)}</td>
                          <td>{formatBdt(ps.deductions)}</td>
                          <td>
                            <strong>{formatBdt(ps.netPay)}</strong>
                          </td>
                          <td>
                            <button
                              type="button"
                              className="ess-btn-secondary"
                              style={{ minHeight: 36, padding: '4px 10px', fontSize: '0.78rem' }}
                              onClick={() => setSelectedPayslip(ps)}
                            >
                              View Slip
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            ) : null}

            {activeTab === 'expenses' ? (
              <section className="ess-card">
                <div className="ess-card-head">
                  <h2 className="ess-card-title">My Expense Claims</h2>
                  <button
                    type="button"
                    className="ess-btn-primary"
                    onClick={() => setExpenseModalOpen(true)}
                  >
                    + Submit Expense
                  </button>
                </div>
                <div className="ess-table-wrap">
                  <table className="ess-table">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Title</th>
                        <th>Category</th>
                        <th>Amount</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {expenses.map((exp) => (
                        <tr key={exp.id}>
                          <td>{exp.id}</td>
                          <td>{exp.title}</td>
                          <td>{exp.category}</td>
                          <td>{formatBdt(exp.amount)}</td>
                          <td>
                            <span
                              className={`ess-pill ${
                                exp.status === 'Approved' ? 'ess-pill-green' : 'ess-pill-amber'
                              }`}
                            >
                              {exp.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            ) : null}

            {activeTab === 'profile' ? (
              <section className="ess-card">
                <div className="ess-card-head">
                  <h2 className="ess-card-title">My Profile</h2>
                </div>
                <div className="ess-stats-grid">
                  <div className="ess-stat-card">
                    <div className="ess-stat-label">Full Name</div>
                    <div className="ess-stat-val" style={{ fontSize: '1.05rem' }}>
                      {session.fullName}
                    </div>
                  </div>
                  <div className="ess-stat-card">
                    <div className="ess-stat-label">Email</div>
                    <div className="ess-stat-val" style={{ fontSize: '0.95rem' }}>
                      {session.email}
                    </div>
                  </div>
                  <div className="ess-stat-card">
                    <div className="ess-stat-label">Organization</div>
                    <div className="ess-stat-val" style={{ fontSize: '1.05rem' }}>
                      {session.organizationName}
                    </div>
                  </div>
                  <div className="ess-stat-card">
                    <div className="ess-stat-label">Branch</div>
                    <div className="ess-stat-val" style={{ fontSize: '1.05rem' }}>
                      {session.branchName}
                    </div>
                  </div>
                </div>
              </section>
            ) : null}
          </>
        )}
      </EssShell>

      {/* Apply Leave Modal */}
      {leaveModalOpen ? (
        <div
          className="ess-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="leave-modal-title"
        >
          <form className="ess-modal-card" onSubmit={handleApplyLeave}>
            <h2 id="leave-modal-title" className="ess-card-title">
              Apply for Leave
            </h2>
            <div className="ess-field">
              <label className="ess-label" htmlFor="ess-leave-type">
                Leave Type
              </label>
              <select
                id="ess-leave-type"
                className="ess-input"
                value={leaveType}
                onChange={(e) => setLeaveType(e.target.value)}
              >
                <option value="Annual Leave">Annual Leave</option>
                <option value="Sick Leave">Sick Leave</option>
                <option value="Casual Leave">Casual Leave</option>
              </select>
            </div>
            <div className="ess-field">
              <label className="ess-label" htmlFor="ess-leave-dates">
                Dates
              </label>
              <input
                id="ess-leave-dates"
                type="text"
                className="ess-input"
                placeholder="Dec 18 – Dec 19, 2026"
                value={leaveDates}
                onChange={(e) => setLeaveDates(e.target.value)}
                required
              />
            </div>
            <div className="ess-field">
              <label className="ess-label" htmlFor="ess-leave-reason">
                Reason
              </label>
              <input
                id="ess-leave-reason"
                type="text"
                className="ess-input"
                placeholder="Personal or medical reason"
                value={leaveReason}
                onChange={(e) => setLeaveReason(e.target.value)}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button
                type="button"
                className="ess-btn-secondary"
                onClick={() => setLeaveModalOpen(false)}
              >
                Cancel
              </button>
              <button type="submit" className="ess-btn-primary">
                Submit Request
              </button>
            </div>
          </form>
        </div>
      ) : null}

      {/* Attendance Correction Modal */}
      {correctionModalOpen ? (
        <div
          className="ess-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="corr-modal-title"
        >
          <form className="ess-modal-card" onSubmit={handleRequestCorrection}>
            <h2 id="corr-modal-title" className="ess-card-title">
              Attendance Correction Request
            </h2>
            <div className="ess-field">
              <label className="ess-label" htmlFor="ess-corr-date">
                Date
              </label>
              <input
                id="ess-corr-date"
                type="text"
                className="ess-input"
                value={corrDate}
                onChange={(e) => setCorrDate(e.target.value)}
                required
              />
            </div>
            <div className="ess-field">
              <label className="ess-label" htmlFor="ess-corr-in">
                Expected Check-In Time
              </label>
              <input
                id="ess-corr-in"
                type="text"
                className="ess-input"
                value={corrCheckIn}
                onChange={(e) => setCorrCheckIn(e.target.value)}
                required
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button
                type="button"
                className="ess-btn-secondary"
                onClick={() => setCorrectionModalOpen(false)}
              >
                Cancel
              </button>
              <button type="submit" className="ess-btn-primary">
                Submit Correction
              </button>
            </div>
          </form>
        </div>
      ) : null}

      {/* Payslip Detail Modal */}
      {selectedPayslip ? (
        <div
          className="ess-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ps-modal-title"
        >
          <div className="ess-modal-card">
            <h2 id="ps-modal-title" className="ess-card-title">
              Payslip — {selectedPayslip.month}
            </h2>
            <div className="ess-table-wrap">
              <table className="ess-table">
                <tbody>
                  <tr>
                    <td>Basic Salary</td>
                    <td>{formatBdt(selectedPayslip.basic)}</td>
                  </tr>
                  <tr>
                    <td>House Rent &amp; Allowances</td>
                    <td>{formatBdt(selectedPayslip.allowances)}</td>
                  </tr>
                  <tr>
                    <td>Tax &amp; Provident Fund</td>
                    <td>-{formatBdt(selectedPayslip.deductions)}</td>
                  </tr>
                  <tr>
                    <td>
                      <strong>Net Payable</strong>
                    </td>
                    <td>
                      <strong>{formatBdt(selectedPayslip.netPay)}</strong>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <button
              type="button"
              className="ess-btn-primary"
              onClick={() => setSelectedPayslip(null)}
            >
              Close
            </button>
          </div>
        </div>
      ) : null}

      {/* Expense Modal */}
      {expenseModalOpen ? (
        <div
          className="ess-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="exp-modal-title"
        >
          <form className="ess-modal-card" onSubmit={handleSubmitExpense}>
            <h2 id="exp-modal-title" className="ess-card-title">
              Submit Expense Claim
            </h2>
            <div className="ess-field">
              <label className="ess-label" htmlFor="ess-exp-title">
                Expense Title
              </label>
              <input
                id="ess-exp-title"
                type="text"
                className="ess-input"
                placeholder="Dhaka – Chattogram Travel"
                value={expTitle}
                onChange={(e) => setExpTitle(e.target.value)}
                required
              />
            </div>
            <div className="ess-field">
              <label className="ess-label" htmlFor="ess-exp-cat">
                Category
              </label>
              <select
                id="ess-exp-cat"
                className="ess-input"
                value={expCategory}
                onChange={(e) => setExpCategory(e.target.value)}
              >
                <option value="Travel">Travel</option>
                <option value="Meals">Meals</option>
                <option value="Office Supplies">Office Supplies</option>
              </select>
            </div>
            <div className="ess-field">
              <label className="ess-label" htmlFor="ess-exp-amt">
                Amount (BDT)
              </label>
              <input
                id="ess-exp-amt"
                type="number"
                min={1}
                className="ess-input"
                placeholder="1500"
                value={expAmount}
                onChange={(e) => setExpAmount(e.target.value)}
                required
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button
                type="button"
                className="ess-btn-secondary"
                onClick={() => setExpenseModalOpen(false)}
              >
                Cancel
              </button>
              <button type="submit" className="ess-btn-primary">
                Submit Claim
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </>
  );
}
