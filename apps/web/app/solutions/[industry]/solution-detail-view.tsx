'use client';

import Link from 'next/link';
import { useState } from 'react';
import '../../home/home.css';
import type { HomeLanguage } from '../../home/home-copy';
import {
  MobileAppBar,
  type ModalKind,
  SiteActionModal,
  SiteFooter,
  SiteHeader,
} from '../../home/site-chrome';

export interface SolutionData {
  slug: string;
  name: string;
  headline: string;
  summary: string;
  kpis: { value: string; label: string }[];
  modules: string[];
  workflow: { step: string; detail: string }[];
}

export function SolutionDetailView({ solution }: { solution: SolutionData }) {
  const [lang, setLang] = useState<HomeLanguage>('en');
  const [modalKind, setModalKind] = useState<ModalKind>(null);

  return (
    <div className="home-root">
      <SiteHeader
        lang={lang}
        onToggleLanguage={() => setLang((p) => (p === 'en' ? 'bn' : 'en'))}
        onOpenModal={setModalKind}
      />

      <main className="home-container" style={{ paddingTop: '48px', paddingBottom: '72px' }}>
        <section style={{ maxWidth: '820px', margin: '0 auto 40px', textAlign: 'center' }}>
          <span
            style={{
              display: 'inline-block',
              padding: '5px 13px',
              borderRadius: '999px',
              background: '#e6f6ef',
              color: '#066d45',
              fontSize: '12.5px',
              fontWeight: 700,
              marginBottom: '12px',
            }}
          >
            Nirvor ERP for {solution.name}
          </span>
          <h1
            style={{
              fontSize: 'clamp(28px, 4vw, 42px)',
              fontWeight: 800,
              margin: '0 0 12px',
              color: '#112420',
            }}
          >
            {solution.headline}
          </h1>
          <p style={{ fontSize: '16px', lineHeight: 1.65, color: '#5b706b', margin: '0 0 22px' }}>
            {solution.summary}
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <Link href="/sign-up" className="btn-primary-pill">
              Start 14-Day Free Trial
            </Link>
            <Link href="/contact" className="btn-signin">
              Talk to Industry Specialist
            </Link>
          </div>
        </section>

        <section
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
            gap: '14px',
            marginBottom: '40px',
          }}
          aria-label="Industry outcomes"
        >
          {solution.kpis.map((k) => (
            <article
              key={k.label}
              style={{
                background: '#ffffff',
                border: '1px solid #dfe8e5',
                borderRadius: '16px',
                padding: '20px',
                textAlign: 'center',
              }}
            >
              <div
                style={{
                  fontSize: '26px',
                  fontWeight: 800,
                  color: '#0a8f5b',
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {k.value}
              </div>
              <div
                style={{ fontSize: '13.5px', color: '#5b706b', marginTop: '4px', fontWeight: 600 }}
              >
                {k.label}
              </div>
            </article>
          ))}
        </section>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '18px',
          }}
        >
          <section
            style={{
              background: '#ffffff',
              border: '1px solid #dfe8e5',
              borderRadius: '16px',
              padding: '22px',
            }}
          >
            <h2 style={{ fontSize: '20px', fontWeight: 800, margin: '0 0 14px' }}>
              Recommended ERP Modules
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {solution.modules.map((mod) => (
                <div
                  key={mod}
                  style={{
                    padding: '10px 12px',
                    borderRadius: '10px',
                    background: '#f4fbf8',
                    border: '1px solid #d7ece2',
                    fontWeight: 700,
                    fontSize: '14px',
                    color: '#066d45',
                  }}
                >
                  ✓ {mod}
                </div>
              ))}
            </div>
          </section>

          <section
            style={{
              background: '#ffffff',
              border: '1px solid #dfe8e5',
              borderRadius: '16px',
              padding: '22px',
            }}
          >
            <h2 style={{ fontSize: '20px', fontWeight: 800, margin: '0 0 14px' }}>
              End-to-End Workflow
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {solution.workflow.map((w, idx) => (
                <div
                  key={w.step}
                  style={{
                    padding: '10px 12px',
                    borderRadius: '10px',
                    background: '#f8fbfa',
                    border: '1px solid #ebf2ef',
                  }}
                >
                  <strong style={{ display: 'block', fontSize: '14px', color: '#112420' }}>
                    {idx + 1}. {w.step}
                  </strong>
                  <span style={{ fontSize: '13px', color: '#5b706b' }}>{w.detail}</span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>

      <SiteFooter lang={lang} />
      <MobileAppBar lang={lang} onOpenModal={setModalKind} />
      <SiteActionModal lang={lang} modalKind={modalKind} onClose={() => setModalKind(null)} />
    </div>
  );
}
