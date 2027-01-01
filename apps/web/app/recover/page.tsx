import type { Metadata } from 'next';
import { RecoverPage } from './recover-page';

export const metadata: Metadata = {
  title: 'Recover Account — Nirvor ERP',
  description: 'Quick and secure account recovery to get you back to Nirvor ERP.',
};

export default function Page() {
  return <RecoverPage />;
}
