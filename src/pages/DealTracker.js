import React from 'react';
import { Alert, Box, Button, Card, Chip, CircularProgress, InputAdornment, Link, OutlinedInput, Stack, Typography, useMediaQuery } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import { BarChart } from '@mui/x-charts/BarChart';
import { linkProps, setPageMeta } from '../router';
import FollowButton from '../components/FollowButton';
import "../assets/app.css"
import { ThisWeek, UpdatedNote } from '../components/MonitorBits';
import { KpiTile } from '../components/CyberTop';
import { SinceStrip, TileRow, usePreviousVisit } from '../components/Revisit';

const API = process.env.REACT_APP_API_KEY;
const BAR = '#3b6fa8';
const MUTED = '#b9c7d6';
const BASE = '/insurance-m-and-a/';
const SEGMENTS = ['Broker', 'MGA / MGU', 'Insurer', 'Reinsurance', 'Run-off', 'Life & health', 'Insurtech & services'];
const STATUS_STYLE = {
    completed: { bgcolor: '#e6f4ec', color: '#1d6b40' }, agreed: { bgcolor: '#fff4e5', color: '#8a5300' },
    announced: { bgcolor: '#eef2f6', color: '#41525e' }, stake: { bgcolor: '#f1ecfa', color: '#5b3f99' }, merger: { bgcolor: '#e8f1fb', color: '#24548a' }, terminated: { bgcolor: '#fdecec', color: '#9b2c2c' },
};
const fmtDate = (d) => (d ? new Date(String(d).slice(0, 10) + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '');
const sym = (c) => ({ USD: '$', EUR: '€', GBP: '£' }[c] || (c ? c + ' ' : ''));
const money = (v, c) => (v == null ? '' : v >= 1e9 ? `${sym(c)}${(v / 1e9).toFixed(1).replace(/\.0$/, '')}bn` : `${sym(c)}${Math.round(v / 1e6)}m`);
const pFmt = (p) => (p < 0.001 ? 'p < 0.001' : `p = ${p.toFixed(p < 0.01 ? 3 : 2)}`);
const monthYr = (d) => (d ? new Date(String(d).slice(0, 10) + 'T00:00:00').toLocaleDateString('en-GB', { month: 'short', year: 'numeric' }) : '');
// Deals in play: talks, approaches and sale processes reported but not agreed (API: dealmonitor/radar.py)
const PLAY_STYLE = {
    'In talks': { bgcolor: '#fff4e5', color: '#8a5300' }, 'Approach or bid': { bgcolor: '#f1ecfa', color: '#5b3f99' },
    'Sale process': { bgcolor: '#e8f1fb', color: '#24548a' }, 'Talks ended': { bgcolor: '#eef2f6', color: '#41525e' },
    'Deal agreed': { bgcolor: '#e6f4ec', color: '#1d6b40' },
};
function InPlay({ items }) {
    const [all, setAll] = React.useState(false);
    if (!items || !items.length) return null;
    const shown = all ? items : items.slice(0, 6);
    return (
        <Card id="in-play" sx={{ p: { xs: 2, sm: 2.5 }, mb: 2, borderTop: '3px solid #f0a35b' }}>
            <Stack direction="row" justifyContent="space-between" alignItems="baseline" spacing={1}>
                <Typography component="h2" variant="subtitle1" sx={{ fontWeight: 600 }}>Deals in play</Typography>
                <Typography variant="caption" color="text.secondary">{items.length} compan{items.length === 1 ? 'y' : 'ies'}, last 6 months</Typography>
            </Stack>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                Talks, approaches and sale processes reported in the press but not agreed. Not confirmed deals: each links to its reports.
            </Typography>
            {shown.map((x) => {
                const a = x.articles[0];
                return (
                    <Box key={x.slug} sx={{ py: 1.1, borderTop: '1px solid #eef2f4' }}>
                        <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                            <Typography sx={{ fontWeight: 600 }}>{x.company}</Typography>
                            {x.counterparties.length > 0 && (
                                <Typography variant="body2" color="text.secondary">
                                    {x.label === 'Talks ended' ? 'with' : x.label === 'Sale process' ? 'owner' : 'interest from'} {x.counterparties.join(', ')}
                                </Typography>
                            )}
                            {x.agreed
                                ? <Chip size="small" label={`Agreed: ${x.agreed.acquirer} →`} component="a" clickable href={x.agreed.link} target="_blank" rel="noopener noreferrer" sx={PLAY_STYLE['Deal agreed']} />
                                : <Chip size="small" label={x.label} sx={PLAY_STYLE[x.label] || {}} />}
                            {x.only_sourced && <Chip size="small" variant="outlined" label="Sources only" title="Every report cites unnamed sources" sx={{ bgcolor: '#fff' }} />}
                        </Stack>
                        <Typography variant="body2" sx={{ mt: 0.25 }}>
                            <Link href={a.link} target="_blank" rel="noopener noreferrer" underline="hover" color="inherit">{a.title}</Link>
                            <Typography component="span" variant="caption" color="text.secondary">
                                {' '}· {host(a.link)} · {fmtDate(a.published)}{x.n_reports > 1 ? ` · ${x.n_reports} reports since ${fmtDate(x.first_seen)}` : ''}
                            </Typography>
                        </Typography>
                    </Box>
                );
            })}
            {items.length > 6 && (
                <Button size="small" onClick={() => setAll(!all)} sx={{ mt: 0.5, textTransform: 'none' }}>{all ? 'Show fewer' : `Show all ${items.length}`}</Button>
            )}
        </Card>
    );
}

// Same wording as scripts/prerender.mjs, so the title doesn't change once the app loads.
export const buyerTitle = (a) => (a.last12 > 0
    ? `${a.acquirer} acquisitions: ${a.last12} deal${a.last12 === 1 ? '' : 's'} in the last 12 months, latest ${monthYr(a.latest)}`
    : `${a.acquirer} acquisitions: ${a.total} insurance deals, latest ${monthYr(a.latest)}`) + ' · InsuranceWatcher';
export const buyerDescription = (a, c) => {
    const d = a.deals[0];
    const extra = c ? [c.news_count ? `${c.news_count} headline${c.news_count === 1 ? '' : 's'} from the last 12 months` : null, c.cyber.length ? 'cyber events' : null,
        c.cases.length ? 'securities lawsuits' : null, c.results.length ? 'reported results' : null].filter(Boolean) : [];
    return `Latest deal: ${d.target}, ${fmtDate(d.first_seen)}. ${a.total} insurance deals by ${a.acquirer} tracked since ${String(a.first).slice(0, 4)}`
        + (extra.length ? `, plus ${extra.join(', ').replace(/, ([^,]*)$/, ' and $1')}` : '') + ', each linked to its source.';
};
const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return ''; } };

function Stat({ value, label }) {
    return (
        <Box sx={{ minWidth: 120 }}>
            <Typography sx={{ fontSize: '1.6rem', fontWeight: 700, lineHeight: 1.1 }}>{value}</Typography>
            <Typography variant="caption" color="text.secondary">{label}</Typography>
        </Box>
    );
}

function Share({ rows, labelKey, total, onPick, picked }) {
    return (
        <Box>
            {rows.map((r) => {
                const lab = r[labelKey];
                const pct = Math.round((100 * r.deals) / total);
                return (
                    <Box key={lab} onClick={onPick ? () => onPick(lab) : undefined} role={onPick ? 'button' : undefined} tabIndex={onPick ? 0 : undefined}
                        onKeyDown={onPick ? (e) => { if (e.key === 'Enter') onPick(lab); } : undefined}
                        sx={{ display: 'flex', alignItems: 'center', gap: 1, py: 0.4, cursor: onPick ? 'pointer' : 'default', borderRadius: 1,
                            bgcolor: picked === lab ? '#eef5fb' : 'transparent', '&:hover': onPick ? { bgcolor: '#f3f7fa' } : {} }}>
                        <Typography variant="body2" sx={{ width: { xs: 120, sm: 150 }, flexShrink: 0, color: lab === 'Not stated' ? 'text.secondary' : 'text.primary' }}>{lab}</Typography>
                        <Box sx={{ flexGrow: 1, height: 8, bgcolor: '#eef2f5', borderRadius: 4, overflow: 'hidden' }}>
                            <Box sx={{ width: `${pct}%`, height: '100%', bgcolor: lab === 'Not stated' ? MUTED : BAR, borderRadius: 4 }} />
                        </Box>
                        <Typography variant="body2" color="text.secondary" sx={{ width: 84, textAlign: 'right', flexShrink: 0, whiteSpace: 'nowrap' }}>{r.deals} · {pct}%</Typography>
                    </Box>
                );
            })}
        </Box>
    );
}

function DealRow({ d, labels, showBuyer = true }) {
    return (
        <Box sx={{ py: 1.25, borderBottom: '1px solid #eef2f4' }}>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={{ xs: 0.5, sm: 2 }} alignItems={{ sm: 'baseline' }}>
                <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                    <Typography sx={{ fontWeight: 600 }}>
                        {showBuyer && <><Link {...linkProps(`${BASE}${d.acquirer_slug}/`)} underline="hover" color="inherit">{d.acquirer}</Link>
                            <Typography component="span" color="text.secondary" sx={{ fontWeight: 400 }}> acquires </Typography></>}
                        {d.target}
                        {d.value ? <Typography component="span" sx={{ fontWeight: 600, color: '#24548a' }}> · {money(d.value, d.currency)}</Typography> : null}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        {fmtDate(d.first_seen)}
                        {d.segment ? ` · ${d.segment}${d.segment_inferred ? '*' : ''}` : ''}
                        {d.country ? ` · ${d.country}` : ''}
                        {d.seller ? ` · from ${d.seller}` : ''}
                        {d.status === 'completed' && d.completed_on && d.completed_on !== d.first_seen ? ` · completed ${fmtDate(d.completed_on)}` : ''}
                    </Typography>
                    <Typography variant="body2" sx={{ mt: 0.25 }}>
                        <Link href={d.latest_link} target="_blank" rel="noopener noreferrer" underline="hover" color="inherit" sx={{ fontSize: 13.5 }}>{d.latest_title}</Link>
                        <Typography component="span" variant="caption" color="text.secondary"> · {host(d.latest_link)}{d.n_articles > 1 ? ` · ${d.n_articles} reports` : ''}</Typography>
                    </Typography>
                </Box>
                <Chip size="small" label={labels[d.status] || d.status} sx={{ flexShrink: 0, alignSelf: { xs: 'flex-start', sm: 'center' }, ...(STATUS_STYLE[d.status] || {}) }} />
            </Stack>
        </Box>
    );
}

function Pace({ pace }) {
    const isMobile = useMediaQuery('(max-width:600px)');
    const s = pace.series;
    const tr = pace.trend;
    let finding;
    if (tr && tr.significant) {
        finding = <><b>Dealmaking has {tr.pct_per_quarter < 0 ? 'slowed' : 'picked up'}</b>: about {Math.abs(tr.pct_per_quarter)}% a quarter over {tr.from}–{tr.to} (95% CI {tr.ci[0]}% to {tr.ci[1]}%, {pFmt(tr.p)}), measured on the sources we've read throughout.</>;
    } else if (tr) {
        finding = <><b>No significant change in the pace of dealmaking</b> over {tr.from}–{tr.to} ({pFmt(tr.p)}), measured on the sources we've read throughout.</>;
    } else {
        finding = <>The pace isn't tested yet: a fair test needs several sources we've read in every quarter of the last three years, and our coverage has grown since.</>;
    }
    return (
        <Box sx={{ mt: 2 }}>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>Deals first reported each quarter</Typography>
            <Box sx={{ height: isMobile ? 160 : 190 }}>
                <BarChart
                    xAxis={[{ scaleType: 'band', data: s.map((q) => q.quarter.replace(' ', '\n')), tickLabelStyle: { fontSize: 12, fill: '#4b5a66' } }]}
                    yAxis={[{ tickNumber: 3, tickLabelStyle: { fontSize: 12, fill: '#4b5a66' } }]}
                    series={[false, true].map((partial) => ({
                        stack: 'q', color: partial ? MUTED : BAR, label: partial ? 'Quarter so far' : 'Deals',
                        data: s.map((q) => (q.partial === partial ? q.deals : null)),
                        valueFormatter: (v) => (v == null ? '' : `${v} deals`),
                    }))}
                    slotProps={{ legend: { hidden: true } }}
                    margin={{ left: 36, right: 8, top: 10, bottom: 34 }}
                />
            </Box>
            <Typography variant="body2" sx={{ mt: 0.5 }}>{finding}</Typography>
            <Typography variant="caption" color="text.secondary" component="div" sx={{ mt: 0.5 }}>
                Counts reflect the sources we read, which have grown over time; the lighter bar is the quarter so far.
            </Typography>
        </Box>
    );
}

function AllDeals({ labels, initialQ = '' }) {
    const [q, setQ] = React.useState(initialQ);
    const [debounced, setDebounced] = React.useState(initialQ);
    const [segment, setSegment] = React.useState('');
    const [status, setStatus] = React.useState('');
    const [data, setData] = React.useState(null);
    const [more, setMore] = React.useState(false);
    const [error, setError] = React.useState(false);
    React.useEffect(() => { const t = setTimeout(() => setDebounced(q), 300); return () => clearTimeout(t); }, [q]);
    const load = React.useCallback((offset) => {
        const params = new URLSearchParams({ limit: '40', offset: String(offset) });
        if (debounced) params.set('q', debounced);
        if (segment) params.set('segment', segment);
        if (status) params.set('status', status);
        return fetch(`${API}deals/search?${params}`).then((r) => (r.ok ? r.json() : Promise.reject()));
    }, [debounced, segment, status]);
    React.useEffect(() => {
        let cancelled = false;
        setError(false);
        load(0).then((d) => { if (!cancelled) setData(d); }).catch(() => !cancelled && setError(true));
        return () => { cancelled = true; };
    }, [load]);
    const loadMore = () => {
        setMore(true);
        load(data.deals.length).then((d) => setData((p) => ({ ...p, deals: [...p.deals, ...d.deals] }))).catch(() => setError(true)).finally(() => setMore(false));
    };
    return (
        <Card id="latest-deals" sx={{ p: { xs: 2, sm: 2.5 }, mb: 2 }}>
            <Typography component="h2" variant="subtitle1" sx={{ fontWeight: 600 }}>Latest deals</Typography>
            <Typography variant="caption" color="text.secondary" component="div" sx={{ mb: 1 }}>Newest first; search or filter every deal tracked since 2017</Typography>
            <OutlinedInput fullWidth size="small" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search buyer, target or seller…"
                inputProps={{ 'aria-label': 'Search deals' }} sx={{ bgcolor: '#fff', mb: 1 }}
                startAdornment={<InputAdornment position="start"><SearchIcon sx={{ color: 'text.secondary' }} /></InputAdornment>} />
            <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap sx={{ mb: 1 }}>
                {['', ...SEGMENTS].map((s) => (
                    <Chip key={s || 'all'} size="small" label={s || 'All segments'} onClick={() => setSegment(s)}
                        color={segment === s ? 'secondary' : 'default'} variant={segment === s ? 'filled' : 'outlined'} />
                ))}
            </Stack>
            <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap sx={{ mb: 1 }}>
                {[['', 'Any stage'], ['agreed', 'Pending completion'], ['completed', 'Completed'], ['stake', 'Stakes'], ['merger', 'Mergers'], ['terminated', 'Called off']].map(([k, lab]) => (
                    <Chip key={k || 'any'} size="small" label={lab} onClick={() => setStatus(k)}
                        color={status === k ? 'secondary' : 'default'} variant={status === k ? 'filled' : 'outlined'} />
                ))}
            </Stack>
            {error ? <Alert severity="warning">Deals couldn't load. Please try again shortly.</Alert>
                : data === null ? <div className="loader-div"><CircularProgress color="secondary" /></div>
                : data.deals.length === 0 ? <Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>No deals match.</Typography>
                : <>
                    <Typography variant="caption" color="text.secondary">{data.total.toLocaleString()} deals</Typography>
                    {data.deals.map((d) => <DealRow key={d.deal_id} d={d} labels={labels} />)}
                    {data.deals.length < data.total && (
                        <Box sx={{ textAlign: 'center', mt: 1.5 }}>
                            <Button variant="outlined" size="small" onClick={loadMore} disabled={more}>{more ? 'Loading…' : 'Show more'}</Button>
                        </Box>
                    )}
                </>}
        </Card>
    );
}

function Overview() {
    const [data, setData] = React.useState(null);
    const [error, setError] = React.useState(false);
    const prev = usePreviousVisit('deals');
    React.useEffect(() => {
        setPageMeta('Insurance M&A tracker: broker, MGA and insurer deals · InsuranceWatcher',
            'Every insurance M&A deal we can find in the news: who is buying brokers, MGAs and insurers, the most active acquirers, deal prices where published, and whether the pace is changing.');
        fetch(`${API}deals`).then((r) => (r.ok ? r.json() : Promise.reject())).then(setData).catch(() => setError(true));
    }, []);
    if (error) return <Alert severity="warning">The deal tracker couldn't load. Please try again shortly.</Alert>;
    if (!data) return <div className="loader-div"><CircularProgress color="secondary" /></div>;
    const l = data.last12;
    const top = data.top_acquirers;
    const maxTop = top.length ? top[0].deals : 1;
    const week = (data.deals || []).filter((x) => Date.now() - new Date(String(x.first_seen).slice(0, 10) + 'T12:00:00').getTime() <= 7 * 864e5);
    const yoy = data.pace && data.pace.yoy;
    const quarters = ((data.pace && data.pace.series) || []).filter((q) => !q.partial).slice(-8).map((q) => q.deals);
    return (
        <>
            <SinceStrip prev={prev} noun="deal"
                items={(data.deals || []).map((x) => ({ key: x.deal_id, date: x.first_seen, label: `${x.acquirer} → ${x.target}`,
                    href: x.acquirer_slug ? `/insurance-m-and-a/${x.acquirer_slug}/` : x.latest_link, external: !x.acquirer_slug }))} />
            <TileRow>
                <KpiTile value={week.length} label="Deals this week" sub="First reported, last 7 days" color="#3b6fa8" href="#latest-deals" />
                <KpiTile value={l.deals} label="Deals, last 12 months" sub={`${l.buyers} buyers; by quarter`} spark={quarters} color="#24548a" />
                <KpiTile value={(data.in_play || []).length} label="Deals in play" sub="Talks and sale processes" color="#b4661f" href="#in-play" />
                {yoy && yoy.significant
                    ? <KpiTile value={`${yoy.ratio < 1 ? '−' : '+'}${Math.round(Math.abs(1 - yoy.ratio) * 100)}%`} label="Pace vs a year earlier" sub={`${yoy.recent} vs ${yoy.earlier}`} color={yoy.ratio < 1 ? '#2f6f4f' : '#b45309'} />
                    : <KpiTile value={l.with_price} label="With a published price" sub="Last 12 months" color="#5b6b78" />}
            </TileRow>
            <ThisWeek title="Deals reported this week" anchor="latest-deals" anchorLabel="All deals"
                items={(data.deals || []).map((x) => ({ date: x.first_seen, label: `${x.acquirer} → ${x.target}`,
                    href: x.acquirer_slug ? `/insurance-m-and-a/${x.acquirer_slug}/` : x.latest_link, external: !x.acquirer_slug,
                    meta: [x.segment, x.country, x.status && x.status !== 'announced' ? x.status : null].filter(Boolean).join(' · ') }))} />
            <InPlay items={data.in_play} />
            <Card sx={{ p: { xs: 2, sm: 2.5 }, mb: 2 }}>
                <Typography component="h2" variant="subtitle1" sx={{ fontWeight: 600 }}>The pace of dealmaking</Typography>
                <Typography variant="caption" color="text.secondary" component="div">{data.total_deals.toLocaleString()} deals tracked since {new Date(data.tracking_since).getFullYear()}; {l.with_price} in the last 12 months with a published price</Typography>
                <Pace pace={data.pace} />
            </Card>

            <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} sx={{ mb: 2 }}>
                <Card sx={{ p: { xs: 2, sm: 2.5 }, flex: 1 }}>
                    <Typography component="h2" variant="subtitle1" sx={{ fontWeight: 600 }}>Most active buyers</Typography>
                    <Typography variant="caption" color="text.secondary" component="div" sx={{ mb: 1 }}>Deals first reported in the last 12 months</Typography>
                    {top.map((t) => (
                        <Box key={t.slug} sx={{ display: 'flex', alignItems: 'center', gap: 1, py: 0.4 }}>
                            <Link {...linkProps(`${BASE}${t.slug}/`)} underline="hover" color="inherit" sx={{ width: 150, flexShrink: 0, fontSize: 14, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{t.acquirer}</Link>
                            <Box sx={{ flexGrow: 1, height: 8, bgcolor: '#eef2f5', borderRadius: 4, overflow: 'hidden' }}>
                                <Box sx={{ width: `${(100 * t.deals) / maxTop}%`, height: '100%', bgcolor: BAR, borderRadius: 4 }} />
                            </Box>
                            <Typography variant="body2" color="text.secondary" sx={{ width: 28, textAlign: 'right', flexShrink: 0 }}>{t.deals}</Typography>
                        </Box>
                    ))}
                </Card>
                <Card sx={{ p: { xs: 2, sm: 2.5 }, flex: 1 }}>
                    <Typography component="h2" variant="subtitle1" sx={{ fontWeight: 600 }}>What's being bought</Typography>
                    <Typography variant="caption" color="text.secondary" component="div" sx={{ mb: 1 }}>Last 12 months, by the target's business</Typography>
                    <Share rows={data.segments} labelKey="segment" total={l.deals} />
                    <Typography variant="body2" sx={{ fontWeight: 600, mt: 2, mb: 0.5 }}>Where</Typography>
                    <Share rows={data.regions.slice(0, 6)} labelKey="region" total={l.deals} />
                </Card>
            </Stack>

            {data.largest.length > 0 && (
                <Card sx={{ p: { xs: 2, sm: 2.5 }, mb: 2 }}>
                    <Typography component="h2" variant="subtitle1" sx={{ fontWeight: 600 }}>Largest deals with a published price</Typography>
                    <Typography variant="caption" color="text.secondary" component="div">Last 12 months, US dollar prices</Typography>
                    {data.largest.map((d) => <DealRow key={d.deal_id} d={d} labels={data.status_labels} />)}
                </Card>
            )}

            <AllDeals labels={data.status_labels} />

            <Typography variant="caption" color="text.secondary" component="div" sx={{ mb: 3 }}>
                {data.method} Facts only: deal terms come from the linked reports, and a reported deal may not complete.
            </Typography>
        </>
    );
}

function Acquirer({ slug }) {
    const isMobile = useMediaQuery('(max-width:600px)');
    const [data, setData] = React.useState(null);
    const [error, setError] = React.useState(false);
    const [company, setCompany] = React.useState(null);
    const [showAll, setShowAll] = React.useState(false);
    React.useEffect(() => {
        setData(null);
        setCompany(null);
        setError(false);
        const company = fetch(`${API}company/${encodeURIComponent(slug)}`).then((r) => (r.ok ? r.json() : null)).catch(() => null);
        fetch(`${API}deals/acquirer/${encodeURIComponent(slug)}`).then((r) => (r.ok ? r.json() : Promise.reject())).then((d) => {
            setData(d);
            setPageMeta(buyerTitle(d), buyerDescription(d, null));
            company.then((c) => { setCompany(c); if (c) setPageMeta(buyerTitle(d), buyerDescription(d, c)); });
        }).catch(() => setError(true));
    }, [slug]);
    if (error) return <Alert severity="warning">We don't track any deals for this buyer. <Link {...linkProps(BASE)}>See all insurance M&A</Link>.</Alert>;
    if (!data) return <div className="loader-div"><CircularProgress color="secondary" /></div>;
    const years = data.by_year;
    return (
        <>
            <Card sx={{ p: { xs: 2, sm: 2.5 }, mb: 2 }}>
                <Stack direction="row" spacing={3} flexWrap="wrap" useFlexGap>
                    <Stat value={data.total} label={`deals since ${new Date(data.first).getFullYear()}`} />
                    <Stat value={data.last12} label="in the last 12 months" />
                    <Stat value={fmtDate(data.latest)} label="latest deal reported" />
                </Stack>
                {years.length >= 2 && (
                    <Box sx={{ mt: 2 }}>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>Deals by year</Typography>
                        <Box sx={{ height: isMobile ? 150 : 170 }}>
                            <BarChart
                                xAxis={[{ scaleType: 'band', data: years.map((y) => String(y.year)), tickLabelStyle: { fontSize: 12, fill: '#4b5a66' } }]}
                                yAxis={[{ tickNumber: 3, tickLabelStyle: { fontSize: 12, fill: '#4b5a66' } }]}
                                series={[{ data: years.map((y) => y.deals), color: BAR, label: 'Deals', valueFormatter: (v) => `${v} deals` }]}
                                slotProps={{ legend: { hidden: true } }}
                                margin={{ left: 32, right: 8, top: 10, bottom: 24 }}
                            />
                        </Box>
                        <Typography variant="caption" color="text.secondary">Counts reflect the sources we read, which have grown over time.</Typography>
                    </Box>
                )}
                <Stack direction={{ xs: 'column', md: 'row' }} spacing={3} sx={{ mt: 2 }}>
                    <Box sx={{ flex: 1 }}><Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5 }}>What they buy</Typography><Share rows={data.segments} labelKey="segment" total={data.total} /></Box>
                    <Box sx={{ flex: 1 }}><Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5 }}>Where</Typography><Share rows={data.regions.slice(0, 6)} labelKey="region" total={data.total} /></Box>
                </Stack>
            </Card>
            <Card sx={{ p: { xs: 2, sm: 2.5 }, mb: 2 }}>
                <Typography component="h2" variant="subtitle1" sx={{ fontWeight: 600 }}>{data.acquirer}'s deals</Typography>
                {data.deals.slice(0, showAll ? undefined : 15).map((d) => <DealRow key={d.deal_id} d={d} labels={data.status_labels} showBuyer={false} />)}
                {data.deals.length > 15 && !showAll && <Button size="small" sx={{ mt: 1 }} onClick={() => setShowAll(true)}>Show all {data.deals.length} deals</Button>}
            </Card>
            {company && <CompanyFile c={company} />}
            <Typography variant="caption" color="text.secondary" component="div" sx={{ mb: 3 }}>
                Built from the M&A headlines InsuranceWatcher collects; deals by subsidiaries reported under their own name are listed under that name. * segment inferred from the buyer.
            </Typography>
        </>
    );
}

export default function DealTracker({ slug }) {
    return (
        <div className="page">
            <Box sx={{ pt: { xs: 3, sm: 4 }, pb: 1.5 }}>
                {slug && <Link {...linkProps(BASE)} underline="hover" color="text.secondary" sx={{ fontSize: 14 }}>← Insurance M&A tracker</Link>}
                <Typography component="h1" sx={{ fontSize: { xs: '1.5rem', sm: '1.9rem' }, fontWeight: 700, letterSpacing: '-0.02em' }}>
                    {slug ? <AcquirerName slug={slug} /> : 'Insurance M&A tracker'}
                </Typography>
                <Typography color="text.secondary" sx={{ mt: 0.5 }}>
                    {slug ? 'Every insurance acquisition we have tracked for this company, with its latest headlines and, where we have them, cyber events, securities lawsuits and reported results. Each item links to its source.'
                        : 'Who is buying brokers, MGAs and insurers: every insurance deal we find in the news, grouped into one record per deal, with the most active acquirers and prices where they are published.'}
                </Typography>
                {!slug && <UpdatedNote name="deals" />}
                {slug && <FollowCompany slug={slug} />}
            </Box>
            {slug ? <Acquirer slug={slug} /> : <Overview />}
        </div>
    );
}

const LINK_ROW = { py: 1, borderBottom: '1px solid #eef2f4' };

// What else the site holds on this company: headlines, cyber events, securities lawsuits, reported results.
function CompanyFile({ c }) {
    const [more, setMore] = React.useState(false);
    const news = c.news.slice(0, more ? 25 : 8);
    const r = c.results[0];
    return (
        <>
            {r && (
                <Card sx={{ p: { xs: 2, sm: 2.5 }, mb: 2 }}>
                    <Typography component="h2" variant="subtitle1" sx={{ fontWeight: 600 }}>Reported results</Typography>
                    {c.results.map((x) => (
                        <Box key={x.company + (x.segment || '')} sx={LINK_ROW}>
                            <Typography variant="body2">
                                {x.company}{x.segment ? ` (${x.segment})` : ''}: combined ratio <b>{x.latest.value}%</b> for {x.latest.label}
                                {x.prior ? `, against ${x.prior.value}% a year earlier` : ''}.{' '}
                                <Link href={x.latest.link} target="_blank" rel="noopener">{host(x.latest.link)}</Link>
                            </Typography>
                        </Box>
                    ))}
                    <Typography variant="caption" color="text.secondary">Figures as reported in results headlines. <Link {...linkProps('/market-performance/')}>Compare insurers' results</Link>.</Typography>
                </Card>
            )}
            <Card sx={{ p: { xs: 2, sm: 2.5 }, mb: 2 }}>
                <Typography component="h2" variant="subtitle1" sx={{ fontWeight: 600 }}>In the news</Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                    {c.news_count ? `${c.news_count} headline${c.news_count === 1 ? '' : 's'} in the last 12 months from the sources we read.` : 'No headlines naming this company in the last 12 months.'}
                    {c.matching === 'qualified' ? ' The name is also an everyday word, so only headlines that clearly mean the company are shown.' : ''}
                </Typography>
                {news.map((n) => (
                    <Box key={n.link} sx={LINK_ROW}>
                        <Link href={n.link} target="_blank" rel="noopener" underline="hover" color="text.primary" sx={{ fontSize: 15 }}>{n.title}</Link>
                        <Typography variant="caption" color="text.secondary" component="div">{fmtDate(n.date)} · {n.source}</Typography>
                    </Box>
                ))}
                {c.news.length > 8 && !more && <Button size="small" sx={{ mt: 1 }} onClick={() => setMore(true)}>Show {Math.min(c.news.length, 25) - 8} more</Button>}
            </Card>
            {c.cyber.length > 0 && (
                <Card sx={{ p: { xs: 2, sm: 2.5 }, mb: 2 }}>
                    <Typography component="h2" variant="subtitle1" sx={{ fontWeight: 600 }}>Cyber events</Typography>
                    {c.cyber.map((e) => (
                        <Box key={e.slug} sx={LINK_ROW}>
                            <Link {...linkProps('/cyber-monitor/')} underline="hover" color="text.primary">{e.label}</Link>
                            <Typography variant="caption" color="text.secondary" component="div">{e.kind} · from {fmtDate(e.start_date)} · {e.article_count} report{e.article_count === 1 ? '' : 's'}</Typography>
                        </Box>
                    ))}
                    <Typography variant="caption" color="text.secondary">Cyber incidents named in the news, from the <Link {...linkProps('/cyber-monitor/')}>Cyber Monitor</Link>.</Typography>
                </Card>
            )}
            {c.cases.length > 0 && (
                <Card sx={{ p: { xs: 2, sm: 2.5 }, mb: 2 }}>
                    <Typography component="h2" variant="subtitle1" sx={{ fontWeight: 600 }}>Securities lawsuits</Typography>
                    {c.cases.map((k) => (
                        <Box key={k.ticker + k.kind + k.first_seen} sx={LINK_ROW}>
                            <Typography variant="body2">{k.company} ({k.ticker}): {({ sca: 'securities class action filed', derivative: 'shareholder derivative suit', merger: 'deal (merger) investigation by a plaintiff firm' }[k.kind] || 'plaintiff-firm investigation')}, first reported {fmtDate(k.first_seen)}.{' '}
                                {k.latest_link && <Link href={k.latest_link} target="_blank" rel="noopener">{host(k.latest_link)}</Link>}</Typography>
                        </Box>
                    ))}
                    <Typography variant="caption" color="text.secondary">Allegations made in filed lawsuits, not findings. See the <Link {...linkProps('/securities-class-actions/')}>securities class action tracker</Link>.</Typography>
                </Card>
            )}
        </>
    );
}

// The heading shows the buyer's name as soon as it is known; the slug reads well enough until then.
const acquirerNames = {};
function useAcquirerName(slug) {
    const [name, setName] = React.useState(acquirerNames[slug] || null);
    React.useEffect(() => {
        if (acquirerNames[slug]) { setName(acquirerNames[slug]); return; }
        fetch(`${API}deals/acquirer/${encodeURIComponent(slug)}`).then((r) => (r.ok ? r.json() : null))
            .then((d) => { if (d) { acquirerNames[slug] = d.acquirer; setName(d.acquirer); } }).catch(() => {});
    }, [slug]);
    return name;
}

function AcquirerName({ slug }) {
    const name = useAcquirerName(slug) || slug.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join(' ');
    return <>{name} acquisitions and news</>;
}

function FollowCompany({ slug }) {
    const name = useAcquirerName(slug);
    return name ? <Box sx={{ mt: 1.25 }}><FollowButton followKey={`company:${name}`} label={name} /></Box> : null;
}
