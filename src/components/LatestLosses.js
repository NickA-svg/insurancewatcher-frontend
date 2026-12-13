// The newest large losses for some lines, from the Large Loss Monitor: used on the Marine & war risk and Energy pages.
import React from 'react';
import { Box, Card, Link, Typography } from '@mui/material';
import { linkProps } from '../router';

const API = process.env.REACT_APP_API_KEY;
const fmt = (d) => new Date(String(d).slice(0, 10) + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });

export default function LatestLosses({ lines, title, filter, max = 6 }) {
    const [events, setEvents] = React.useState(null);
    React.useEffect(() => {
        let live = true;
        fetch(`${API}large-losses`).then((r) => (r.ok ? r.json() : null))
            .then((d) => { if (live && d) setEvents(d.events.filter((e) => lines.includes(e.line))); }).catch(() => {});
        return () => { live = false; };
    }, [lines]);
    if (!events || !events.length) return null;
    return (
        <Card sx={{ p: { xs: 2, sm: 2.5 }, mb: 2 }}>
            <Typography variant="subtitle1" component="h2">{title}</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 0.75 }}>From the Large Loss Monitor, newest first. Each report links to its source.</Typography>
            {events.slice(0, max).map((e) => (
                <Box key={e.id} sx={{ py: 0.75, borderBottom: '1px solid #eef2f5' }}>
                    <Link href={e.link} target="_blank" rel="noopener noreferrer" underline="hover" color="inherit" sx={{ fontWeight: 500, fontSize: 14 }}>{e.title}</Link>
                    <Typography variant="caption" color="text.secondary" component="div">
                        {fmt(e.first)} · {e.line_label}{e.region ? ` · ${e.region}` : ''} · tests {e.covers.slice(0, 3).join(', ')}
                    </Typography>
                </Box>
            ))}
            <Typography variant="body2" sx={{ mt: 1 }}>
                <Link {...linkProps(`/large-loss-monitor/?line=${filter}`)}>All {events.length} on the Large Loss Monitor →</Link>
            </Typography>
        </Card>
    );
}
