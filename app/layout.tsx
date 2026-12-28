import HashScroll from "@/components/HashScroll";
import CopyTray from "@/components/CopyTray";
import type { Metadata } from "next";
import "./globals.css";
import Footer from "@/components/Footer";
import NavPublications from "@/components/NavPublications";
import NavProjects from "@/components/NavProjects";
import NavTeaching from "@/components/NavTeaching";
import NavInternational from "@/components/NavInternational";
import NavMobile from "@/components/NavMobile";
import NavAuthButton from "@/components/NavAuthButton";
import NavNetwork from "@/components/NavNetwork";
import SearchBar from "@/components/SearchBar";
import { SearchProvider } from "@/components/SearchContext";
import { getAllYears } from "@/utils/getAllYears";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Javier Conde | Associate Professor at Universidad Politécnica de Madrid (UPM)",
  description:
    "Personal academic profile of Javier Conde – publications, research interests, and contact.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className="site font-sans bg-page antialiased min-h-screen">
        <SearchProvider years={getAllYears()}>
          {/* Top nav */}
          <header className="sticky top-0 z-50 bg-bar border-b border-bar-line">
            <div className="px-6 lg:px-24 h-12 flex items-center justify-between relative">
              <Link className="font-serif font-bold text-[21px] tracking-[-0.04em] text-ink" href="/">
                Javier Conde
              </Link>
              {/* Desktop nav */}
              <nav className="hidden md:flex gap-[22px] text-sm font-semibold items-center">
                <Link href="/#about" className="text-[#565751] transition-colors hover:text-teal-ink">
                  About
                </Link>
                <NavPublications />
                <NavProjects />
                <NavTeaching />
                <NavInternational />
                <NavNetwork />
                <SearchBar />
                <NavAuthButton isIcon={true} />
              </nav>
              {/* Mobile nav */}
              <div className="flex md:hidden items-center gap-4">
                <SearchBar />
                <NavMobile />
              </div>
            </div>
          </header>

          <HashScroll />
          <CopyTray />
          {children}

          <Footer />
        </SearchProvider>
      </body>
    </html>
  );
}
