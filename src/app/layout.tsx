import type { Metadata } from "next";
import { Archivo, Playfair_Display, Geist_Mono } from "next/font/google";
import { Nav } from "@/components/nav";
import { Footer } from "@/components/footer";
import { SofiaBubble } from "@/components/sofia-bubble";
import { SofiaStateProvider } from "@/components/sofia-state";
import { SOFIA_ONLINE } from "@/lib/sofia-switch";
import { ThemeProvider } from "@/components/theme-provider";
import { siteConfig } from "@/lib/site-config";
import { jsonLd } from "@/lib/json-ld";
import "./globals.css";

// Archivo carries all text; its width axis sets headings wide and small print narrow.
const archivo = Archivo({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
  axes: ["wdth"],
});

// Playfair is the JDC mark only.
const playfair = Playfair_Display({
  variable: "--font-mark",
  subsets: ["latin"],
  display: "swap",
  weight: "600",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: siteConfig.title,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  keywords: [...siteConfig.keywords],
  authors: [{ name: siteConfig.name, url: siteConfig.url }],
  creator: siteConfig.name,
  openGraph: {
    title: siteConfig.title,
    description: siteConfig.description,
    url: siteConfig.url,
    siteName: siteConfig.name,
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.title,
    description: siteConfig.description,
  },
  robots: {
    index: true,
    follow: true,
  },
};

const personSchema = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: siteConfig.name,
  alternateName: siteConfig.logo,
  jobTitle: siteConfig.jobTitle,
  url: siteConfig.url,
  image: `${siteConfig.url}/opengraph-image`,
  description:
    "Builds AI workflows, web apps and business systems for small companies.",
  address: {
    "@type": "PostalAddress",
    addressCountry: "Philippines",
  },
  email: siteConfig.email,
  sameAs: [siteConfig.social.linkedin, siteConfig.social.github],
  knowsAbout: [
    "Artificial Intelligence",
    "AI Agent Development",
    "Next.js",
    "Web3",
    "Full-Stack Development",
    "System Architecture",
    "Google Apps Script",
    "Internal Tools",
  ],
};

const professionalServiceSchema = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  name: `${siteConfig.name}, AI, Web & Systems Builder`,
  provider: { "@type": "Person", name: siteConfig.name, url: siteConfig.url },
  email: siteConfig.email,
  areaServed: ["Philippines", "Global (remote)"],
  serviceType: [
    "AI Integration",
    "AI Agent Development",
    "Internal Tools Development",
    "Finance & Operations Systems",
    "Google Workspace Automation",
    "Web Application Development",
    "System Architecture",
  ],
  url: siteConfig.url,
};

const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: siteConfig.name,
  url: siteConfig.url,
  potentialAction: {
    "@type": "SearchAction",
    target: `${siteConfig.url}/?q={search_term_string}`,
    "query-input": "required name=search_term_string",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${archivo.variable} ${playfair.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="flex min-h-full flex-col bg-background text-foreground">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLd(personSchema) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: jsonLd(professionalServiceSchema),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLd(websiteSchema) }}
        />
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem={false}
          disableTransitionOnChange
        >
          <SofiaStateProvider>
            <Nav />
            <main className="flex-1">{children}</main>
            <Footer />
            {SOFIA_ONLINE && <SofiaBubble />}
          </SofiaStateProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
