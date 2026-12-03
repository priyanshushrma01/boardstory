'use client';

import Script from 'next/script';
import { useEffect, useState } from 'react';
import { ANALYTICS, analyticsConfigured } from '@/config/site';
import { readConsent, writeConsent, type Consent } from '@/lib/analytics';

/**
 * GA4 + Meta Pixel, loaded only when an ID is configured (NEXT_PUBLIC_GA4_ID /
 * NEXT_PUBLIC_META_PIXEL_ID) AND the visitor accepts. Decline is the default:
 * nothing loads until "Accept". With no IDs set, this renders nothing at all. Never runs on /admin.
 */
export function Analytics() {
  const [consent, setConsent] = useState<Consent | 'unknown'>('unknown');

  useEffect(() => {
    // Never on the staff dashboard: no banner, no tags, no page views of order pages.
    if (!analyticsConfigured || window.location.pathname.startsWith('/admin')) return;
    const sync = () => setConsent(readConsent());
    sync();
    window.addEventListener('bs:consent', sync);
    return () => window.removeEventListener('bs:consent', sync);
  }, []);

  if (!analyticsConfigured || consent === 'unknown') return null;

  if (consent === null) {
    return (
      <div className="consent" role="region" aria-label="Cookie consent">
        <p>
          May we use analytics cookies to understand which ads bring people here? Nothing is tracked unless you say yes.
        </p>
        <div className="consent-btns">
          <button type="button" className="btn btn-outline consent-btn" onClick={() => writeConsent('denied')}>
            No thanks
          </button>
          <button type="button" className="btn btn-clay consent-btn" onClick={() => writeConsent('granted')}>
            Allow
          </button>
        </div>
      </div>
    );
  }

  if (consent !== 'granted') return null;

  return (
    <>
      {ANALYTICS.ga4Id && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${ANALYTICS.ga4Id}`} strategy="afterInteractive" />
          <Script id="ga4" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());gtag('config',${JSON.stringify(
              ANALYTICS.ga4Id,
            )},{anonymize_ip:true,allow_google_signals:false,allow_ad_personalization_signals:false});`}
          </Script>
        </>
      )}
      {ANALYTICS.metaPixelId && (
        <Script id="meta-pixel" strategy="afterInteractive">
          {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init',${JSON.stringify(
            ANALYTICS.metaPixelId,
          )});fbq('track','PageView');`}
        </Script>
      )}
    </>
  );
}
