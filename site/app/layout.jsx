import Script from 'next/script';
import './globals.css';
import Providers from '../components/Providers';

const GA_ID = 'G-XSPBHR3HSZ';

// scripts/site-merge.mjs adds the full SEO head per page (canonical link, share card, structured data).
export const metadata = {
  title: 'MySuccess Technologies | Mahal Management, School ERP, DigiMoi & Construction App',
  description:
    'MySuccess helps businesses modernize, go digital and grow with AI. DigiMoi, Mahal Management, School ERP and the Construction App in six languages.',
  icons: { icon: [{ url: '/favicon.ico', sizes: 'any' }, { url: '/logo.png', type: 'image/png' }], apple: '/logo.png' },
  manifest: '/manifest.json',
};

export const viewport = { themeColor: '#0a1128', width: 'device-width', initialScale: 1 };

// Runs before the page shows: marks that JavaScript is on (for scroll effects) and, for a saved language other
// than English, hides the page until its words are in place (at most 1.5 s).
const BOOT = `(function(){var d=document.documentElement;d.classList.add('js');try{var l=localStorage.getItem('appLanguage');if(l&&l!=='en'){d.classList.add('lang-wait');setTimeout(function(){d.classList.remove('lang-wait')},1500)}}catch(e){}})();`;

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <script dangerouslySetInnerHTML={{ __html: BOOT }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Cinzel:wght@500;600&family=Inter:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,500;1,600&family=Noto+Sans+Tamil:wght@400;600&family=Noto+Serif+Tamil:wght@500;600&family=Noto+Sans+Devanagari:wght@400;600&family=Noto+Sans+Telugu:wght@400;600&family=Noto+Sans+Kannada:wght@400;600&family=Noto+Sans+Malayalam:wght@400;600&display=swap"
        />
        <link rel="preconnect" href="https://successapi.azurewebsites.net" />
      </head>
      <body>
        <Providers>{children}</Providers>
        <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
        <Script id="ga4" strategy="afterInteractive">
          {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_ID}',{send_page_view:false});`}
        </Script>
      </body>
    </html>
  );
}
