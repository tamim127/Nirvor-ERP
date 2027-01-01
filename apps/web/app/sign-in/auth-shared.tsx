'use client';

import type { SVGProps } from 'react';
import { ChevronDownIcon, GlobeIcon, NirvorLogoMark } from '../home/icons';

type IconProps = SVGProps<SVGSVGElement>;

export function MailIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      aria-hidden="true"
      {...props}
    >
      <rect x="3" y="5" width="18" height="14" rx="2.5" />
      <path d="M4 7L12 13L20 7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function LockIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      aria-hidden="true"
      {...props}
    >
      <rect x="5" y="11" width="14" height="10" rx="2.5" />
      <path d="M8 11V7.5C8 5.3 9.8 3.5 12 3.5C14.2 3.5 16 5.3 16 7.5V11" strokeLinecap="round" />
    </svg>
  );
}

export function EyeIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      aria-hidden="true"
      {...props}
    >
      <path
        d="M2.5 12C4.5 7.8 8 5.5 12 5.5C16 5.5 19.5 7.8 21.5 12C19.5 16.2 16 18.5 12 18.5C8 18.5 4.5 16.2 2.5 12Z"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

export function EyeOffIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      aria-hidden="true"
      {...props}
    >
      <path
        d="M3 3L21 21M10.6 5.7C11.1 5.6 11.5 5.5 12 5.5C16 5.5 19.5 7.8 21.5 12C20.7 13.7 19.5 15.2 18.1 16.2M14.1 14.1C13.5 14.7 12.8 15 12 15C10.3 15 9 13.7 9 12C9 11.2 9.3 10.5 9.9 9.9M6.2 7.8C4.6 8.9 3.4 10.3 2.5 12C4.5 16.2 8 18.5 12 18.5C13.4 18.5 14.7 18.2 15.9 17.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function UserIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      aria-hidden="true"
      {...props}
    >
      <circle cx="12" cy="8" r="3.6" />
      <path d="M5 19.5C5 16.1 8 14 12 14C16 14 19 16.1 19 19.5" strokeLinecap="round" />
    </svg>
  );
}

export function BuildingIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      aria-hidden="true"
      {...props}
    >
      <path d="M4 20V5L13 3V20M13 9H20V20M2 20H22" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M7.5 8.5H9.5M7.5 12H9.5M7.5 15.5H9.5M16 13H17.5M16 16.5H17.5" strokeLinecap="round" />
    </svg>
  );
}

export function MapPinIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      aria-hidden="true"
      {...props}
    >
      <path
        d="M12 21C16 16.8 18.5 13.4 18.5 9.8C18.5 6.2 15.6 3.5 12 3.5C8.4 3.5 5.5 6.2 5.5 9.8C5.5 13.4 8 16.8 12 21Z"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="9.8" r="2.3" />
    </svg>
  );
}

export function CalendarIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      aria-hidden="true"
      {...props}
    >
      <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
      <path d="M3.5 9.5H20.5M8 3.5V6.5M16 3.5V6.5" strokeLinecap="round" />
    </svg>
  );
}

export function ClockIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      aria-hidden="true"
      {...props}
    >
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12L15 14" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function PlusIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
      {...props}
    >
      <path d="M10 4V16M4 10H16" strokeLinecap="round" />
    </svg>
  );
}

export function TrashIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden="true"
      {...props}
    >
      <path
        d="M4 5.5H16M7.5 5.5V4H12.5V5.5M6.5 5.5L7.2 16H12.8L13.5 5.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ArrowLeftIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
      {...props}
    >
      <path d="M16 10H4M8.5 5.5L4 10L8.5 14.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function InfoIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      aria-hidden="true"
      {...props}
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M12 10.5V16M12 7.5H12.01" strokeLinecap="round" />
    </svg>
  );
}

export function LinkChainIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      aria-hidden="true"
      {...props}
    >
      <path
        d="M10 13.5C10.9 14.4 12.2 14.8 13.5 14.4C14.1 14.2 14.6 13.9 15 13.5L18.2 10.3C19.6 8.9 19.6 6.6 18.2 5.2C16.8 3.8 14.5 3.8 13.1 5.2L11.5 6.8"
        strokeLinecap="round"
      />
      <path
        d="M14 10.5C13.1 9.6 11.8 9.2 10.5 9.6C9.9 9.8 9.4 10.1 9 10.5L5.8 13.7C4.4 15.1 4.4 17.4 5.8 18.8C7.2 20.2 9.5 20.2 10.9 18.8L12.5 17.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function GoogleLogoIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <path
        fill="#EA4335"
        d="M12 10.2V14.1H17.5C17.2 15.7 16.3 17 14.9 17.9L18.4 20.6C20.5 18.7 21.7 15.9 21.7 12.5C21.7 11.7 21.6 10.9 21.5 10.2H12Z"
      />
      <path
        fill="#34A853"
        d="M5.3 14.3L4.5 14.9L1.8 17C3.6 20.5 7.5 22.8 12 22.8C15 22.8 17.6 21.8 19.4 20.1L15.9 17.4C14.9 18.1 13.6 18.5 12 18.5C9.1 18.5 6.6 16.6 5.7 13.9L5.3 14.3Z"
      />
      <path
        fill="#4A90E2"
        d="M1.8 7C1 8.5 0.5 10.2 0.5 12C0.5 13.8 1 15.5 1.8 17L5.7 13.9C5.5 13.3 5.3 12.7 5.3 12C5.3 11.3 5.5 10.7 5.7 10.1L1.8 7Z"
      />
      <path
        fill="#FBBC05"
        d="M12 5.5C13.7 5.5 15.2 6.1 16.4 7.2L19.5 4.1C17.6 2.3 15 1.2 12 1.2C7.5 1.2 3.6 3.5 1.8 7L5.7 10.1C6.6 7.4 9.1 5.5 12 5.5Z"
      />
    </svg>
  );
}

export function MicrosoftLogoIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <rect x="2" y="2" width="9.2" height="9.2" fill="#F25022" />
      <rect x="12.8" y="2" width="9.2" height="9.2" fill="#7FBA00" />
      <rect x="2" y="12.8" width="9.2" height="9.2" fill="#00A4EF" />
      <rect x="12.8" y="12.8" width="9.2" height="9.2" fill="#FFB900" />
    </svg>
  );
}

export function BangladeshFlagBadge() {
  return (
    <svg viewBox="0 0 24 16" width="20" height="14" aria-hidden="true">
      <rect width="24" height="16" rx="2.5" fill="#006A4E" />
      <circle cx="11" cy="8" r="4.5" fill="#F42A41" />
    </svg>
  );
}

export function AuthLanguageToggle({
  lang,
  onToggle,
}: {
  lang: 'en' | 'bn';
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      className="auth-lang-btn"
      onClick={onToggle}
      aria-label={lang === 'en' ? 'Switch language to Bangla' : 'Switch language to English'}
    >
      <GlobeIcon width={16} height={16} />
      <span>{lang === 'en' ? 'EN' : 'BN'}</span>
      <ChevronDownIcon width={14} height={14} />
    </button>
  );
}

export function AuthMiniDashboardPreview({
  greeting = 'Good Morning, Ahmed',
  compact = false,
}: {
  greeting?: string;
  compact?: boolean;
}) {
  const navItems = ['Dashboard', 'Sales', 'Inventory', 'Accounting', 'HR & Payroll', 'Reports'];

  return (
    <div className="auth-laptop-frame" aria-hidden="true">
      <div className="auth-laptop-screen">
        <div className="auth-mini-sidebar">
          <div className="auth-mini-brand">
            <NirvorLogoMark />
            <span>Nirvor ERP</span>
          </div>
          {navItems.map((item, idx) => (
            <div
              key={item}
              className={`auth-mini-nav-item ${idx === 0 ? 'is-active' : ''}`}
            >
              <span>{item}</span>
            </div>
          ))}
        </div>

        <div className="auth-mini-main">
          <div className="auth-mini-top">
            <p className="auth-mini-greeting">{greeting}</p>
            <span className="auth-mini-pill">This Month</span>
          </div>

          <div className="auth-mini-kpis">
            <div className="auth-mini-kpi">
              <span className="auth-mini-kpi-label">Total Sales</span>
              <span className="auth-mini-kpi-value">৳ 12,46,000</span>
              <span className="auth-mini-kpi-delta">+12.5%</span>
            </div>
            <div className="auth-mini-kpi">
              <span className="auth-mini-kpi-label">Total Purchase</span>
              <span className="auth-mini-kpi-value">৳ 8,20,500</span>
              <span className="auth-mini-kpi-delta">+4.1%</span>
            </div>
            <div className="auth-mini-kpi">
              <span className="auth-mini-kpi-label">Receivable</span>
              <span className="auth-mini-kpi-value">৳ 6,40,000</span>
            </div>
            <div className="auth-mini-kpi">
              <span className="auth-mini-kpi-label">Payable</span>
              <span className="auth-mini-kpi-value">৳ 4,28,000</span>
            </div>
          </div>

          {!compact ? (
            <div className="auth-mini-charts">
              <div className="auth-mini-chart-card">
                <p className="auth-mini-chart-title">Sales Trend</p>
                <svg viewBox="0 0 180 54" width="100%" height="54" aria-hidden="true">
                  <defs>
                    <linearGradient id="miniArea" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#10b981" stopOpacity="0.35" />
                      <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M4 46 L36 36 L68 39 L100 22 L134 14 L172 20 L172 52 L4 52 Z"
                    fill="url(#miniArea)"
                  />
                  <path
                    d="M4 46 L36 36 L68 39 L100 22 L134 14 L172 20"
                    fill="none"
                    stroke="#08735e"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                  <circle cx="134" cy="14" r="3.2" fill="#08735e" />
                </svg>
              </div>
              <div className="auth-mini-chart-card">
                <p className="auth-mini-chart-title">Sales by Channel</p>
                <div className="auth-mini-donut-row">
                  <svg viewBox="0 0 44 44" width="42" height="42" aria-hidden="true">
                    <circle cx="22" cy="22" r="15" fill="none" stroke="#d1fae5" strokeWidth="7" />
                    <circle
                      cx="22"
                      cy="22"
                      r="15"
                      fill="none"
                      stroke="#08735e"
                      strokeWidth="7"
                      strokeDasharray="46 95"
                      transform="rotate(-90 22 22)"
                    />
                    <circle
                      cx="22"
                      cy="22"
                      r="15"
                      fill="none"
                      stroke="#10b981"
                      strokeWidth="7"
                      strokeDasharray="28 95"
                      strokeDashoffset="-46"
                      transform="rotate(-90 22 22)"
                    />
                  </svg>
                  <div className="auth-mini-legend">
                    <span className="auth-mini-legend-item">
                      <span className="auth-mini-dot tone-1" /> POS 42%
                    </span>
                    <span className="auth-mini-legend-item">
                      <span className="auth-mini-dot tone-2" /> Online 28%
                    </span>
                    <span className="auth-mini-legend-item">
                      <span className="auth-mini-dot tone-3" /> Wholesale 20%
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
