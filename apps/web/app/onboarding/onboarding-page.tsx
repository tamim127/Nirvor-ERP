'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  ArrowRightIcon,
  BangladeshSkylineBackdrop,
  BarChartIcon,
  BoltIcon,
  BoxIcon,
  CartIcon,
  CheckIcon,
  CoinsIcon,
  FactoryChartIcon,
  GraduationCapIcon,
  HeadsetIcon,
  LayersIcon,
  NirvorLogoMark,
  ShieldCheckIcon,
  UsersIcon,
} from '../home/icons';
import { getAuthSession, saveAuthSession } from '../lib/auth-session';
import {
  ArrowLeftIcon,
  AuthLanguageToggle,
  AuthMiniDashboardPreview,
  BuildingIcon,
  CalendarIcon,
  ClockIcon,
  InfoIcon,
  LinkChainIcon,
  MailIcon,
  MapPinIcon,
  PlusIcon,
  TrashIcon,
  UserIcon,
} from '../sign-in/auth-shared';
import '../auth-pages.css';

type OnboardingStep = 1 | 2 | 3 | 4;

interface BranchItem {
  id: string;
  name: string;
  location: string;
  type: 'Main' | 'Branch';
  status: 'Active';
}

interface TeamMemberItem {
  id: string;
  name: string;
  email: string;
  role: string;
}

interface ModuleDefinition {
  id: string;
  name: string;
  description: string;
  category: 'core' | 'operations' | 'people';
}

const ONBOARDING_STEPS: { id: OnboardingStep; title: string; subtitle: string }[] = [
  { id: 1, title: 'Organization Setup', subtitle: 'Basic business information' },
  { id: 2, title: 'Choose Modules', subtitle: 'Select the modules you need' },
  { id: 3, title: 'Create Users', subtitle: 'Add your team members' },
  { id: 4, title: 'Complete', subtitle: 'Your workspace is ready' },
];

const INDUSTRY_TEMPLATES: {
  id: string;
  label: string;
  subtitle: string;
  modules: string[];
}[] = [
  {
    id: 'trading',
    label: 'Trading & Distribution',
    subtitle: 'Sales, Inventory, Purchase',
    modules: ['sales', 'purchase', 'inventory', 'project', 'hr'],
  },
  {
    id: 'manufacturing',
    label: 'Manufacturing',
    subtitle: 'Production, Inventory, QC',
    modules: ['sales', 'purchase', 'inventory', 'manufacturing', 'accounting', 'reports'],
  },
  {
    id: 'education',
    label: 'Education',
    subtitle: 'Students, Academic, Fees',
    modules: ['accounting', 'hr', 'attendance', 'expense', 'reports'],
  },
  {
    id: 'healthcare',
    label: 'Healthcare',
    subtitle: 'Patients, Appointments',
    modules: ['sales', 'inventory', 'accounting', 'hr', 'attendance'],
  },
  {
    id: 'custom',
    label: 'Custom',
    subtitle: 'Choose manually',
    modules: ['sales', 'accounting'],
  },
];

const ALL_MODULES: ModuleDefinition[] = [
  {
    id: 'sales',
    name: 'Sales & CRM',
    description: 'Manage customers, sales and quotations.',
    category: 'core',
  },
  {
    id: 'purchase',
    name: 'Purchase',
    description: 'Handle vendor, PO and purchase flow.',
    category: 'core',
  },
  {
    id: 'inventory',
    name: 'Inventory',
    description: 'Track stock, warehouse and item movement.',
    category: 'core',
  },
  {
    id: 'accounting',
    name: 'Accounting',
    description: 'Financials, ledger, reporting and compliance.',
    category: 'core',
  },
  {
    id: 'manufacturing',
    name: 'Manufacturing',
    description: 'Production planning and work orders.',
    category: 'operations',
  },
  {
    id: 'project',
    name: 'Project',
    description: 'Manage projects, tasks and expenses.',
    category: 'operations',
  },
  {
    id: 'pos',
    name: 'POS (Retail)',
    description: 'In-store sales and real-time inventory.',
    category: 'operations',
  },
  {
    id: 'assets',
    name: 'Assets',
    description: 'Track and manage company assets.',
    category: 'operations',
  },
  {
    id: 'hr',
    name: 'HR & Payroll',
    description: 'Employee, attendance and payroll management.',
    category: 'people',
  },
  {
    id: 'attendance',
    name: 'Leave & Attendance',
    description: 'Leave, shift and attendance tracking.',
    category: 'people',
  },
  {
    id: 'expense',
    name: 'Expense',
    description: 'Expense claims and approvals.',
    category: 'people',
  },
  {
    id: 'reports',
    name: 'Reports & Analytics',
    description: 'Business reports and performance insights.',
    category: 'people',
  },
];

const MONTHLY_RATE_BDT = 1500;

function formatBdt(amount: number): string {
  return `BDT ${amount.toLocaleString('en-US')}`;
}

function StepRailIcon({ id }: { id: OnboardingStep }) {
  switch (id) {
    case 1:
      return <BuildingIcon width={18} height={18} />;
    case 2:
      return <BoxIcon width={18} height={18} />;
    case 3:
      return <UsersIcon width={18} height={18} />;
    default:
      return <CheckIcon width={18} height={18} />;
  }
}

function TemplateIcon({ id }: { id: string }) {
  switch (id) {
    case 'trading':
      return <BoxIcon width={17} height={17} />;
    case 'manufacturing':
      return <FactoryChartIcon width={17} height={17} />;
    case 'education':
      return <GraduationCapIcon width={17} height={17} />;
    case 'healthcare':
      return <HeadsetIcon width={17} height={17} />;
    default:
      return <LayersIcon width={17} height={17} />;
  }
}

function ModuleCardIcon({ id }: { id: string }) {
  switch (id) {
    case 'sales':
    case 'reports':
      return <BarChartIcon width={17} height={17} />;
    case 'purchase':
    case 'pos':
      return <CartIcon width={17} height={17} />;
    case 'accounting':
    case 'expense':
      return <CoinsIcon width={17} height={17} />;
    case 'manufacturing':
      return <FactoryChartIcon width={17} height={17} />;
    case 'hr':
    case 'attendance':
      return <UsersIcon width={17} height={17} />;
    default:
      return <BoxIcon width={17} height={17} />;
  }
}

export function OnboardingPage() {
  const router = useRouter();
  const [lang, setLang] = useState<'en' | 'bn'>('en');
  const [step, setStep] = useState<OnboardingStep>(1);

  // Step 1: Organization Setup state
  const [orgName, setOrgName] = useState('ABC Trading Ltd.');
  const [businessType, setBusinessType] = useState('Trading & Distribution');
  const [country, setCountry] = useState('Bangladesh');
  const [timezone, setTimezone] = useState('Asia/Dhaka (GMT+06:00)');
  const [currency, setCurrency] = useState('BDT – Bangladeshi Taka');
  const [fiscalStart, setFiscalStart] = useState('January');
  const [branches, setBranches] = useState<BranchItem[]>([
    { id: 'b1', name: 'Head Office', location: 'Dhaka', type: 'Main', status: 'Active' },
    {
      id: 'b2',
      name: 'Chattogram Branch',
      location: 'Chattogram',
      type: 'Branch',
      status: 'Active',
    },
  ]);
  const [showBranchForm, setShowBranchForm] = useState(false);
  const [newBranchName, setNewBranchName] = useState('');
  const [newBranchLocation, setNewBranchLocation] = useState('');

  // Step 2: Module Selection state
  const [selectedTemplate, setSelectedTemplate] = useState('trading');
  const [selectedModules, setSelectedModules] = useState<string[]>([
    'sales',
    'purchase',
    'inventory',
    'project',
    'hr',
  ]);
  const [showAllTemplates, setShowAllTemplates] = useState(false);

  // Step 3: Team Members state
  const [teamMembers, setTeamMembers] = useState<TeamMemberItem[]>([
    { id: 'u1', name: 'Ahmed Rahman', email: 'ahmed@abctrading.com.bd', role: 'Owner' },
  ]);
  const [memberName, setMemberName] = useState('');
  const [memberEmail, setMemberEmail] = useState('');
  const [memberRole, setMemberRole] = useState('Manager');

  useEffect(() => {
    const session = getAuthSession();
    if (!session) return;
    if (session.organizationName) {
      setOrgName(session.organizationName);
    }
    if (session.selectedModules.length > 0) {
      setSelectedModules(session.selectedModules);
    }
  }, []);

  const primaryBranch = branches[0];
  const primaryBranchLabel = primaryBranch
    ? `${primaryBranch.name}, ${primaryBranch.location}`
    : 'Head Office, Dhaka';

  function handleSaveStep1() {
    saveAuthSession({
      organizationName: orgName.trim() || 'ABC Trading Ltd.',
      branchName: primaryBranchLabel,
    });
    setStep(2);
  }

  function handleSaveStep2() {
    saveAuthSession({
      selectedModules,
    });
    setStep(3);
  }

  function handleLaunchErp() {
    saveAuthSession({
      organizationName: orgName.trim() || 'ABC Trading Ltd.',
      branchName: primaryBranchLabel,
      selectedModules,
    });
    router.push('/erp');
  }

  const selectedModuleDefs = ALL_MODULES.filter((mod) => selectedModules.includes(mod.id));
  const monthlyEstimate = selectedModules.length * MONTHLY_RATE_BDT;
  const annualEstimate = Math.round(monthlyEstimate * 12 * 0.85);

  function handleAddBranch() {
    if (!newBranchName.trim() || !newBranchLocation.trim()) {
      return;
    }
    setBranches((prev) => [
      ...prev,
      {
        id: `b-${Date.now()}`,
        name: newBranchName.trim(),
        location: newBranchLocation.trim(),
        type: 'Branch',
        status: 'Active',
      },
    ]);
    setNewBranchName('');
    setNewBranchLocation('');
    setShowBranchForm(false);
  }

  function handleRemoveBranch(id: string) {
    setBranches((prev) => prev.filter((item) => item.id !== id));
  }

  function handleApplyTemplate(templateId: string) {
    setSelectedTemplate(templateId);
    const found = INDUSTRY_TEMPLATES.find((tpl) => tpl.id === templateId);
    if (found) {
      setSelectedModules(found.modules);
    }
  }

  function handleToggleModule(moduleId: string) {
    setSelectedTemplate('custom');
    setSelectedModules((prev) =>
      prev.includes(moduleId) ? prev.filter((id) => id !== moduleId) : [...prev, moduleId],
    );
  }

  function handleAddMember() {
    if (!memberName.trim() || !memberEmail.trim()) {
      return;
    }
    setTeamMembers((prev) => [
      ...prev,
      {
        id: `u-${Date.now()}`,
        name: memberName.trim(),
        email: memberEmail.trim(),
        role: memberRole,
      },
    ]);
    setMemberName('');
    setMemberEmail('');
  }

  const visibleTemplates = showAllTemplates ? INDUSTRY_TEMPLATES : INDUSTRY_TEMPLATES;

  return (
    <div className="auth-root onb-shell" lang={lang}>
      <a className="auth-skip-link" href="#onboarding-main">
        Skip to Organization Setup
      </a>

      <header className="onb-topbar">
        <Link href="/" className="auth-brand-link" style={{ color: '#102430' }}>
          <NirvorLogoMark className="auth-brand-mark" />
          <span>Nirvor ERP</span>
        </Link>

        <AuthLanguageToggle
          lang={lang}
          onToggle={() => setLang((prev) => (prev === 'en' ? 'bn' : 'en'))}
        />
      </header>

      <div className="onb-workspace-grid">
        {/* Left Emerald Progress Rail */}
        <aside className="onb-left-rail" aria-label="Onboarding steps">
          <div className="auth-hero-content">
            <span className="auth-eyebrow">GETTING STARTED</span>
            <h1 className="auth-hero-title" style={{ fontSize: '1.85rem' }}>
              Set Up Your <span className="auth-hero-accent">Organization</span>
            </h1>
            <p className="auth-hero-subtitle" style={{ fontSize: '0.86rem' }}>
              A few simple steps to configure your business and start using Nirvor ERP.
            </p>
          </div>

          <nav className="onb-rail-steps" aria-label="Onboarding step navigation">
            {ONBOARDING_STEPS.map((item) => {
              const isActive = item.id === step;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`onb-rail-step ${isActive ? 'is-active' : ''}`}
                  onClick={() => setStep(item.id)}
                  aria-current={isActive ? 'step' : undefined}
                >
                  <span className="onb-rail-step-icon">
                    <StepRailIcon id={item.id} />
                  </span>
                  <span>
                    <span className="onb-rail-step-title">{item.title}</span>
                    <span className="onb-rail-step-sub">{item.subtitle}</span>
                  </span>
                </button>
              );
            })}
          </nav>

          <div className="auth-hero-skyline">
            <BangladeshSkylineBackdrop />
          </div>
        </aside>

        {/* Center Interactive Card */}
        <main className="onb-main-card" id="onboarding-main">
          <ol className="auth-stepper" aria-label="Setup progress">
            {ONBOARDING_STEPS.map((item) => {
              const isDone = item.id < step;
              const isActive = item.id === step;
              return (
                <li
                  key={item.id}
                  className={`auth-step-item ${isActive ? 'is-active' : ''} ${isDone ? 'is-done' : ''}`}
                  aria-current={isActive ? 'step' : undefined}
                >
                  <span className="auth-step-circle">
                    {isDone ? <CheckIcon width={14} height={14} /> : item.id}
                  </span>
                  <span className="auth-step-label">{item.title}</span>
                </li>
              );
            })}
          </ol>

          {step === 1 ? (
            <section aria-labelledby="step1-heading">
              <h2 id="step1-heading" className="auth-card-title">
                Organization Information
              </h2>
              <p className="auth-card-subtitle">
                Tell us about your business to set up your ERP workspace.
              </p>

              <div className="onb-form-grid">
                <div className="auth-field">
                  <label className="auth-label" htmlFor="org-name">
                    Company / Organization Name<span className="auth-required">*</span>
                  </label>
                  <div className="auth-input-wrap">
                    <BuildingIcon className="auth-input-icon" />
                    <input
                      id="org-name"
                      type="text"
                      className="auth-input has-left-icon"
                      value={orgName}
                      onChange={(e) => setOrgName(e.target.value)}
                      placeholder="ABC Trading Ltd."
                    />
                  </div>
                </div>

                <div className="auth-field">
                  <label className="auth-label" htmlFor="org-type">
                    Business Type<span className="auth-required">*</span>
                  </label>
                  <select
                    id="org-type"
                    className="auth-input"
                    value={businessType}
                    onChange={(e) => setBusinessType(e.target.value)}
                  >
                    <option value="Trading & Distribution">Trading &amp; Distribution</option>
                    <option value="Manufacturing">Manufacturing</option>
                    <option value="Retail & POS">Retail &amp; POS</option>
                    <option value="Education">Education</option>
                    <option value="Healthcare">Healthcare</option>
                    <option value="Services & Agency">Services &amp; Agency</option>
                  </select>
                </div>

                <div className="auth-field">
                  <label className="auth-label" htmlFor="org-country">
                    Country<span className="auth-required">*</span>
                  </label>
                  <select
                    id="org-country"
                    className="auth-input"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                  >
                    <option value="Bangladesh">Bangladesh</option>
                    <option value="United Arab Emirates">United Arab Emirates</option>
                    <option value="Singapore">Singapore</option>
                    <option value="United Kingdom">United Kingdom</option>
                  </select>
                </div>

                <div className="auth-field">
                  <label className="auth-label" htmlFor="org-timezone">
                    Timezone<span className="auth-required">*</span>
                  </label>
                  <div className="auth-input-wrap">
                    <ClockIcon className="auth-input-icon" />
                    <select
                      id="org-timezone"
                      className="auth-input has-left-icon"
                      value={timezone}
                      onChange={(e) => setTimezone(e.target.value)}
                    >
                      <option value="Asia/Dhaka (GMT+06:00)">Asia/Dhaka (GMT+06:00)</option>
                      <option value="Asia/Dubai (GMT+04:00)">Asia/Dubai (GMT+04:00)</option>
                      <option value="Asia/Singapore (GMT+08:00)">Asia/Singapore (GMT+08:00)</option>
                    </select>
                  </div>
                </div>

                <div className="auth-field">
                  <label className="auth-label" htmlFor="org-currency">
                    Currency<span className="auth-required">*</span>
                  </label>
                  <select
                    id="org-currency"
                    className="auth-input"
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                  >
                    <option value="BDT – Bangladeshi Taka">BDT – Bangladeshi Taka</option>
                    <option value="USD – US Dollar">USD – US Dollar</option>
                    <option value="EUR – Euro">EUR – Euro</option>
                  </select>
                </div>

                <div className="auth-field">
                  <label className="auth-label" htmlFor="org-fiscal">
                    Fiscal Year Start<span className="auth-required">*</span>
                  </label>
                  <div className="auth-input-wrap">
                    <CalendarIcon className="auth-input-icon" />
                    <select
                      id="org-fiscal"
                      className="auth-input has-left-icon"
                      value={fiscalStart}
                      onChange={(e) => setFiscalStart(e.target.value)}
                    >
                      <option value="January">January</option>
                      <option value="July">July (Bangladesh Govt Fiscal)</option>
                      <option value="April">April</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="onb-branch-header">
                <div>
                  <h3 className="auth-section-heading">Branch Configuration</h3>
                  <p className="auth-section-sub">
                    Add your business locations (you can add more later).
                  </p>
                </div>

                <button
                  type="button"
                  className="onb-add-branch-btn"
                  onClick={() => setShowBranchForm((prev) => !prev)}
                >
                  <PlusIcon width={15} height={15} />
                  <span>Add Branch</span>
                </button>
              </div>

              {showBranchForm ? (
                <div className="onb-branch-inline-form">
                  <div className="auth-field">
                    <label className="auth-label" htmlFor="new-branch-name">
                      Branch Name
                    </label>
                    <input
                      id="new-branch-name"
                      type="text"
                      className="auth-input"
                      placeholder="Sylhet Warehouse"
                      value={newBranchName}
                      onChange={(e) => setNewBranchName(e.target.value)}
                    />
                  </div>
                  <div className="auth-field">
                    <label className="auth-label" htmlFor="new-branch-location">
                      Location
                    </label>
                    <input
                      id="new-branch-location"
                      type="text"
                      className="auth-input"
                      placeholder="Sylhet"
                      value={newBranchLocation}
                      onChange={(e) => setNewBranchLocation(e.target.value)}
                    />
                  </div>
                  <button
                    type="button"
                    className="auth-btn-primary auth-btn-inline"
                    onClick={handleAddBranch}
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    className="auth-btn-secondary"
                    onClick={() => setShowBranchForm(false)}
                  >
                    Cancel
                  </button>
                </div>
              ) : null}

              <div className="onb-table-wrap">
                <table className="onb-table">
                  <thead>
                    <tr>
                      <th>Branch Name</th>
                      <th>Location</th>
                      <th>Type</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {branches.map((branch) => (
                      <tr key={branch.id}>
                        <td>
                          <span
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 7,
                              fontWeight: 600,
                            }}
                          >
                            <BuildingIcon width={15} height={15} />
                            {branch.name}
                          </span>
                        </td>
                        <td>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                            <MapPinIcon width={14} height={14} />
                            {branch.location}
                          </span>
                        </td>
                        <td>
                          <span
                            className={`onb-badge ${branch.type === 'Main' ? 'onb-badge-main' : 'onb-badge-branch'}`}
                          >
                            {branch.type}
                          </span>
                        </td>
                        <td>
                          <span className="onb-badge onb-badge-active">&bull; {branch.status}</span>
                        </td>
                        <td>
                          {branch.type === 'Main' ? (
                            <span style={{ fontSize: '0.76rem', color: '#6b7d87' }}>Primary</span>
                          ) : (
                            <button
                              type="button"
                              className="auth-text-btn"
                              onClick={() => handleRemoveBranch(branch.id)}
                              aria-label={`Remove ${branch.name}`}
                            >
                              <TrashIcon width={16} height={16} />
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="onb-actions-bar">
                <Link href="/sign-in" className="auth-btn-secondary">
                  Cancel
                </Link>
                <button
                  type="button"
                  className="auth-btn-primary auth-btn-inline"
                  onClick={handleSaveStep1}
                >
                  <span>Save &amp; Continue</span>
                  <ArrowRightIcon width={18} height={18} />
                </button>
              </div>
            </section>
          ) : null}

          {step === 2 ? (
            <section aria-labelledby="step2-heading">
              <h2 id="step2-heading" className="auth-card-title">
                Choose Your Modules
              </h2>
              <p className="auth-card-subtitle">
                Select the modules you need for your business. You can change or add more later.
              </p>

              <div className="auth-row-between" style={{ marginTop: 18 }}>
                <h3 className="auth-section-heading">Get Started with an Industry Template</h3>
                <button
                  type="button"
                  className="auth-text-btn"
                  onClick={() => setShowAllTemplates((prev) => !prev)}
                >
                  {showAllTemplates ? 'Compact View' : 'View All Templates →'}
                </button>
              </div>

              <div className="onb-templates-grid">
                {visibleTemplates.map((tpl) => {
                  const isSelected = selectedTemplate === tpl.id;
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      className={`onb-template-card ${isSelected ? 'is-selected' : ''}`}
                      onClick={() => handleApplyTemplate(tpl.id)}
                      aria-pressed={isSelected}
                    >
                      <span className="onb-template-icon">
                        <TemplateIcon id={tpl.id} />
                      </span>
                      <span className="onb-template-name">{tpl.label}</span>
                      <span className="onb-template-sub">{tpl.subtitle}</span>
                    </button>
                  );
                })}
              </div>

              <div className="onb-module-group">
                <h3 className="onb-module-group-title">
                  <LayersIcon width={17} height={17} />
                  <span>Core Business</span>
                </h3>
                <div className="onb-modules-grid">
                  {ALL_MODULES.filter((m) => m.category === 'core').map((mod) => {
                    const isSelected = selectedModules.includes(mod.id);
                    return (
                      <button
                        key={mod.id}
                        type="button"
                        className={`onb-module-card ${isSelected ? 'is-selected' : ''}`}
                        onClick={() => handleToggleModule(mod.id)}
                        aria-pressed={isSelected}
                      >
                        <div className="onb-module-card-top">
                          <span className="onb-module-check" aria-hidden="true">
                            {isSelected ? <CheckIcon width={12} height={12} /> : null}
                          </span>
                          <ModuleCardIcon id={mod.id} />
                        </div>
                        <p className="onb-module-name">{mod.name}</p>
                        <p className="onb-module-desc">{mod.description}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="onb-module-group">
                <h3 className="onb-module-group-title">
                  <BoltIcon width={17} height={17} />
                  <span>Operations</span>
                </h3>
                <div className="onb-modules-grid">
                  {ALL_MODULES.filter((m) => m.category === 'operations').map((mod) => {
                    const isSelected = selectedModules.includes(mod.id);
                    return (
                      <button
                        key={mod.id}
                        type="button"
                        className={`onb-module-card ${isSelected ? 'is-selected' : ''}`}
                        onClick={() => handleToggleModule(mod.id)}
                        aria-pressed={isSelected}
                      >
                        <div className="onb-module-card-top">
                          <span className="onb-module-check" aria-hidden="true">
                            {isSelected ? <CheckIcon width={12} height={12} /> : null}
                          </span>
                          <ModuleCardIcon id={mod.id} />
                        </div>
                        <p className="onb-module-name">{mod.name}</p>
                        <p className="onb-module-desc">{mod.description}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="onb-module-group">
                <h3 className="onb-module-group-title">
                  <UsersIcon width={17} height={17} />
                  <span>People &amp; Finance</span>
                </h3>
                <div className="onb-modules-grid">
                  {ALL_MODULES.filter((m) => m.category === 'people').map((mod) => {
                    const isSelected = selectedModules.includes(mod.id);
                    return (
                      <button
                        key={mod.id}
                        type="button"
                        className={`onb-module-card ${isSelected ? 'is-selected' : ''}`}
                        onClick={() => handleToggleModule(mod.id)}
                        aria-pressed={isSelected}
                      >
                        <div className="onb-module-card-top">
                          <span className="onb-module-check" aria-hidden="true">
                            {isSelected ? <CheckIcon width={12} height={12} /> : null}
                          </span>
                          <ModuleCardIcon id={mod.id} />
                        </div>
                        <p className="onb-module-name">{mod.name}</p>
                        <p className="onb-module-desc">{mod.description}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="onb-actions-bar">
                <button type="button" className="auth-btn-secondary" onClick={() => setStep(1)}>
                  <ArrowLeftIcon width={16} height={16} />
                  <span>Back</span>
                </button>
                <button
                  type="button"
                  className="auth-btn-primary auth-btn-inline"
                  onClick={handleSaveStep2}
                >
                  <span>Continue to Create Users</span>
                  <ArrowRightIcon width={18} height={18} />
                </button>
              </div>
            </section>
          ) : null}

          {step === 3 ? (
            <section aria-labelledby="step3-heading">
              <h2 id="step3-heading" className="auth-card-title">
                Create Users &amp; Invite Team
              </h2>
              <p className="auth-card-subtitle">
                Add initial team members to <strong>{orgName || 'your workspace'}</strong> and
                assign their roles.
              </p>

              <div className="onb-form-grid" style={{ marginTop: 18 }}>
                <div className="auth-field">
                  <label className="auth-label" htmlFor="invite-name">
                    Team Member Name
                  </label>
                  <div className="auth-input-wrap">
                    <UserIcon className="auth-input-icon" />
                    <input
                      id="invite-name"
                      type="text"
                      className="auth-input has-left-icon"
                      placeholder="Nusrat Jahan"
                      value={memberName}
                      onChange={(e) => setMemberName(e.target.value)}
                    />
                  </div>
                </div>

                <div className="auth-field">
                  <label className="auth-label" htmlFor="invite-email">
                    Work Email
                  </label>
                  <div className="auth-input-wrap">
                    <MailIcon className="auth-input-icon" />
                    <input
                      id="invite-email"
                      type="email"
                      className="auth-input has-left-icon"
                      placeholder="nusrat@abctrading.com.bd"
                      value={memberEmail}
                      onChange={(e) => setMemberEmail(e.target.value)}
                    />
                  </div>
                </div>

                <div className="auth-field">
                  <label className="auth-label" htmlFor="invite-role">
                    Role
                  </label>
                  <select
                    id="invite-role"
                    className="auth-input"
                    value={memberRole}
                    onChange={(e) => setMemberRole(e.target.value)}
                  >
                    <option value="Admin">Admin</option>
                    <option value="Manager">Manager</option>
                    <option value="Accountant">Accountant</option>
                    <option value="Sales Executive">Sales Executive</option>
                  </select>
                </div>

                <div className="auth-field" style={{ justifyContent: 'flex-end' }}>
                  <button
                    type="button"
                    className="onb-add-branch-btn"
                    style={{ minHeight: 44, justifyContent: 'center' }}
                    onClick={handleAddMember}
                  >
                    <PlusIcon width={16} height={16} />
                    <span>Add Team Member</span>
                  </button>
                </div>
              </div>

              <div className="onb-table-wrap" style={{ marginTop: 18 }}>
                <table className="onb-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Role</th>
                    </tr>
                  </thead>
                  <tbody>
                    {teamMembers.map((member) => (
                      <tr key={member.id}>
                        <td style={{ fontWeight: 600 }}>{member.name}</td>
                        <td>{member.email}</td>
                        <td>
                          <span className="onb-badge onb-badge-main">{member.role}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="onb-actions-bar">
                <button type="button" className="auth-btn-secondary" onClick={() => setStep(2)}>
                  <ArrowLeftIcon width={16} height={16} />
                  <span>Back</span>
                </button>
                <button
                  type="button"
                  className="auth-btn-primary auth-btn-inline"
                  onClick={() => setStep(4)}
                >
                  <span>Complete Setup</span>
                  <ArrowRightIcon width={18} height={18} />
                </button>
              </div>
            </section>
          ) : null}

          {step === 4 ? (
            <section
              aria-labelledby="step4-heading"
              style={{ textAlign: 'center', padding: '16px 0' }}
            >
              <div className="auth-success-badge" aria-hidden="true">
                <CheckIcon width={28} height={28} />
              </div>
              <h2 id="step4-heading" className="auth-card-title">
                Your Nirvor ERP Workspace Is Ready
              </h2>
              <p
                className="auth-card-subtitle"
                style={{ maxWidth: '48ch', margin: '8px auto 20px' }}
              >
                <strong>{orgName || 'ABC Trading Ltd.'}</strong> is configured with{' '}
                {branches.length} {branches.length === 1 ? 'branch' : 'branches'},{' '}
                {selectedModules.length} modules, and {teamMembers.length} team{' '}
                {teamMembers.length === 1 ? 'member' : 'members'}.
              </p>

              <div
                className="auth-banner auth-banner-info"
                style={{ textAlign: 'left', marginBottom: 20 }}
              >
                <ShieldCheckIcon width={20} height={20} />
                <span>
                  Currency set to <strong>{currency}</strong> &middot; Timezone{' '}
                  <strong>{timezone}</strong> &middot; Fiscal Year starting{' '}
                  <strong>{fiscalStart}</strong>.
                </span>
              </div>

              <div className="onb-actions-bar">
                <button type="button" className="auth-btn-secondary" onClick={() => setStep(2)}>
                  <ArrowLeftIcon width={16} height={16} />
                  <span>Review Modules</span>
                </button>

                <button
                  type="button"
                  className="auth-btn-primary auth-btn-inline"
                  onClick={handleLaunchErp}
                >
                  <span>Launch Nirvor ERP</span>
                  <ArrowRightIcon width={18} height={18} />
                </button>
              </div>
            </section>
          ) : null}
        </main>

        {/* Right Contextual Rail */}
        <aside className="onb-right-rail" aria-label="Workspace summary">
          {step === 1 ? (
            <>
              <div className="onb-side-card">
                <AuthMiniDashboardPreview greeting={orgName || 'ABC Trading Ltd.'} compact />
                <h3 className="onb-side-title" style={{ marginTop: 14 }}>
                  Your Workspace Preview
                </h3>
                <p className="onb-side-sub">
                  Here&apos;s how your organization will look inside Nirvor ERP.
                </p>
              </div>

              <div className="onb-side-card" style={{ background: '#f2faf6' }}>
                <h3 className="onb-side-title">What Happens Next?</h3>
                <ul className="onb-selected-list">
                  <li className="onb-selected-item">
                    <BoxIcon width={17} height={17} />
                    <span>Choose the modules you need</span>
                  </li>
                  <li className="onb-selected-item">
                    <UsersIcon width={17} height={17} />
                    <span>Add your team members</span>
                  </li>
                  <li className="onb-selected-item">
                    <BoltIcon width={17} height={17} />
                    <span>Start using Nirvor ERP</span>
                  </li>
                </ul>
              </div>
            </>
          ) : (
            <>
              <div className="onb-side-card">
                <h3 className="onb-side-title">
                  <BoxIcon width={18} height={18} />
                  <span>Selected Modules</span>
                </h3>
                <p className="onb-side-sub">
                  You&apos;ve chosen {selectedModules.length} modules for your workspace.
                </p>
                <ul className="onb-selected-list">
                  {selectedModuleDefs.map((mod) => (
                    <li key={mod.id} className="onb-selected-item">
                      <span
                        className="onb-module-check"
                        style={{ background: '#076c52', borderColor: '#076c52' }}
                      >
                        <CheckIcon width={11} height={11} />
                      </span>
                      <span>{mod.name}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="onb-side-card">
                <h3 className="onb-side-title">
                  <LinkChainIcon width={18} height={18} />
                  <span>Module Dependencies</span>
                </h3>
                <ul className="onb-selected-list">
                  <li className="onb-selected-item">
                    <CheckIcon width={15} height={15} />
                    <span>Sales &amp; CRM works with Inventory (recommended)</span>
                  </li>
                  <li className="onb-selected-item">
                    <CheckIcon width={15} height={15} />
                    <span>HR &amp; Payroll works with Attendance (recommended)</span>
                  </li>
                </ul>
              </div>

              <div className="onb-side-card onb-cost-card">
                <h3 className="onb-side-title">
                  <LayersIcon width={18} height={18} />
                  <span>Your Plan (Illustrative)</span>
                </h3>
                <div className="onb-cost-row">
                  <span>Selected Modules</span>
                  <span className="onb-cost-value">{selectedModules.length}</span>
                </div>
                <div className="onb-cost-row">
                  <span>Estimated Monthly Cost</span>
                  <span className="onb-cost-value">{formatBdt(monthlyEstimate)}</span>
                </div>
                <div className="onb-cost-row">
                  <span>Estimated Annual Cost</span>
                  <span>
                    <span className="onb-save-pill">Save 15%</span>
                    <span className="onb-cost-value">{formatBdt(annualEstimate)}</span>
                  </span>
                </div>
                <p className="onb-side-sub" style={{ marginTop: 12, display: 'flex', gap: 6 }}>
                  <InfoIcon width={15} height={15} style={{ flexShrink: 0, marginTop: 2 }} />
                  <span>
                    This is an illustrative estimate. Final pricing may vary based on your setup and
                    requirements.
                  </span>
                </p>
              </div>
            </>
          )}
        </aside>
      </div>
    </div>
  );
}
