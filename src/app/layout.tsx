import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from 'react-hot-toast';

export const metadata: Metadata = {
  title: { default: 'AccVra — Digital Marketplace', template: '%s | AccVra' },
  description: 'The most trusted marketplace to buy and sell verified social media accounts, game accounts, and more.',
  keywords: 'buy social media accounts, sell accounts, facebook accounts, instagram accounts, marketplace',
  openGraph: { type: 'website', siteName: 'AccVra', title: 'AccVra — Digital Marketplace', description: 'Trusted marketplace for digital accounts.' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-dark-900 text-slate-200 antialiased">
        {children}
        <Toaster position="top-right" toastOptions={{
          style: { background: '#1e2a45', color: '#e2e8f0', border: '1px solid #243050' },
          success: { iconTheme: { primary: '#10b981', secondary: '#fff' } },
          error: { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
        }} />
      </body>
    </html>
  );
}
