import type { Metadata } from 'next';
import { Hero } from '@/components/home/Hero';
import { FlowStrip } from '@/components/home/FlowStrip';
import { ConceptCards } from '@/components/home/ConceptCards';

export const metadata: Metadata = {
  title: 'Password Security Visualizer — Learn bcrypt',
  description:
    'Interactive educational tool for learning secure password storage with bcrypt. Visual demos, guided walkthroughs, and quizzes.',
};

export default function HomePage() {
  return (
    <>
      <Hero />
      <FlowStrip />
      <ConceptCards />
    </>
  );
}
