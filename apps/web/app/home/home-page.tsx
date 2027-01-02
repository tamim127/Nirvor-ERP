'use client';

import { useEffect, useState } from 'react';
import { HeroDashboardPreview } from './hero-dashboard-preview';
import { HOME_COPY, type HomeLanguage, type IndustryItem, type ModuleItem } from './home-copy';
import {
  ArrowRightIcon,
  BangladeshSkylineBackdrop,
  BarChartIcon,
  BoltIcon,
  BoxIcon,
  CartIcon,
  CheckIcon,
  CloudIcon,
  CoinsIcon,
  FactoryChartIcon,
  GraduationCapIcon,
  HeadsetIcon,
  LayersIcon,
  PlayCircleIcon,
  RocketIcon,
  ShieldCheckIcon,
  UsersIcon,
} from './icons';
import {
  MobileAppBar,
  type ModalKind,
  SiteActionModal,
  SiteFooter,
  SiteHeader,
} from './site-chrome';
import './home.css';

function ModuleIcon({ id }: { id: ModuleItem['id'] }) {
  switch (id) {
    case 'sales':
      return <BarChartIcon className="module-svg" />;
    case 'inventory':
      return <BoxIcon className="module-svg" />;
    case 'purchase':
      return <CartIcon className="module-svg" />;
    case 'accounting':
      return <CoinsIcon className="module-svg" />;
    default:
      return <UsersIcon className="module-svg" />;
  }
}

function IndustryIcon({ id }: { id: IndustryItem['id'] }) {
  switch (id) {
    case 'retail':
      return <CartIcon className="industry-pill-icon" />;
    case 'trading':
      return <BoxIcon className="industry-pill-icon" />;
    case 'manufacturing':
      return <FactoryChartIcon className="industry-pill-icon" />;
    case 'service':
      return <HeadsetIcon className="industry-pill-icon" />;
    default:
      return <GraduationCapIcon className="industry-pill-icon" />;
  }
}

function ValuePropIcon({ id }: { id: string }) {
  switch (id) {
    case 'secure':
      return <ShieldCheckIcon className="vp-icon" />;
    case 'modular':
      return <LayersIcon className="vp-icon" />;
    case 'bangladesh':
      return <BoltIcon className="vp-icon" />;
    default:
      return <CloudIcon className="vp-icon" />;
  }
}

export function HomePage() {
  const [lang, setLang] = useState<HomeLanguage>('en');
  const [modalKind, setModalKind] = useState<ModalKind>(null);
  const [activeIndustry, setActiveIndustry] = useState<string>('retail');

  const copy = HOME_COPY[lang];

  useEffect(() => {
    try {
      const saved = localStorage.getItem('nirvor.language');
      if (saved === 'bn') {
        setLang('bn');
        document.documentElement.lang = 'bn';
      }
    } catch {
      /* Storage access is optional. */
    }
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setModalKind(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const nodes = document.querySelectorAll<HTMLElement>('[data-reveal]');
    if (!('IntersectionObserver' in window)) {
      for (const node of nodes) node.classList.add('is-visible');
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -24px 0px' },
    );
    for (const node of nodes) observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const toggleLanguage = () => {
    const next: HomeLanguage = lang === 'en' ? 'bn' : 'en';
    setLang(next);
    document.documentElement.lang = next;
    try {
      localStorage.setItem('nirvor.language', next);
    } catch {
      /* Optional persistence. */
    }
  };

  return (
    <div className="home-root">
      <a className="home-skip-link" href="#main">
        {copy.skipToContent}
      </a>

      <SiteHeader
        lang={lang}
        onToggleLanguage={toggleLanguage}
        onOpenModal={setModalKind}
        activePage="home"
      />

      <main id="main" tabIndex={-1}>
        {/* Hero Section */}
        <section className="hero-section">
          <div className="hero-ambient-glow" aria-hidden="true" />
          <BangladeshSkylineBackdrop />

          <div className="home-container hero-grid">
            <div className="hero-copy">
              <div className="hero-badge animate-in">
                <LayersIcon className="hero-badge-icon" />
                <span>{copy.hero.badge}</span>
              </div>

              <h1 className="hero-title animate-in delay-1">
                {copy.hero.titleStart}{' '}
                <span className="hero-title-accent">{copy.hero.titleAccent}</span>
              </h1>

              <p className="hero-subtitle animate-in delay-2">{copy.hero.subtitle}</p>

              <div className="hero-cta-row animate-in delay-3">
                <button
                  type="button"
                  className="btn-primary-pill hero-cta-btn"
                  onClick={() => setModalKind('trial')}
                >
                  <span>{copy.hero.primaryCta}</span>
                  <ArrowRightIcon className="icon-sm arrow-slide" />
                </button>

                <button
                  type="button"
                  className="btn-secondary-pill hero-cta-btn"
                  onClick={() => setModalKind('overview')}
                >
                  <PlayCircleIcon className="icon-md play-pulse" />
                  <span>{copy.hero.secondaryCta}</span>
                </button>
              </div>

              <ul className="hero-trust-list animate-in delay-4">
                {copy.hero.trust.map((item) => (
                  <li key={item}>
                    <CheckIcon className="trust-check" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="hero-visual animate-in delay-2">
              <HeroDashboardPreview />
            </div>
          </div>
        </section>

        {/* 4-Column Value Props Strip */}
        <section id="value-props" className="value-props-section" data-reveal>
          <div className="home-container">
            <div className="value-props-grid">
              {copy.valueProps.map((vp) => (
                <div key={vp.id} className="value-prop-item">
                  <div className="vp-icon-wrap">
                    <ValuePropIcon id={vp.id} />
                  </div>
                  <div>
                    <h2 className="vp-title">{vp.title}</h2>
                    <p className="vp-desc">{vp.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* The Nirvor ERP Suite (5 Modules) */}
        <section id="suite" className="suite-section" data-reveal>
          <div className="home-container">
            <div className="section-head-center">
              <p className="section-eyebrow">
                <span className="eyebrow-line" aria-hidden="true" />
                <span>{copy.suite.eyebrow}</span>
                <span className="eyebrow-line" aria-hidden="true" />
              </p>
              <h2 className="section-title">
                {copy.suite.headingStart}{' '}
                <span className="text-brand">{copy.suite.headingAccent}</span>
              </h2>
              <p className="section-subtitle">{copy.suite.subtitle}</p>
            </div>

            {/* Scrollable horizontal card track requires keyboard focus per WCAG 2.2 AA (scrollable-region-focusable). */}
            <section
              className="suite-cards-track"
              aria-label={copy.suite.eyebrow}
              // biome-ignore lint/a11y/noNoninteractiveTabindex: Horizontal overflow container must be keyboard scrollable.
              tabIndex={0}
            >
              {copy.suite.modules.map((mod) => (
                <article key={mod.id} className="suite-card">
                  <div className={`suite-icon-box tone-${mod.tone}`}>
                    <ModuleIcon id={mod.id} />
                  </div>
                  <h3 className="suite-card-title">{mod.title}</h3>
                  <p className="suite-card-desc">{mod.description}</p>
                </article>
              ))}
            </section>
          </div>
        </section>

        {/* Built for Every Industry (with real generated photography) */}
        <section id="industries" className="industries-section" data-reveal>
          <div className="home-container industries-layout">
            <div className="industries-intro">
              <h2 className="industries-heading">
                {copy.industries.headingLine1}
                <br />
                {copy.industries.headingLine2}
              </h2>
              <p className="industries-subtitle">{copy.industries.subtitle}</p>
            </div>

            <div className="industries-track">
              {copy.industries.items.map((ind) => {
                const isSelected = activeIndustry === ind.id;
                return (
                  <button
                    key={ind.id}
                    type="button"
                    className={`industry-card ${isSelected ? 'is-selected' : ''}`}
                    onClick={() => setActiveIndustry(ind.id)}
                  >
                    <img
                      src={`/images/industries/${ind.id}.jpg`}
                      alt={ind.title}
                      className="industry-photo"
                      loading="lazy"
                    />
                    <div className="industry-card-overlay">
                      <IndustryIcon id={ind.id} />
                      <span>{ind.title}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Bottom CTA Banner */}
        <section id="cta-banner" className="cta-section" data-reveal>
          <div className="home-container">
            <div className="cta-banner">
              <div className="cta-banner-left">
                <div className="cta-rocket-box" aria-hidden="true">
                  <RocketIcon className="icon-lg" />
                </div>
                <div className="cta-divider" aria-hidden="true" />
                <div>
                  <h2 className="cta-title">{copy.cta.title}</h2>
                  <p className="cta-subtitle">{copy.cta.subtitle}</p>
                </div>
              </div>

              <div className="cta-banner-actions">
                <button
                  type="button"
                  className="btn-banner-white"
                  onClick={() => setModalKind('demo')}
                >
                  {copy.cta.bookDemo}
                </button>
                <button
                  type="button"
                  className="btn-banner-cta"
                  onClick={() => setModalKind('trial')}
                >
                  <span>{copy.cta.startTrial}</span>
                  <ArrowRightIcon className="icon-sm arrow-slide" />
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter lang={lang} />
      <MobileAppBar lang={lang} activePage="home" onOpenModal={setModalKind} />
      <SiteActionModal lang={lang} modalKind={modalKind} onClose={() => setModalKind(null)} />
    </div>
  );
}
