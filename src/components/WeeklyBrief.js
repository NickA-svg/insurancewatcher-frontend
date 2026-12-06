import React from 'react';
import { Box, Card, Chip, Link, Stack, Typography } from '@mui/material';
import { linkProps, setPageMeta } from '../router';
import { newsDescription, newsTitle } from '../newsLabels';

// "This week" brief at the top of a line-of-business news page (API: /weekly/<tag>, app/components/get_weekly.py).
// Volume is only called busier or quieter than usual when that is statistically significant.

const API = process.env.REACT_APP_API_KEY;
const fmtDay = (d) => new Date(d + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
const pct = (lo, hi) => (lo === hi ? `${lo > 0 ? '+' : ''}${lo}%` : `${lo > 0 ? '+' : ''}${lo}% to ${hi > 0 ? '+' : ''}${hi}%`);

export default function WeeklyBrief({ tag, onTheme, hideMonitor = false, setsMeta = false }) {
    const [w, setW] = React.useState(null);
    React.useEffect(() => {
        setW(null);
        fetch(`${API}weekly/${encodeURIComponent(tag)}`).then((r) => (r.ok ? r.json() : null)).then(setW).catch(() => {});
    }, [tag]);
    // keep the browser title the same as the prerendered page's, which carries this week's figures
    React.useEffect(() => { if (setsMeta && w && w.headlines) setPageMeta(newsTitle(tag, w), newsDescription(tag, w)); }, [w, tag, setsMeta]);
    if (!w || !w.headlines) return null;
    const v = w.volume;
    const volumeText = v && v.significant
        ? `${v.direction === 'busier' ? 'busier' : 'quieter'} than usual (${v.ratio.toFixed(1)}× the 12-week average of ${Math.round(w.weekly_avg)} a week)`
        : `about the usual level (12-week average: ${Math.round(w.weekly_avg)} a week)`;

    return (
        <Card sx={{ p: { xs: 2, sm: 2.5 }, mb: 2 }}>
            <Typography component="h2" variant="subtitle1" sx={{ fontWeight: 600 }}>This week in {tag.toLowerCase() === 'm&a' ? 'insurance M&A' : tag.toLowerCase()}</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1.25 }}>
                {fmtDay(w.from)} – {fmtDay(w.to)}: <b style={{ color: '#14212b' }}>{w.headlines} headlines</b>, {volumeText}.
                {w.themes.length > 0 && <> Rising in coverage: {w.themes.map((t) => t.label).join(', ')}.</>}
            </Typography>
            {w.themes.length > 0 && (
                <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap sx={{ mb: 1.25 }}>
                    {w.themes.map((t) => (
                        <Chip key={t.term} size="small" variant="outlined" label={`${t.label} · ${t.count}`}
                            onClick={onTheme ? () => onTheme(t.label) : undefined} />
                    ))}
                </Stack>
            )}
            {w.rate_signals.length > 0 && (
                <Box sx={{ mb: 1.25 }}>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>Rate signals</Typography>
                    {w.rate_signals.map((r) => (
                        <Typography key={r.link} variant="body2" sx={{ py: 0.2 }}>
                            <b style={{ color: r.high < 0 ? '#b45309' : '#14532d' }}>{pct(r.low, r.high)}</b>{r.source ? ` · ${r.source}` : ''} · <Link href={r.link} target="_blank" rel="noopener noreferrer" underline="hover" color="inherit">{r.title}</Link>
                        </Typography>
                    ))}
                </Box>
            )}
            <Typography variant="body2" sx={{ fontWeight: 600 }}>Stories to read</Typography>
            {w.stories.map((s) => (
                <Typography key={s.link} variant="body2" sx={{ py: 0.25 }}>
                    <Link href={s.link} target="_blank" rel="noopener noreferrer" underline="hover" color="inherit">{s.title}</Link>
                    <Typography component="span" variant="caption" color="text.secondary"> · {s.host} · {fmtDay(s.date)}</Typography>
                </Typography>
            ))}
            {w.monitor && !hideMonitor && (
                <Typography variant="body2" sx={{ mt: 1.25 }}>
                    Go deeper: <Link {...linkProps(w.monitor.url)} underline="hover">{w.monitor.label} →</Link>
                </Typography>
            )}
            <Typography variant="caption" color="text.secondary" component="div" sx={{ mt: 1 }}>
                Compiled from this week's headlines across market publications; themes are words appearing far more often than in the previous 12 weeks. Every story links to its publisher.
            </Typography>
        </Card>
    );
}
