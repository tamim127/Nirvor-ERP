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

export interface BlogArticleData {
  slug: string;
  category: string;
  title: string;
  author: string;
  date: string;
  readTime: string;
  summary: string;
  sections: { heading: string; body: string }[];
  takeaways: string[];
}

export function BlogDetailView({ article }: { article: BlogArticleData }) {
  const [lang, setLang] = useState<HomeLanguage>('en');
  const [modalKind, setModalKind] = useState<ModalKind>(null);

  return (
    <div className="home-root">
      <SiteHeader
        lang={lang}
        onToggleLanguage={() => setLang((p) => (p === 'en' ? 'bn' : 'en'))}
        onOpenModal={setModalKind}
      />

      <main
        className="home-container"
        style={{ maxWidth: '820px', paddingTop: '44px', paddingBottom: '72px' }}
      >
        <div style={{ marginBottom: '18px', fontSize: '13.5px', color: '#5b706b' }}>
          <Link href="/blog" style={{ color: '#0a8f5b', fontWeight: 700, textDecoration: 'none' }}>
            ← Back to Resources &amp; Blog
          </Link>
        </div>

        <article
          style={{
            background: '#ffffff',
            border: '1px solid #dfe8e5',
            borderRadius: '18px',
            padding: '28px 26px',
          }}
        >
          <span
            style={{
              display: 'inline-block',
              padding: '4px 12px',
              borderRadius: '999px',
              background: '#e6f6ef',
              color: '#066d45',
              fontSize: '12px',
              fontWeight: 700,
              marginBottom: '12px',
            }}
          >
            {article.category}
          </span>
          <h1
            style={{
              fontSize: 'clamp(24px, 3.4vw, 34px)',
              fontWeight: 800,
              margin: '0 0 10px',
              color: '#112420',
            }}
          >
            {article.title}
          </h1>
          <div style={{ fontSize: '13px', color: '#5b706b', marginBottom: '20px' }}>
            By <strong>{article.author}</strong> • {article.date} • {article.readTime}
          </div>

          <p style={{ fontSize: '16px', lineHeight: 1.65, color: '#1e3530', marginBottom: '22px' }}>
            {article.summary}
          </p>

          <div
            style={{ display: 'flex', flexDirection: 'column', gap: '18px', marginBottom: '24px' }}
          >
            {article.sections.map((sec) => (
              <section key={sec.heading}>
                <h2
                  style={{ fontSize: '19px', fontWeight: 800, margin: '0 0 6px', color: '#112420' }}
                >
                  {sec.heading}
                </h2>
                <p style={{ fontSize: '14.5px', lineHeight: 1.7, color: '#425651', margin: 0 }}>
                  {sec.body}
                </p>
              </section>
            ))}
          </div>

          <div
            style={{
              padding: '16px 18px',
              borderRadius: '14px',
              background: '#f4fbf8',
              border: '1px solid #d7ece2',
            }}
          >
            <strong style={{ display: 'block', marginBottom: '8px', color: '#066d45' }}>
              Key Takeaways
            </strong>
            <ul
              style={{
                margin: 0,
                paddingLeft: '18px',
                display: 'flex',
                flexDirection: 'column',
                gap: '6px',
                fontSize: '14px',
                color: '#1e3530',
              }}
            >
              {article.takeaways.map((pt) => (
                <li key={pt}>{pt}</li>
              ))}
            </ul>
          </div>
        </article>
      </main>

      <SiteFooter lang={lang} />
      <MobileAppBar lang={lang} onOpenModal={setModalKind} />
      <SiteActionModal lang={lang} modalKind={modalKind} onClose={() => setModalKind(null)} />
    </div>
  );
}
