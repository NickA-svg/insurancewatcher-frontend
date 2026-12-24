import React from 'react';
import { Box, Link, Typography } from '@mui/material';
import { linkProps } from '../router';

const API = process.env.REACT_APP_API_KEY;
const DOT = { largeloss: '#8b1e1e', cat: '#c0392b', cyber: '#7c5cc4', contingency: '#2e9e6a', deals: '#22b8b1', suits: '#122d42' };
const day = (d) => new Date(String(d).slice(0, 10) + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
const monthYear = (d) => new Date(String(d).slice(0, 10) + 'T00:00:00').toLocaleDateString('en-GB', { month: 'short', year: 'numeric' });
const clock = (iso) => new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/London' });

// One live number from each monitor. Every tile says when its figure dates from: an estimate carries the day it was
// published (and the event's own month), counts carry their window, and the strip says when it was worked out.
// `rail`: the homepage's desktop sidebar (two tiles a row, compact); otherwise a row of five above the news.
export default function AtAGlance({ rail = false }) {
    const [data, setData] = React.useState(null);
    React.useEffect(() => {
        let cancelled = false;
        fetch(`${API}glance`).then((r) => (r.ok ? r.json() : Promise.reject())).then((d) => { if (!cancelled) setData(d); })
            .catch(() => { if (!cancelled) setData({ items: [] }); });
        return () => { cancelled = true; };
    }, []);
    const items = data ? data.items || [] : null;
    if (items && !items.length) return null;
    return (
        <Box component="section" aria-label="At a glance" sx={{ mt: rail ? 0 : 1.5, mb: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', mb: 0.75, gap: 1 }}>
                <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                    At a glance
                </Typography>
                {data && data.generated && (
                    <Typography variant="caption" color="text.secondary">
                        Updated {clock(data.generated)} UK · <Link {...linkProps('/methodology/')} color="inherit">how we count</Link>
                    </Typography>
                )}
            </Box>
            <Box className="glance-row" sx={rail ? { display: 'grid', gap: 1, gridTemplateColumns: '1fr 1fr' } : {
                display: 'grid', gap: 1.25, minHeight: 104,
                gridTemplateColumns: { xs: 'repeat(5, 72%)', sm: 'repeat(5, 40%)', md: 'repeat(5, 1fr)' },
                overflowX: { xs: 'auto', md: 'visible' }, scrollSnapType: 'x mandatory', pb: { xs: 0.5, md: 0 },
                '&::-webkit-scrollbar': { display: 'none' },
            }}>
                {(items || []).map((x, i) => (
                    <Link key={x.key} {...linkProps(x.href)} underline="none" color="inherit" sx={{
                        scrollSnapAlign: 'start', display: 'flex', flexDirection: 'column', gap: 0.25, p: rail ? 1.25 : 1.5, bgcolor: '#fff',
                        gridColumn: rail && i === 0 ? '1 / -1' : undefined,
                        border: '1px solid #e3e8ec', borderTop: `3px solid ${DOT[x.key] || '#22b8b1'}`, borderRadius: 2,
                        transition: 'box-shadow 150ms', '&:hover': { boxShadow: '0 4px 14px rgba(15,31,43,0.10)' },
                        '&:focus-visible': { outline: '2px solid #22b8b1', outlineOffset: 2 },
                    }}>
                        <Typography sx={{ fontSize: /^[$£€\d]|^[A-Z]{3} \d/.test(x.value) ? (rail ? 20 : { xs: 22, md: 24 }) : (rail ? 17 : { xs: 18, md: 19 }), fontWeight: 700, lineHeight: 1.15, letterSpacing: '-0.01em' }}>{x.value}</Typography>
                        <Typography variant="body2" sx={{ fontSize: rail ? 12.5 : 13, lineHeight: 1.3 }}>{x.label}</Typography>
                        {x.asof && (
                            <Typography variant="caption" sx={{ fontWeight: 600, color: '#0b6e69' }}>
                                {x.asof_label ? `${x.asof_label[0].toUpperCase()}${x.asof_label.slice(1)}` : 'As of'} {day(x.asof)}
                            </Typography>
                        )}
                        {x.detail && (
                            <Typography variant="caption" color="text.secondary" sx={{
                                mt: 'auto', pt: 0.5, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden',
                            }}>{x.detail}{x.event_date && !/\b(19|20)\d\d\b/.test(x.detail) ? ` (${monthYear(x.event_date)})` : ''}</Typography>
                        )}
                    </Link>
                ))}
            </Box>
        </Box>
    );
}
