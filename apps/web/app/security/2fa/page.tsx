'use client';

import Link from 'next/link';
import { useState } from 'react';
import '../../auth-pages.css';
import { NirvorLogoMark } from '../../home/icons';
import { AuthLanguageToggle } from '../../sign-in/auth-shared';

type SecurityStep =
  | '2FA Setup'
  | 'Email Verification'
  | 'Accept Invitation'
  | 'Select Organization'
  | 'Trusted Device';

const ORGS = [
  { id: 'o1', name: 'ABC Trading Ltd.', branch: 'Head Office, Dhaka', role: 'System Admin' },
  { id: 'o2', name: 'ABC Retail Outlets', branch: 'Gulshan & Uttara', role: 'Branch Admin' },
];

export default function Security2FaPage() {
  const [lang, setLang] = useState<'en' | 'bn'>('en');
  const [step, setStep] = useState<SecurityStep>('2FA Setup');
  const [otpCode, setOtpCode] = useState('482910');
  const [selectedOrg, setSelectedOrg] = useState('o1');
  const [trustedDevice, setTrustedDevice] = useState(true);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  return (
    <div className="auth-shell" style={{ minHeight: '100dvh', padding: '24px 16px' }}>
      <div
        style={{
          maxWidth: '680px',
          margin: '0 auto',
          display: 'flex',
          flexDirection: 'column',
          gap: '18px',
        }}
      >
        <header
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '12px',
          }}
        >
          <Link
            href="/"
            className="auth-brand"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '10px',
              textDecoration: 'none',
            }}
          >
            <NirvorLogoMark />
            <span style={{ fontWeight: 800, fontSize: '19px', color: '#112420' }}>Nirvor ERP</span>
          </Link>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <AuthLanguageToggle
              lang={lang}
              onToggle={() => setLang((p) => (p === 'en' ? 'bn' : 'en'))}
            />
            <Link href="/erp" className="auth-link" style={{ fontSize: '13.5px', fontWeight: 700 }}>
              Back to ERP →
            </Link>
          </div>
        </header>

        <div
          style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}
          role="tablist"
          aria-label="Security verification flows"
        >
          {(
            [
              '2FA Setup',
              'Email Verification',
              'Accept Invitation',
              'Select Organization',
              'Trusted Device',
            ] as const
          ).map((tab) => (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={step === tab}
              onClick={() => {
                setStep(tab);
                setStatusMessage(null);
              }}
              style={{
                minHeight: '40px',
                padding: '0 14px',
                borderRadius: '10px',
                border: step === tab ? '1px solid #0a8f5b' : '1px solid #dce4e9',
                background: step === tab ? '#0a8f5b' : '#ffffff',
                color: step === tab ? '#ffffff' : '#112420',
                fontWeight: 600,
                fontSize: '13px',
                cursor: 'pointer',
              }}
            >
              {tab}
            </button>
          ))}
        </div>

        <section
          style={{
            background: '#ffffff',
            border: '1px solid #dce4e9',
            borderRadius: '18px',
            padding: '26px 24px',
            boxShadow: '0 12px 30px rgba(8, 42, 33, 0.06)',
          }}
          aria-label={step}
        >
          {step === '2FA Setup' ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <h1 style={{ margin: 0, fontSize: '22px', fontWeight: 800 }}>
                Two-Factor Authentication (2FA)
              </h1>
              <p style={{ margin: 0, fontSize: '14px', color: '#5b706b' }}>
                Enter the 6-digit verification code from your authenticator app to activate 2FA on
                your account.
              </p>
              <label
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '6px',
                  fontSize: '13px',
                  fontWeight: 600,
                }}
              >
                <span>6-Digit Verification Code</span>
                <input
                  type="text"
                  maxLength={6}
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  style={{
                    height: '44px',
                    padding: '0 14px',
                    borderRadius: '10px',
                    border: '1px solid #dce4e9',
                    fontSize: '16px',
                    letterSpacing: '0.2em',
                    fontWeight: 700,
                  }}
                />
              </label>
              <button
                type="button"
                className="auth-submit-btn"
                onClick={() => setStatusMessage(`2FA verified successfully with code ${otpCode}.`)}
              >
                Verify &amp; Enable 2FA
              </button>
            </div>
          ) : null}

          {step === 'Email Verification' ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <h1 style={{ margin: 0, fontSize: '22px', fontWeight: 800 }}>
                Verify Your Email Address
              </h1>
              <p style={{ margin: 0, fontSize: '14px', color: '#5b706b' }}>
                We sent a verification link to <strong>ahmed@abctrading.com</strong>. Confirm your
                email to unlock full workspace access.
              </p>
              <button
                type="button"
                className="auth-submit-btn"
                onClick={() =>
                  setStatusMessage('Verification email resent to ahmed@abctrading.com.')
                }
              >
                Resend Verification Email
              </button>
            </div>
          ) : null}

          {step === 'Accept Invitation' ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <h1 style={{ margin: 0, fontSize: '22px', fontWeight: 800 }}>Workspace Invitation</h1>
              <p style={{ margin: 0, fontSize: '14px', color: '#5b706b' }}>
                You have been invited to join <strong>ABC Trading Ltd. (Head Office, Dhaka)</strong>{' '}
                as <strong>Branch Manager</strong>.
              </p>
              <button
                type="button"
                className="auth-submit-btn"
                onClick={() =>
                  setStatusMessage(
                    'Invitation accepted! Redirecting to ABC Trading Ltd. workspace.',
                  )
                }
              >
                Accept Invitation &amp; Join
              </button>
            </div>
          ) : null}

          {step === 'Select Organization' ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <h1 style={{ margin: 0, fontSize: '22px', fontWeight: 800 }}>Select Organization</h1>
              {ORGS.map((org) => (
                <button
                  key={org.id}
                  type="button"
                  onClick={() => setSelectedOrg(org.id)}
                  style={{
                    textAlign: 'left',
                    padding: '14px',
                    borderRadius: '12px',
                    border: selectedOrg === org.id ? '2px solid #0a8f5b' : '1px solid #dce4e9',
                    background: selectedOrg === org.id ? '#eef9f4' : '#ffffff',
                    cursor: 'pointer',
                  }}
                >
                  <strong style={{ display: 'block', fontSize: '15px' }}>{org.name}</strong>
                  <span style={{ fontSize: '12.5px', color: '#5b706b' }}>
                    {org.branch} • {org.role}
                  </span>
                </button>
              ))}
              <button
                type="button"
                className="auth-submit-btn"
                onClick={() => setStatusMessage('Switched active organization workspace.')}
              >
                Continue to Workspace
              </button>
            </div>
          ) : null}

          {step === 'Trusted Device' ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <h1 style={{ margin: 0, fontSize: '22px', fontWeight: 800 }}>
                Trusted Device Verification
              </h1>
              <p style={{ margin: 0, fontSize: '14px', color: '#5b706b' }}>
                Device: <strong>Chrome on Windows 11 • Dhaka, Bangladesh</strong>
              </p>
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontSize: '13.5px',
                  fontWeight: 600,
                }}
              >
                <input
                  type="checkbox"
                  checked={trustedDevice}
                  onChange={(e) => setTrustedDevice(e.target.checked)}
                />
                <span>Trust this device for 30 days</span>
              </label>
              <button
                type="button"
                className="auth-submit-btn"
                onClick={() => setStatusMessage('Device marked as trusted for 30 days.')}
              >
                Confirm Trusted Device
              </button>
            </div>
          ) : null}

          {statusMessage ? (
            <div
              role="status"
              style={{
                marginTop: '14px',
                padding: '10px 14px',
                borderRadius: '10px',
                background: '#e6f6ef',
                color: '#066d45',
                fontSize: '13.5px',
                fontWeight: 700,
              }}
            >
              {statusMessage}
            </div>
          ) : null}
        </section>
      </div>
    </div>
  );
}
