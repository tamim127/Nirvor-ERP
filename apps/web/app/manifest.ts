import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Nirvor ERP',
    short_name: 'Nirvor ERP',
    description:
      'Multi-tenant ERP SaaS built for businesses in Bangladesh — Sales, Inventory, Procurement, Accounting, HR & Payroll.',
    start_url: '/',
    display: 'standalone',
    background_color: '#f2f6f5',
    theme_color: '#087F5E',
    icons: [
      {
        src: '/brand/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: '/brand/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
      },
      {
        src: '/brand/app-icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  };
}
