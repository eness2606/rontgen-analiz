import { ConditionsGrid } from '@/components/home/ConditionsGrid';
import { Hero } from '@/components/home/Hero';
import { HowItWorks } from '@/components/home/HowItWorks';
import { ModelInfo } from '@/components/home/ModelInfo';

export default function Home() {
  return (
    <>
      <Hero />
      <HowItWorks />
      <ConditionsGrid />
      <ModelInfo />
    </>
  );
}
