export type HomeLanguage = 'en' | 'bn';

export interface ModuleItem {
  id: string;
  title: string;
  description: string;
  tone: 'green' | 'orange' | 'purple' | 'amber' | 'blue';
}

export interface IndustryItem {
  id: string;
  title: string;
  subtitle: string;
  palette: 'retail' | 'trading' | 'manufacturing' | 'service' | 'education';
}

export const HOME_COPY = {
  en: {
    skipToContent: 'Skip to content',
    brandName: 'Nirvor ERP',
    nav: {
      product: 'Product',
      solutions: 'Solutions',
      industries: 'Industries',
      pricing: 'Pricing',
      resources: 'Resources',
      signIn: 'Sign In',
      startTrial: 'Start Free Trial',
      workspacePreview: 'Workspace Preview',
    },
    dropdowns: {
      product: [
        {
          label: 'Core ERP Modules',
          desc: 'Sales, Inventory, Purchase, Accounting & HR',
          href: '/modules',
        },
        {
          label: 'Connected Workflows',
          desc: 'Sales-to-Payment & Procurement flows',
          href: '/modules#workflows',
        },
        {
          label: 'Live Workspace Preview',
          desc: 'Explore the foundation preview',
          href: '/workspace',
        },
      ],
      solutions: [
        {
          label: 'Small & Growing Businesses',
          desc: 'Launch quickly with modular setup',
          href: '#suite',
        },
        {
          label: 'Multi-Branch Enterprises',
          desc: 'Centralized control with branch isolation',
          href: '#industries',
        },
        {
          label: 'Bangladesh VAT & Tax Ready',
          desc: 'Built for local compliance & BDT',
          href: '#value-props',
        },
      ],
      industries: [
        { label: 'Retail & POS', desc: 'Fast checkout & branch stock sync', href: '/solutions' },
        {
          label: 'Trading & Distribution',
          desc: 'Warehouses, suppliers & wholesale',
          href: '/solutions',
        },
        { label: 'Manufacturing', desc: 'BOM, production & quality control', href: '/solutions' },
      ],
      resources: [
        {
          label: 'UI Design System',
          desc: 'Shared components & accessibility',
          href: '/design-system',
        },
        {
          label: 'Language Preferences',
          desc: 'Switch Bangla & English defaults',
          href: '/preferences',
        },
      ],
    },
    hero: {
      badge: "Bangladesh's Modern ERP Platform",
      titleStart: 'Run, Grow & Scale Your Business',
      titleAccent: 'with Nirvor ERP',
      subtitle:
        'A complete ERP to manage sales, inventory, accounting, HR, projects and more — built for the needs of businesses in Bangladesh.',
      primaryCta: 'Start Free Trial',
      secondaryCta: 'Watch 2-Min Overview',
      trust: ['No credit card required', '30-day free trial', 'Setup in minutes'],
    },
    valueProps: [
      {
        id: 'secure',
        title: 'Secure & Reliable',
        description: 'Enterprise-grade security with data isolation',
      },
      {
        id: 'modular',
        title: 'Modular & Flexible',
        description: 'Choose the modules you need and scale anytime',
      },
      {
        id: 'bangladesh',
        title: 'Built for Bangladesh',
        description: 'Local business, tax and compliance ready',
      },
      {
        id: 'cloud',
        title: 'Cloud & Always On',
        description: 'Access your business from anywhere, on any device',
      },
    ],
    suite: {
      eyebrow: 'THE NIRVOR ERP SUITE',
      headingStart: 'All Your Business Operations in',
      headingAccent: 'One Platform',
      subtitle:
        'A powerful suite of integrated modules to streamline your business from end to end.',
      modules: [
        {
          id: 'sales',
          title: 'Sales & CRM',
          description: 'Manage customers, leads, sales and invoices.',
          tone: 'green',
        },
        {
          id: 'inventory',
          title: 'Inventory',
          description: 'Track stock, warehouses and movements in real time.',
          tone: 'orange',
        },
        {
          id: 'purchase',
          title: 'Purchase',
          description: 'Handle suppliers, orders and procurement.',
          tone: 'purple',
        },
        {
          id: 'accounting',
          title: 'Accounting',
          description: 'Complete financial management with reports.',
          tone: 'amber',
        },
        {
          id: 'hr',
          title: 'HR & Payroll',
          description: 'Manage employees, attendance, payroll and more.',
          tone: 'blue',
        },
      ] as ModuleItem[],
    },
    industries: {
      headingLine1: 'Built for',
      headingLine2: 'Every Industry',
      subtitle:
        'Flexible, configurable and industry-ready solutions for a wide range of businesses.',
      items: [
        {
          id: 'retail',
          title: 'Retail & POS',
          subtitle: 'Fast billing & multi-outlet sync',
          palette: 'retail',
        },
        {
          id: 'trading',
          title: 'Trading & Distribution',
          subtitle: 'Warehouses & supply chain',
          palette: 'trading',
        },
        {
          id: 'manufacturing',
          title: 'Manufacturing',
          subtitle: 'BOM & production tracking',
          palette: 'manufacturing',
        },
        {
          id: 'service',
          title: 'Service Business',
          subtitle: 'Projects, billing & teams',
          palette: 'service',
        },
        {
          id: 'education',
          title: 'Education',
          subtitle: 'Campus, fees & admin',
          palette: 'education',
        },
      ] as IndustryItem[],
    },
    cta: {
      title: 'Ready to Transform Your Business with Nirvor ERP?',
      subtitle: 'Start your free trial today or book a personalized demo with our team.',
      bookDemo: 'Book a Demo',
      startTrial: 'Start Free Trial',
    },
    footer: {
      columns: [
        {
          heading: 'Product',
          links: [
            { label: 'Features', href: '#suite' },
            { label: 'Modules', href: '#suite' },
            { label: 'Integrations', href: '#value-props' },
          ],
        },
        {
          heading: 'Solutions',
          links: [
            { label: 'By Industry', href: '#industries' },
            { label: 'By Business Size', href: '#industries' },
            { label: 'Use Cases', href: '#suite' },
          ],
        },
        {
          heading: 'Resources',
          links: [
            { label: 'Documentation', href: '/design-system' },
            { label: 'Workspace Preview', href: '/workspace' },
            { label: 'Help Center', href: '#cta-banner' },
          ],
        },
        {
          heading: 'Company',
          links: [
            { label: 'About Us', href: '/about' },
            { label: 'Blog & Resources', href: '/blog' },
            { label: 'Contact', href: '/contact' },
          ],
        },
      ],
      followUs: 'Follow Us',
      copyright: '© 2025 Nirvor ERP. All rights reserved.',
      legal: ['Privacy', 'Terms', 'Cookie Policy'],
    },
    modal: {
      overviewTitle: 'Nirvor ERP — 2-Minute Platform Overview',
      overviewDesc:
        'See how Sales, Inventory, Purchase, Accounting, and HR & Payroll work together in one multi-branch workspace built for Bangladesh.',
      trialTitle: 'Start Your 30-Day Free Trial',
      trialDesc:
        'Create your organization workspace in minutes. No credit card required during your trial.',
      demoTitle: 'Book a Personalized Live Demo',
      demoDesc:
        'Schedule a walkthrough with our Dhaka product team tailored to your industry and branch setup.',
      close: 'Close',
      openWorkspace: 'Open Interactive Workspace Preview',
    },
    mobileBar: {
      home: 'Home',
      modules: 'Modules',
      industries: 'Industries',
      trial: 'Free Trial',
    },
  },
  bn: {
    skipToContent: 'মূল অংশে যান',
    brandName: 'নির্ভর ERP',
    nav: {
      product: 'প্রোডাক্ট',
      solutions: 'সলিউশন',
      industries: 'ইন্ডাস্ট্রি',
      pricing: 'প্রাইসিং',
      resources: 'রিসোর্স',
      signIn: 'সাইন ইন',
      startTrial: 'ফ্রি ট্রায়াল শুরু করুন',
      workspacePreview: 'ওয়ার্কস্পেস প্রিভিউ',
    },
    dropdowns: {
      product: [
        {
          label: 'কোর ERP মডিউল',
          desc: 'সেলস, ইনভেন্টরি, পারচেজ, অ্যাকাউন্টিং ও HR',
          href: '/modules',
        },
        {
          label: 'কানেক্টেড ওয়ার্কফ্লো',
          desc: 'সেলস-টু-পেমেন্ট ও প্রকিউরমেন্ট ফ্লো',
          href: '/modules#workflows',
        },
        { label: 'ওয়ার্কস্পেস প্রিভিউ', desc: 'ইন্টারফেস ফাউন্ডেশন দেখুন', href: '/workspace' },
      ],
      solutions: [
        { label: 'ছোট ও মাঝারি ব্যবসা', desc: 'মডিউলার সেটআপে দ্রুত শুরু করুন', href: '#suite' },
        {
          label: 'মাল্টি-ব্রাঞ্চ এন্টারপ্রাইজ',
          desc: 'কেন্দ্রীয় নিয়ন্ত্রণ ও ব্রাঞ্চ আইসোলেশন',
          href: '#industries',
        },
        {
          label: 'বাংলাদেশ ভ্যাট ও ট্যাক্স রেডি',
          desc: 'লোকাল কমপ্লায়েন্স ও টাকা (BDT) সাপোর্ট',
          href: '#value-props',
        },
      ],
      industries: [
        { label: 'রিটেইল ও POS', desc: 'দ্রুত বিলিং ও শাখা স্টক সিঙ্ক', href: '#industries' },
        {
          label: 'ট্রেডিং ও ডিস্ট্রিবিউশন',
          desc: 'ওয়্যারহাউস, সাপ্লায়ার ও হোলসেল',
          href: '#industries',
        },
        { label: 'ম্যানুফ্যাকচারিং', desc: 'BOM, প্রোডাকশন ও কোয়ালিটি কন্ট্রোল', href: '#industries' },
      ],
      resources: [
        {
          label: 'UI ডিজাইন সিস্টেম',
          desc: 'শেয়ার্ড কম্পোনেন্ট ও অ্যাক্সেসিবিলিটি',
          href: '/design-system',
        },
        { label: 'ভাষার পছন্দসমূহ', desc: 'বাংলা ও ইংরেজি ডিফল্ট পরিবর্তন', href: '/preferences' },
      ],
    },
    hero: {
      badge: 'বাংলাদেশের আধুনিক ERP প্ল্যাটফর্ম',
      titleStart: 'আপনার ব্যবসা পরিচালনা ও প্রসার করুন',
      titleAccent: 'নির্ভর ERP-এর সাথে',
      subtitle:
        'সেলস, ইনভেন্টরি, অ্যাকাউন্টিং, HR ও প্রজেক্ট ম্যানেজমেন্টের সম্পূর্ণ সমাধান — বাংলাদেশের ব্যবসার চাহিদা অনুযায়ী তৈরি।',
      primaryCta: 'ফ্রি ট্রায়াল শুরু করুন',
      secondaryCta: '২-মিনিটের ওভারভিউ দেখুন',
      trust: ['ক্রেডিট কার্ড প্রয়োজন নেই', '৩০ দিনের ফ্রি ট্রায়াল', 'কয়েক মিনিটেই সেটআপ'],
    },
    valueProps: [
      {
        id: 'secure',
        title: 'নিরাপদ ও নির্ভরযোগ্য',
        description: 'ডেটা আইসোলেশনসহ এন্টারপ্রাইজ-গ্রেড নিরাপত্তা',
      },
      {
        id: 'modular',
        title: 'মডিউলার ও ফ্লেক্সিবল',
        description: 'প্রয়োজনীয় মডিউল বেছে নিন এবং যেকোনো সময় বাড়ান',
      },
      {
        id: 'bangladesh',
        title: 'বাংলাদেশের জন্য তৈরি',
        description: 'লোকাল ব্যবসা, ভ্যাট ও কমপ্লায়েন্স উপযোগী',
      },
      {
        id: 'cloud',
        title: 'ক্লাউড ও সবসময় সচল',
        description: 'যেকোনো ডিভাইস থেকে যেকোনো জায়গায় কাজ করুন',
      },
    ],
    suite: {
      eyebrow: 'নির্ভর ERP স্যুইট',
      headingStart: 'আপনার ব্যবসার সব কার্যক্রম',
      headingAccent: 'একই প্ল্যাটফর্মে',
      subtitle: 'শুরু থেকে শেষ পর্যন্ত ব্যবসার প্রতিটি ধাপ সহজ করতে সমন্বিত মডিউলসমূহ।',
      modules: [
        {
          id: 'sales',
          title: 'সেলস ও CRM',
          description: 'গ্রাহক, লিড, বিক্রয় এবং ইনভয়েস পরিচালনা করুন।',
          tone: 'green',
        },
        {
          id: 'inventory',
          title: 'ইনভেন্টরি',
          description: 'রিয়েল-টাইমে স্টক, ওয়্যারহাউস ও মুভমেন্ট ট্র্যাক করুন।',
          tone: 'orange',
        },
        {
          id: 'purchase',
          title: 'পারচেজ',
          description: 'সাপ্লায়ার, পারচেজ অর্ডার ও ক্রয় প্রক্রিয়া সামলান।',
          tone: 'purple',
        },
        {
          id: 'accounting',
          title: 'অ্যাকাউন্টিং',
          description: 'রিপোর্টসহ সম্পূর্ণ আর্থিক হিসাব ও লেজার ব্যবস্থাপনা।',
          tone: 'amber',
        },
        {
          id: 'hr',
          title: 'HR ও পেরোল',
          description: 'কর্মী, উপস্থিতি, ছুটি এবং বেতন-ভাতা পরিচালনা করুন।',
          tone: 'blue',
        },
      ] as ModuleItem[],
    },
    industries: {
      headingLine1: 'সব ধরনের',
      headingLine2: 'ব্যবসার জন্য তৈরি',
      subtitle: 'বিভিন্ন খাতের ব্যবসার উপযোগী ফ্লেক্সিবল এবং কনফিগারযোগ্য ERP সমাধান।',
      items: [
        {
          id: 'retail',
          title: 'রিটেইল ও POS',
          subtitle: 'দ্রুত বিলিং ও ব্রাঞ্চ সিঙ্ক',
          palette: 'retail',
        },
        {
          id: 'trading',
          title: 'ট্রেডিং ও ডিস্ট্রিবিউশন',
          subtitle: 'ওয়্যারহাউস ও সাপ্লাই চেইন',
          palette: 'trading',
        },
        {
          id: 'manufacturing',
          title: 'ম্যানুফ্যাকচারিং',
          subtitle: 'BOM ও প্রোডাকশন ট্র্যাকিং',
          palette: 'manufacturing',
        },
        {
          id: 'service',
          title: 'সার্ভিস বিজনেস',
          subtitle: 'প্রজেক্ট, বিলিং ও টিম',
          palette: 'service',
        },
        {
          id: 'education',
          title: 'এডুকেশন',
          subtitle: 'ক্যাম্পাস, ফি ও অ্যাডমিন',
          palette: 'education',
        },
      ] as IndustryItem[],
    },
    cta: {
      title: 'নির্ভর ERP দিয়ে আপনার ব্যবসাকে এগিয়ে নিতে প্রস্তুত?',
      subtitle: 'আজই আপনার ফ্রি ট্রায়াল শুরু করুন অথবা আমাদের টিমের সাথে ডেমো বুক করুন।',
      bookDemo: 'ডেমো বুক করুন',
      startTrial: 'ফ্রি ট্রায়াল শুরু করুন',
    },
    footer: {
      columns: [
        {
          heading: 'প্রোডাক্ট',
          links: [
            { label: 'ফিচারসমূহ', href: '#suite' },
            { label: 'মডিউল', href: '#suite' },
            { label: 'ইন্টিগ্রেশন', href: '#value-props' },
          ],
        },
        {
          heading: 'সলিউশন',
          links: [
            { label: 'ইন্ডাস্ট্রি অনুযায়ী', href: '#industries' },
            { label: 'ব্যবসার ধরন অনুযায়ী', href: '#industries' },
            { label: 'ইউজ কেস', href: '#suite' },
          ],
        },
        {
          heading: 'রিসোর্স',
          links: [
            { label: 'ডকুমেন্টেশন', href: '/design-system' },
            { label: 'ওয়ার্কস্পেস প্রিভিউ', href: '/workspace' },
            { label: 'হেল্প সেন্টার', href: '#cta-banner' },
          ],
        },
        {
          heading: 'কোম্পানি',
          links: [
            { label: 'আমাদের সম্পর্কে', href: '#value-props' },
            { label: 'যোগাযোগ', href: '#cta-banner' },
            { label: 'ক্যারিয়ার', href: '#cta-banner' },
          ],
        },
      ],
      followUs: 'যুক্ত থাকুন',
      copyright: '© ২০২৫ নির্ভর ERP। সর্বস্বত্ব সংরক্ষিত।',
      legal: ['প্রাইভেসি', 'শর্তাবলি', 'কুকি নীতি'],
    },
    modal: {
      overviewTitle: 'নির্ভর ERP — ২-মিনিটের প্ল্যাটফর্ম ওভারভিউ',
      overviewDesc:
        'দেখুন কীভাবে সেলস, ইনভেন্টরি, পারচেজ, অ্যাকাউন্টিং ও HR একটি সমন্বিত মাল্টি-ব্রাঞ্চ ওয়ার্কস্পেসে কাজ করে।',
      trialTitle: '৩০ দিনের ফ্রি ট্রায়াল শুরু করুন',
      trialDesc: 'কয়েক মিনিটেই আপনার কোম্পানির ওয়ার্কস্পেস তৈরি করুন। কোনো ক্রেডিট কার্ড লাগবে না।',
      demoTitle: 'লাইভ ডেমো বুক করুন',
      demoDesc: 'আপনার ইন্ডাস্ট্রি ও ব্রাঞ্চ অনুযায়ী আমাদের ঢাকা টিমের সাথে পার্সোনালাইজড ডেমো দেখুন।',
      close: 'বন্ধ করুন',
      openWorkspace: 'ইন্টারঅ্যাক্টিভ ওয়ার্কস্পেস প্রিভিউ দেখুন',
    },
    mobileBar: {
      home: 'হোম',
      modules: 'মডিউল',
      industries: 'ইন্ডাস্ট্রি',
      trial: 'ফ্রি ট্রায়াল',
    },
  },
} as const;
