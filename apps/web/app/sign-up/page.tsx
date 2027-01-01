import type { Metadata } from 'next';
import { SignUpPage } from './sign-up-page';

export const metadata: Metadata = {
  title: 'Create Account — Nirvor ERP',
  description: 'Join Nirvor ERP and set up a powerful ERP for your business in minutes.',
};

export default function Page() {
  return <SignUpPage />;
}
