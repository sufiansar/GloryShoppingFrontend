import Footer from "@/components/modules/Footer/Footer";
import GloryFeatures from "@/components/modules/Footer/glory-features";
import Navbar from "@/components/modules/Navbar/PublicNavbar";
import SecondaryNavbar from "@/components/modules/Navbar/SecondaryNavbar";
import WhatsAppFloatEnhanced from "@/components/Shared/whatsapp-float";

export default async function PublicLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="relative min-h-screen">
      <SecondaryNavbar />
      <Navbar />
      <WhatsAppFloatEnhanced />
      {children}
      <GloryFeatures />
      <Footer />
    </div>
  );
}
