'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import type { HomeLanguage } from '../home/home-copy';
import {
  ArrowRightIcon,
  BangladeshSkylineBackdrop,
  BarChartIcon,
  BoxIcon,
  CartIcon,
  CheckIcon,
  FactoryChartIcon,
  GraduationCapIcon,
  HeadsetIcon,
  LayersIcon,
  PlayCircleIcon,
} from '../home/icons';
import {
  MobileAppBar,
  type ModalKind,
  SiteActionModal,
  SiteFooter,
  SiteHeader,
} from '../home/site-chrome';
import '../home/home.css';
import './solutions.css';

type IndustryId =
  | 'manufacturing'
  | 'retail'
  | 'trading'
  | 'service'
  | 'education'
  | 'healthcare'
  | 'construction'
  | 'more';

interface IndustryCapability {
  titleEn: string;
  titleBn: string;
  descEn: string;
  descBn: string;
}

interface IndustryKpi {
  label: string;
  value: string;
  delta: string;
  positive: boolean;
}

interface IndustryConfig {
  id: IndustryId;
  nameEn: string;
  nameBn: string;
  erpTitleEn: string;
  erpTitleBn: string;
  subtitleEn: string;
  subtitleBn: string;
  ctaLabelEn: string;
  ctaLabelBn: string;
  capabilities: IndustryCapability[];
  dashboardTitle: string;
  kpis: IndustryKpi[];
  trendPeakLabel: string;
  statusBreakdown: { label: string; pct: string; color: string }[];
  workflowSteps: {
    titleEn: string;
    titleBn: string;
    descEn: string;
    descBn: string;
  }[];
}

const INDUSTRIES: IndustryConfig[] = [
  {
    id: 'manufacturing',
    nameEn: 'Manufacturing',
    nameBn: 'ম্যানুফ্যাকচারিং',
    erpTitleEn: 'Manufacturing ERP',
    erpTitleBn: 'ম্যানুফ্যাকচারিং ERP',
    subtitleEn: 'Plan, produce, manage inventory and cost — all in one connected system.',
    subtitleBn: 'প্ল্যানিং, প্রোডাকশন, ইনভেন্টরি ও খরচ—সবকিছু এক কানেক্টেড সিস্টেমে পরিচালনা করুন।',
    ctaLabelEn: 'Explore Manufacturing ERP',
    ctaLabelBn: 'ম্যানুফ্যাকচারিং ERP দেখুন',
    capabilities: [
      {
        titleEn: 'Production Planning',
        titleBn: 'প্রোডাকশন প্ল্যানিং',
        descEn: 'Schedule, track and optimize production.',
        descBn: 'প্রোডাকশন শিডিউল, ট্র্যাক ও অপ্টিমাইজ করুন।',
      },
      {
        titleEn: 'Bill of Materials (BOM)',
        titleBn: 'বিল অব ম্যাটেরিয়ালস (BOM)',
        descEn: 'Manage materials, consumption and cost.',
        descBn: 'কাঁচামাল, ব্যবহার এবং উৎপাদন খরচ নিয়ন্ত্রণ করুন।',
      },
      {
        titleEn: 'Quality & Cost Control',
        titleBn: 'কোয়ালিটি ও কস্ট কন্ট্রোল',
        descEn: 'Ensure quality and reduce production cost.',
        descBn: 'মান নিশ্চিত করুন এবং উৎপাদন খরচ কমান।',
      },
    ],
    dashboardTitle: 'Production Dashboard',
    kpis: [
      { label: 'Work Orders', value: '42', delta: '+12%', positive: true },
      {
        label: 'Units Output',
        value: '12,460',
        delta: '+8.4%',
        positive: true,
      },
      { label: 'Efficiency', value: '92%', delta: '+3.1%', positive: true },
      {
        label: 'Production Cost',
        value: '৳ 18,40,000',
        delta: '-2.8%',
        positive: false,
      },
    ],
    trendPeakLabel: '12,460 Units',
    statusBreakdown: [
      { label: 'Completed', pct: '68%', color: '#08735e' },
      { label: 'In Progress', pct: '24%', color: '#34d399' },
      { label: 'Planned', pct: '8%', color: '#cbd5e1' },
    ],
    workflowSteps: [
      {
        titleEn: 'Plan',
        titleBn: 'প্ল্যান',
        descEn: 'Forecast & schedule',
        descBn: 'ফোরকাস্ট ও শিডিউল',
      },
      {
        titleEn: 'Produce',
        titleBn: 'উৎপাদন',
        descEn: 'Manufacture & track',
        descBn: 'উৎপাদন ও ট্র্যাকিং',
      },
      {
        titleEn: 'Manage',
        titleBn: 'ম্যানেজ',
        descEn: 'Inventory & quality',
        descBn: 'ইনভেন্টরি ও মান',
      },
      {
        titleEn: 'Deliver',
        titleBn: 'ডেলিভারি',
        descEn: 'Dispatch & fulfill',
        descBn: 'ডিসপ্যাচ ও ডেলিভারি',
      },
      {
        titleEn: 'Analyze',
        titleBn: 'বিশ্লেষণ',
        descEn: 'Performance & cost',
        descBn: 'পারফরম্যান্স ও খরচ',
      },
    ],
  },
  {
    id: 'retail',
    nameEn: 'Retail & POS',
    nameBn: 'রিটেইল ও POS',
    erpTitleEn: 'Retail & POS ERP',
    erpTitleBn: 'রিটেইল ও POS ERP',
    subtitleEn: 'Unified sales, multi-branch inventory and fast counter billing in real time.',
    subtitleBn: 'সেলস, মাল্টি-ব্রাঞ্চ ইনভেন্টরি এবং দ্রুত কাউন্টার বিলিং এক সাথে পরিচালনা করুন।',
    ctaLabelEn: 'Explore Retail & POS ERP',
    ctaLabelBn: 'রিটেইল ও POS ERP দেখুন',
    capabilities: [
      {
        titleEn: 'Fast Barcode POS',
        titleBn: 'দ্রুত বারকোড POS',
        descEn: 'Instant checkout with VAT receipts and offline resilience.',
        descBn: 'ভ্যাট রসিদসহ দ্রুত চেকআউট ও নিরবচ্ছিন্ন বিলিং।',
      },
      {
        titleEn: 'Multi-Outlet Stock Sync',
        titleBn: 'মাল্টি-আউটলেট স্টক সিঙ্ক',
        descEn: 'Real-time branch inventory transfers and reorder alerts.',
        descBn: 'সব ব্রাঞ্চের স্টক ট্রান্সফার ও রিঅর্ডার অ্যালার্ট।',
      },
      {
        titleEn: 'Loyalty & Promotions',
        titleBn: 'লয়্যালটি ও প্রোমোশন',
        descEn: 'Manage discounts, gift cards and customer tiers.',
        descBn: 'ডিসকাউন্ট, গিফট কার্ড ও কাস্টমার রিওয়ার্ড পরিচালনা।',
      },
    ],
    dashboardTitle: 'Retail & Storefront Dashboard',
    kpis: [
      { label: 'Daily Invoices', value: '384', delta: '+16%', positive: true },
      {
        label: 'Today Sales',
        value: '৳ 4,82,500',
        delta: '+11.2%',
        positive: true,
      },
      { label: 'Active Outlets', value: '14', delta: '+2', positive: true },
      {
        label: 'Stock Alerts',
        value: '9 SKUs',
        delta: '-40%',
        positive: false,
      },
    ],
    trendPeakLabel: '৳ 4.82L Sales',
    statusBreakdown: [
      { label: 'POS Counter', pct: '62%', color: '#08735e' },
      { label: 'Online Orders', pct: '28%', color: '#34d399' },
      { label: 'Wholesale', pct: '10%', color: '#cbd5e1' },
    ],
    workflowSteps: [
      {
        titleEn: 'Stock',
        titleBn: 'স্টক',
        descEn: 'Receive & barcode',
        descBn: 'রিসিভ ও বারকোড',
      },
      {
        titleEn: 'Sell',
        titleBn: 'বিক্রয়',
        descEn: 'POS & e-commerce',
        descBn: 'POS ও অনলাইন',
      },
      {
        titleEn: 'Sync',
        titleBn: 'সিঙ্ক',
        descEn: 'Branch inventory',
        descBn: 'ব্রাঞ্চ ইনভেন্টরি',
      },
      {
        titleEn: 'Settle',
        titleBn: 'সেটেল',
        descEn: 'Cash, card & MFS',
        descBn: 'ক্যাশ, কার্ড ও MFS',
      },
      {
        titleEn: 'Grow',
        titleBn: 'প্রবৃদ্ধি',
        descEn: 'Margin & loyalty',
        descBn: 'মার্জিন ও লয়্যালটি',
      },
    ],
  },
  {
    id: 'trading',
    nameEn: 'Trading & Distribution',
    nameBn: 'ট্রেডিং ও ডিস্ট্রিবিউশন',
    erpTitleEn: 'Trading & Distribution ERP',
    erpTitleBn: 'ট্রেডিং ও ডিস্ট্রিবিউশন ERP',
    subtitleEn: 'Manage procurement, multi-warehouse stock, dealer credit and fleet dispatch.',
    subtitleBn: 'প্রকিউরমেন্ট, মাল্টি-ওয়্যারহাউস স্টক, ডিলার ক্রেডিট ও ডিস্ট্রিবিউশন নিয়ন্ত্রণ করুন।',
    ctaLabelEn: 'Explore Trading ERP',
    ctaLabelBn: 'ট্রেডিং ERP দেখুন',
    capabilities: [
      {
        titleEn: 'Warehouse & Batch Control',
        titleBn: 'ওয়্যারহাউস ও ব্যাচ কন্ট্রোল',
        descEn: 'Track lot numbers, expiry dates and bin locations.',
        descBn: 'লট নম্বর, মেয়াদ ও বিন লোকেশন ট্র্যাক করুন।',
      },
      {
        titleEn: 'Dealer & Credit Limits',
        titleBn: 'ডিলার ও ক্রেডিট লিমিট',
        descEn: 'Automate credit approvals and overdue reminders.',
        descBn: 'ক্রেডিট অনুমোদন ও বকেয়া রিমাইন্ডার অটোমেট করুন।',
      },
      {
        titleEn: 'LC & Import Costing',
        titleBn: 'LC ও ইমপোর্ট কস্টিং',
        descEn: 'Landed cost calculation across duties and freight.',
        descBn: 'শুল্ক ও পরিবহনসহ ল্যান্ডেড কস্ট হিসাব করুন।',
      },
    ],
    dashboardTitle: 'Distribution Overview',
    kpis: [
      { label: 'Active Shipments', value: '68', delta: '+9%', positive: true },
      {
        label: 'Monthly Volume',
        value: '৳ 46,20,000',
        delta: '+14.5%',
        positive: true,
      },
      {
        label: 'On-Time Dispatch',
        value: '96%',
        delta: '+2.4%',
        positive: true,
      },
      {
        label: 'Pending Dues',
        value: '৳ 5,10,000',
        delta: '-6.1%',
        positive: false,
      },
    ],
    trendPeakLabel: '68 Shipments',
    statusBreakdown: [
      { label: 'Delivered', pct: '74%', color: '#08735e' },
      { label: 'In Transit', pct: '19%', color: '#34d399' },
      { label: 'Scheduled', pct: '7%', color: '#cbd5e1' },
    ],
    workflowSteps: [
      {
        titleEn: 'Source',
        titleBn: 'সোর্স',
        descEn: 'PO & supplier LC',
        descBn: 'PO ও সাপ্লায়ার LC',
      },
      {
        titleEn: 'Store',
        titleBn: 'সংরক্ষণ',
        descEn: 'Multi-warehouse',
        descBn: 'মাল্টি-ওয়্যারহাউস',
      },
      {
        titleEn: 'Allocate',
        titleBn: 'বরাদ্দ',
        descEn: 'Dealer orders',
        descBn: 'ডিলার অর্ডার',
      },
      {
        titleEn: 'Dispatch',
        titleBn: 'ডিসপ্যাচ',
        descEn: 'Challan & route',
        descBn: 'চালান ও রুট',
      },
      {
        titleEn: 'Collect',
        titleBn: 'কালেকশন',
        descEn: 'Credit & ledger',
        descBn: 'ক্রেডিট ও লেজার',
      },
    ],
  },
  {
    id: 'service',
    nameEn: 'Service Business',
    nameBn: 'সার্ভিস বিজনেস',
    erpTitleEn: 'Service Business ERP',
    erpTitleBn: 'সার্ভিস বিজনেস ERP',
    subtitleEn: 'Unify client projects, milestone billing, timesheets and team utilization.',
    subtitleBn: 'ক্লায়েন্ট প্রজেক্ট, মাইলস্টোন বিলিং, টাইমশিট ও টিম ইউটিলাইজেশন একসাথে চালান।',
    ctaLabelEn: 'Explore Service ERP',
    ctaLabelBn: 'সার্ভিস ERP দেখুন',
    capabilities: [
      {
        titleEn: 'Project & Milestone Tracking',
        titleBn: 'প্রজেক্ট ও মাইলস্টোন ট্র্যাকিং',
        descEn: 'Monitor deliverables, budgets and client approvals.',
        descBn: 'ডেলিভারেবল, বাজেট ও ক্লায়েন্ট অ্যাপ্রুভাল মনিটর করুন।',
      },
      {
        titleEn: 'Recurring & Retainer Billing',
        titleBn: 'রিকারিং ও রিটেইনার বিলিং',
        descEn: 'Automated monthly invoicing and VAT compliance.',
        descBn: 'স্বয়ংক্রিয় মাসিক ইনভয়েস এবং ভ্যাট কমপ্লায়েন্স।',
      },
      {
        titleEn: 'Resource Utilization',
        titleBn: 'রিসোর্স ইউটিলাইজেশন',
        descEn: 'Track billable hours, capacity and project margins.',
        descBn: 'বিলেবল আওয়ার, ক্যাপাসিটি ও প্রজেক্ট মার্জিন দেখুন।',
      },
    ],
    dashboardTitle: 'Service Operations Dashboard',
    kpis: [
      { label: 'Active Projects', value: '29', delta: '+5', positive: true },
      { label: 'Billable Rate', value: '88%', delta: '+4.2%', positive: true },
      {
        label: 'Monthly Retainer',
        value: '৳ 14,90,000',
        delta: '+9.8%',
        positive: true,
      },
      { label: 'Open Tickets', value: '11', delta: '-18%', positive: false },
    ],
    trendPeakLabel: '88% Utilization',
    statusBreakdown: [
      { label: 'On Track', pct: '76%', color: '#08735e' },
      { label: 'Review', pct: '16%', color: '#34d399' },
      { label: 'Backlog', pct: '8%', color: '#cbd5e1' },
    ],
    workflowSteps: [
      {
        titleEn: 'Scope',
        titleBn: 'স্কোপ',
        descEn: 'Proposal & quote',
        descBn: 'প্রপোজাল ও কোট',
      },
      {
        titleEn: 'Assign',
        titleBn: 'অ্যাসাইন',
        descEn: 'Team & schedule',
        descBn: 'টিম ও শিডিউল',
      },
      {
        titleEn: 'Execute',
        titleBn: 'বাস্তবায়ন',
        descEn: 'Tasks & hours',
        descBn: 'টাস্ক ও সময়',
      },
      {
        titleEn: 'Invoice',
        titleBn: 'ইনভয়েস',
        descEn: 'Milestones & VAT',
        descBn: 'মাইলস্টোন ও ভ্যাট',
      },
      {
        titleEn: 'Review',
        titleBn: 'রিভিউ',
        descEn: 'Profitability',
        descBn: 'প্রফিটেবিলিটি',
      },
    ],
  },
  {
    id: 'education',
    nameEn: 'Education',
    nameBn: 'শিক্ষা প্রতিষ্ঠান',
    erpTitleEn: 'Education ERP',
    erpTitleBn: 'এডুকেশন ERP',
    subtitleEn:
      'Streamline admissions, tuition fee collection, faculty payroll and campus accounts.',
    subtitleBn: 'ভর্তি, টিউশন ফি কালেকশন, শিক্ষক পে-রোল এবং ক্যাম্পাস অ্যাকাউন্টস সহজ করুন।',
    ctaLabelEn: 'Explore Education ERP',
    ctaLabelBn: 'এডুকেশন ERP দেখুন',
    capabilities: [
      {
        titleEn: 'Admissions & Student Ledger',
        titleBn: 'ভর্তি ও স্টুডেন্ট লেজার',
        descEn: 'Track enrollments, scholarships and fee schedules.',
        descBn: 'এনরোলমেন্ট, স্কলারশিপ ও ফি শিডিউল পরিচালনা করুন।',
      },
      {
        titleEn: 'Automated Fee Collection',
        titleBn: 'অটোমেটেড ফি কালেকশন',
        descEn: 'Online & bank receipts with instant SMS alerts.',
        descBn: 'অনলাইন ও ব্যাংক রসিদসহ তাৎক্ষণিক SMS নোটিফিকেশন।',
      },
      {
        titleEn: 'Faculty HR & Payroll',
        titleBn: 'ফ্যাকাল্টি HR ও পে-রোল',
        descEn: 'Attendance, leave and monthly salary disbursement.',
        descBn: 'উপস্থিতি, ছুটি এবং মাসিক বেতন প্রদান পরিচালনা।',
      },
    ],
    dashboardTitle: 'Campus Administration',
    kpis: [
      {
        label: 'Enrolled Students',
        value: '2,480',
        delta: '+7.5%',
        positive: true,
      },
      { label: 'Fee Collected', value: '94%', delta: '+3.8%', positive: true },
      { label: 'Faculty & Staff', value: '148', delta: '+6', positive: true },
      {
        label: 'Pending Dues',
        value: '৳ 3,20,000',
        delta: '-14%',
        positive: false,
      },
    ],
    trendPeakLabel: '94% Collected',
    statusBreakdown: [
      { label: 'Paid', pct: '82%', color: '#08735e' },
      { label: 'Partial', pct: '12%', color: '#34d399' },
      { label: 'Due', pct: '6%', color: '#cbd5e1' },
    ],
    workflowSteps: [
      {
        titleEn: 'Admit',
        titleBn: 'ভর্তি',
        descEn: 'Intake & records',
        descBn: 'ভর্তি ও রেকর্ড',
      },
      {
        titleEn: 'Schedule',
        titleBn: 'রুটিন',
        descEn: 'Classes & staff',
        descBn: 'ক্লাস ও স্টাফ',
      },
      {
        titleEn: 'Collect',
        titleBn: 'কালেকশন',
        descEn: 'Tuition & fees',
        descBn: 'টিউশন ও ফি',
      },
      {
        titleEn: 'Disburse',
        titleBn: 'বেতন',
        descEn: 'Faculty payroll',
        descBn: 'ফ্যাকাল্টি পে-রোল',
      },
      {
        titleEn: 'Report',
        titleBn: 'রিপোর্ট',
        descEn: 'Audit & finance',
        descBn: 'অডিট ও ফাইন্যান্স',
      },
    ],
  },
  {
    id: 'healthcare',
    nameEn: 'Healthcare',
    nameBn: 'স্বাস্থ্যসেবা',
    erpTitleEn: 'Healthcare ERP',
    erpTitleBn: 'হেলথকেয়ার ERP',
    subtitleEn: 'Connect patient billing, pharmacy stock, lab procurement and shift rosters.',
    subtitleBn: 'পেশেন্ট বিলিং, ফার্মেসি স্টক, ল্যাব প্রকিউরমেন্ট ও শিফট রোস্টার একত্রিত করুন।',
    ctaLabelEn: 'Explore Healthcare ERP',
    ctaLabelBn: 'হেলথকেয়ার ERP দেখুন',
    capabilities: [
      {
        titleEn: 'Pharmacy & Expiry Control',
        titleBn: 'ফার্মেসি ও মেয়াদ নিয়ন্ত্রণ',
        descEn: 'Batch-level medicine stock with near-expiry alerts.',
        descBn: 'ব্যাচভিত্তিক ওষুধের স্টক ও মেয়াদোত্তীর্ণ অ্যালার্ট।',
      },
      {
        titleEn: 'OPD/IPD Billing & Diagnostics',
        titleBn: 'OPD/IPD বিলিং ও ডায়াগনস্টিক',
        descEn: 'Unified patient invoices, lab charges and settlements.',
        descBn: 'পেশেন্ট ইনভয়েস, ল্যাব চার্জ এবং দ্রুত সেটেলমেন্ট।',
      },
      {
        titleEn: 'Shift & Roster Payroll',
        titleBn: 'শিফট ও রোস্টার পে-রোল',
        descEn: 'Manage doctors, nurses and 24/7 duty schedules.',
        descBn: 'ডাক্তার, নার্স ও ২৪/৭ ডিউটি শিফট পরিচালনা।',
      },
    ],
    dashboardTitle: 'Hospital Operations Hub',
    kpis: [
      { label: 'Daily Visits', value: '612', delta: '+10.4%', positive: true },
      {
        label: 'Pharmacy Revenue',
        value: '৳ 7,90,000',
        delta: '+6.2%',
        positive: true,
      },
      { label: 'Bed Occupancy', value: '84%', delta: '+2.1%', positive: true },
      {
        label: 'Near-Expiry Items',
        value: '4',
        delta: '-55%',
        positive: false,
      },
    ],
    trendPeakLabel: '612 Visits/Day',
    statusBreakdown: [
      { label: 'OPD', pct: '64%', color: '#08735e' },
      { label: 'Diagnostics', pct: '25%', color: '#34d399' },
      { label: 'IPD Care', pct: '11%', color: '#cbd5e1' },
    ],
    workflowSteps: [
      {
        titleEn: 'Register',
        titleBn: 'নিবন্ধন',
        descEn: 'Patient intake',
        descBn: 'পেশেন্ট ইনটেক',
      },
      {
        titleEn: 'Care',
        titleBn: 'সেবা',
        descEn: 'Lab & pharmacy',
        descBn: 'ল্যাব ও ফার্মেসি',
      },
      {
        titleEn: 'Replenish',
        titleBn: 'স্টক',
        descEn: 'Medical supply',
        descBn: 'মেডিকেল সাপ্লাই',
      },
      {
        titleEn: 'Bill',
        titleBn: 'বিলিং',
        descEn: 'Unified receipt',
        descBn: 'একীভূত রসিদ',
      },
      {
        titleEn: 'Audit',
        titleBn: 'অডিট',
        descEn: 'Compliance & cost',
        descBn: 'কমপ্লায়েন্স ও খরচ',
      },
    ],
  },
  {
    id: 'construction',
    nameEn: 'Construction',
    nameBn: 'কনস্ট্রাকশন',
    erpTitleEn: 'Construction & Real Estate ERP',
    erpTitleBn: 'কনস্ট্রাকশন ও রিয়েল এস্টেট ERP',
    subtitleEn: 'Control site material indents, BOQ budgets, subcontractor bills and project P&L.',
    subtitleBn: 'সাইট ম্যাটেরিয়াল ইনডেন্ট, BOQ বাজেট, সাবকন্ট্রাক্টর বিল ও প্রজেক্ট লাভ-ক্ষতি নিয়ন্ত্রণ করুন।',
    ctaLabelEn: 'Explore Construction ERP',
    ctaLabelBn: 'কনস্ট্রাকশন ERP দেখুন',
    capabilities: [
      {
        titleEn: 'BOQ & Site Costing',
        titleBn: 'BOQ ও সাইট কস্টিং',
        descEn: 'Compare estimated vs actual material and labor spend.',
        descBn: 'আনুমানিক ও প্রকৃত ম্যাটেরিয়াল এবং লেবার খরচ তুলনা করুন।',
      },
      {
        titleEn: 'Site Material Requisitions',
        titleBn: 'সাইট ম্যাটেরিয়াল রিকুইজিশন',
        descEn: 'Approve site indents and track vendor deliveries.',
        descBn: 'সাইট ইনডেন্ট অনুমোদন ও ভেন্ডর ডেলিভারি ট্র্যাক করুন।',
      },
      {
        titleEn: 'Contractor & Installment Billing',
        titleBn: 'কন্ট্রাক্টর ও কিস্তি বিলিং',
        descEn: 'Manage progress certificates and buyer payment plans.',
        descBn: 'প্রগ্রেস বিল এবং ক্রেতাদের কিস্তি পেমেন্ট পরিচালনা করুন।',
      },
    ],
    dashboardTitle: 'Site & Project Control',
    kpis: [
      { label: 'Active Sites', value: '11', delta: '+2', positive: true },
      {
        label: 'Budget Adherence',
        value: '95%',
        delta: '+1.8%',
        positive: true,
      },
      { label: 'Material Indents', value: '34', delta: '+14%', positive: true },
      {
        label: 'Cost Variance',
        value: '1.4%',
        delta: '-0.9%',
        positive: false,
      },
    ],
    trendPeakLabel: '95% On-Budget',
    statusBreakdown: [
      { label: 'Structural', pct: '58%', color: '#08735e' },
      { label: 'Finishing', pct: '30%', color: '#34d399' },
      { label: 'Planning', pct: '12%', color: '#cbd5e1' },
    ],
    workflowSteps: [
      {
        titleEn: 'Estimate',
        titleBn: 'বাজেট',
        descEn: 'BOQ & tender',
        descBn: 'BOQ ও টেন্ডার',
      },
      {
        titleEn: 'Procure',
        titleBn: 'ক্রয়',
        descEn: 'Site requisitions',
        descBn: 'সাইট রিকুইজিশন',
      },
      {
        titleEn: 'Build',
        titleBn: 'নির্মাণ',
        descEn: 'Progress & labor',
        descBn: 'অগ্রগতি ও শ্রম',
      },
      {
        titleEn: 'Certify',
        titleBn: 'সার্টিফাই',
        descEn: 'Contractor bills',
        descBn: 'কন্ট্রাক্টর বিল',
      },
      {
        titleEn: 'Handover',
        titleBn: 'হস্তান্তর',
        descEn: 'Project P&L',
        descBn: 'প্রজেক্ট P&L',
      },
    ],
  },
  {
    id: 'more',
    nameEn: 'More Industries',
    nameBn: 'আরও ইন্ডাস্ট্রি',
    erpTitleEn: 'Custom & Modular ERP',
    erpTitleBn: 'কাস্টম ও মডিউলার ERP',
    subtitleEn:
      'Configure Nirvor ERP for logistics, agro-processing, NGOs, or multi-entity groups.',
    subtitleBn: 'লজিস্টিকস, অ্যাগ্রো-প্রসেসিং, এনজিও বা মাল্টি-এনটিটি গ্রুপের জন্য নির্ভর ERP সাজিয়ে নিন।',
    ctaLabelEn: 'Request Custom Setup',
    ctaLabelBn: 'কাস্টম সেটআপ রিকোয়েস্ট',
    capabilities: [
      {
        titleEn: 'Modular Architecture',
        titleBn: 'মডিউলার আর্কিটেকচার',
        descEn: 'Activate only the modules and approvals your team needs.',
        descBn: 'আপনার টিমের প্রয়োজনীয় মডিউল ও অ্যাপ্রুভাল চালু করুন।',
      },
      {
        titleEn: 'Multi-Company Consolidation',
        titleBn: 'মাল্টি-কোম্পানি কনসোলিডেশন',
        descEn: 'Run sister concerns with isolated data and group reporting.',
        descBn: 'সিস্টার কনসার্ন আলাদা ডেটাসহ গ্রুপ রিপোর্টিং পান।',
      },
      {
        titleEn: 'Open API & Webhooks',
        titleBn: 'ওপেন API ও ওয়েবহুক',
        descEn: 'Integrate e-commerce, MFS gateways and legacy tools.',
        descBn: 'ই-কমার্স, MFS গেটওয়ে ও বর্তমান টুলস যুক্ত করুন।',
      },
    ],
    dashboardTitle: 'Multi-Entity Group Overview',
    kpis: [
      { label: 'Connected Entities', value: '6', delta: '+1', positive: true },
      { label: 'Active Modules', value: '12', delta: '100%', positive: true },
      {
        label: 'Automation Rate',
        value: '91%',
        delta: '+5.4%',
        positive: true,
      },
      { label: 'Manual Rework', value: '2.1%', delta: '-42%', positive: false },
    ],
    trendPeakLabel: '91% Automated',
    statusBreakdown: [
      { label: 'Core ERP', pct: '55%', color: '#08735e' },
      { label: 'Industry Add-ons', pct: '32%', color: '#34d399' },
      { label: 'Integrations', pct: '13%', color: '#cbd5e1' },
    ],
    workflowSteps: [
      {
        titleEn: 'Assess',
        titleBn: 'মূল্যায়ন',
        descEn: 'Map workflows',
        descBn: 'ওয়ার্কফ্লো ম্যাপিং',
      },
      {
        titleEn: 'Configure',
        titleBn: 'কনফিগার',
        descEn: 'Select modules',
        descBn: 'মডিউল নির্বাচন',
      },
      {
        titleEn: 'Connect',
        titleBn: 'সংযুক্তি',
        descEn: 'APIs & imports',
        descBn: 'API ও ইমপোর্ট',
      },
      {
        titleEn: 'Launch',
        titleBn: 'লঞ্চ',
        descEn: 'Team onboarding',
        descBn: 'টিম অনবোর্ডিং',
      },
      {
        titleEn: 'Scale',
        titleBn: 'স্কেল',
        descEn: 'Add branches',
        descBn: 'ব্রাঞ্চ সংযোজন',
      },
    ],
  },
];

const MORE_CARDS: {
  id: IndustryId;
  titleEn: string;
  titleBn: string;
  descEn: string;
  descBn: string;
  theme: string;
}[] = [
  {
    id: 'retail',
    titleEn: 'Retail & POS',
    titleBn: 'রিটেইল ও POS',
    descEn: 'Unified sales, inventory and store operations.',
    descBn: 'সেলস, ইনভেন্টরি ও স্টোর অপারেশনস একসাথে।',
    theme: 'card-theme-retail',
  },
  {
    id: 'trading',
    titleEn: 'Trading & Distribution',
    titleBn: 'ট্রেডিং ও ডিস্ট্রিবিউশন',
    descEn: 'Manage procurement, stock and distribution.',
    descBn: 'প্রকিউরমেন্ট, স্টক ও ডিস্ট্রিবিউশন পরিচালনা।',
    theme: 'card-theme-trading',
  },
  {
    id: 'service',
    titleEn: 'Service Business',
    titleBn: 'সার্ভিস বিজনেস',
    descEn: 'Projects, billing and resource management.',
    descBn: 'প্রজেক্ট, বিলিং ও রিসোর্স ম্যানেজমেন্ট।',
    theme: 'card-theme-service',
  },
  {
    id: 'education',
    titleEn: 'Education',
    titleBn: 'শিক্ষা প্রতিষ্ঠান',
    descEn: 'Academic, administrative and financial operations.',
    descBn: 'একাডেমিক, প্রশাসনিক ও আর্থিক কার্যক্রম।',
    theme: 'card-theme-education',
  },
  {
    id: 'healthcare',
    titleEn: 'Healthcare',
    titleBn: 'স্বাস্থ্যসেবা',
    descEn: 'Patient, billing and facility management.',
    descBn: 'পেশেন্ট, বিলিং ও ফ্যাসিলিটি ম্যানেজমেন্ট।',
    theme: 'card-theme-healthcare',
  },
];

function renderIndustryIcon(id: IndustryId, className: string) {
  switch (id) {
    case 'manufacturing':
      return <FactoryChartIcon className={className} />;
    case 'retail':
      return <CartIcon className={className} />;
    case 'trading':
      return <BoxIcon className={className} />;
    case 'service':
      return <HeadsetIcon className={className} />;
    case 'education':
      return <GraduationCapIcon className={className} />;
    case 'healthcare':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          aria-hidden="true"
          className={className}
        >
          <rect x="4" y="4" width="16" height="16" rx="4" />
          <path d="M12 8.5V15.5M8.5 12H15.5" strokeLinecap="round" />
        </svg>
      );
    case 'construction':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          aria-hidden="true"
          className={className}
        >
          <path
            d="M4 20H20M6 20V7L14 4V20M14 10H19V20"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    default:
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          aria-hidden="true"
          className={className}
        >
          <circle cx="6" cy="12" r="1.4" fill="currentColor" stroke="none" />
          <circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none" />
          <circle cx="18" cy="12" r="1.4" fill="currentColor" stroke="none" />
        </svg>
      );
  }
}

export function SolutionsPage() {
  const [lang, setLang] = useState<HomeLanguage>('en');
  const [selectedIndustry, setSelectedIndustry] = useState<IndustryId>('manufacturing');
  const [activeWorkflowStep, setActiveWorkflowStep] = useState<number>(0);
  const [modalKind, setModalKind] = useState<ModalKind>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('nirvor.language');
      if (saved === 'bn') {
        setLang('bn');
        document.documentElement.lang = 'bn';
      }
    } catch {
      /* Optional storage */
    }
  }, []);

  const toggleLanguage = () => {
    const next: HomeLanguage = lang === 'en' ? 'bn' : 'en';
    setLang(next);
    document.documentElement.lang = next;
    try {
      localStorage.setItem('nirvor.language', next);
    } catch {
      /* Optional storage */
    }
  };

  const isBn = lang === 'bn';
  const active = INDUSTRIES.find((item) => item.id === selectedIndustry) ?? INDUSTRIES[0];
  if (!active) return null;

  const handleSelectFromCard = (id: IndustryId) => {
    setSelectedIndustry(id);
    setActiveWorkflowStep(0);
    const featuredEl = document.getElementById('featured-solution');
    if (featuredEl) {
      featuredEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="home-root solutions-page-root">
      <a className="home-skip-link" href="#main">
        {isBn ? 'মূল অংশে যান' : 'Skip to content'}
      </a>

      <SiteHeader lang={lang} onToggleLanguage={toggleLanguage} onOpenModal={setModalKind} />

      <main id="main" tabIndex={-1}>
        {/* Dark Emerald Industrial Hero */}
        <section className="solutions-hero">
          <div className="solutions-hero-glow" aria-hidden="true" />
          <div className="home-container solutions-hero-grid">
            <div className="solutions-hero-copy">
              <nav className="solutions-breadcrumb animate-in" aria-label="Breadcrumb">
                <Link href="/">{isBn ? 'হোম' : 'Home'}</Link>
                <span aria-hidden="true">&gt;</span>
                <span>{isBn ? 'ইন্ডাস্ট্রি' : 'Industries'}</span>
              </nav>

              <h1 className="solutions-hero-title animate-in delay-1">
                {isBn ? 'ইন্ডাস্ট্রি সলিউশনস' : 'Industry Solutions'}{' '}
                <span className="solutions-hero-accent">
                  {isBn ? 'নির্ভর ERP দ্বারা চালিত' : 'Powered by Nirvor ERP'}
                </span>
              </h1>

              <p className="solutions-hero-subtitle animate-in delay-2">
                {isBn
                  ? 'বিভিন্ন ইন্ডাস্ট্রির জন্য বিশেষভাবে তৈরি ERP সলিউশন—আপনার ব্যবসার মডেলের সাথে মানানসই ফ্লেক্সিবল মডিউল ও ওয়ার্কফ্লো।'
                  : 'Purpose-built ERP solutions for different industries, with flexible modules and workflows that match your business model.'}
              </p>

              <div className="solutions-hero-cta animate-in delay-3">
                <Link
                  href={`/contact?industry=${active.id}`}
                  className="btn-primary-pill solutions-primary-btn"
                >
                  <span>{isBn ? 'কনসালটেশন বুক করুন' : 'Book a Consultation'}</span>
                  <ArrowRightIcon className="icon-sm arrow-slide" />
                </Link>
                <button
                  type="button"
                  className="solutions-ghost-btn"
                  onClick={() => setModalKind('overview')}
                >
                  <PlayCircleIcon className="icon-sm" />
                  <span>{isBn ? 'কীভাবে কাজ করে দেখুন' : 'See How It Works'}</span>
                </button>
              </div>

              <ul className="solutions-trust-list animate-in delay-3">
                <li>
                  <CheckIcon className="icon-xs" />
                  <span>{isBn ? 'ইন্ডাস্ট্রি-রেডি ওয়ার্কফ্লো' : 'Industry-ready workflows'}</span>
                </li>
                <li>
                  <CheckIcon className="icon-xs" />
                  <span>{isBn ? 'কনফিগারেবল মডিউল' : 'Configurable modules'}</span>
                </li>
                <li>
                  <CheckIcon className="icon-xs" />
                  <span>{isBn ? 'প্রবৃদ্ধির জন্য স্কেলেবল' : 'Scalable for growth'}</span>
                </li>
              </ul>
            </div>

            <div className="solutions-hero-visual animate-in delay-2">
              <div className="hero-production-card">
                <div className="hero-prod-head">
                  <span>{isBn ? 'প্রোডাকশন ওভারভিউ' : 'Production Overview'}</span>
                  <span className="hero-prod-dot" aria-hidden="true" />
                </div>
                <div className="hero-prod-bars" aria-hidden="true">
                  <span className="prod-bar h-1" />
                  <span className="prod-bar h-2" />
                  <span className="prod-bar h-3" />
                  <span className="prod-bar h-4" />
                  <span className="prod-bar h-5" />
                  <span className="prod-bar h-6" />
                </div>
                <div className="hero-prod-foot">
                  <div>
                    <small>{isBn ? 'আজকের আউটপুট' : "Today's Output"}</small>
                    <strong>12,460 Units</strong>
                  </div>
                  <span className="hero-prod-delta">↑ +8.4%</span>
                </div>
              </div>

              <div className="hero-plant-motif" aria-hidden="true">
                <div className="plant-grid-lines" />
                <div className="plant-badge-pill">
                  <FactoryChartIcon className="icon-md" />
                  <span>{isBn ? 'স্মার্ট ফ্যাক্টরি ও বিজনেস ক্লাউড' : 'Smart Operations Cloud'}</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Choose Your Industry Selector */}
        <section className="choose-industry-section">
          <div className="home-container">
            <div className="section-heading-center">
              <h2>
                {isBn ? 'আপনার ' : 'Choose Your '}
                <span className="text-brand">{isBn ? 'ইন্ডাস্ট্রি বেছে নিন' : 'Industry'}</span>
              </h2>
              <p>
                {isBn
                  ? 'আপনার ব্যবসার উপযোগী ERP ফিচার, ওয়ার্কফ্লো ও ব্যবহারক্ষেত্র দেখতে ইন্ডাস্ট্রি নির্বাচন করুন।'
                  : 'Select your industry to explore tailored ERP features, workflows and use cases.'}
              </p>
            </div>

            <div className="industry-selector-grid" role="tablist" aria-label="Industry solutions">
              {INDUSTRIES.map((item) => {
                const isSelected = item.id === selectedIndustry;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    className={`industry-tile-btn ${isSelected ? 'is-active' : ''}`}
                    onClick={() => {
                      setSelectedIndustry(item.id);
                      setActiveWorkflowStep(0);
                    }}
                  >
                    <span className="industry-tile-icon">
                      {renderIndustryIcon(item.id, 'icon-md')}
                    </span>
                    <span className="industry-tile-label">{isBn ? item.nameBn : item.nameEn}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Featured Solution Preview */}
        <section id="featured-solution" className="featured-solution-section">
          <div className="home-container featured-solution-grid">
            <div className="featured-copy">
              <div className="featured-pill">
                <LayersIcon className="icon-xs" />
                <span>{isBn ? 'ফিচার্ড সলিউশন' : 'Featured Solution'}</span>
              </div>

              <h2 className="featured-title">{isBn ? active.erpTitleBn : active.erpTitleEn}</h2>
              <p className="featured-subtitle">{isBn ? active.subtitleBn : active.subtitleEn}</p>

              <div className="featured-capabilities">
                {active.capabilities.map((cap, idx) => (
                  <div key={cap.titleEn} className="capability-row">
                    <span className="capability-icon-box">
                      {idx === 0 && <BarChartIcon className="icon-md" />}
                      {idx === 1 && <LayersIcon className="icon-md" />}
                      {idx === 2 && <CheckIcon className="icon-md" />}
                    </span>
                    <div>
                      <h3>{isBn ? cap.titleBn : cap.titleEn}</h3>
                      <p>{isBn ? cap.descBn : cap.descEn}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="featured-actions">
                <Link href={`/sign-up?industry=${active.id}`} className="btn-primary-pill">
                  <span>{isBn ? active.ctaLabelBn : active.ctaLabelEn}</span>
                  <ArrowRightIcon className="icon-sm arrow-slide" />
                </Link>
                <Link href={`/contact?industry=${active.id}`} className="btn-secondary-pill">
                  <span>{isBn ? 'এক্সপার্টের সাথে কথা বলুন' : 'Talk to an Expert'}</span>
                </Link>
              </div>
            </div>

            <div className="featured-mockup-wrap">
              <div className="featured-dashboard-card" key={active.id}>
                <div className="dash-sidebar-mini" aria-hidden="true">
                  <div className="dash-brand-mini">Nirvor ERP</div>
                  <div className="dash-nav-mini is-on">Dashboard</div>
                  <div className="dash-nav-mini">Operations</div>
                  <div className="dash-nav-mini">Orders</div>
                  <div className="dash-nav-mini">Inventory</div>
                  <div className="dash-nav-mini">Quality</div>
                  <div className="dash-nav-mini">Reports</div>
                </div>

                <div className="dash-main-panel">
                  <div className="dash-top-row">
                    <strong>{active.dashboardTitle}</strong>
                    <span className="dash-period-chip">{isBn ? 'এই মাস' : 'This Month'}</span>
                  </div>

                  <div className="dash-kpi-grid">
                    {active.kpis.map((kpi) => (
                      <div key={kpi.label} className="dash-kpi-box">
                        <small>{kpi.label}</small>
                        <strong>{kpi.value}</strong>
                        <span className={kpi.positive ? 'kpi-up' : 'kpi-down'}>
                          {kpi.positive ? '↑' : '↓'} {kpi.delta}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="dash-charts-row">
                    <div className="dash-trend-box">
                      <div className="dash-chart-head">
                        <span>{isBn ? 'ট্রেন্ড' : 'Performance Trend'}</span>
                        <span className="trend-peak-pill">{active.trendPeakLabel}</span>
                      </div>
                      <svg viewBox="0 0 220 74" className="dash-trend-svg" aria-hidden="true">
                        <defs>
                          <linearGradient id="solTrendFill" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#10b981" stopOpacity="0.32" />
                            <stop offset="100%" stopColor="#10b981" stopOpacity="0.02" />
                          </linearGradient>
                        </defs>
                        <path
                          d="M4 64 L40 52 L76 56 L112 38 L148 26 L184 18 L216 12 L216 70 L4 70 Z"
                          fill="url(#solTrendFill)"
                        />
                        <path
                          d="M4 64 L40 52 L76 56 L112 38 L148 26 L184 18 L216 12"
                          fill="none"
                          stroke="#08735e"
                          strokeWidth="2.4"
                          strokeLinecap="round"
                        />
                        <circle cx="148" cy="26" r="4" fill="#08735e" />
                      </svg>
                    </div>

                    <div className="dash-donut-box">
                      <div className="dash-chart-head">
                        <span>{isBn ? 'স্ট্যাটাস' : 'Order Status'}</span>
                      </div>
                      <div className="dash-donut-body">
                        <svg viewBox="0 0 44 44" className="dash-donut-svg" aria-hidden="true">
                          <circle
                            cx="22"
                            cy="22"
                            r="16"
                            fill="none"
                            stroke="#e2e8f0"
                            strokeWidth="6"
                          />
                          <circle
                            cx="22"
                            cy="22"
                            r="16"
                            fill="none"
                            stroke="#08735e"
                            strokeWidth="6"
                            strokeDasharray="68 32"
                            strokeDashoffset="25"
                          />
                          <circle
                            cx="22"
                            cy="22"
                            r="16"
                            fill="none"
                            stroke="#34d399"
                            strokeWidth="6"
                            strokeDasharray="24 76"
                            strokeDashoffset="-43"
                          />
                        </svg>
                        <ul className="dash-legend-list">
                          {active.statusBreakdown.map((item) => (
                            <li key={item.label}>
                              <span className="legend-dot" style={{ background: item.color }} />
                              <span>{item.label}</span>
                              <strong>{item.pct}</strong>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Connected Industry Workflow */}
        <section className="connected-workflow-section">
          <div className="home-container connected-workflow-shell">
            <div className="connected-workflow-intro">
              <h2>
                {isBn ? 'একটি সংযুক্ত ' : 'A Connected '}
                <span className="text-brand">
                  {isBn ? 'ইন্ডাস্ট্রি ওয়ার্কফ্লো' : 'Industry Workflow'}
                </span>
              </h2>
              <p>
                {isBn
                  ? 'প্ল্যানিং থেকে ডেলিভারি—আপনার পুরো ব্যবসা একই ছন্দে রাখুন।'
                  : 'From planning to delivery — keep your entire business in sync.'}
              </p>
            </div>

            <div className="connected-steps-row">
              {active.workflowSteps.map((step, idx) => (
                <div key={step.titleEn} className="connected-step-item">
                  <button
                    type="button"
                    className={`connected-step-card ${activeWorkflowStep === idx ? 'is-active' : ''}`}
                    onClick={() => setActiveWorkflowStep(idx)}
                  >
                    <span className="step-num-badge">0{idx + 1}</span>
                    <strong>{isBn ? step.titleBn : step.titleEn}</strong>
                    <small>{isBn ? step.descBn : step.descEn}</small>
                  </button>
                  {idx < active.workflowSteps.length - 1 && (
                    <ArrowRightIcon className="step-connector-arrow icon-sm" />
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* More Industry Solutions Cards */}
        <section className="more-industries-section">
          <div className="home-container">
            <div className="section-heading-center">
              <h2>
                {isBn ? 'আরও ' : 'More '}
                <span className="text-brand">
                  {isBn ? 'ইন্ডাস্ট্রি সলিউশনস' : 'Industry Solutions'}
                </span>
              </h2>
              <p>
                {isBn
                  ? 'বিভিন্ন ধরনের ব্যবসার জন্য শক্তিশালী ও ফ্লেক্সিবল ERP সেটআপ।'
                  : 'Powerful, flexible ERP setups for a wide range of business types.'}
              </p>
            </div>

            <div className="more-industries-grid">
              {MORE_CARDS.map((card) => (
                <button
                  key={card.id}
                  type="button"
                  className="more-industry-card"
                  onClick={() => handleSelectFromCard(card.id)}
                >
                  <div className={`more-card-banner ${card.theme}`}>
                    <span className="more-card-badge">
                      {renderIndustryIcon(card.id, 'icon-md')}
                    </span>
                  </div>
                  <div className="more-card-body">
                    <h3>{isBn ? card.titleBn : card.titleEn}</h3>
                    <p>{isBn ? card.descBn : card.descEn}</p>
                    <span className="more-card-arrow">
                      <ArrowRightIcon className="icon-xs" />
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Bottom CTA Banner */}
        <section id="cta-banner" className="solutions-bottom-cta">
          <div className="home-container">
            <div className="solutions-cta-box">
              <BangladeshSkylineBackdrop />
              <div className="solutions-cta-content">
                <h2>
                  {isBn
                    ? 'আপনার ইন্ডাস্ট্রির জন্য সঠিক ERP খুঁজে নিন'
                    : 'Find the Right ERP for Your Industry'}
                </h2>
                <p>
                  {isBn
                    ? 'আপনার ব্যবসার কথা আমাদের বলুন, আমাদের এক্সপার্টরা আপনার জন্য উপযুক্ত সলিউশন সাজিয়ে দেবেন।'
                    : 'Tell us about your business and get a tailored solution from our experts.'}
                </p>
                <Link href="/contact" className="solutions-cta-white-btn">
                  <span>{isBn ? 'ফ্রি কনসালটেশন বুক করুন' : 'Book a Free Consultation'}</span>
                  <ArrowRightIcon className="icon-sm" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter lang={lang} />
      <MobileAppBar lang={lang} onOpenModal={setModalKind} />
      <SiteActionModal lang={lang} modalKind={modalKind} onClose={() => setModalKind(null)} />
    </div>
  );
}
