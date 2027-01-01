import type { Metadata } from 'next';
import { OnboardingPage } from './onboarding-page';

export const metadata: Metadata = {
  title: 'Set Up Your Organization — Nirvor ERP',
  description:
    'Configure your business, branches, and ERP modules to launch your Nirvor ERP workspace.',
};

export default function Page() {
  return <OnboardingPage />;
}
