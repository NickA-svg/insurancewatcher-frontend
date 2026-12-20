import React from 'react';
import { Box, Card, Link, Typography, useMediaQuery } from '@mui/material';
import { linkProps } from '../router';

// Top stories: the last two days' headlines grouped across outlets (API: /stories, backend stories/cluster.py).
// Shown above the river only when at least two stories were covered by more than one outlet, so it never looks empty.
const API = process.env.REACT_APP_API_KEY;
export const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return ''; } };
export const fmtDay = (d) => (d ? new Date(String(d).slice(0, 10) + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : '');

export function StoryItem({ s, rank, dense }) {
    const [open, setOpen] = React.useState(false);
    const shown = open ? s.others : s.others.slice(0, 2);
    return (
        <Box component="li" sx={{ display: 'flex', gap: 1.25, py: dense ? 1 : 1.25, borderTop: rank > 1 ? '1px solid #e8edf1' : 'none', listStyle: 'none' }}>
            <Typography aria-hidden sx={{ fontWeight: 800, color: '#0b7f7a', minWidth: 18, fontSize: 15, lineHeight: 1.45 }}>{rank}</Typography>
            <Box sx={{ minWidth: 0 }}>
                <Link href={s.link} target="_blank" rel="noopener" underline="hover" color="text.primary" sx={{ fontWeight: 650, fontSize: 15.5, lineHeight: 1.4, display: 'block' }}>{s.title}</Link>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.25 }}>
                    {host(s.link)} · {fmtDay(s.date)}
                    {s.outlets > 1 && <> · <Box component="span" sx={{ color: '#0b6e69', fontWeight: 700 }}>{s.outlets} outlets</Box></>}
                </Typography>
                {s.others.length > 0 && (
                    <Typography variant="caption" color="text.secondary" component="div" sx={{ mt: 0.25 }}>
                        Also: {shown.map((o, i) => (
                            <React.Fragment key={o.link}>{i > 0 && ', '}<Link href={o.link} target="_blank" rel="noopener" color="inherit" title={o.title}>{o.host}</Link></React.Fragment>
                        ))}
                        {s.others.length > 2 && !open && <> and <Link component="button" type="button" onClick={() => setOpen(true)} sx={{ fontSize: 'inherit', verticalAlign: 'baseline' }}>{s.others.length - 2} more</Link></>}
                    </Typography>
                )}
            </Box>
        </Box>
    );
}

export default function TopStories() {
    const [stories, setStories] = React.useState(null);
    const narrow = useMediaQuery('(max-width:599px)');
    React.useEffect(() => {
        let live = true;
        fetch(`${API}stories?days=2&limit=5`).then((r) => (r.ok ? r.json() : null)).then((d) => { if (live && d) setStories(d.stories); }).catch(() => {});
        return () => { live = false; };
    }, []);
    if (!stories || stories.length < 2) return null;
    return (
        <Card component="section" aria-labelledby="top-stories-h" sx={{ p: { xs: 1.75, sm: 2 }, mb: 2, borderLeft: '4px solid #3DD2CC' }}>
            <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 1, flexWrap: 'wrap' }}>
                <Typography id="top-stories-h" component="h2" sx={{ fontWeight: 800, fontSize: 17 }}>Top stories</Typography>
                <Typography variant="caption" color="text.secondary">Most widely reported, last 48 hours · <Link {...linkProps('/brief/')} color="inherit">Morning brief</Link></Typography>
            </Box>
            <Box component="ol" sx={{ m: 0, mt: 0.5, p: 0 }}>
                {stories.slice(0, narrow ? 3 : 5).map((s, i) => <StoryItem key={s.link} s={s} rank={i + 1} />)}
            </Box>
        </Card>
    );
}
