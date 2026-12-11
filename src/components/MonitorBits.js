// Shared pieces for the monitor pages: when the data last refreshed, and a short "This week" list at the top.
import React from 'react';
import { Box, Card, Chip, Link, Typography } from '@mui/material';

const API = process.env.REACT_APP_API_KEY;
let statusPromise = null;   // one /status request per page load, shared by every monitor
const getStatus = () => {
    if (!statusPromise) {
        statusPromise = fetch(`${API}status`).then((r) => (r.ok ? r.json() : {})).catch(() => ({}));
    }
    return statusPromise;
};

/** "Updated 10:50 GMT, 11 Dec" from when this monitor's hourly job last finished; nothing until it is known. */
export function UpdatedNote({ name }) {
    const [at, setAt] = React.useState(null);
    React.useEffect(() => {
        let live = true;
        getStatus().then((s) => { if (live && s && s[name]) setAt(new Date(s[name])); });
        return () => { live = false; };
    }, [name]);
    if (!at || Number.isNaN(at.getTime())) return null;
    const time = at.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/London', timeZoneName: 'short' });
    const day = at.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'Europe/London' });
    const stale = Date.now() - at.getTime() > 3 * 3600 * 1000;   // the jobs run hourly: over 3 hours means something is stuck
    return (
        <Typography variant="caption" component="p" sx={{ mt: 0.75, color: stale ? '#b45309' : 'text.secondary' }}>
            {stale ? 'Last updated' : 'Updated'} {time}, {day}
        </Typography>
    );
}

const WEEK_MS = 7 * 24 * 3600 * 1000;
const fmtDay = (d) => new Date(String(d).slice(0, 10) + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });

/** The newest items from the last 7 days, so this week's news is the first thing on the page.
 *  items: [{ date, label, meta?, href?, external?, chip? }]; anchor: id of the full section further down. */
export function ThisWeek({ items, anchor, anchorLabel = 'See all', max = 5, title = 'This week', keepOrder = false }) {
    const cutoff = Date.now() - WEEK_MS;
    const recent = (items || [])
        .filter((x) => x && x.date && new Date(String(x.date).slice(0, 10) + 'T23:59:59Z').getTime() >= cutoff)
        .sort((a, b) => (keepOrder ? 0 : String(b.date).localeCompare(String(a.date))))
        .slice(0, max);
    if (!recent.length) return null;
    return (
        <Card sx={{ p: { xs: 2, sm: 2.5 }, mb: 2, borderLeft: '4px solid #1a9f99' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', mb: 0.5, gap: 1 }}>
                <Typography variant="subtitle1" component="h2">{title}</Typography>
                {anchor && <Link href={`#${anchor}`} underline="hover" variant="body2" sx={{ whiteSpace: 'nowrap' }}>{anchorLabel} ↓</Link>}
            </Box>
            {recent.map((x, i) => (
                <Box key={`${x.label}-${i}`} sx={{ display: 'flex', gap: 1.25, py: 0.75, borderTop: i ? '1px solid #eef2f5' : 'none', alignItems: 'baseline' }}>
                    <Typography variant="caption" color="text.secondary" sx={{ minWidth: 44, flexShrink: 0 }}>{fmtDay(x.date)}</Typography>
                    <Box sx={{ minWidth: 0 }}>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                            {x.href ? (
                                <Link href={x.href} underline="hover" color="inherit" {...(x.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{x.label}</Link>
                            ) : x.label}
                            {x.chip && <Chip label={x.chip} size="small" sx={{ ml: 1, height: 20, fontSize: 11 }} />}
                        </Typography>
                        {x.meta && <Typography variant="caption" color="text.secondary" component="div">{x.meta}</Typography>}
                    </Box>
                </Box>
            ))}
        </Card>
    );
}

/** Lower-case words joined by hyphens: section ids for "See all" links. */
export const slugId = (s) => String(s).toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
