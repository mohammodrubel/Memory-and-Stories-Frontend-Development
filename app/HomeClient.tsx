
"use client"

import ContactSection from "@/components/ContactSection";
import Footer from "@/components/Footer";
import HeroSection from "@/components/HeroSection";
import Header from "@/components/Navigation";
import PackagesSection from "@/components/PackagesSection";
import PortfolioSection from "@/components/PortfolioSection";
import ServicesSection from "@/components/ServicesSection";
import ShopPreviewSection from "@/components/ShopPreviewSection";
import BrandIntroSection from "@/components/BrandIntroSection";

export default function HomeClient() {
  return (
    <>
    <Header/>
      <HeroSection />
      <BrandIntroSection />
      <PortfolioSection />
      <ServicesSection />
      <ShopPreviewSection />
      <PackagesSection />
      <ContactSection />
      <Footer/>
    </>
  );
}