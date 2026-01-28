import type { Metadata } from 'next';
import './globals.css';
import { ToastProvider } from '@/components/ui/Toaster';

export const metadata: Metadata = {
  title: 'Future Face - See How Your Lifestyle Will Age You',
  description: 'Upload a photo and see AI-generated images of how you\'ll look in 10, 20, or 30 years based on your lifestyle choices.'
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">
        <ToastProvider>
          <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100">
            {children}
          </div>
        </ToastProvider>
      </body>
    </html>
  );
}
