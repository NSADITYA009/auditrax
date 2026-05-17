// import LandingPage from "./"
// import { FeatureOverview } from "@/components/homepage/FeatureOverview";
// import { FinalCTA } from "@/components/homepage/FinalCTA";
// import { Footer } from "@/components/homepage/Footer";
// import { Hero } from "@/components/homepage/Hero";
// import { HowItWorks } from "@/components/homepage/HowItWorks";
// import { ProductPreview } from "@/components/homepage/ProductPreview";
// import { SupportedStandards } from "@/components/homepage/SupportedStandards";
// import { TrustSecurity } from "@/components/homepage/TrustSecurity";
// import { PublicLayout } from "@/components/layout/PublicLayout";

// export default function HomePage() {
//   return (
//     <PublicLayout
//       activePage="home"
//       withTopPadding={false}
//       className="home-page bg-[#f8fafe] text-[#0f172a]"
//       contentClassName="w-full"
//     >
//       <Hero />
//       <SupportedStandards />
//       <FeatureOverview />
//       <HowItWorks />
//       <ProductPreview />
//       <TrustSecurity />
//       <FinalCTA />
//       <Footer />
//     </PublicLayout>
//   );
// }
import LandingPage from "@/components/homepage/LandingPage";
export default function HomePage(){
  return <LandingPage />
}
