import React from 'react';
import { Box, Link, Typography } from '@mui/material';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { linkProps } from '../router';
import { HOME_INTRO } from '../lineIntros';
import { WEEKS } from '../weeks';
import { ARTICLES } from '../analysis';

// Original-writing cards that sit inside the homepage headline feed, so readers start on the news and meet the
// site's own work as they scroll. Colours match the At a glance strip.
const DOT = { largeloss: '#8b1e1e', cat: '#c0392b', cyber: '#7c5cc4', contingency: '#2e9e6a', deals: '#22b8b1', performance: '#122d42' };

const eyebrow = { display: 'block', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', fontSize: 11.5 };

export function WeekCard() {
    const w = WEEKS[0];
    if (!w) return null;
    const img = w.images && w.images[0];
    return (
        <Link {...linkProps(w.path)} underline="none" color="inherit" aria-label={`${w.h1}: read the week in review`} sx={{
            display: 'grid', gridTemplateColumns: { xs: '1fr', sm: img ? '1fr 132px' : '1fr' }, gap: 2, alignItems: 'center',
            my: 1.5, p: { xs: 2, sm: 2.25 }, borderRadius: 2, bgcolor: '#122d42', color: '#fff',
            transition: 'box-shadow 150ms, transform 150ms',
            '&:hover': { boxShadow: '0 6px 20px rgba(15,31,43,0.25)' }, '&:hover .wk-go': { gap: 1 },
            '&:focus-visible': { outline: '2px solid #22b8b1', outlineOffset: 2 },
        }}>
            <Box>
                <Typography component="span" sx={{ ...eyebrow, color: '#5fd6d0' }}>Week in review · {w.range}</Typography>
                <Typography component="h2" sx={{ mt: 0.5, fontSize: { xs: 17, sm: 19 }, fontWeight: 700, lineHeight: 1.3 }}>
                    {w.description.split(';')[0]}
                </Typography>
                <Typography sx={{ mt: 0.5, fontSize: 14, lineHeight: 1.5, color: 'rgba(255,255,255,0.78)' }}>
                    {w.description.split(';').slice(1).map((x) => x.trim()).filter(Boolean).join(' · ')}
                </Typography>
                <Box className="wk-go" sx={{ mt: 1.25, display: 'inline-flex', alignItems: 'center', gap: 0.5, fontSize: 14, fontWeight: 600, color: '#5fd6d0', transition: 'gap 150ms' }}>
                    Read the week <ArrowForwardIcon sx={{ fontSize: 16 }} />
                </Box>
            </Box>
            {img && (
                <Box component="img" src={img} alt="" loading="lazy" sx={{
                    display: { xs: 'none', sm: 'block' }, width: 132, height: 132, objectFit: 'cover', borderRadius: 1.5,
                }} />
            )}
        </Link>
    );
}

export function TrackersCard() {
    return (
        <Box component="section" aria-labelledby="what-we-track" sx={{ my: 2, p: { xs: 2, sm: 2.25 }, bgcolor: '#fff', border: '1px solid #e3e8ec', borderRadius: 2 }}>
            <Typography id="what-we-track" component="h2" sx={{ ...eyebrow, color: 'text.secondary' }}>What InsuranceWatcher tracks</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, lineHeight: 1.5 }}>{HOME_INTRO.about}</Typography>
            <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0, mt: 1.5, display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: '1fr 1fr 1fr' }, gap: 1 }}>
                {HOME_INTRO.trackers.map(([key, name, href, what]) => (
                    <Box component="li" key={href}>
                        <Link {...linkProps(href)} underline="none" color="inherit" sx={{
                            display: 'block', height: '100%', p: 1.25, borderRadius: 1.5, borderLeft: `3px solid ${DOT[key]}`, bgcolor: '#f6f8fa',
                            transition: 'background-color 150ms', '&:hover': { bgcolor: '#eef2f5' },
                            '&:focus-visible': { outline: '2px solid #22b8b1', outlineOffset: 2 },
                        }}>
                            <Typography sx={{ fontSize: 14, fontWeight: 700 }}>{name}</Typography>
                            <Typography variant="body2" color="text.secondary" sx={{ fontSize: 13, lineHeight: 1.45, mt: 0.25 }}>{what}</Typography>
                        </Link>
                    </Box>
                ))}
            </Box>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1.25, fontSize: 13 }}>
                {HOME_INTRO.weekly} <Link {...linkProps('/week/')} underline="hover">All weeks</Link> · <Link {...linkProps('/analysis/')} underline="hover">Analysis: {ARTICLES[0].h1}</Link>
            </Typography>
        </Box>
    );
}
