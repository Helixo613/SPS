import type { Metadata } from 'next';
import { RegisterFlowClient } from '@/components/auth/RegisterFlowClient';

export const runtime = 'nodejs';

export const metadata: Metadata = {
  title: 'Create Account',
  description: 'Register to start exploring secure password storage with bcrypt',
};

export default function RegisterPage() {
  return <RegisterFlowClient />;
}
