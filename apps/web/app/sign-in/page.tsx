import type { Metadata } from 'next';
import { SignInPage } from './sign-in-page';

export const metadata: Metadata = {
  title: 'Sign In — Nirvor ERP',
  description: 'Access your Nirvor ERP workspace and manage your business operations.',
};

export default function Page() {
  return <SignInPage />;
}
