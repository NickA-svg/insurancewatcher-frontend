import React from 'react';
import { Alert, Box, Button, Card, Chip, CircularProgress, InputAdornment, Link, MenuItem, OutlinedInput, Select, Stack, Typography } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import { linkProps, setPageMeta } from '../router';
import { KpiTile } from '../components/CyberTop';
import { UpdatedNote } from '../components/MonitorBits';
import Tower, { fmtM, LAYER_COLOR } from '../components/Tower';
import { INFO_PAGES } from '../infoPages';
import "../assets/app.css"

// Reinsurance, cat bonds & ILS hub (/reinsurance/), one page per deal (/cat-bonds/<id>/) and per tower (/reinsurance/towers/<slug>/).
// API: app/components/get_ils.py. Facts only, from our headline feeds and primary sources; never Artemis.
const API = process.env.REACT_APP_API_KEY;
const BAR = '#3b6fa8';
const TRIGGER_STYLE = {
    Indemnity: { bgcolor: '#e8f1fb', color: '#24548a' }, 'Industry index': { bgcolor: '#f1ecfa', color: '#5b3f99' },
    Parametric: { bgcolor: '#e6f4ec', color: '#1d6b40' }, 'Modelled loss': { bgcolor: '#fff4e5', color: '#8a5300' },
};
const SECTION_INTRO = {
    'Parametric payout': 'Parametric covers that paid out', Parametric: 'New parametric programmes and products', Sidecars: 'Sidecars and investor-backed Lloyd’s reinsurance syndicates, launched and renewed',
    Retro: 'Retrocession market', 'ILS market': 'ILS capital, funds and the cat bond market', 'Renewals & pricing': 'Renewal pricing and terms',
};
const SYM = { USD: '$', EUR: '€', GBP: '£', CAD: 'C$', JPY: '¥' };
const money = (v, c) => (v == null ? null : `${SYM[c] || ''}${v >= 1e9 ? (v / 1e9).toFixed(2).replace(/\.?0+$/, '') + 'bn' : Math.round(v / 1e6) + 'm'}`);
const fmtDate = (d) => (d ? new Date(String(d).slice(0, 10) + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '');
const fmtMonth = (m) => new Date(m + '-01T00:00:00').toLocaleDateString('en-GB', { month: 'short' });
const dealName = (d) => `${d.name}${d.series ? ' ' + d.series : ''}`;
const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return ''; } };
const KEY = 'iw-ils-last-visit';
const GUIDES = Object.values(INFO_PAGES).filter((g) => g.guide);

function usePreviousVisit() {
    return React.useMemo(() => {
        try {
            let prev = window.sessionStorage.getItem(KEY);
            if (prev === null) {
                prev = window.localStorage.getItem(KEY) || '';
                window.sessionStorage.setItem(KEY, prev);
                window.localStorage.setItem(KEY, new Date().toISOString());
            }
            return prev ? new Date(prev) : null;
        } catch (e) { return null; }
    }, []);
}
const isNew = (prev, d) => !!prev && new Date(String(d).slice(0, 10) + 'T23:59:59') > prev;
const CARD = { p: { xs: 2, sm: 2.5 }, mb: 2 };
const H2 = ({ children, sub, id }) => (
    <Box id={id} sx={{ scrollMarginTop: 80 }}>
        <Typography component="h2" variant="subtitle1" sx={{ fontWeight: 600 }}>{children}</Typography>
        {sub && <Typography variant="caption" color="text.secondary" component="div" sx={{ mb: 1 }}>{sub}</Typography>}
    </Box>
);

function TriggerChip({ t }) {
    return t ? <Chip size="small" label={t} sx={{ height: 20, fontSize: 11.5, ...(TRIGGER_STYLE[t] || {}) }} /> : null;
}

function Bars({ rows, total, max = 8 }) {
    const top = Math.max(1, ...rows.map((r) => r.n));
    return rows.slice(0, max).map((r) => (
        <Box key={r.label} sx={{ display: 'flex', alignItems: 'center', gap: 1, py: 0.35 }}>
            <Box sx={{ width: 150, flexShrink: 0, fontSize: 14, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.label}</Box>
            <Box sx={{ flexGrow: 1, height: 8, bgcolor: '#eef2f5', borderRadius: 4, overflow: 'hidden' }}>
                <Box sx={{ width: `${(100 * r.n) / top}%`, height: '100%', bgcolor: BAR, borderRadius: 4 }} />
            </Box>
            <Typography variant="body2" color="text.secondary" sx={{ width: 40, textAlign: 'right', flexShrink: 0 }}>{total ? `${Math.round((100 * r.n) / total)}%` : r.n}</Typography>
        </Box>
    ));
}

function Months({ months }) {
    const [hover, setHover] = React.useState(null);
    const top = Math.max(1, ...months.map((m) => m.deals));
    return (
        <Box>
            <Box sx={{ display: 'flex', alignItems: 'flex-end', gap: '4px', height: 110, mt: 1 }}>
                {months.map((m, i) => (
                    <Box key={m.month} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} sx={{ flex: 1, height: '100%', display: 'flex', alignItems: 'flex-end', cursor: 'default' }}
                        title={`${fmtMonth(m.month)} ${m.month.slice(0, 4)}: ${m.deals} deals${m.usd ? `, ${money(m.usd, 'USD')} in US dollar deals` : ''}`}>
                        <Box sx={{ width: '100%', height: `${Math.max(2, (100 * m.deals) / top)}%`, bgcolor: hover === i ? '#24548a' : BAR, borderRadius: '4px 4px 0 0' }} />
                    </Box>
                ))}
            </Box>
            <Box sx={{ display: 'flex', gap: '4px', mt: 0.5 }}>
                {months.map((m, i) => <Typography key={m.month} variant="caption" color="text.secondary" sx={{ flex: 1, textAlign: 'center', fontSize: 11 }}>{i % 2 === 1 || months.length < 8 ? fmtMonth(m.month) : ''}</Typography>)}
            </Box>
            <Typography variant="caption" color="text.secondary" component="div" sx={{ minHeight: 18 }}>
                {hover !== null ? `${fmtMonth(months[hover].month)} ${months[hover].month.slice(0, 4)}: ${months[hover].deals} deal${months[hover].deals === 1 ? '' : 's'}${months[hover].usd ? `, ${money(months[hover].usd, 'USD')} in US dollar deals` : ''}` : 'Cat bonds by month first reported, last 12 months'}
            </Typography>
        </Box>
    );
}

function DealRow({ d, prev }) {
    return (
        <Box sx={{ py: 1.1, borderTop: '1px solid #eef2f4', display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'minmax(0,1fr) auto' }, gap: 0.5 }}>
            <Box sx={{ minWidth: 0 }}>
                <Stack direction="row" spacing={0.75} alignItems="center" flexWrap="wrap" useFlexGap>
                    <Link {...linkProps(`/cat-bonds/${d.deal_id}/`)} underline="hover" sx={{ fontWeight: 700, color: 'text.primary' }}>{dealName(d)}</Link>
                    <TriggerChip t={d.trigger} />
                    {d.kind !== 'Cat bond' && <Chip size="small" label={d.kind} sx={{ height: 20, fontSize: 11.5 }} />}
                    {d.retro && <Chip size="small" label="Retro" sx={{ height: 20, fontSize: 11.5, bgcolor: '#fdf0e1', color: '#8a4b0f' }} />}
                    {d.has_tower && <Chip size="small" label="Tower" sx={{ height: 20, fontSize: 11.5, bgcolor: '#fff', border: '1px solid #d9822b', color: '#8a4b0f' }} />}
                    {d.first_time && <Chip size="small" label="Debut" sx={{ height: 20, fontSize: 11.5, bgcolor: '#e6f4ec', color: '#1d6b40' }} />}
                    {isNew(prev, d.first_seen) && <Box component="span" sx={{ fontSize: 10.5, fontWeight: 700, color: '#fff', bgcolor: '#d9822b', px: 0.6, borderRadius: 1 }}>NEW</Box>}
                </Stack>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
                    {[d.sponsor, (d.perils || []).slice(0, 3).join(', '), (d.regions || []).slice(0, 3).join(', ')].filter(Boolean).join(' · ')}
                </Typography>
            </Box>
            <Box sx={{ textAlign: { sm: 'right' } }}>
                <Typography sx={{ fontWeight: 700 }}>{money(d.size, d.currency) || '–'}{d.upsized ? <Box component="span" sx={{ fontSize: 12, color: '#1d6b40', ml: 0.5 }}>▲ upsized</Box> : null}</Typography>
                <Typography variant="caption" color="text.secondary">{fmtDate(d.first_seen)}{d.status === 'In the pipeline' ? ' · in the pipeline' : ''}</Typography>
            </Box>
        </Box>
    );
}

function Tracker({ data, prev }) {
    const [q, setQ] = React.useState('');
    const [trig, setTrig] = React.useState('all');
    const [peril, setPeril] = React.useState('all');
    const [kind, setKind] = React.useState('all');
    const [n, setN] = React.useState(25);
    const perils = [...new Set(data.deals.flatMap((d) => d.perils || []))].sort();
    const needle = q.trim().toLowerCase();
    const rows = data.deals.filter((d) => (trig === 'all' || (trig === 'none' ? !d.trigger : d.trigger === trig))
        && (peril === 'all' || (d.perils || []).includes(peril))
        && (kind === 'all' || (kind === 'retro' ? d.retro : d.kind === kind))
        && (!needle || [d.name, d.series, d.sponsor, ...(d.regions || []), ...(d.structurers || [])].some((v) => v && String(v).toLowerCase().includes(needle))));
    const reset = () => setN(25);
    return (
        <Card id="deals" sx={{ ...CARD, scrollMarginTop: 80 }}>
            <Stack direction="row" justifyContent="space-between" alignItems="baseline">
                <H2>Cat bond & ILS deal tracker</H2>
                <Typography variant="caption" color="text.secondary">{rows.length} deals</Typography>
            </Stack>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ my: 1 }}>
                <OutlinedInput size="small" value={q} onChange={(e) => { setQ(e.target.value); reset(); }} placeholder="Search a deal, sponsor, region or structurer"
                    startAdornment={<InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment>} sx={{ flex: 1, bgcolor: '#fff' }} inputProps={{ 'aria-label': 'Search deals' }} />
                <Select size="small" value={peril} onChange={(e) => { setPeril(e.target.value); reset(); }} sx={{ minWidth: 180, bgcolor: '#fff' }} inputProps={{ 'aria-label': 'Peril' }}>
                    <MenuItem value="all">All perils</MenuItem>
                    {perils.map((p) => <MenuItem key={p} value={p}>{p}</MenuItem>)}
                </Select>
            </Stack>
            <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap sx={{ mb: 0.5 }}>
                {[['all', 'All triggers'], ['Indemnity', 'Indemnity'], ['Industry index', 'Industry index'], ['Parametric', 'Parametric'], ['Modelled loss', 'Modelled loss']].map(([k, l]) => (
                    <Chip key={k} size="small" label={l} clickable onClick={() => { setTrig(k); reset(); }} color={trig === k ? 'primary' : 'default'} variant={trig === k ? 'filled' : 'outlined'} />
                ))}
                <Box sx={{ width: 8 }} />
                {[['all', 'All deals'], ['Cat bond', 'Cat bonds'], ['retro', 'Retro'], ['Sidecar', 'Sidecars'], ['Mortgage ILS', 'Mortgage ILS']].map(([k, l]) => (
                    <Chip key={k} size="small" label={l} clickable onClick={() => { setKind(k); reset(); }} color={kind === k ? 'primary' : 'default'} variant={kind === k ? 'filled' : 'outlined'} />
                ))}
            </Stack>
            {rows.slice(0, n).map((d) => <DealRow key={d.deal_id} d={d} prev={prev} />)}
            {!rows.length && <Typography color="text.secondary" sx={{ py: 2 }}>No deals match.</Typography>}
            {rows.length > n && <Button size="small" sx={{ mt: 1 }} onClick={() => setN(n + 50)}>Show more ({rows.length - n} left)</Button>}
        </Card>
    );
}

function TowerCards({ towers }) {
    return (
        <Card id="towers" sx={{ ...CARD, scrollMarginTop: 80, borderTop: '3px solid #d9822b' }}>
            <H2 sub="Drawn to scale from sponsors' own published figures, every layer cited">Reinsurance towers</H2>
            {towers.map((t) => (
                <Box key={t.slug} sx={{ py: 1, borderTop: '1px solid #eef2f4' }}>
                    <Link {...linkProps(`/reinsurance/towers/${t.slug}/`)} underline="hover" sx={{ fontWeight: 600, color: 'text.primary' }}>{t.title}</Link>
                    <Typography variant="caption" color="text.secondary" component="div">
                        {t.period}{t.top ? ` · to ${fmtM(t.top)}` : ''} · {t.layers} layer{t.layers === 1 ? '' : 's'}
                    </Typography>
                </Box>
            ))}
            <Typography variant="caption" color="text.secondary" component="div" sx={{ mt: 1 }}>
                New to towers? <Link href="/reinsurance/guides/reading-a-reinsurance-tower/">How to read a reinsurance tower</Link>.
            </Typography>
        </Card>
    );
}

function LiveWatch({ items }) {
    return (
        <Card id="live" sx={{ ...CARD, scrollMarginTop: 80, borderLeft: '4px solid', borderLeftColor: items.length ? '#c2410c' : '#9fb3c8' }}>
            <H2 sub="Outstanding cat bonds we track whose perils and regions match a major catastrophe in the last three weeks. A match, not a loss estimate: most events stay well below attachment.">Live event watch</H2>
            {!items.length && <Typography variant="body2" color="text.secondary">No bond we track matches a major event from the last three weeks.</Typography>}
            {items.map((a) => (
                <Box key={a.event.slug} sx={{ py: 1, borderTop: '1px solid #eef2f4' }}>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        <Link {...linkProps(`/cat-monitor/${a.event.slug}/`)} underline="hover" color="inherit">{a.event.label}</Link>
                        <Typography component="span" variant="caption" color="text.secondary"> · from {fmtDate(a.event.start_date)} · {a.deals.length} bond{a.deals.length === 1 ? '' : 's'} in the region</Typography>
                    </Typography>
                    <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap sx={{ mt: 0.5 }}>
                        {a.deals.map((d) => <Chip key={d.deal_id} size="small" variant="outlined" clickable component="a" {...linkProps(`/cat-bonds/${d.deal_id}/`)}
                            label={`${d.name}${d.trigger ? ` · ${d.trigger}` : ''}`} />)}
                    </Stack>
                </Box>
            ))}
        </Card>
    );
}

function Section({ name, items, renewals }) {
    if (!items && !renewals) return null;
    return (
        <Card id={{ Parametric: 'parametric', 'Renewals & pricing': 'renewals' }[name]} sx={{ ...CARD, height: 'fit-content', scrollMarginTop: 80 }}>
            <H2 sub={SECTION_INTRO[name]}>{name}</H2>
            {(renewals || []).slice(0, 5).map((r) => (
                <Box key={r.link} sx={{ py: 0.75, borderTop: '1px solid #eef2f4' }}>
                    <Stack direction="row" spacing={1} alignItems="baseline">
                        <Typography sx={{ fontWeight: 700, color: r.pct_low < 0 ? '#2f6f4f' : '#b45309', minWidth: 64 }}>
                            {r.pct_low > 0 ? '+' : ''}{r.pct_low}{r.pct_high != null && r.pct_high !== r.pct_low ? ` to ${r.pct_high}` : ''}%
                        </Typography>
                        <Link href={r.link} target="_blank" rel="noopener noreferrer" underline="hover" color="text.primary" sx={{ fontSize: 14 }}>{r.title}</Link>
                    </Stack>
                    <Typography variant="caption" color="text.secondary">{fmtDate(r.published)} · {r.source || host(r.link)}</Typography>
                </Box>
            ))}
            {(items || []).map((it) => (
                <Box key={it.link} sx={{ py: 0.75, borderTop: '1px solid #eef2f4' }}>
                    <Link href={it.link} target="_blank" rel="noopener noreferrer" underline="hover" color="text.primary" sx={{ fontSize: 14 }}>{it.title}</Link>
                    <Typography variant="caption" color="text.secondary" component="div">{fmtDate(it.published)} · {it.source}</Typography>
                </Box>
            ))}
        </Card>
    );
}

function Hub() {
    const [data, setData] = React.useState(undefined);
    const prev = usePreviousVisit();
    React.useEffect(() => { fetch(`${API}ils`).then((r) => (r.ok ? r.json() : null)).then(setData).catch(() => setData(null)); }, []);
    if (data === undefined) return <div className="loader-div"><CircularProgress color="secondary" /></div>;
    if (!data) return <Alert severity="info">The reinsurance tracker is updating. Please check back shortly, or read the latest <Link {...linkProps('/news/reinsurance/')}>reinsurance headlines</Link>.</Alert>;
    const t = data.tiles;
    const fresh = prev ? data.deals.filter((d) => isNew(prev, d.first_seen)) : [];
    const days = prev ? Math.max(0, Math.round((Date.now() - prev.getTime()) / 864e5)) : 0;
    const delta = t.prev_deals ? Math.round((100 * (t.ytd_deals - t.prev_deals)) / t.prev_deals) : null;
    const sec = data.sections;
    return (
        <>
            {prev && (
                <Box sx={{ mb: 2, px: 2, py: 1.25, borderRadius: 2, bgcolor: fresh.length ? '#fff7ed' : '#f3f6f8', border: '1px solid', borderColor: fresh.length ? '#fbd9b4' : '#e3e8ec' }}>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {fresh.length ? `${fresh.length} new deal${fresh.length === 1 ? '' : 's'} since your last visit` : 'No new deals since your last visit'} ({days === 0 ? 'earlier today' : days === 1 ? 'yesterday' : `${days} days ago`})
                    </Typography>
                    {fresh.length > 0 && <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
                        {fresh.slice(0, 6).map((d, i) => <React.Fragment key={d.deal_id}>{i ? ' · ' : ''}<Link {...linkProps(`/cat-bonds/${d.deal_id}/`)} underline="hover">{dealName(d)}</Link></React.Fragment>)}
                    </Typography>}
                </Box>
            )}
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' }, gap: { xs: 1, sm: 1.25 }, mb: 2 }}>
                <KpiTile value={t.ytd_deals} label={`Cat bonds in ${t.year}`} sub={t.prev_deals ? `${t.prev_deals} by this date in ${t.year - 1}` : 'Deals we track'} delta={delta} spark={data.months.map((m) => m.deals)} href="#deals" />
                <KpiTile value={money(t.ytd_usd, 'USD') || '–'} label="US dollar deals" sub={t.prev_usd ? `${money(t.prev_usd, 'USD')} by this date last year` : 'Volume of USD deals'} color="#1d6b40" />
                <KpiTile value={t.first_time} label="Debut sponsors" sub={`First cat bonds in ${t.year}`} color="#7c5cc4" />
                <KpiTile value={t.at_risk} label="Bonds near live events" sub="Peril and region match" color={t.at_risk ? '#c2410c' : '#5b6b78'} href="#live" />
            </Box>
            <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap sx={{ mb: 2 }}>
                {[['#live', 'Live event watch'], ['#deals', 'Deal tracker'], ['#towers', 'Towers'], ['#renewals', 'Renewals & pricing'], ['#parametric', 'Parametric'], ['/reinsurance/guides/how-cat-bonds-work/', 'Guides']].map(([h, l]) => (
                    <Chip key={h} size="small" variant="outlined" clickable component="a" href={h} label={l} sx={{ bgcolor: '#fff' }} />
                ))}
            </Stack>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 1.65fr) minmax(0, 1fr)' }, gap: 2, alignItems: 'start' }}>
                <Box sx={{ minWidth: 0 }}>
                    <LiveWatch items={data.at_risk} />
                    <Tracker data={data} prev={prev} />
                </Box>
                <Box sx={{ minWidth: 0 }}>
                    <TowerCards towers={data.towers} />
                    <Card sx={CARD}>
                        <H2>Issuance</H2>
                        <Months months={data.months} />
                    </Card>
                    {data.triggers.length > 0 && (
                        <Card sx={CARD}>
                            <H2 sub={`Cat bonds in ${t.year}: the trigger is stated for ${data.trigger_known} of ${t.ytd_deals}`}>Triggers and perils</H2>
                            <Bars rows={data.triggers} total={data.trigger_known} />
                            <Typography variant="body2" sx={{ fontWeight: 600, mt: 1.5, mb: 0.25 }}>Perils covered</Typography>
                            <Bars rows={data.perils} total={t.ytd_deals} max={6} />
                            <Typography variant="caption" color="text.secondary">Bonds can cover several perils.</Typography>
                        </Card>
                    )}
                    {data.repeat_sponsors.length > 0 && (
                        <Card sx={CARD}>
                            <H2 sub="Two or more deals in two years">Repeat sponsors</H2>
                            <Bars rows={data.repeat_sponsors.map((s) => ({ label: s.sponsor, n: s.n }))} />
                        </Card>
                    )}
                    <Card sx={CARD}>
                        <H2 sub="How cat bonds and their triggers work">Guides</H2>
                        {GUIDES.map((g) => <Typography key={g.path} variant="body2" sx={{ py: 0.3 }}><Link href={g.path}>{g.h1}</Link></Typography>)}
                    </Card>
                </Box>
            </Box>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(3, minmax(0, 1fr))' }, gap: 2, alignItems: 'start' }}>
                {(data.sec_programmes || []).length > 0 && (
                    <Card id="sec-programmes" sx={{ ...CARD, height: 'fit-content', scrollMarginTop: 80, borderTop: '3px solid #24548a' }}>
                        <H2 sub="Reinsurance programmes US-listed insurers have announced in SEC filings, in their own words">Programmes filed with the SEC</H2>
                        {data.sec_programmes.slice(0, 6).map((f) => (
                            <Box key={f.link} sx={{ py: 0.9, borderTop: '1px solid #eef2f4' }}>
                                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                    {f.company}{f.ticker ? ` (${f.ticker})` : ''}{f.headline_figure ? ` · ${f.headline_figure}` : ''}{f.cat_bond ? ' · includes cat bonds' : ''}
                                </Typography>
                                <Typography variant="caption" color="text.secondary" component="div" sx={{ display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{f.summary}</Typography>
                                <Typography variant="caption" color="text.secondary" component="div">
                                    Filed {fmtDate(f.filed)} · <Link href={f.link} target="_blank" rel="noopener noreferrer" underline="hover">8-K on SEC EDGAR</Link>
                                </Typography>
                            </Box>
                        ))}
                    </Card>
                )}
                <Section name="Renewals & pricing" items={sec['Renewals & pricing']} renewals={data.renewals} />
                <Section name="Parametric" items={[...(sec['Parametric payout'] || []), ...(sec.Parametric || [])].slice(0, 8)} />
                <Section name="ILS market" items={sec['ILS market']} />
                <Section name="Sidecars" items={sec.Sidecars} />
                <Section name="Retro" items={sec.Retro} />
            </Box>
            <Typography variant="caption" color="text.secondary" component="div" sx={{ mb: 3 }}>{data.method}</Typography>
        </>
    );
}

const TERM = (label, value) => ({ label, value });

function DealPage({ id }) {
    const [data, setData] = React.useState(undefined);
    React.useEffect(() => {
        setData(undefined);
        fetch(`${API}ils/deal/${encodeURIComponent(id)}`).then((r) => (r.ok ? r.json() : null)).then((x) => {
            setData(x);
            if (x) {
                const d = x.deal;
                setPageMeta(`${dealName(d)} cat bond: ${[d.sponsor, money(d.size, d.currency), d.trigger].filter(Boolean).join(', ')} · InsuranceWatcher`,
                    `${dealName(d)}${d.sponsor ? ` sponsored by ${d.sponsor}` : ''}: ${[money(d.size, d.currency), d.trigger && `${d.trigger.toLowerCase()} trigger`, (d.perils || []).join(', ').toLowerCase(), (d.regions || []).join(', ')].filter(Boolean).join(', ')}. Terms, structure and every report, linked to source.`);
            }
        }).catch(() => setData(null));
    }, [id]);
    if (data === undefined) return <div className="loader-div"><CircularProgress color="secondary" /></div>;
    if (!data) return <Alert severity="warning">We don't track this deal. <Link {...linkProps('/reinsurance/')}>See all cat bonds and ILS deals</Link>.</Alert>;
    const d = data.deal;
    const nd = 'Not disclosed';
    const terms = [
        TERM('Sponsor', d.sponsor || nd), TERM('Type', `${d.kind}${d.retro ? ' (retrocession)' : ''}`),
        TERM('Size', d.size ? `${money(d.size, d.currency)}${d.initial_size ? ` (launched at ${money(d.initial_size, d.currency)})` : d.upsized ? ' (upsized)' : ''}` : nd),
        TERM('Trigger', d.trigger || nd), TERM('Cover', d.basis || nd), TERM('Perils', (d.perils || []).join(', ') || nd), TERM('Territory', (d.regions || []).join(', ') || nd),
        TERM('Term', d.term_years ? `${d.term_years} years` : nd), TERM('Expected loss', d.expected_loss ? `${d.expected_loss}% a year` : nd),
        TERM('Spread / risk margin', d.spread ? `${d.spread}% a year` : nd), TERM('Structurers and bookrunners', (d.structurers || []).join(', ') || nd),
        TERM('Platform', d.platform || '–'), TERM('Status', d.status), TERM('First reported', fmtDate(d.first_seen)),
    ];
    return (
        <>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 1fr) minmax(0, 1fr)' }, gap: 2, alignItems: 'start' }}>
                <Card sx={CARD}>
                    <H2 sub="As stated in the reports and primary sources below">Terms</H2>
                    {terms.filter((r) => r.value !== nd && r.value !== '–').map((r) => (
                        <Box key={r.label} sx={{ display: 'grid', gridTemplateColumns: '170px 1fr', gap: 1, py: 0.6, borderTop: '1px solid #eef2f4' }}>
                            <Typography variant="body2" color="text.secondary">{r.label}</Typography>
                            <Typography variant="body2" sx={{ color: r.value === nd ? 'text.disabled' : 'text.primary', fontWeight: r.value === nd ? 400 : 500 }}>{r.value}</Typography>
                        </Box>
                    ))}
                    {terms.some((r) => r.value === nd) && (
                        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                            Not published in sources we can use: {terms.filter((r) => r.value === nd).map((r) => r.label.toLowerCase()).join(', ')}.
                        </Typography>
                    )}
                    {d.note && <Typography variant="caption" color="text.secondary" component="div" sx={{ mt: 1 }}>{d.note}</Typography>}
                </Card>
                <Box sx={{ minWidth: 0 }}>
                    {data.tower ? (
                        <Card sx={{ ...CARD, borderTop: '3px solid #d9822b' }}>
                            <H2 sub={data.tower.basis}>Where it sits</H2>
                            <Tower t={data.tower} />
                            <Typography variant="body2" sx={{ mt: 1 }}>{data.tower.summary} <Link {...linkProps(`/reinsurance/towers/${data.tower.slug}/`)}>Full tower and sources →</Link></Typography>
                        </Card>
                    ) : d.classes ? (
                        <Card sx={CARD}>
                            <H2 sub="Attachment and exhaustion not published in sources we can use, so the classes are shown by size only">Classes</H2>
                            {d.classes.map((c) => (
                                <Box key={c.name} sx={{ display: 'flex', alignItems: 'center', gap: 1, py: 0.5 }}>
                                    <Typography variant="body2" sx={{ width: 70 }}>{c.name}</Typography>
                                    <Box sx={{ flexGrow: 1, height: 22, bgcolor: '#eef2f5', borderRadius: 1 }}>
                                        <Box sx={{ width: `${(100 * c.size) / Math.max(...d.classes.map((k) => k.size))}%`, height: '100%', bgcolor: LAYER_COLOR.catbond, borderRadius: 1 }} />
                                    </Box>
                                    <Typography variant="body2" sx={{ width: 56, textAlign: 'right', fontWeight: 600 }}>{money(c.size, d.currency)}</Typography>
                                </Box>
                            ))}
                        </Card>
                    ) : (
                        <Card sx={CARD}>
                            <H2>How this kind of deal works</H2>
                            <Typography variant="body2">
                                {d.trigger ? <>A <b>{d.trigger.toLowerCase()}</b> trigger: <Link href={`/reinsurance/guides/${{ Indemnity: 'indemnity-trigger', 'Industry index': 'industry-index-trigger', Parametric: 'parametric-trigger', 'Modelled loss': 'modelled-loss-trigger' }[d.trigger]}/`}>how it pays</Link>. </> : null}
                                The sponsor has not published where this deal sits in its tower. <Link href="/reinsurance/guides/how-cat-bonds-work/">How cat bonds work</Link>.
                            </Typography>
                        </Card>
                    )}
                    <Card sx={CARD}>
                        <H2>Reports</H2>
                        {[...(d.articles || []), ...(d.curated_sources || []).map((s) => ({ title: s.title, link: s.url, source: host(s.url) }))].map((a) => (
                            <Box key={a.link} sx={{ py: 0.75, borderTop: '1px solid #eef2f4' }}>
                                <Link href={a.link} target="_blank" rel="noopener noreferrer" underline="hover" color="text.primary" sx={{ fontSize: 14 }}>{a.title}</Link>
                                <Typography variant="caption" color="text.secondary" component="div">{a.published ? `${fmtDate(a.published)} · ` : ''}{a.source}</Typography>
                            </Box>
                        ))}
                    </Card>
                </Box>
            </Box>
            {(data.same_sponsor.length > 0 || data.similar.length > 0) && (
                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2 }}>
                    {data.same_sponsor.length > 0 && <Card sx={CARD}><H2>{d.sponsor ? `Other deals for ${d.sponsor}` : 'Other deals in this programme'}</H2>{data.same_sponsor.map((x) => <DealRow key={x.deal_id} d={x} />)}</Card>}
                    {data.similar.length > 0 && <Card sx={CARD}><H2 sub="Same peril and territory">Similar deals</H2>{data.similar.map((x) => <DealRow key={x.deal_id} d={x} />)}</Card>}
                </Box>
            )}
            <Typography variant="caption" color="text.secondary" component="div" sx={{ mb: 3 }}>{data.method}</Typography>
        </>
    );
}

function TowerPage({ slug }) {
    const [data, setData] = React.useState(undefined);
    React.useEffect(() => {
        setData(undefined);
        fetch(`${API}ils/tower/${encodeURIComponent(slug)}`).then((r) => (r.ok ? r.json() : null)).then((x) => {
            setData(x);
            if (x) setPageMeta(`${x.tower.title} · InsuranceWatcher`, x.tower.summary);
        }).catch(() => setData(null));
    }, [slug]);
    if (data === undefined) return <div className="loader-div"><CircularProgress color="secondary" /></div>;
    if (!data) return <Alert severity="warning">We don't have this tower. <Link {...linkProps('/reinsurance/#towers')}>See all towers</Link>.</Alert>;
    const t = data.tower;
    const src = (ix) => (ix || []).map((i) => <Link key={i} href={t.sources[i].url} target="_blank" rel="noopener noreferrer" sx={{ ml: 0.5, fontSize: 12 }}>[{i + 1}]</Link>);
    return (
        <>
            <Typography sx={{ mb: 2, maxWidth: 820 }}>{t.summary}</Typography>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 1.3fr) minmax(0, 1fr)' }, gap: 2, alignItems: 'start' }}>
                <Card sx={CARD}>
                    <H2 sub={`${t.basis} · ${t.period}`}>The tower</H2>
                    <Tower t={t} />
                    {(t.markers || []).map((m) => <Typography key={m.label} variant="caption" color="text.secondary" component="div" sx={{ mt: 0.5 }}>- - - {m.label}{src(m.src)}</Typography>)}
                </Card>
                <Card sx={CARD}>
                    <H2 sub="Bottom to top, with the source for every figure">Layers</H2>
                    {[...t.layers].reverse().map((l, i) => (
                        <Box key={i} sx={{ py: 1, borderTop: '1px solid #eef2f4' }}>
                            <Stack direction="row" spacing={1} alignItems="center">
                                <Box sx={{ width: 10, height: 10, borderRadius: '3px', bgcolor: LAYER_COLOR[l.type], flexShrink: 0 }} />
                                <Typography variant="body2" sx={{ fontWeight: 600 }}>{l.label}</Typography>
                            </Stack>
                            <Typography variant="body2" color="text.secondary">
                                {t.unit === 'usd_m' ? `${l.derived ? '≈ ' : ''}${fmtM(l.to - l.from)} xs ${fmtM(l.from)}` : `Attaches at ${l.attach_p}%, exhausts at ${l.exhaust_p}% annual probability`}{src(l.src)}
                            </Typography>
                            {l.note && <Typography variant="caption" color="text.secondary" component="div">{l.note}</Typography>}
                            {(l.parts || []).map((p) => (
                                <Typography key={p.label} variant="caption" component="div" sx={{ pl: 2 }}>
                                    <Box component="span" sx={{ display: 'inline-block', width: 8, height: 8, borderRadius: '2px', bgcolor: LAYER_COLOR[p.type], mr: 0.75 }} />
                                    {p.deal ? <Link {...linkProps(`/cat-bonds/${p.deal}/`)}>{p.label}</Link> : p.label}: {fmtM(p.amount)}{src(p.src)}
                                </Typography>
                            ))}
                        </Box>
                    ))}
                    {t.terms && t.terms.map(([k, v, s]) => (
                        <Box key={k} sx={{ display: 'grid', gridTemplateColumns: '160px 1fr', gap: 1, py: 0.5, borderTop: '1px solid #eef2f4' }}>
                            <Typography variant="body2" color="text.secondary">{k}</Typography>
                            <Typography variant="body2">{v}{src(s)}</Typography>
                        </Box>
                    ))}
                    {t.deal && <Typography variant="body2" sx={{ mt: 1 }}><Link {...linkProps(`/cat-bonds/${t.deal}/`)}>Deal page →</Link></Typography>}
                </Card>
            </Box>
            <Card sx={CARD}>
                <H2>Sources</H2>
                {t.sources.map((s, i) => <Typography key={s.url} variant="body2" sx={{ py: 0.3 }}>[{i + 1}] <Link href={s.url} target="_blank" rel="noopener noreferrer">{s.title}</Link></Typography>)}
                <Typography variant="caption" color="text.secondary" component="div" sx={{ mt: 1 }}>
                    Figures as published by the sponsor or public body. Layers marked ≈ have bounds worked out from the published figures. Not advice. <Link href="/reinsurance/guides/reading-a-reinsurance-tower/">How to read a tower</Link>.
                </Typography>
            </Card>
            {data.others.length > 0 && (
                <Card sx={CARD}>
                    <H2>Other towers</H2>
                    {data.others.map((o) => <Typography key={o.slug} variant="body2" sx={{ py: 0.3 }}><Link {...linkProps(`/reinsurance/towers/${o.slug}/`)}>{o.title}</Link></Typography>)}
                </Card>
            )}
        </>
    );
}

export function ilsView(path) {
    const p = path.split('/').filter(Boolean);
    if (p[0] === 'cat-bonds' && p[1]) return { view: 'deal', id: p[1] };
    if (p[0] === 'reinsurance' && p[1] === 'towers' && p[2]) return { view: 'tower', id: p[2] };
    return { view: 'hub' };
}

function TowerHeading({ id }) {
    const [name, setName] = React.useState('Reinsurance tower');
    React.useEffect(() => { fetch(`${API}ils/tower/${encodeURIComponent(id)}`).then((r) => (r.ok ? r.json() : null)).then((x) => x && setName(x.tower.title)).catch(() => {}); }, [id]);
    return <>{name}</>;
}

function DealHeading({ id }) {
    const [name, setName] = React.useState(id.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()));
    React.useEffect(() => { fetch(`${API}ils/deal/${encodeURIComponent(id)}`).then((r) => (r.ok ? r.json() : null)).then((x) => x && setName(dealName(x.deal))).catch(() => {}); }, [id]);
    return <>{name}</>;
}

export default function ReinsuranceHub({ path }) {
    const v = ilsView(path || '/reinsurance/');
    React.useEffect(() => {
        if (v.view === 'hub') setPageMeta('Cat bond tracker, reinsurance towers & ILS market · InsuranceWatcher',
            'Every cat bond and ILS deal we track, reinsurance towers drawn from sponsors\' own figures, which bonds sit near live catastrophes, plus sidecars, retro, parametric and renewal pricing.');
    }, [v.view]);
    return (
        <div className="page">
            <Box sx={{ pt: { xs: 3, sm: 4 }, pb: 1.5 }}>
                {v.view !== 'hub' && <Link {...linkProps('/reinsurance/')} underline="hover" color="text.secondary" sx={{ fontSize: 14 }}>← Reinsurance, cat bonds & ILS</Link>}
                <Typography component="h1" sx={{ fontSize: { xs: '1.5rem', sm: '1.9rem' }, fontWeight: 700, letterSpacing: '-0.02em' }}>
                    {v.view === 'deal' ? <DealHeading id={v.id} /> : v.view === 'tower' ? <TowerHeading id={v.id} /> : 'Reinsurance, cat bonds & ILS'}
                </Typography>
                {v.view === 'hub' && <>
                    <Typography color="text.secondary" sx={{ mt: 0.5 }}>
                        Every catastrophe bond and ILS deal we can find, one record each, with real reinsurance towers drawn from sponsors' own figures and a live check of which bonds sit near today's catastrophes. Plus sidecars, retro, parametric cover and renewal pricing.
                    </Typography>
                    <UpdatedNote name="ils" />
                </>}
            </Box>
            {v.view === 'deal' ? <DealPage id={v.id} /> : v.view === 'tower' ? <TowerPage slug={v.id} /> : <Hub />}
        </div>
    );
}

