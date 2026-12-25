import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Telugu-English Vocabulary | Neti Bala Siksha',
  description: 'Explore Telugu-English vocabulary with Neti Bala Siksha – your go-to resource for language learning and cultural insights.',
  openGraph: {
    title: 'Telugu-English Vocabulary | Neti Bala Siksha',
    description: 'Explore Telugu-English vocabulary with Neti Bala Siksha – your go-to resource for language learning and cultural insights.',
    images: [
      {
        url: 'https://netibalasiksha.vercel.app/images/og-image.jpg',
        alt: 'Neti Bala Siksha Logo',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Telugu-English Vocabulary | Neti Bala Siksha',
    description: 'Explore Telugu-English vocabulary with Neti Bala Siksha – your go-to resource for language learning and cultural insights.',
    images: [
      {
        url: 'https://netibalasiksha.vercel.app/images/og-image.jpg',
        alt: 'Neti Bala Siksha Logo',
      },
    ],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="te">
      <head>
        <link rel="canonical" href="https://netibalasiksha.vercel.app/" />
        <link rel="sitemap" type="sitemap+xml" href="https://netibalasiksha.vercel.app/sitemap.xml" />
        <link rel="alternate" hreflang="x-default" href="https://netibalasiksha.vercel.app/" />
      </head>
      <body>{children}</body>
    </html>
  );
}