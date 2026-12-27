import React from 'react';
import '@fontsource/ibm-plex-sans-arabic/arabic-400.css';
import '@fontsource/ibm-plex-sans-arabic/arabic-500.css';
import '@fontsource/ibm-plex-sans-arabic/arabic-600.css';
import '@fontsource/ibm-plex-sans-arabic/arabic-700.css';
import '@fontsource-variable/manrope';
import '@fontsource-variable/jetbrains-mono';
import './globals.css';
import './studio.css';
import { Navbar } from '@/src/components/Navbar';
import { Footer } from '@/src/components/Footer';
import { ToastProvider } from '@/src/components/Toast';
import { ServiceWorkerRegister } from '@/src/components/ServiceWorkerRegister';
import { FAQ_QUESTION_COUNT } from '@/src/app/faq/faqContent';
import { siteMetadata, siteViewport } from './metadata';

export const viewport = siteViewport;
export const metadata = siteMetadata;

export interface RootLayoutProps {
  children: React.ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="ar" dir="rtl" className="scroll-smooth" data-scroll-behavior="smooth">
      <head>
        <meta charSet="utf-8" />
        <link rel="manifest" href="/manifest.webmanifest" />
      </head>
      <body className="min-h-screen flex flex-col bg-[var(--bg-body)] text-[var(--text-main)] font-sans antialiased selection:bg-[var(--accent-strong)] selection:text-[#17231f] transition-colors">
        <ServiceWorkerRegister />
        <ToastProvider>
          {/* Keyboard skip link to the shared main landmark */}
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:right-4 focus:z-[100] focus:inline-flex focus:min-h-[44px] focus:items-center focus:px-4 focus:py-2 focus:bg-[var(--accent-strong)] focus:text-[#17231f] focus:font-semibold focus:rounded-lg focus:shadow-xl focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[var(--focus-ring)]"
          >
            تخطي إلى المحتوى الرئيسي
          </a>

          {/* Global Responsive Navigation Header */}
          <Navbar faqQuestionCount={FAQ_QUESTION_COUNT} />

          {/* Semantic Main Content Shell */}
          <main id="main-content" className="flex w-full flex-1 scroll-mt-20 flex-col focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--focus-ring)]" tabIndex={-1}>
            {children}
          </main>

          {/* Global Platform Footer */}
          <Footer />
        </ToastProvider>
      </body>
    </html>
  );
}
