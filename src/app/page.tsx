import { SelectionProvider } from "@/components/SelectionProvider";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Services from "@/components/Services";
import Visuals3D from "@/components/Visuals3D";
import Steps from "@/components/Steps";
import Examples from "@/components/Examples";
import Faq from "@/components/Faq";
import Footer from "@/components/Footer";
import OrderSheet from "@/components/OrderSheet";
import ScrollFX from "@/components/ScrollFX";

import { structuredData } from "@/lib/structuredData";

export default function Home() {
  return (
    <SelectionProvider>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData()).replace(/</g, "\\u003c") }} />
      <Navbar />
      <main>
        <Hero />
        <Services />
        <Examples />
        <Visuals3D />
        <Steps />
        <Faq />
      </main>
      <Footer />
      <OrderSheet />
      <ScrollFX />
    </SelectionProvider>
  );
}
