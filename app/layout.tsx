import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Steve D James — Data Engineer',
  description:
    'Portfolio of Steve D James — Data Engineer at EY GDS, M.Tech in Artificial Intelligence. Specializing in BigQuery, GCP data pipelines, and cloud-native data engineering.',
  keywords: [
    'Steve D James',
    'Data Engineer',
    'EY GDS',
    'BigQuery',
    'GCP',
    'Artificial Intelligence',
    'Portfolio',
    'Trivandrum',
    'Kerala',
  ],
  authors: [{ name: 'Steve D James' }],
  openGraph: {
    title: 'Steve D James — Data Engineer',
    description:
      'Data Engineer at EY GDS with M.Tech in AI. Building scalable data pipelines on Google Cloud.',
    type: 'website',
    locale: 'en_US',
  },
  twitter: {
    card: 'summary',
    title: 'Steve D James — Data Engineer',
    description: 'Data Engineer at EY GDS | M.Tech AI | GCP | BigQuery',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
        {/* Theme initializer — prevents flash of wrong theme */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var stored = localStorage.getItem('theme');
                  var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
                  if (stored === 'dark' || (!stored && prefersDark)) {
                    document.documentElement.classList.add('dark');
                  } else {
                    document.documentElement.classList.remove('dark');
                  }
                } catch(e) {}
              })();
            `,
          }}
        />
      </head>
      <body suppressHydrationWarning>
        {children}
      </body>
    </html>
  )
}
