'use client';

import { useState } from 'react';
import '../home/home.css';
import type { HomeLanguage } from '../home/home-copy';
import {
  MobileAppBar,
  type ModalKind,
  SiteActionModal,
  SiteFooter,
  SiteHeader,
} from '../home/site-chrome';

const UPTIME_DAYS = Array.from({ length: 30 }, (_, n) => `day-${n + 1}`);

const SERVICES = [
  { name: 'Core ERP API (Dhaka-1)', uptime: '99.98%', latency: '42 ms', status: 'Operational' },
  { name: 'Web Application & POS', uptime: '99.99%', latency: '38 ms', status: 'Operational' },
  { name: 'PostgreSQL Primary Cluster', uptime: '99.97%', latency: '11 ms', status: 'Operational' },
  {
    name: 'bKash / Nagad / SSLCommerz Relay',
    uptime: '99.95%',
    latency: '115 ms',
    status: 'Operational',
  },
  {
    name: 'Webhooks & Background Workers',
    uptime: '99.96%',
    latency: '64 ms',
    status: 'Operational',
  },
];

const INCIDENT_HISTORY = [
  {
    date: 'Nov 28, 2026',
    title: 'bKash Webhook Retry Spike',
    status: 'Resolved',
    note: 'All delayed payment callbacks replayed within 4 minutes with zero data loss.',
  },
  {
    date: 'Nov 12, 2026',
    title: 'Scheduled Database Maintenance',
    status: 'Completed',
    note: 'Zero-downtime index optimization completed during 03:00 AM BST window.',
  },
];

export default function StatusPage() {
  const [lang, setLang] = useState<HomeLanguage>('en');
  const [modalKind, setModalKind] = useState<ModalKind>(null);

  return (
    <div className="home-root">
      <SiteHeader
        lang={lang}
        onToggleLanguage={() => setLang((prev) => (prev === 'en' ? 'bn' : 'en'))}
        onOpenModal={setModalKind}
      />

      <main
        className="home-container"
        style={{ maxWidth: '900px', paddingTop: '48px', paddingBottom: '72px' }}
      >
        <section
          style={{
            background: 'linear-gradient(135deg, #064435 0%, #04382c 100%)',
            color: '#ffffff',
            borderRadius: '18px',
            padding: '26px 24px',
            marginBottom: '28px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '12px',
          }}
        >
          <div>
            <h1 style={{ margin: '0 0 6px', fontSize: '26px', fontWeight: 800 }}>
              All Systems Operational
            </h1>
            <p style={{ margin: 0, fontSize: '14px', color: '#bfe6d4' }}>
              Nirvor ERP Cloud • Asia/Dhaka Region • Updated just now
            </p>
          </div>
          <span
            style={{
              padding: '7px 14px',
              borderRadius: '999px',
              background: '#17c983',
              color: '#03281f',
              fontWeight: 800,
              fontSize: '13px',
            }}
          >
            99.98% 90-Day Uptime
          </span>
        </section>

        <section
          style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '36px' }}
          aria-label="Service health"
        >
          {SERVICES.map((svc) => (
            <article
              key={svc.name}
              style={{
                background: '#ffffff',
                border: '1px solid #dfe8e5',
                borderRadius: '14px',
                padding: '16px 18px',
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '8px',
                }}
              >
                <strong style={{ fontSize: '15px' }}>{svc.name}</strong>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span
                    style={{
                      fontSize: '12.5px',
                      color: '#5b706b',
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {svc.latency} • {svc.uptime}
                  </span>
                  <span
                    style={{
                      padding: '4px 10px',
                      borderRadius: '999px',
                      background: '#e6f6ef',
                      color: '#066d45',
                      fontSize: '12px',
                      fontWeight: 700,
                    }}
                  >
                    ● {svc.status}
                  </span>
                </div>
              </div>
              <div
                style={{ display: 'grid', gridTemplateColumns: 'repeat(30, 1fr)', gap: '3px' }}
                aria-hidden="true"
              >
                {UPTIME_DAYS.map((dayKey) => (
                  <span
                    key={`${svc.name}-${dayKey}`}
                    style={{
                      height: '16px',
                      borderRadius: '3px',
                      background: dayKey === 'day-22' ? '#f5b82e' : '#0ea469',
                    }}
                  />
                ))}
              </div>
            </article>
          ))}
        </section>

        <section aria-label="Incident history">
          <h2 style={{ fontSize: '20px', fontWeight: 800, marginBottom: '14px' }}>
            Incident History
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {INCIDENT_HISTORY.map((inc) => (
              <article
                key={inc.title}
                style={{
                  background: '#ffffff',
                  border: '1px solid #dfe8e5',
                  borderRadius: '14px',
                  padding: '16px 18px',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '6px',
                  }}
                >
                  <strong style={{ fontSize: '15px' }}>{inc.title}</strong>
                  <span style={{ fontSize: '12px', fontWeight: 700, color: '#0a8f5b' }}>
                    {inc.status} • {inc.date}
                  </span>
                </div>
                <p style={{ margin: 0, fontSize: '13.5px', color: '#5b706b' }}>{inc.note}</p>
              </article>
            ))}
          </div>
        </section>
      </main>

      <SiteFooter lang={lang} />
      <MobileAppBar lang={lang} onOpenModal={setModalKind} />
      <SiteActionModal lang={lang} modalKind={modalKind} onClose={() => setModalKind(null)} />
    </div>
  );
}
