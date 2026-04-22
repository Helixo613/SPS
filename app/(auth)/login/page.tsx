import type { Metadata } from 'next';
import { LoginFlowClient } from '@/components/auth/LoginFlowClient';

export const runtime = 'nodejs';

export const metadata: Metadata = {
  title: 'Sign In',
  description: 'Sign in to the Password Security Visualizer to explore bcrypt hashing',
};

export default function LoginPage() {
  return <LoginFlowClient />;
}
