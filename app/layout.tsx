import type { Metadata, Viewport } from 'next';
import '@fontsource-variable/inter';
import './globals.css';
import { App } from '@/src/components/app';

export const metadata: Metadata = {
  title: 'QORGAU — Қауіпсіз қоғам',
  description: 'Құқықтарыңызды біліңіз, қауіпсіз қадамдарды таңдаңыз және Қазақстандағы көмек қызметтерін табыңыз.',
  manifest: './manifest.webmanifest',
  appleWebApp: { capable: true, statusBarStyle: 'default', title: 'QORGAU' },
};

export const viewport: Viewport = {
  width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#f5f5f7',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="kk" data-theme="light"><body><App>{children}</App></body></html>;
}
