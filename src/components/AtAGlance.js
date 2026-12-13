import React from 'react';
import { Box, Link, Typography } from '@mui/material';
import { linkProps } from '../router';

const API = process.env.REACT_APP_API_KEY;
const DOT = { largeloss: '#8b1e1e', cat: '#c0392b', cyber: '#7c5cc4', contingency: '#2e9e6a', deals: '#22b8b1', suits: '#122d42' };

// One live number from each of five monitors, above the news on the homepage: shows what only this site tracks.
export default function AtAGlance() {
    const [items, setItems] = React.useState(null);
    React.useEffect(() => {
        let cancelled = false;
        fetch(`${API}glance`).then((r) => (r.ok ? r.json() : Promise.reject())).then((d) => { if (!cancelled) setItems(d.items || []); })
            .catch(() => { if (!cancelled) setItems([]); });
        return () => { cancelled = true; };
    }, []);
    if (items && !items.length) return null;
    return (
        <Box component="section" aria-label="At a glance" sx={{ mt: 1.5, mb: 2 }}>
            <Typography variant="caption" sx={{ display: 'block', fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: '0.06em', mb: 0.75 }}>
                At a glance
            </Typography>
            <Box className="glance-row" sx={{
                display: 'grid', gap: 1.25, minHeight: 104,
                gridTemplateColumns: { xs: 'repeat(5, 72%)', sm: 'repeat(5, 40%)', md: 'repeat(5, 1fr)' },
                overflowX: { xs: 'auto', md: 'visible' }, scrollSnapType: 'x mandatory', pb: { xs: 0.5, md: 0 },
                '&::-webkit-scrollbar': { display: 'none' },
            }}>
                {(items || []).map((x) => (
                    <Link key={x.key} {...linkProps(x.href)} underline="none" color="inherit" sx={{
                        scrollSnapAlign: 'start', display: 'flex', flexDirection: 'column', gap: 0.25, p: 1.5, bgcolor: '#fff',
                        border: '1px solid #e3e8ec', borderTop: `3px solid ${DOT[x.key] || '#22b8b1'}`, borderRadius: 2,
                        transition: 'box-shadow 150ms', '&:hover': { boxShadow: '0 4px 14px rgba(15,31,43,0.10)' },
                        '&:focus-visible': { outline: '2px solid #22b8b1', outlineOffset: 2 },
                    }}>
                        <Typography sx={{ fontSize: { xs: 22, md: 24 }, fontWeight: 700, lineHeight: 1.15, letterSpacing: '-0.01em' }}>{x.value}</Typography>
                        <Typography variant="body2" sx={{ fontSize: 13, lineHeight: 1.3 }}>{x.label}</Typography>
                        {x.detail && (
                            <Typography variant="caption" color="text.secondary" sx={{
                                mt: 'auto', pt: 0.5, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden',
                            }}>{x.detail}</Typography>
                        )}
                    </Link>
                ))}
            </Box>
        </Box>
    );
}
