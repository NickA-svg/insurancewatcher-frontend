import { useEffect, useRef } from 'react';

// One responsive AdSense unit, shown only on pages built from InsuranceWatcher's own compiled data or
// public-domain sources (not on pages of publishers' headlines, whose feed terms may not allow ads alongside).
export const AD_PATHS = ['/insurance-m-and-a', '/cat-monitor', '/cyber-monitor', '/energy-monitor', '/market-performance'];
export const showsAd = (path) => AD_PATHS.some((p) => path.startsWith(p));

const CLIENT = 'ca-pub-8350475854193715';
const LIVE = typeof window !== 'undefined' && /(^|\.)insurancewatcher\.news$/.test(window.location.hostname);

// Remount it per page (key={path}) so each page view requests its own ad.
const AdSlot = () => {
    const ins = useRef(null);
    useEffect(() => {
        if (!LIVE || !ins.current || ins.current.getAttribute('data-adsbygoogle-status')) return;
        try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (e) { /* blocked or not approved yet */ }
    }, []);
    if (!LIVE) return null;
    return (
        <aside className="ad-slot" aria-label="Advertisement">
            <div className="ad-label">Advertisement</div>
            <ins ref={ins} className="adsbygoogle" style={{ display: 'block' }}
                data-ad-client={CLIENT} data-ad-format="auto" data-full-width-responsive="true" />
        </aside>
    );
};

export default AdSlot;
