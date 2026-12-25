import type { Metadata } from "next";
import { Archivo, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { ErrorBoundary } from "@/components/ui/ErrorBoundary";
import { RoleProvider } from "@/lib/data/roleContext";

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
});

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://mithilkg-portfolio.vercel.app';

export const metadata: Metadata = {
  title: "Mithil K Gowda | Cyber Security and Secure Systems Engineer",
  description:
    "Cyber security and secure systems engineer. MSc Cyber Security Engineering at the University of Warwick. Secure systems, networks, applications, risk, detection and response.",
  keywords: ["Cyber Security Engineer", "Secure Systems", "Network Security", "Application Security", "Security Operations", "Incident Response", "Risk", "Python", "Linux", "Wazuh", "University of Warwick"],
  authors: [{ name: "Mithil K Gowda", url: baseUrl }],
  creator: "Mithil K Gowda",
  metadataBase: new URL(baseUrl),
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: "Mithil K Gowda | Cyber Security and Secure Systems Engineer",
    description: "Secure systems, networks, applications, risk, detection and response. MSc Cyber Security Engineering at the University of Warwick.",
    url: baseUrl,
    siteName: "Mithil K Gowda Portfolio",
    images: [
      {
        url: `${baseUrl}/og-image.jpg`,
        width: 1200,
        height: 630,
        alt: "Mithil K Gowda - Cybersecurity Engineer",
      },
    ],
    locale: "en_GB",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Mithil K Gowda | Cyber Security and Secure Systems Engineer",
    description: "Secure systems, networks, applications, risk, detection and response. MSc Cyber Security Engineering at the University of Warwick.",
    creator: "@mithilkgowda",
    images: [`${baseUrl}/og-image.jpg`],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  "name": "Mithil K Gowda",
  "jobTitle": "Cybersecurity Engineer",
  "url": baseUrl,
  "sameAs": [
    "https://github.com/mithilkg10",
    "https://www.linkedin.com/in/mithil-k-gowda"
  ],
  "knowsAbout": ["Cyber Security", "Secure Systems", "Network Security", "Application Security", "Risk Assessment", "Detection Engineering", "Incident Response", "Python", "Linux", "Wazuh"],
  "affiliation": {
    "@type": "CollegeOrUniversity",
    "name": "University of Warwick"
  },
  "alumniOf": {
    "@type": "CollegeOrUniversity",
    "name": "M.S. Ramaiah University of Applied Sciences"
  }
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body
        className={`${archivo.variable} ${jetbrainsMono.variable} bg-black font-body text-foreground antialiased`}
        suppressHydrationWarning
      >
        <ErrorBoundary>
          <RoleProvider>
            {children}
          </RoleProvider>
        </ErrorBoundary>
      </body>
    </html>
  );
}
