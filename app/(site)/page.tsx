import { Metadata } from 'next';

export const metadata: Metadata = {
  title: { default: 'Neti Bala Siksha - Telugu-English Vocabulary', template: '%s | Neti Bala Siksha' },
  description: 'A daily Telugu-English word learning tool with vocabulary, synonyms, antonyms, and example sentences. Perfect for language learners and educators.',
  keywords: ['Telugu-English', 'vocabulary', 'language learning', 'word of the day', 'dictionary'],
  openGraph: {
    title: 'Neti Bala Siksha - Telugu-English Vocabulary',
    description: 'A daily Telugu-English word learning tool with vocabulary, synonyms, antonyms, and example sentences. Perfect for language learners and educators.',
    url: 'https://netibalasiksha.vercel.app',
    siteName: 'Neti Bala Siksha',
    images: [
      {
        url: 'https://netibalasiksha.vercel.app/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Telugu-English Vocabulary Tool',
      },
    ],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    site: '@netibalasiksha',
    description: 'A daily Telugu-English word learning tool with vocabulary, synonyms, antonyms, and example sentences. Perfect for language learners and educators.',
  },
  robots: {
    index: true,
    follow: true,
    nocache: false,
    noimageindex: false,
    noarchive: false,
  },
  verification: {
    google: 'google-site-verification-code',
    yandex: 'yandex-site-verification-code',
  },
  metadataBase: new URL('https://netibalasiksha.vercel.app'),
  alternates: {
    canonical: '/',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <link rel="icon" href="/favicon.ico" />
        <link rel="manifest" href="/manifest.json" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link href="https://fonts.googleapis.com/css2?family=Fredoka:wght@400;500;600;700&family=Nunito:wght@400;500;600;700&display=swap" rel="stylesheet" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebApplication",
            "name": "Neti Bala Siksha",
            "description": "A daily Telugu-English word learning tool with vocabulary, synonyms, antonyms, and example sentences. Perfect for language learners and educators.",
            "applicationCategory": "EducationalTools",
            "offers": {
              "@type": "Offer",
              "url": "https://netibalasiksha.vercel.app",
              "priceCurrency": "USD",
              "price": "0",
              "validFrom": "2026-12-24T00:00:00Z",
              "validThrough": "2027-12-31T23:59:59Z"
            },
            "author": {
              "@type": "Person",
              "name": "Ramesh Inampudi",
              "url": "https://iramesh.com"
            }
          })
        }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            "mainEntity": [
              {
                "@type": "Question",
                "name": "What is Neti Bala Siksha?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "Neti Bala Siksha is a daily Telugu-English vocabulary tool that helps language learners and educators discover new words with meanings, synonyms, antonyms, and example sentences."
                }
              },
              {
                "@type": "Question",
                "name": "How does Neti Bala Siksha work?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "Neti Bala Siksha delivers one new Telugu-English word daily with comprehensive explanations, including synonyms, antonyms, and example sentences to help you understand and use the word effectively."
                }
              },
              {
                "@type": "Question",
                "name": "Is Neti Bala Siksha free to use?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "Yes, Neti Bala Siksha is completely free to use. All features are available without any subscription or payment requirements."
                }
              },
              {
                "@type": "Question",
                "name": "Can I use Neti Bala Siksha on my mobile device?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "Yes, Neti Bala Siksha is fully responsive and works seamlessly on all modern mobile devices and desktop browsers."
                }
              },
              {
                "@type": "Question",
                "name": "How do I access the daily word?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "The daily word is delivered automatically at 6:00 AM IST (00:30 UTC) every day. You can access it through the homepage or your account dashboard."
                }
              }
            ]
          })
        }} />
      </head>
      <body className="min-h-screen bg-white text-gray-900">
        <div className="container mx-auto px-4 py-8">
          <header className="mb-8">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-3xl font-bold">Neti Bala Siksha</h1>
                <p className="text-gray-600">A daily Telugu-English vocabulary tool</p>
              </div>
              <nav>
                <ul className="flex space-x-4">
                  <li><a href="/">Home</a></li>
                  <li><a href="/words">Words</a></li>
                  <li><a href="/about">About</a></li>
                  <li><a href="/contact">Contact</a></li>
                </ul>
              </nav>
            </div>
          </header>
          <main>{children}</main>
          <footer className="mt-12 pt-8 border-t border-gray-200">
            <div className="flex flex-col md:flex-row justify-between items-center">
              <div>
                <p className="text-sm text-gray-500">Neti Bala Siksha • <a href="https://iramesh.com" className="text-blue-600 hover:underline">Ramesh Inampudi</a></p>
                <p className="text-sm text-gray-500">© {new Date().getFullYear()} Neti Bala Siksha. All rights reserved.</p>
              </div>
              <div className="flex space-x-4">
                <a href="https://twitter.com/netibalasiksha" target="_blank" rel="noopener noreferrer" className="text-gray-500 hover:text-blue-600">Twitter</a>
                <a href="https://www.linkedin.com/company/netibalasiksha" target="_blank" rel="noopener noreferrer" className="text-gray-500 hover:text-blue-600">LinkedIn</a>
                <a href="https://github.com/ikppramesh/wordboard" target="_blank" rel="noopener noreferrer" className="text-gray-500 hover:text-blue-600">GitHub</a>
              </div>
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
