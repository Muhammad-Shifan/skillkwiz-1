import HeroBanner from '@/component/HeroBanner';
import AuthenticateSection from '@/component/AuthenticateSection';
import WhyChooseSection from '@/component/WhyChooseSection';
import TestimonialsSection from '@/component/TestimonialsSection';
import AuthSection from '@/component/AuthSection';
import Footer from '@/component/Footer';


export default function HomePage() {
  return (
    <main className="w-full">
      <HeroBanner />
      <AuthenticateSection />
      <WhyChooseSection />
      <TestimonialsSection />
      <AuthSection />
      <Footer/>
    </main>
  );
}