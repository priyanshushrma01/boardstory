import { Desk } from '@/components/home/Desk';
import { Faq, Final, Ideas, ProductView, StickyBar } from '@/components/home/Interactive';
import { Care, Craft, Footer, Gift, Header, Hero, How } from '@/components/home/Sections';

export default function Home() {
  return (
    <div id="top" className="page">
      <Header />
      <main>
        <Hero />
        <Desk />
        <How />
        <Craft />
        <Gift />
        <Ideas />
        <Care />
        <Faq />
        <Final />
      </main>
      <Footer />
      <StickyBar />
      <ProductView />
    </div>
  );
}
