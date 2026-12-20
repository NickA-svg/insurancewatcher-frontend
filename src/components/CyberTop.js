import React from 'react';
import { Box, Card, Link, Stack, Typography } from '@mui/material';
import { SparkLineChart } from '@mui/x-charts/SparkLineChart';
import { UpdatedTag } from './EventDates';

// The top of the Cyber Monitor: what changed since you were last here, the headline numbers with their trend, the
// latest incidents as cards, and the systemic categories as a grid you open one at a time. Pictures first; the
// explanations are one tap away instead of all on screen at once.

export const KIND_COLOR = { ransomware: '#c2410c', 'data breach': '#7c5cc4', outage: '#3b6fa8', 'supply chain': '#b4661f', attack: '#64748b' };
const fmtDay = (d) => new Date(String(d).slice(0, 10) + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
const KEY = 'iw-cyber-last-visit';

// The previous visit, remembered in this browser only. Held for the session so a refresh doesn't clear the "new" marks.
export function usePreviousVisit() {
    return React.useMemo(() => {
        try {
            let prev = window.sessionStorage.getItem(KEY);
            if (prev === null) {
                prev = window.localStorage.getItem(KEY) || '';
                window.sessionStorage.setItem(KEY, prev);
                window.localStorage.setItem(KEY, new Date().toISOString());
            }
            return prev ? new Date(prev) : null;
        } catch (e) {
            return null;  // storage blocked: no "since your last visit"
        }
    }, []);
}

export const isNewSince = (prev, date) => !!prev && new Date(String(date).slice(0, 10) + 'T23:59:59') > prev;

export function SinceLastVisit({ prev, events, onOpen }) {
    if (!prev) return null;
    const fresh = events.filter((e) => isNewSince(prev, e.start_date));
    const days = Math.max(0, Math.round((Date.now() - prev.getTime()) / 864e5));
    const cap = typeof window !== 'undefined' && window.innerWidth < 600 ? 4 : 8;
    const when = days === 0 ? 'earlier today' : days === 1 ? 'yesterday' : `${days} days ago`;
    return (
        <Box sx={{ mb: 2, px: 2, py: 1.25, borderRadius: 2, bgcolor: fresh.length ? '#fff7ed' : '#f3f6f8', border: '1px solid', borderColor: fresh.length ? '#fbd9b4' : '#e3e8ec' }}>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
                {fresh.length
                    ? `${fresh.length} new cyber event${fresh.length === 1 ? '' : 's'} since your last visit (${when})`
                    : `Nothing new since your last visit (${when})`}
            </Typography>
            {fresh.length > 0 && (
                <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap sx={{ mt: 0.75 }}>
                    {fresh.slice(0, cap).map((e) => (
                        <Box key={e.slug} component="button" onClick={() => onOpen(e.slug)} sx={{
                            border: 0, cursor: 'pointer', font: 'inherit', fontSize: 13, px: 1, py: 0.25, borderRadius: 10, bgcolor: '#fff',
                            boxShadow: 'inset 0 0 0 1px #f3c99a', '&:hover': { bgcolor: '#fff1e2' } }}>
                            {e.label.replace(/ (cyber attack|data breach|ransomware attack|outage)$/i, '')}
                        </Box>
                    ))}
                    {fresh.length > cap && <Typography variant="caption" color="text.secondary" sx={{ alignSelf: 'center' }}>+{fresh.length - cap} more</Typography>}
                </Stack>
            )}
        </Box>
    );
}

export function KpiTile({ value, label, sub, delta, spark, color = '#3b6fa8', href }) {
    const up = delta > 0;
    return (
        <Card component={href ? 'a' : 'div'} href={href} sx={{ p: { xs: 1.25, sm: 1.75 }, minWidth: 0, textDecoration: 'none', color: 'inherit', display: 'block',
            transition: 'box-shadow 150ms', '&:hover': href ? { boxShadow: '0 4px 14px rgba(15,31,43,0.12)' } : {} }}>
            <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ xs: 'stretch', sm: 'flex-start' }} spacing={{ xs: 0.5, sm: 1 }}>
                <Box sx={{ minWidth: 0 }}>
                    <Stack direction="row" spacing={0.75} alignItems="baseline" flexWrap="wrap">
                        <Typography sx={{ fontSize: { xs: '1.4rem', sm: '1.75rem' }, fontWeight: 700, lineHeight: 1.1, color }}>{value}</Typography>
                        {delta != null && delta !== 0 && (
                            <Typography component="span" sx={{ fontSize: 12.5, fontWeight: 700, color: up ? '#b45309' : '#2f6f4f' }}>
                                {up ? '▲' : '▼'} {Math.abs(delta)}%
                            </Typography>
                        )}
                    </Stack>
                    <Typography variant="body2" sx={{ fontWeight: 600, mt: 0.25, lineHeight: 1.25, fontSize: { xs: 12.5, sm: 14 } }}>{label}</Typography>
                    {sub && <Typography variant="caption" color="text.secondary" component="div" sx={{ lineHeight: 1.35, display: { xs: 'none', sm: 'block' } }}>{sub}</Typography>}
                </Box>
                {spark && spark.length > 2 && (
                    <Box sx={{ width: { xs: '100%', sm: 84 }, height: { xs: 28, sm: 40 }, flexShrink: 0 }} aria-hidden>
                        <SparkLineChart data={spark} height={36} colors={[color]} curve="natural" area margin={{ top: 4, bottom: 2, left: 2, right: 2 }} />
                    </Box>
                )}
            </Stack>
        </Card>
    );
}

export function KpiRow({ children }) {
    const n = React.Children.toArray(children).filter(Boolean).length;
    return (
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: `repeat(${Math.min(n, 3)}, 1fr)`, md: `repeat(${n}, 1fr)` }, gap: { xs: 1, sm: 1.25 }, mb: 2 }}>
            {children}
        </Box>
    );
}

export function IncidentCards({ events, prev, onOpen }) {
    if (!events.length) return null;
    return (
        <Box sx={{ mb: 2 }}>
            <Stack direction="row" justifyContent="space-between" alignItems="baseline" sx={{ mb: 1 }}>
                <Typography component="h2" variant="subtitle1" sx={{ fontWeight: 600 }}>Latest incidents</Typography>
                <Link href="#cyber-loss-events" underline="hover" sx={{ fontSize: 14 }}>All cyber events ↓</Link>
            </Stack>
            <Box sx={{ display: 'grid', gridAutoFlow: { xs: 'column', md: 'row' }, gridAutoColumns: { xs: '72%', sm: '40%' },
                gridTemplateColumns: { md: 'repeat(4, 1fr)' }, gap: 1.25, overflowX: { xs: 'auto', md: 'visible' }, pb: { xs: 0.5, md: 0 },
                scrollSnapType: { xs: 'x mandatory', md: 'none' } }}>
                {events.slice(0, 8).map((e) => {
                    const c = KIND_COLOR[e.kind] || '#64748b';
                    const isNew = isNewSince(prev, e.start_date);
                    return (
                        <Box key={e.slug} component="button" onClick={() => onOpen(e.slug)} sx={{
                            textAlign: 'left', font: 'inherit', cursor: 'pointer', border: '1px solid #e3e8ec', borderTop: `3px solid ${c}`,
                            borderRadius: 2, bgcolor: '#fff', p: 1.5, scrollSnapAlign: 'start', minWidth: 0,
                            transition: 'box-shadow 150ms', '&:hover': { boxShadow: '0 4px 14px rgba(15,31,43,0.12)' } }}>
                            <Stack direction="row" spacing={0.75} alignItems="center" sx={{ mb: 0.5 }}>
                                <Typography component="span" sx={{ fontSize: 11, fontWeight: 700, letterSpacing: '.05em', textTransform: 'uppercase', color: c }}>{e.kind}</Typography>
                                {isNew && <Box component="span" sx={{ fontSize: 10.5, fontWeight: 700, color: '#fff', bgcolor: '#d9822b', px: 0.6, borderRadius: 1 }}>NEW</Box>}
                                {e.developing && <Box component="span" sx={{ fontSize: 10.5, fontWeight: 700, color: '#8a4b0f', bgcolor: '#fdf0e1', px: 0.6, borderRadius: 1 }}>DEVELOPING</Box>}
                            </Stack>
                            <Typography sx={{ fontWeight: 700, fontSize: 15, lineHeight: 1.3, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                                {e.label.replace(/ (cyber attack|data breach|ransomware attack|outage)$/i, '')}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                                {fmtDay(e.start_date)} · {e.article_count} report{e.article_count === 1 ? '' : 's'}<UpdatedTag first={e.start_date} last={e.last_update} />
                            </Typography>
                        </Box>
                    );
                })}
            </Box>
        </Box>
    );
}

// heat shade for a count, relative to the busiest category
const shade = (n, max) => {
    const a = max ? 0.08 + 0.5 * (n / max) : 0.08;
    return `rgba(194, 65, 12, ${a.toFixed(2)})`;
};

export function SystemicGrid({ systemic, fmtDate }) {
    const max = Math.max(1, ...systemic.map((s) => s.n90));
    const [sel, setSel] = React.useState(() => (systemic.length ? [...systemic].sort((a, b) => b.n90 - a.n90)[0].key : null));
    const cur = systemic.find((s) => s.key === sel);
    return (
        <Card id="systemic-watch" sx={{ p: { xs: 2, sm: 2.5 }, mb: 2 }}>
            <Stack direction="row" justifyContent="space-between" alignItems="baseline" spacing={1} flexWrap="wrap" useFlexGap>
                <Typography component="h2" variant="subtitle1" sx={{ fontWeight: 600 }}>Where one flaw could hit many insureds</Typography>
                <Typography variant="caption" color="text.secondary">Newly exploited flaws, last 90 days · darker = more</Typography>
            </Stack>
            <Box role="tablist" aria-label="Systemic categories" sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(4, 1fr)' }, gap: 1, mt: 1.25 }}>
                {systemic.map((s) => {
                    const on = s.key === sel;
                    return (
                        <Box key={s.key} component="button" role="tab" aria-selected={on} onClick={() => setSel(s.key)} sx={{
                            textAlign: 'left', font: 'inherit', cursor: 'pointer', border: 0, borderRadius: 1.5, p: 1.25, minHeight: 82,
                            bgcolor: shade(s.n90, max), boxShadow: on ? 'inset 0 0 0 2px #14212b' : 'none', color: '#14212b',
                            display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                            <Typography sx={{ fontSize: 12.5, fontWeight: 600, lineHeight: 1.25 }}>{s.label}</Typography>
                            <Stack direction="row" alignItems="baseline" spacing={0.75}>
                                <Typography sx={{ fontSize: '1.5rem', fontWeight: 700, lineHeight: 1 }}>{s.n90}</Typography>
                                {s.ransom365 > 0 && <Typography sx={{ fontSize: 11.5, fontWeight: 600, color: '#9a3412' }} title="used by ransomware, last 12 months">{s.ransom365} ransomware</Typography>}
                            </Stack>
                        </Box>
                    );
                })}
            </Box>
            {cur && (
                <Box role="tabpanel" sx={{ mt: 1.5, p: 1.5, bgcolor: '#f7f9fb', borderRadius: 1.5 }}>
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>{cur.label}</Typography>
                    <Typography variant="body2" sx={{ mt: 0.25 }}>{cur.note}</Typography>
                    <Typography variant="caption" color="text.secondary" component="div" sx={{ mt: 0.5 }}>
                        {cur.n90} added in 90 days · {cur.n365} in 12 months{cur.ransom365 ? ` · ${cur.ransom365} used by ransomware` : ''}. Latest:
                    </Typography>
                    {cur.latest.slice(0, 3).map((v) => (
                        <Typography key={v.cve} variant="caption" component="div" sx={{ lineHeight: 1.6 }}>
                            <Link href={`https://nvd.nist.gov/vuln/detail/${v.cve}`} target="_blank" rel="noopener noreferrer" underline="hover" color="inherit">
                                {v.product.toLowerCase().startsWith(v.vendor.toLowerCase()) ? v.product : `${v.vendor} ${v.product}`}
                            </Link>
                            <Typography component="span" variant="caption" color="text.secondary"> · {fmtDate(v.date)}</Typography>
                            {v.ransomware && <Typography component="span" variant="caption" sx={{ color: '#c2410c', fontWeight: 600 }}> · ransomware</Typography>}
                        </Typography>
                    ))}
                </Box>
            )}
            <Typography variant="caption" color="text.secondary" component="div" sx={{ mt: 1 }}>
                Vulnerabilities CISA added to its known-exploited list, grouped by how far one flaw could spread across a portfolio.
            </Typography>
        </Card>
    );
}

// "What the data says", led by each finding's number
export function Findings({ insights }) {
    if (!insights || !insights.length) return null;
    return (
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 1.25, mb: 2 }}>
            {insights.map((s) => {
                const m = s.match(/\d[\d,.]*%?/);
                const text = m && m.index === 0 ? s.slice(m[0].length).trim() : s;
                return (
                    <Card key={s} sx={{ p: 1.75, display: 'flex', gap: 1.5, alignItems: 'flex-start' }}>
                        {m && <Typography sx={{ fontSize: '1.6rem', fontWeight: 700, lineHeight: 1, color: '#22867f', minWidth: 52 }}>{m[0]}</Typography>}
                        <Typography variant="body2" sx={{ lineHeight: 1.45 }}>{text}</Typography>
                    </Card>
                );
            })}
        </Box>
    );
}
