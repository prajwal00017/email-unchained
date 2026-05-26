import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import Sidebar from '@/components/Sidebar';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Email Unchained SaaS',
  description: 'Manage email templates and delivery rules',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} bg-slate-900 text-slate-100 flex min-h-screen`}>
        <Sidebar />
        <main className="flex-1 overflow-auto bg-slate-50 relative">
          <div className="mx-auto h-full text-slate-900">
            {children}
          </div>
        </main>
      </body>
    </html>
  );
}
