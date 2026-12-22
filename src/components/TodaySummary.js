import React from 'react';
import { Box, Card, Link, Typography } from '@mui/material';
import { linkProps } from '../router';
import { ARTICLES } from '../analysis';

// 'Today in re/insurance': a short summary written from our own tracker data (API: /today, backend get_today.py),
// then the newest Analysis article. The homepage opens with the site's own writing; the headlines follow.
const API = process.env.REACT_APP_API_KEY;

export const richLinks = (s) => s.split(/(\[[^\]]+\]\([^)]+\))/g).map((part, i) => {
    const m = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (!m) return part;
    return /^https?:/.test(m[2])
        ? <Link key={i} href={m[2]} target="_blank" rel="noopener noreferrer">{m[1]}</Link>
        : <Link key={i} {...linkProps(m[2])}>{m[1]}</Link>;
});

const ukTime = (iso) => {
    try { return new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/London' }); } catch (e) { return ''; }
};

export default function TodaySummary() {
    const [d, setD] = React.useState(null);
    React.useEffect(() => {
        let live = true;
        fetch(`${API}today`).then((r) => (r.ok ? r.json() : null)).then((x) => { if (live && x) setD(x); }).catch(() => {});
        return () => { live = false; };
    }, []);
    const a = ARTICLES[0];
    return (
        <Box sx={{ display: 'grid', gap: 2, mb: 2 }}>
            {d && d.items.length > 0 && (
                <Card component="section" aria-labelledby="today-h" sx={{ p: { xs: 1.75, sm: 2.25 } }}>
                    <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 1, flexWrap: 'wrap' }}>
                        <Typography id="today-h" component="h2" sx={{ fontWeight: 800, fontSize: 18 }}>Today in re/insurance</Typography>
                        <Typography variant="caption" color="text.secondary">From our trackers · updated {ukTime(d.generated)} UK</Typography>
                    </Box>
                    <Box component="ul" sx={{ m: 0, mt: 1, pl: 2.25, display: 'grid', gap: 0.75 }}>
                        {d.items.map((it) => (
                            <Typography component="li" key={it.key} sx={{ fontSize: 15.5, lineHeight: 1.55 }}>{richLinks(it.text)}</Typography>
                        ))}
                    </Box>
                </Card>
            )}
            {a && (
                <Card component="section" aria-label="Latest analysis" sx={{ p: { xs: 1.75, sm: 2.25 }, bgcolor: '#f4faf9', borderLeft: '4px solid #0b7f7a' }}>
                    <Typography variant="caption" sx={{ fontWeight: 700, color: '#0b6e69', letterSpacing: '.04em', textTransform: 'uppercase' }}>Analysis</Typography>
                    <Link {...linkProps(a.path)} underline="hover" color="text.primary" sx={{ display: 'block', fontWeight: 750, fontSize: 18, lineHeight: 1.35, mt: 0.25 }}>{a.h1}</Link>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>{a.dek}</Typography>
                    <Typography variant="body2" sx={{ mt: 0.75 }}>
                        {ARTICLES.slice(1, 3).map((x, i) => <React.Fragment key={x.path}>{i > 0 && ' · '}<Link {...linkProps(x.path)} underline="hover">{x.h1}</Link></React.Fragment>)}
                        {' · '}<Link {...linkProps('/analysis/')} underline="hover">All analysis</Link>
                    </Typography>
                </Card>
            )}
        </Box>
    );
}
