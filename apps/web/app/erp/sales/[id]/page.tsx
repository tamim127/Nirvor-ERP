import { notFound } from 'next/navigation';
import { type SalesOrderDetailData, SalesOrderDetailView } from './sales-order-detail-view';

const ORDERS: Record<string, SalesOrderDetailData> = {
  'SO-2026-0148': {
    id: 'SO-2026-0148',
    customer: 'Rupayan Group',
    customerType: 'Corporate Customer',
    branch: 'Head Office (Dhaka)',
    orderDate: 'Nov 30, 2026',
    deliveryDate: 'Dec 03, 2026',
    paymentTerms: 'Net 15 Days',
    salesperson: 'Tanvir Hasan',
    contactName: 'Md. Faisal Karim',
    phone: '+880 1712 345 678',
    email: 'faisal@rupayangroup.com',
    address: '123 Gulshan Ave, Dhaka-1212',
    status: 'Completed',
    items: [
      { name: 'Laptop (i5, 16GB, 512GB)', qty: 10, unitPrice: 75000, amount: 750000 },
      { name: 'Wireless Mouse', qty: 10, unitPrice: 1200, amount: 12000 },
      { name: 'Laptop Bag (Premium)', qty: 10, unitPrice: 3800, amount: 38000 },
    ],
  },
  'SO-2026-0147': {
    id: 'SO-2026-0147',
    customer: 'Green Agro Ltd.',
    customerType: 'Enterprise Customer',
    branch: 'Dhaka Branch',
    orderDate: 'Nov 29, 2026',
    deliveryDate: 'Dec 02, 2026',
    paymentTerms: 'Cash on Delivery',
    salesperson: 'Nusrat Jahan',
    contactName: 'Tariq Mahmud',
    phone: '+880 1811 224 890',
    email: 'tariq@greenagro.bd',
    address: '44 Motijheel C/A, Dhaka-1000',
    status: 'In Delivery',
    items: [
      { name: 'Monitor 24" FHD', qty: 20, unitPrice: 18500, amount: 370000 },
      { name: 'Printer (All-in-One)', qty: 10, unitPrice: 17000, amount: 170000 },
    ],
  },
  'SO-2026-0146': {
    id: 'SO-2026-0146',
    customer: 'Metro Food & Beverage',
    customerType: 'Wholesale Customer',
    branch: 'Chattogram Branch',
    orderDate: 'Nov 28, 2026',
    deliveryDate: 'Dec 04, 2026',
    paymentTerms: 'Net 30 Days',
    salesperson: 'Shamima Akter',
    contactName: 'Kamrul Islam',
    phone: '+880 1914 552 310',
    email: 'kamrul@metrofood.bd',
    address: '78 Agrabad C/A, Chattogram',
    status: 'Pending',
    items: [
      { name: 'Keyboard (Mechanical)', qty: 50, unitPrice: 3200, amount: 160000 },
      { name: 'USB-C Hub (7 in 1)', qty: 50, unitPrice: 3200, amount: 160000 },
    ],
  },
  'SO-2026-0145': {
    id: 'SO-2026-0145',
    customer: 'Delta Pharma',
    customerType: 'Corporate Customer',
    branch: 'Dhaka Branch',
    orderDate: 'Nov 27, 2026',
    deliveryDate: 'Nov 29, 2026',
    paymentTerms: 'Net 15 Days',
    salesperson: 'Tanvir Hasan',
    contactName: 'Dr. Ashfaq Ahmed',
    phone: '+880 1715 908 112',
    email: 'ashfaq@deltapharma.com',
    address: '21 Tejgaon I/A, Dhaka-1208',
    status: 'Completed',
    items: [{ name: 'Laptop (i5, 16GB, 512GB)', qty: 9, unitPrice: 80000, amount: 720000 }],
  },
};

export function generateStaticParams() {
  return Object.keys(ORDERS).map((id) => ({ id }));
}

export default async function SalesOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = ORDERS[id];
  if (!order) {
    notFound();
  }
  return <SalesOrderDetailView order={order} />;
}
