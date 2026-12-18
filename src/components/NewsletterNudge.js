import React from 'react';

// Slim, dismissible newsletter bar on the trackers people share. Appears once the reader is 40% down the page, never on
// the homepage or news pages (headlines first), and stays hidden for 30 days after it is closed or used.
const PATHS = ['/people-moves', '/insurance-m-and-a', '/securities-class-actions', '/cyber-monitor', '/reinsurance', '/cat-bonds',
    '/cat-monitor', '/large-loss-monitor', '/market-performance', '/week'];
const KEY = 'iw_nudge_hidden_until';
const HREF = 'https://insurancewatcher.beehiiv.com/subscribe?utm_source=insurancewatcher.news&utm_medium=nudge';

const hidden = () => { try { return Number(window.localStorage.getItem(KEY) || 0) > Date.now(); } catch (e) { return false; } };
const hide = () => { try { window.localStorage.setItem(KEY, String(Date.now() + 30 * 864e5)); } catch (e) { /* storage blocked */ } };

export const nudgePath = (path = '') => PATHS.some((p) => path === p || path.startsWith(`${p}/`));

export default function NewsletterNudge({ path }) {
    const [show, setShow] = React.useState(false);
    React.useEffect(() => {
        setShow(false);
        if (!nudgePath(path) || hidden()) return undefined;
        const onScroll = () => {
            const h = document.documentElement.scrollHeight - window.innerHeight;
            if (h > 0 && window.scrollY / h > 0.4) { setShow(true); window.removeEventListener('scroll', onScroll); }
        };
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, [path]);
    if (!show) return null;
    const close = () => { hide(); setShow(false); };
    return (
        <aside className="nudge" aria-label="Newsletter">
            <span><b>Get this every Sunday.</b> The re/insurance week in five minutes, free.</span>
            <a className="newsletter-btn" href={HREF} target="_blank" rel="noopener noreferrer" onClick={close}>Subscribe</a>
            <button type="button" className="nudge-x" aria-label="Close" onClick={close}>×</button>
        </aside>
    );
}
