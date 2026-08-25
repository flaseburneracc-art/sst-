import Hero from "@/components/Hero";
import Marquee from "@/components/Marquee";
import Products from "@/components/Products";
import Divider from "@/components/Divider";
import HookSlides from "@/components/HookSlides";
import DeliveryCompare from "@/components/DeliveryCompare";
import ColdClub from "@/components/ColdClub";
import Manifesto from "@/components/Manifesto";

export default function Home() {
  return (
    <>
      <Hero />
      <Marquee />
      <Products />
      <Divider />
      <HookSlides />
      <Divider />
      <DeliveryCompare />
      <Divider />
      <ColdClub />
      <Divider />
      <Manifesto />
    </>
  );
}
