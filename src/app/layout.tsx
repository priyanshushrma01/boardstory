import type { Metadata, Viewport } from 'next';
import './globals.css';
import { fontVars } from './fonts';
import { PolicyProvider } from '@/components/policy/PolicyProvider';
import { Analytics } from '@/components/analytics/Analytics';

export const metadata: Metadata = {
  title: 'Boardstory — The Heritage Board',
  description:
    'Natural acacia, made to be used and kept. Chop on one side. Engrave your names, a wedding date or a family recipe on the other.',
};

export const viewport: Viewport = {
  themeColor: '#F6EEE3',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={fontVars}>
      <body>
        <PolicyProvider>{children}</PolicyProvider>
        <Analytics />
      </body>
    </html>
  );
}
