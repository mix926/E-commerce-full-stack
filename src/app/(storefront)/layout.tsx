import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

/**
 * Storefront shell — the ONLY layout that renders the customer-facing chrome
 * (sticky single-row header, main content, footer). Route-group segment adds
 * nothing to the URL, so every storefront path keeps its exact address.
 *
 * The admin segment (/admin) owns its own separate shell and never inherits
 * this one — the two shells are mutually exclusive.
 */
export default function StorefrontLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      {/* Main Navigation */}
      <Navbar />

      {/* Main Content Area */}
      <main className="flex-1">{children}</main>

      {/* E-Commerce Footer */}
      <Footer />
    </>
  );
}
