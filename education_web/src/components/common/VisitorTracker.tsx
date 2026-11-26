'use client';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

export function getOrCreateVisitorId(): string {
  if (typeof window === 'undefined') return '';
  let vId = localStorage.getItem('cl_visitor_id');
  if (!vId) {
    vId = 'v_' + Math.random().toString(36).substring(2, 11) + '_' + Date.now();
    localStorage.setItem('cl_visitor_id', vId);
  }
  return vId;
}

export default function VisitorTracker() {
  const pathname = usePathname();

  useEffect(() => {
    const visitorId = getOrCreateVisitorId();
    const startTime = Date.now();

    // Log page view event using native fetch
    fetch('http://localhost:5000/api/public/crm/tracking/event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        visitorId,
        cookieId: visitorId,
        eventType: 'page_view',
        path: pathname,
        url: typeof window !== 'undefined' ? window.location.href : '',
        title: typeof document !== 'undefined' ? document.title : ''
      })
    }).catch(() => {});

    return () => {
      const durationSeconds = Math.round((Date.now() - startTime) / 1000);
      if (durationSeconds > 2) {
        fetch('http://localhost:5000/api/public/crm/tracking/event', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            visitorId,
            cookieId: visitorId,
            eventType: 'page_view',
            path: pathname,
            durationSeconds
          })
        }).catch(() => {});
      }
    };
  }, [pathname]);

  return null;
}
