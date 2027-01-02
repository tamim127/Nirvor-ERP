'use client';

import Link from 'next/link';
import { type FormEvent, useEffect, useMemo, useState } from 'react';
import { ApiError, apiCreateEmployee } from '../../lib/api-client';
import { getCachedAuthSession } from '../../lib/auth-session';
import { type AppLocale, getInitialLocale, readStoredLocale, toBnDigits } from '../../lib/i18n';
import { ErpShell } from '../erp-shell';
import '../erp.css';
import '../erp-modules.css';

interface Employee {
  id: string;
  initials: string;
  name: string;
  email: string;
  phone: string;
  department: string;
  designation: string;
  reportingTo: string;
  joinDate: string;
  status: 'Active' | 'On Leave';
}

interface LeaveRequest {
  id: string;
  type: string;
  dates: string;
  status: 'Pending' | 'Approved' | 'Rejected';
}

const INITIAL_EMPLOYEES: Employee[] = [
  {
    id: 'EMP-001',
    initials: 'TH',
    name: 'Tanvir Hasan',
    email: 'tanvir@abctrading.com',
    phone: '+880 1712 345 678',
    department: 'Management',
    designation: 'General Manager',
    reportingTo: 'Board of Directors',
    joinDate: 'Jan 15, 2022',
    status: 'Active',
  },
  {
    id: 'EMP-002',
    initials: 'NJ',
    name: 'Nusrat Jahan',
    email: 'nusrat@abctrading.com',
    phone: '+880 1714 221 908',
    department: 'HR & Admin',
    designation: 'HR Manager',
    reportingTo: 'Tanvir Hasan',
    joinDate: 'Mar 01, 2022',
    status: 'Active',
  },
  {
    id: 'EMP-003',
    initials: 'RK',
    name: 'Rifat Karim',
    email: 'rifat@abctrading.com',
    phone: '+880 1819 450 112',
    department: 'Accounts',
    designation: 'Accounts Officer',
    reportingTo: 'Tanvir Hasan',
    joinDate: 'Apr 10, 2022',
    status: 'Active',
  },
  {
    id: 'EMP-004',
    initials: 'SA',
    name: 'Sharmin Akter',
    email: 'sharmin@abctrading.com',
    phone: '+880 1911 882 340',
    department: 'Sales',
    designation: 'Sales Executive',
    reportingTo: 'Tanvir Hasan',
    joinDate: 'May 18, 2023',
    status: 'Active',
  },
  {
    id: 'EMP-005',
    initials: 'AH',
    name: 'Arif Hossain',
    email: 'arif@abctrading.com',
    phone: '+880 1612 773 401',
    department: 'Inventory',
    designation: 'Store Incharge',
    reportingTo: 'Tanvir Hasan',
    joinDate: 'Jun 01, 2023',
    status: 'Active',
  },
  {
    id: 'EMP-006',
    initials: 'SI',
    name: 'Saiful Islam',
    email: 'saiful@abctrading.com',
    phone: '+880 1755 901 234',
    department: 'Procurement',
    designation: 'Procurement Officer',
    reportingTo: 'Tanvir Hasan',
    joinDate: 'Aug 15, 2023',
    status: 'Active',
  },
  {
    id: 'EMP-007',
    initials: 'MR',
    name: 'Mithila Roy',
    email: 'mithila@abctrading.com',
    phone: '+880 1841 662 190',
    department: 'Finance',
    designation: 'Finance Analyst',
    reportingTo: 'Rifat Karim',
    joinDate: 'Oct 01, 2023',
    status: 'On Leave',
  },
  {
    id: 'EMP-008',
    initials: 'JA',
    name: 'Jahid Ahmed',
    email: 'jahid@abctrading.com',
    phone: '+880 1922 504 712',
    department: 'IT',
    designation: 'IT Support',
    reportingTo: 'Nusrat Jahan',
    joinDate: 'Nov 10, 2023',
    status: 'Active',
  },
];

const INITIAL_LEAVES: LeaveRequest[] = [
  {
    id: 'lv-1',
    type: 'Annual Leave',
    dates: 'Dec 10 – Dec 12, 2026 (3 days)',
    status: 'Pending',
  },
  {
    id: 'lv-2',
    type: 'Sick Leave',
    dates: 'Oct 27, 2026 (1 day)',
    status: 'Approved',
  },
  {
    id: 'lv-3',
    type: 'Casual Leave',
    dates: 'Sep 18, 2026 (1 day)',
    status: 'Approved',
  },
];

const EMP_STATUS_BN: Record<Employee['status'], string> = {
  Active: 'সক্রিয়',
  'On Leave': 'ছুটিতে আছেন',
};

const LEAVE_STATUS_BN: Record<LeaveRequest['status'], string> = {
  Pending: 'অপেক্ষমাণ',
  Approved: 'অনুমোদিত',
  Rejected: 'প্রত্যাখ্যাত',
};

const DEPT_BN: Record<string, string> = {
  Management: 'ম্যানেজমেন্ট',
  'HR & Admin': 'HR ও অ্যাডমিন',
  Accounts: 'অ্যাকাউন্টস',
  Sales: 'সেলস',
  Inventory: 'ইনভেন্টরি',
  Procurement: 'প্রকিউরমেন্ট',
  Finance: 'ফাইন্যান্স',
  IT: 'IT',
};

const LEAVE_TYPE_BN: Record<string, string> = {
  'Annual Leave': 'বার্ষিক ছুটি',
  'Sick Leave': 'অসুস্থতাজনিত ছুটি',
  'Casual Leave': 'নৈমিত্তিক ছুটি',
};

export default function HrPage() {
  const [locale, setLocale] = useState<AppLocale>(() => getInitialLocale());
  const [employees, setEmployees] = useState<Employee[]>(INITIAL_EMPLOYEES);
  const [leaves, setLeaves] = useState<LeaveRequest[]>(INITIAL_LEAVES);
  const [activeTab, setActiveTab] = useState<'employees' | 'attendance' | 'leave' | 'payroll'>(
    'employees',
  );
  const [drawerTab, setDrawerTab] = useState<'overview' | 'attendance' | 'leave'>('overview');
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedEmpId, setSelectedEmpId] = useState<string>(INITIAL_EMPLOYEES[0]?.id ?? 'EMP-001');
  const [showAddModal, setShowAddModal] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncStatus, setSyncStatus] = useState<{
    mode: 'live' | 'preview';
    message: string;
  } | null>(null);

  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newDept, setNewDept] = useState('Sales');
  const [newDesignation, setNewDesignation] = useState('Sales Officer');

  useEffect(() => {
    setLocale(readStoredLocale());
    const onLocale = (e: Event) => {
      const next = (e as CustomEvent<AppLocale>).detail;
      if (next === 'en' || next === 'bn') setLocale(next);
    };
    window.addEventListener('nirvor:localechange', onLocale);
    return () => window.removeEventListener('nirvor:localechange', onLocale);
  }, []);

  const isBn = locale === 'bn';
  const fmtNum = (v: string | number) => (isBn ? toBnDigits(v) : String(v));
  const tDept = (d: string) => (isBn ? (DEPT_BN[d] ?? d) : d);
  const tEmpStatus = (s: Employee['status']) => (isBn ? EMP_STATUS_BN[s] : s);
  const tLeaveStatus = (s: LeaveRequest['status']) => (isBn ? LEAVE_STATUS_BN[s] : s);
  const tLeaveType = (t: string) => (isBn ? (LEAVE_TYPE_BN[t] ?? t) : t);

  const departments = useMemo(
    () => Array.from(new Set(employees.map((e) => e.department))),
    [employees],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return employees.filter((e) => {
      const matchSearch =
        !q ||
        e.name.toLowerCase().includes(q) ||
        e.id.toLowerCase().includes(q) ||
        e.email.toLowerCase().includes(q);
      const matchDept = deptFilter === 'all' || e.department === deptFilter;
      const matchStatus = statusFilter === 'all' || e.status === statusFilter;
      return matchSearch && matchDept && matchStatus;
    });
  }, [employees, search, deptFilter, statusFilter]);

  const selectedEmp = employees.find((e) => e.id === selectedEmpId) ?? employees[0];

  const handleLeaveAction = (id: string, nextStatus: 'Approved' | 'Rejected') => {
    setLeaves((prev) => prev.map((l) => (l.id === id ? { ...l, status: nextStatus } : l)));
    setToastMsg(
      isBn
        ? `ছুটির আবেদন '${tLeaveStatus(nextStatus)}' হিসেবে আপডেট হয়েছে।`
        : `Leave request updated to ${nextStatus}.`,
    );
  };

  const handleAddEmployee = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!newName.trim() || !newEmail.trim()) return;
    const nextNum = 9 + employees.length - INITIAL_EMPLOYEES.length;
    const previewId = `EMP-00${nextNum}`;
    const initials = newName
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0] ?? 'E')
      .join('')
      .toUpperCase();
    const created: Employee = {
      id: previewId,
      initials,
      name: newName.trim(),
      email: newEmail.trim(),
      phone: '+880 1700 000 000',
      department: newDept,
      designation: newDesignation,
      reportingTo: 'Tanvir Hasan',
      joinDate: 'Dec 01, 2026',
      status: 'Active',
    };
    setEmployees((prev) => [created, ...prev]);
    setSelectedEmpId(created.id);
    setNewName('');
    setNewEmail('');
    setShowAddModal(false);
    setIsSyncing(true);

    const session = getCachedAuthSession();
    const scope = {
      ...(session?.tenantId ? { tenantId: session.tenantId } : {}),
      ...(session?.branchId ? { branchId: session.branchId } : {}),
    };

    try {
      const response = await apiCreateEmployee(
        {
          commandId: crypto.randomUUID(),
          fullName: created.name,
          email: created.email,
          department: created.department,
          designation: created.designation,
        },
        scope,
      );
      const savedId = response.employeeId || previewId;
      setEmployees((prev) => prev.map((e) => (e.id === previewId ? { ...e, id: savedId } : e)));
      setSelectedEmpId(savedId);
      setSyncStatus({
        mode: 'live',
        message: isBn
          ? `লাইভ API-এর সাথে সিঙ্ক হয়েছে — ${created.name} (${savedId}) ডিরেক্টরিতে যুক্ত হয়েছে।`
          : `Synced with live API — ${created.name} (${savedId}) added to directory.`,
      });
      setToastMsg(
        isBn
          ? `ডিরেক্টরিতে যুক্ত হয়েছে: ${created.name} (${savedId})।`
          : `Added ${created.name} (${savedId}) to directory.`,
      );
    } catch (error) {
      const reason =
        error instanceof ApiError
          ? error.status === 0
            ? isBn
              ? 'API অফলাইন'
              : 'API offline'
            : error.status === 401 || error.status === 403
              ? isBn
                ? 'লগইন করা নেই'
                : 'unauthenticated'
              : error.message
          : isBn
            ? 'API অনুপলব্ধ'
            : 'API unavailable';
      setSyncStatus({
        mode: 'preview',
        message: isBn
          ? `লোকাল প্রিভিউ মোড (${reason}) — ${created.name} (${previewId}) শুধুমাত্র লোকালি দেখানো হচ্ছে, সার্ভারে সংরক্ষিত হয়নি।`
          : `Local preview mode (${reason}) — ${created.name} (${previewId}) is shown locally and not persisted to the server.`,
      });
      setToastMsg('');
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <ErpShell
      searchPlaceholder={
        isBn
          ? 'যে কোনো কিছু খুঁজুন... (যেমন: কর্মী, বিভাগ, ছুটি, উপস্থিতি)'
          : 'Search anything... (e.g., employee, department, leave, attendance)'
      }
      onSearchChange={setSearch}
    >
      <nav className="erp-breadcrumb" aria-label={isBn ? 'ব্রেডক্রাম্ব' : 'Breadcrumb'}>
        <Link href="/erp">{isBn ? 'HR ও পেরোল' : 'HR & Payroll'}</Link>
        <span aria-hidden="true">&gt;</span>
        <span>{isBn ? 'HR ম্যানেজমেন্ট' : 'HR Management'}</span>
      </nav>

      <header className="erp-page-head">
        <div>
          <h1 className="erp-page-title">{isBn ? 'HR ম্যানেজমেন্ট' : 'HR Management'}</h1>
          <p className="erp-page-sub">
            {isBn
              ? 'একই স্থান থেকে কর্মী, উপস্থিতি, ছুটি এবং HR কার্যক্রম পরিচালনা করুন।'
              : 'Manage employees, attendance, leave, and HR operations in one place.'}
          </p>
        </div>
        <div className="erp-page-actions">
          <button
            type="button"
            className="erp-btn erp-btn-primary"
            onClick={() => setShowAddModal(true)}
          >
            {isBn ? '+ কর্মী যোগ করুন' : '+ Add Employee'}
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
            aria-label={isBn ? 'সিঙ্ক স্ট্যাটাস বন্ধ করুন' : 'Dismiss sync status'}
          >
            {isBn ? 'বন্ধ করুন' : 'Dismiss'}
          </button>
        </div>
      )}

      {toastMsg && !syncStatus && (
        <div className="erp-toast-banner" role="status">
          <span>{toastMsg}</span>
          <button type="button" className="erp-btn erp-btn-sm" onClick={() => setToastMsg('')}>
            {isBn ? 'বন্ধ করুন' : 'Dismiss'}
          </button>
        </div>
      )}

      {/* 5 KPIs */}
      <section className="erp-kpi-grid-5" aria-label={isBn ? 'HR মেট্রিক্স' : 'HR metrics'}>
        <div className="erp-kpi-card">
          <div className="erp-kpi-body">
            <div className="erp-kpi-label">{isBn ? 'মোট কর্মী' : 'Total Employees'}</div>
            <div className="erp-kpi-value">{fmtNum(240 + employees.length)}</div>
            <div className="erp-kpi-trend">{isBn ? '↑ +৬.৯%' : '↑ +6.9%'}</div>
          </div>
        </div>
        <div className="erp-kpi-card">
          <div className="erp-kpi-body">
            <div className="erp-kpi-label">{isBn ? 'আজ উপস্থিত' : 'Present Today'}</div>
            <div className="erp-kpi-value">{fmtNum(221)}</div>
            <div className="erp-kpi-trend">{isBn ? '(৮৯.১%)' : '(89.1%)'}</div>
          </div>
        </div>
        <div className="erp-kpi-card">
          <div className="erp-kpi-body">
            <div className="erp-kpi-label">{isBn ? 'ছুটিতে আছেন' : 'On Leave'}</div>
            <div className="erp-kpi-value">{fmtNum(12)}</div>
            <div className="erp-kpi-trend">{isBn ? '(৪.৮%)' : '(4.8%)'}</div>
          </div>
        </div>
        <div className="erp-kpi-card erp-kpi-card-warn">
          <div className="erp-kpi-body">
            <div className="erp-kpi-label">{isBn ? 'আজ বিলম্বিত' : 'Late Today'}</div>
            <div className="erp-kpi-value">{fmtNum(8)}</div>
            <div className="erp-kpi-trend">{isBn ? '(৩.২%)' : '(3.2%)'}</div>
          </div>
        </div>
        <div className="erp-kpi-card">
          <div className="erp-kpi-body">
            <div className="erp-kpi-label">{isBn ? 'চলতি মাসে নতুন' : 'New This Month'}</div>
            <div className="erp-kpi-value">{fmtNum(6)}</div>
            <div className="erp-kpi-trend">{isBn ? '↑ +৫০.০%' : '↑ +50.0%'}</div>
          </div>
        </div>
      </section>

      <div className="erp-subtabs" role="tablist" aria-label={isBn ? 'HR বিভাগসমূহ' : 'HR sections'}>
        {(
          [
            { id: 'employees', label: isBn ? 'কর্মীসমূহ' : 'Employees' },
            { id: 'attendance', label: isBn ? 'উপস্থিতি' : 'Attendance' },
            { id: 'leave', label: isBn ? 'ছুটির আবেদন' : 'Leave Requests' },
            { id: 'payroll', label: isBn ? 'পেরোল' : 'Payroll' },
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

      <div className="erp-mod-grid-main">
        {/* Employee Directory */}
        <div className="erp-card">
          <div className="erp-filter-bar">
            <div className="erp-filter-search">
              <input
                type="search"
                className="erp-input"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={
                  isBn ? 'কর্মী খুঁজুন (নাম, আইডি, ইমেইল)...' : 'Search employee (name, ID, email)...'
                }
                aria-label={isBn ? 'কর্মী খুঁজুন' : 'Search employees'}
              />
            </div>

            <select
              className="erp-select"
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              aria-label={isBn ? 'বিভাগ অনুযায়ী ফিল্টার' : 'Filter by department'}
            >
              <option value="all">{isBn ? 'সকল বিভাগ' : 'All Departments'}</option>
              {departments.map((d) => (
                <option key={d} value={d}>
                  {tDept(d)}
                </option>
              ))}
            </select>

            <select
              className="erp-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label={isBn ? 'স্ট্যাটাস অনুযায়ী ফিল্টার' : 'Filter by status'}
            >
              <option value="all">{isBn ? 'সকল স্ট্যাটাস' : 'All Status'}</option>
              <option value="Active">{isBn ? 'সক্রিয়' : 'Active'}</option>
              <option value="On Leave">{isBn ? 'ছুটিতে আছেন' : 'On Leave'}</option>
            </select>
          </div>

          <div className="erp-table-wrap">
            <table className="erp-table">
              <thead>
                <tr>
                  <th scope="col">{isBn ? 'কর্মী' : 'Employee'}</th>
                  <th scope="col">{isBn ? 'কর্মী আইডি' : 'Employee ID'}</th>
                  <th scope="col">{isBn ? 'বিভাগ' : 'Department'}</th>
                  <th scope="col">{isBn ? 'পদবি' : 'Designation'}</th>
                  <th scope="col">{isBn ? 'যোগদানের তারিখ' : 'Join Date'}</th>
                  <th scope="col">{isBn ? 'স্ট্যাটাস' : 'Status'}</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((emp) => (
                  <tr
                    key={emp.id}
                    className={selectedEmp?.id === emp.id ? 'erp-table-row-selected' : ''}
                  >
                    <td>
                      <button
                        type="button"
                        className="erp-row-trigger"
                        onClick={() => setSelectedEmpId(emp.id)}
                      >
                        <span className="erp-entity-cell">
                          <span className="erp-entity-avatar">{emp.initials}</span>
                          <span className="erp-entity-meta">
                            <strong>{emp.name}</strong>
                            <small>{emp.email}</small>
                          </span>
                        </span>
                      </button>
                    </td>
                    <td>{emp.id}</td>
                    <td>{tDept(emp.department)}</td>
                    <td>{emp.designation}</td>
                    <td>{emp.joinDate}</td>
                    <td>
                      <span
                        className={`erp-badge ${emp.status === 'Active' ? 'erp-badge-success' : 'erp-badge-warning'}`}
                      >
                        {tEmpStatus(emp.status)}
                      </span>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', padding: '24px' }}>
                      {isBn
                        ? 'আপনার সার্চ বা ফিল্টারের সাথে মিলছে এমন কোনো কর্মী পাওয়া যায়নি।'
                        : 'No employees match your search or filter.'}
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>

          <div className="erp-mobile-cards">
            {filtered.map((emp) => (
              <button
                key={emp.id}
                type="button"
                className={`erp-mobile-card-btn ${selectedEmp?.id === emp.id ? 'erp-mobile-card-btn-active' : ''}`}
                onClick={() => setSelectedEmpId(emp.id)}
              >
                <div className="erp-kv-row">
                  <strong>{emp.name}</strong>
                  <span
                    className={`erp-badge ${emp.status === 'Active' ? 'erp-badge-success' : 'erp-badge-warning'}`}
                  >
                    {tEmpStatus(emp.status)}
                  </span>
                </div>
                <div className="erp-kv-row">
                  <span>
                    {emp.id} • {tDept(emp.department)}
                  </span>
                  <strong>{emp.designation}</strong>
                </div>
              </button>
            ))}
            {filtered.length === 0 ? (
              <div className="erp-list-sub" style={{ textAlign: 'center', padding: '16px' }}>
                {isBn
                  ? 'আপনার সার্চ বা ফিল্টারের সাথে মিলছে এমন কোনো কর্মী পাওয়া যায়নি।'
                  : 'No employees match your search or filter.'}
              </div>
            ) : null}
          </div>
        </div>

        {/* Right Rail: Profile Drawer + Attendance Donut + Leave Requests */}
        <aside className="erp-mod-side-stack">
          {selectedEmp && (
            <div className="erp-card">
              <div className="erp-entity-cell">
                <span className="erp-entity-avatar-lg">{selectedEmp.initials}</span>
                <div className="erp-entity-meta">
                  <strong>{selectedEmp.name}</strong>
                  <small>
                    {selectedEmp.id} • {selectedEmp.designation}
                  </small>
                </div>
              </div>

              <div className="erp-drawer-tabs" role="tablist">
                {(['overview', 'attendance', 'leave'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    role="tab"
                    aria-selected={drawerTab === t}
                    className={`erp-drawer-tab ${drawerTab === t ? 'erp-drawer-tab-active' : ''}`}
                    onClick={() => setDrawerTab(t)}
                  >
                    {t === 'overview'
                      ? isBn
                        ? 'ওভারভিউ'
                        : 'Overview'
                      : t === 'attendance'
                        ? isBn
                          ? 'উপস্থিতি'
                          : 'Attendance'
                        : isBn
                          ? 'ছুটি'
                          : 'Leave'}
                  </button>
                ))}
              </div>

              {drawerTab === 'overview' && (
                <div className="erp-kv-list">
                  <div className="erp-kv-row">
                    <span>{isBn ? 'বিভাগ' : 'Department'}</span>
                    <strong>{tDept(selectedEmp.department)}</strong>
                  </div>
                  <div className="erp-kv-row">
                    <span>{isBn ? 'রিপোর্টিং কর্মকর্তা' : 'Reporting To'}</span>
                    <strong>{selectedEmp.reportingTo}</strong>
                  </div>
                  <div className="erp-kv-row">
                    <span>{isBn ? 'যোগদানের তারিখ' : 'Join Date'}</span>
                    <strong>{selectedEmp.joinDate}</strong>
                  </div>
                  <div className="erp-kv-row">
                    <span>{isBn ? 'ইমেইল' : 'Email'}</span>
                    <strong>{selectedEmp.email}</strong>
                  </div>
                  <div className="erp-kv-row">
                    <span>{isBn ? 'ফোন' : 'Phone'}</span>
                    <strong>{selectedEmp.phone}</strong>
                  </div>
                </div>
              )}

              {drawerTab === 'attendance' && (
                <div className="erp-kv-list">
                  <div className="erp-kv-row">
                    <span>{isBn ? 'উপস্থিত দিন' : 'Present Days'}</span>
                    <strong>{isBn ? '২২ দিন' : '22 days'}</strong>
                  </div>
                  <div className="erp-kv-row">
                    <span>{isBn ? 'বিলম্বিত আগমন' : 'Late Arrivals'}</span>
                    <strong>{isBn ? '২ দিন' : '2 days'}</strong>
                  </div>
                  <div className="erp-kv-row">
                    <span>{isBn ? 'গৃহীত ছুটি' : 'Leave Taken'}</span>
                    <strong>{isBn ? '১ দিন' : '1 day'}</strong>
                  </div>
                </div>
              )}

              {drawerTab === 'leave' && (
                <div className="erp-kv-list">
                  <div className="erp-kv-row">
                    <span>{isBn ? 'বার্ষিক ছুটির অবশিষ্ট' : 'Annual Balance'}</span>
                    <strong>{isBn ? '১১ দিন' : '11 days'}</strong>
                  </div>
                  <div className="erp-kv-row">
                    <span>{isBn ? 'অসুস্থতাজনিত ছুটি অবশিষ্ট' : 'Sick Leave Balance'}</span>
                    <strong>{isBn ? '৯ দিন' : '9 days'}</strong>
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="erp-card">
            <div className="erp-card-head">
              <h2 className="erp-card-title">{isBn ? 'উপস্থিতি ওভারভিউ' : 'Attendance Overview'}</h2>
            </div>
            <div className="erp-donut-wrap">
              <svg width="96" height="96" viewBox="0 0 44 44" aria-hidden="true">
                <circle cx="22" cy="22" r="16" fill="none" stroke="#fde68a" strokeWidth="6" />
                <circle
                  cx="22"
                  cy="22"
                  r="16"
                  fill="none"
                  stroke="#0a8f5b"
                  strokeWidth="6"
                  strokeDasharray="89 11"
                  strokeDashoffset="25"
                />
                <text
                  x="22"
                  y="21"
                  textAnchor="middle"
                  fontSize="8"
                  fontWeight="800"
                  fill="#112420"
                >
                  {isBn ? '৮৯%' : '89%'}
                </text>
                <text x="22" y="27" textAnchor="middle" fontSize="3.8" fill="#5b706b">
                  {isBn ? 'উপস্থিতি' : 'Attendance'}
                </text>
              </svg>
              <div className="erp-donut-legend">
                <div className="erp-legend-row">
                  <span>{isBn ? 'উপস্থিত' : 'Present'}</span>
                  <strong>{isBn ? '২২ দিন' : '22 days'}</strong>
                </div>
                <div className="erp-legend-row">
                  <span>{isBn ? 'বিলম্বিত' : 'Late'}</span>
                  <strong>{isBn ? '২ দিন' : '2 days'}</strong>
                </div>
                <div className="erp-legend-row">
                  <span>{isBn ? 'অনুপস্থিত' : 'Absent'}</span>
                  <strong>{isBn ? '১ দিন' : '1 day'}</strong>
                </div>
                <div className="erp-legend-row">
                  <span>{isBn ? 'ছুটিতে' : 'On Leave'}</span>
                  <strong>{isBn ? '১ দিন' : '1 day'}</strong>
                </div>
              </div>
            </div>
          </div>

          <div className="erp-card">
            <div className="erp-card-head">
              <h2 className="erp-card-title">{isBn ? 'ছুটির আবেদনসমূহ' : 'Leave Requests'}</h2>
            </div>
            <div className="erp-list-stack">
              {leaves.map((lv) => (
                <div key={lv.id} className="erp-leave-card">
                  <div className="erp-leave-top">
                    <div>
                      <div className="erp-list-title">{tLeaveType(lv.type)}</div>
                      <div className="erp-list-sub">{lv.dates}</div>
                    </div>
                    <span
                      className={`erp-badge ${
                        lv.status === 'Approved'
                          ? 'erp-badge-success'
                          : lv.status === 'Rejected'
                            ? 'erp-badge-danger'
                            : 'erp-badge-warning'
                      }`}
                    >
                      {tLeaveStatus(lv.status)}
                    </span>
                  </div>
                  {lv.status === 'Pending' && (
                    <div className="erp-leave-actions">
                      <button
                        type="button"
                        className="erp-btn erp-btn-primary erp-btn-sm"
                        onClick={() => handleLeaveAction(lv.id, 'Approved')}
                      >
                        {isBn ? 'অনুমোদন' : 'Approve'}
                      </button>
                      <button
                        type="button"
                        className="erp-btn erp-btn-danger erp-btn-sm"
                        onClick={() => handleLeaveAction(lv.id, 'Rejected')}
                      >
                        {isBn ? 'প্রত্যাখ্যান' : 'Reject'}
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>

      {showAddModal && (
        <div
          className="erp-modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="emp-modal-title"
        >
          <button
            type="button"
            className="erp-modal-scrim"
            aria-label={isBn ? 'মোডাল বন্ধ করুন' : 'Close modal'}
            onClick={() => setShowAddModal(false)}
          />
          <form className="erp-modal-box" onSubmit={handleAddEmployee}>
            <div className="erp-modal-head">
              <h2 id="emp-modal-title">{isBn ? 'কর্মী যোগ করুন' : 'Add Employee'}</h2>
              <button
                type="button"
                className="erp-btn erp-btn-sm"
                onClick={() => setShowAddModal(false)}
              >
                {isBn ? 'বন্ধ করুন' : 'Close'}
              </button>
            </div>
            <div className="erp-form-grid">
              <label className="erp-form-field">
                <span>{isBn ? 'পূর্ণ নাম' : 'Full Name'}</span>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder={isBn ? 'যেমন: ফারহান রহমান' : 'e.g., Farhan Rahman'}
                />
              </label>
              <label className="erp-form-field">
                <span>{isBn ? 'অফিস ইমেইল' : 'Work Email'}</span>
                <input
                  type="email"
                  required
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="farhan@abctrading.com"
                />
              </label>
              <label className="erp-form-field">
                <span>{isBn ? 'বিভাগ' : 'Department'}</span>
                <select value={newDept} onChange={(e) => setNewDept(e.target.value)}>
                  <option value="Sales">{isBn ? 'সেলস' : 'Sales'}</option>
                  <option value="Accounts">{isBn ? 'অ্যাকাউন্টস' : 'Accounts'}</option>
                  <option value="Inventory">{isBn ? 'ইনভেন্টরি' : 'Inventory'}</option>
                  <option value="HR & Admin">{isBn ? 'HR ও অ্যাডমিন' : 'HR & Admin'}</option>
                  <option value="IT">IT</option>
                </select>
              </label>
              <label className="erp-form-field">
                <span>{isBn ? 'পদবি' : 'Designation'}</span>
                <input
                  type="text"
                  required
                  value={newDesignation}
                  onChange={(e) => setNewDesignation(e.target.value)}
                />
              </label>
            </div>
            <div className="erp-page-actions">
              <button type="submit" className="erp-btn erp-btn-primary" disabled={isSyncing}>
                {isSyncing
                  ? isBn
                    ? 'সংরক্ষণ হচ্ছে...'
                    : 'Saving...'
                  : isBn
                    ? 'কর্মী সংরক্ষণ করুন'
                    : 'Save Employee'}
              </button>
              <button type="button" className="erp-btn" onClick={() => setShowAddModal(false)}>
                {isBn ? 'বাতিল' : 'Cancel'}
              </button>
            </div>
          </form>
        </div>
      )}
    </ErpShell>
  );
}
