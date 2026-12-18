import React from 'react';
import { Box, Link, Typography } from '@mui/material';
import { linkProps } from '../router';

// The top of every tracker: what changed since this browser's last visit, then a row of headline tiles. The previous visit
// is remembered in this browser only (localStorage), and held for the session so a refresh doesn't clear it.
export function usePreviousVisit(key) {
    return React.useMemo(() => {
        try {
            const k = `iw-${key}-last-visit`;
            let prev = window.sessionStorage.getItem(k);
            if (prev === null) {
                prev = window.localStorage.getItem(k) || '';
                window.sessionStorage.setItem(k, prev);
                window.localStorage.setItem(k, new Date().toISOString());
            }
            return prev ? new Date(prev) : null;
        } catch (e) {
            return null;   // storage blocked: no "since your last visit"
        }
    }, [key]);
}

export const isNewSince = (prev, date) => !!prev && !!date && new Date(String(date).slice(0, 10) + 'T23:59:59') > prev;

/** items: [{ key, date, label, href?, external?, onClick? }] — those dated after the previous visit are listed. */
export function SinceStrip({ prev, items, noun = 'item', plural }) {
    if (!prev) return null;
    const fresh = items.filter((x) => isNewSince(prev, x.date));
    const days = Math.max(0, Math.round((Date.now() - prev.getTime()) / 864e5));
    const when = days === 0 ? 'earlier today' : days === 1 ? 'yesterday' : `${days} days ago`;
    const many = plural || `${noun}s`;
    const cap = typeof window !== 'undefined' && window.innerWidth < 600 ? 4 : 6;
    return (
        <Box sx={{ mb: 2, px: 2, py: 1.25, borderRadius: 2, bgcolor: fresh.length ? '#fff7ed' : '#f3f6f8', border: '1px solid', borderColor: fresh.length ? '#fbd9b4' : '#e3e8ec' }}>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
                {fresh.length ? `${fresh.length} new ${fresh.length === 1 ? noun : many} since your last visit` : `Nothing new since your last visit`} ({when})
            </Typography>
            {fresh.length > 0 && (
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
                    {fresh.slice(0, cap).map((x, i) => (
                        <React.Fragment key={x.key}>
                            {i ? ' · ' : ''}
                            {x.onClick ? <Link component="button" onClick={x.onClick} underline="hover" sx={{ verticalAlign: 'baseline', fontSize: 'inherit' }}>{x.label}</Link>
                                : x.external ? <Link href={x.href} target="_blank" rel="noopener noreferrer" underline="hover">{x.label}</Link>
                                    : <Link {...linkProps(x.href)} underline="hover">{x.label}</Link>}
                        </React.Fragment>
                    ))}
                    {fresh.length > cap ? ` and ${fresh.length - cap} more` : ''}
                </Typography>
            )}
        </Box>
    );
}

/** Two tiles a row on phones, all in one row from tablet up. */
export function TileRow({ children }) {
    const n = React.Children.toArray(children).filter(Boolean).length;
    return (
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', md: `repeat(${n}, minmax(0, 1fr))` }, gap: { xs: 1, sm: 1.25 }, mb: 2 }}>
            {children}
        </Box>
    );
}

/** Weekly counts for the last n weeks (oldest first), for a tile's sparkline. */
export function weeklyCounts(dates, n = 12) {
    const now = Date.now();
    const out = Array(n).fill(0);
    dates.forEach((d) => {
        const age = Math.floor((now - new Date(String(d).slice(0, 10) + 'T12:00:00').getTime()) / (7 * 864e5));
        if (age >= 0 && age < n) out[n - 1 - age] += 1;
    });
    return out;
}

