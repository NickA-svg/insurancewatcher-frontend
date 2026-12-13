import React from 'react';
import { Alert, Box, Card, Chip, CircularProgress, Collapse, Link, Stack, Typography, useMediaQuery } from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import { LineChart } from '@mui/x-charts/LineChart';
import WeeklyBrief from '../components/WeeklyBrief';
import { ThisWeek, UpdatedNote } from '../components/MonitorBits';
import LatestLosses from '../components/LatestLosses';
import { linkProps, navigate, setPageMeta } from '../router';
import "../assets/app.css"

const ENERGY_LINES = ['energy'];

const API = process.env.REACT_APP_API_KEY;
const fmtDate = (d) => (d ? new Date(String(d).slice(0, 10) + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '');
const monthLabel = (m) => { const [y, mo] = m.split('-').map(Number); return new Date(y, mo - 1, 1).toLocaleDateString('en-GB', { month: 'short', year: '2-digit' }); };
const ext = { target: '_blank', rel: 'noopener noreferrer' };
const pct = (v) => `${v > 0 ? '+' : ''}${v}%`;
const pFmt = (p) => (p < 0.001 ? 'p<0.001' : `p=${p.toFixed(p < 0.1 ? 3 : 2)}`);

export const SEGMENT_STYLE = {
    upstream: { label: 'Upstream & offshore', color: '#1f6f8b' },
    downstream: { label: 'Refining & petrochemical', color: '#c0392b' },
    midstream: { label: 'Pipelines, LNG & storage', color: '#d9822b' },
    power: { label: 'Power generation & grid', color: '#7c5cc4' },
    renewables: { label: 'Renewables & storage', color: '#2e9e6a' },
    multi: { label: 'Energy infrastructure (several)', color: '#64748b' },
};

// Which covers a loss of this kind usually tests. General London market practice, not policy advice: wordings vary.
const COVER = {
    upstream: { base: ['Physical damage'], blowout: ['Control of well (OEE)', 'Seepage & pollution'], fire: ['Loss of production income'],
        spill: ['Seepage & pollution'], weather: ['Named windstorm sublimit'], attack: ['Political violence'], none: ['Loss of production income'] },
    downstream: { base: ['Property damage', 'Business interruption'], spill: ['Pollution liability'], fire: ['Third-party liability'],
        weather: ['Named windstorm sublimit'], attack: ['Political violence'] },
    midstream: { base: ['Property damage'], spill: ['Pollution liability', 'Third-party liability'], fire: ['Business interruption'],
        attack: ['Political violence', 'Terrorism'], cyber: ['Cyber exclusion (CL380) check'] },
    power: { base: ['Property damage', 'Machinery breakdown'], fire: ['Business interruption'], breakdown: ['Business interruption'],
        weather: ['Nat cat sublimit'], attack: ['Terrorism / sabotage'] },
    renewables: { base: ['Operational all risks'], breakdown: ['Serial defect', 'Business interruption'], fire: ['Business interruption'],
        weather: ['Nat cat sublimit'] },
};
// Attacks: energy property policies usually exclude war, so missile and drone damage lands on standalone political violence / war cover
const coversFor = (e) => {
    if (e.peril === 'attack') return e.conflict ? ['Political violence & war', 'War exclusion test'] : ['Terrorism & sabotage', 'Political violence'];
    const c = COVER[e.segment] || {}; return [...(c.base || []), ...(c[e.peril || 'none'] || [])];
};
const LINE_COLOR = { 'Energy': '#c0392b', 'Political violence': '#7c5cc4', 'Marine': '#1f6f8b', 'Aviation': '#64748b', 'Across classes': '#111827' };

function ConflictSection({ c }) {
    const [more, setMore] = React.useState(false);
    return (
        <Card id="conflict" sx={{ p: { xs: 2, sm: 2.5 }, mb: 2, borderColor: '#f0c79c', bgcolor: '#fffaf4' }}>
            <Typography variant="subtitle1" component="h2">{c.name}: energy assets hit and what it is costing insurers</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
                Since {new Date(c.since + 'T00:00:00').toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}, as reported in the headlines this site collects. Energy property policies usually exclude war, so
                missile and drone damage falls mainly on political violence and war covers, alongside marine war for ships. Every item links to its source.
            </Typography>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2.5 }}>
                <Box>
                    <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.5 }}>Energy assets hit · {c.assets.length}</Typography>
                    <Box sx={{ position: 'relative', pl: 2, borderLeft: '2px solid #f0c79c' }}>
                        {c.assets.map((a) => (
                            <Box key={a.link} sx={{ mb: 1.25, position: 'relative' }}>
                                <Box sx={{ position: 'absolute', left: -21, top: 5, width: 10, height: 10, borderRadius: '50%', bgcolor: (SEGMENT_STYLE[a.segment] || {}).color || '#d9822b' }} />
                                <Link href={a.link} {...ext} underline="hover" color="inherit" sx={{ fontWeight: 500, fontSize: 14 }}>{a.title}</Link>
                                <Typography variant="caption" color="text.secondary" component="div">
                                    {fmtDate(a.published)} · {(SEGMENT_STYLE[a.segment] || {}).label}{a.region ? ` · ${a.region}` : ''}{a.source ? ` · ${a.source}` : ''}
                                </Typography>
                            </Box>
                        ))}
                    </Box>
                    <Typography variant="caption" color="text.secondary" component="div">
                        Tankers and LNG carriers hit at sea are in the <Link {...linkProps('/marine-monitor/')}>Marine War Monitor</Link>.
                    </Typography>
                </Box>
                <Box>
                    <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.5 }}>What insurers are reporting</Typography>
                    {c.losses.slice(0, more ? 30 : 6).map((l) => (
                        <Box key={l.link} sx={{ py: 0.75, borderBottom: '1px solid #f3e4d2' }}>
                            <Stack direction="row" spacing={0.75} alignItems="center" sx={{ mb: 0.25 }} flexWrap="wrap" useFlexGap>
                                {l.figure && <Chip size="small" label={l.figure.label} sx={{ height: 20, fontSize: 11, fontWeight: 700, bgcolor: '#fdecea', color: '#8b1e1e' }} />}
                                <Chip size="small" label={l.line} sx={{ height: 20, fontSize: 11, bgcolor: '#fff', border: `1px solid ${LINE_COLOR[l.line] || '#ccc'}`, color: LINE_COLOR[l.line] }} />
                                <Typography variant="caption" color="text.secondary">{fmtDate(l.published)}</Typography>
                            </Stack>
                            <Link href={l.link} {...ext} underline="hover" color="inherit" sx={{ fontSize: 14 }}>{l.title}</Link>
                        </Box>
                    ))}
                    {c.losses.length > 6 && <Chip size="small" sx={{ mt: 1 }} icon={more ? <ExpandLessIcon /> : <ExpandMoreIcon />} label={more ? 'Show fewer' : `Show all ${c.losses.length}`} onClick={() => setMore(!more)} />}
                    {c.market.length > 0 && <>
                        <Typography variant="body2" sx={{ fontWeight: 700, mt: 2, mb: 0.5 }}>How the market is responding</Typography>
                        {c.market.map((m) => (
                            <Typography key={m.link} variant="body2" sx={{ py: 0.25, fontSize: 13.5 }}>
                                <Link href={m.link} {...ext} underline="hover" color="inherit">{m.title}</Link>
                                <span style={{ color: '#8796a2' }}> · {fmtDate(m.published)}</span>
                            </Typography>
                        ))}
                    </>}
                </Box>
            </Box>
            <Typography variant="caption" color="text.secondary" component="div" sx={{ mt: 1.5 }}>
                Loss figures are as each linked report states them and may cover several classes; early estimates often move. Covers described are
                general market practice, not advice: wordings vary, and war, terrorism and cyber exclusions decide much of who pays.
            </Typography>
        </Card>
    );
}

const OFFSHORE_COLOR = { fires: '#c0392b', gas_releases: '#d9822b', spills: '#1f6f8b', explosions: '#7c5cc4', loss_of_well_control: '#111827', collisions: '#64748b', fatalities: '#8b1e3f' };

function Tile({ value, label, sub, color }) {
    return (
        <Card sx={{ p: 2, flex: '1 1 170px', minWidth: 0 }}>
            <Typography sx={{ fontSize: '1.8rem', fontWeight: 700, lineHeight: 1.1, color }}>{value}</Typography>
            <Typography variant="body2" sx={{ fontWeight: 600, mt: 0.5 }}>{label}</Typography>
            {sub && <Typography variant="caption" color="text.secondary" component="div">{sub}</Typography>}
        </Card>
    );
}
function Section({ title, help, children, id }) {
    return (
        <Card id={id} sx={{ p: { xs: 2, sm: 2.5 }, mb: 2 }}>
            <Typography variant="subtitle1" component="h2">{title}</Typography>
            {help && <Typography variant="body2" color="text.secondary" sx={{ mb: 1.25 }}>{help}</Typography>}
            {children}
        </Card>
    );
}
function Trend({ t, label }) {
    if (!t) return <Typography variant="caption" color="text.secondary">—</Typography>;
    const color = !t.significant ? 'text.secondary' : t.pct_per_year > 0 ? '#c0392b' : '#2e7d5b';
    return (
        <Box>
            <Typography variant="body2" sx={{ fontWeight: 700, color }}>{t.significant ? `${pct(t.pct_per_year)} a year` : 'No clear trend'}</Typography>
            <Typography variant="caption" color="text.secondary" component="div">{label} · {pFmt(t.p_adj)}{t.significant ? '' : ` (${pct(t.pct_per_year)})`}</Typography>
        </Box>
    );
}
function Line({ series, height, yLabel, isMobile, valueFmt }) {
    const months = series[0].data.map((x) => x.month);
    return (
        <Box sx={{ height }}>
            <LineChart
                xAxis={[{ scaleType: 'point', data: months, valueFormatter: monthLabel, tickInterval: (v, i) => i % (isMobile ? 12 : 6) === 0,
                    tickLabelStyle: { fontSize: 12, fill: '#4b5a66' } }]}
                yAxis={[{ tickNumber: 4, label: yLabel, tickLabelStyle: { fontSize: 12, fill: '#4b5a66' } }]}
                series={series.map((s) => ({ data: s.data.map((x) => x.value), color: s.color, label: s.label, showMark: false,
                    valueFormatter: valueFmt }))}
                slotProps={{ legend: { hidden: true } }}
                margin={{ left: 44, right: 10, top: 10, bottom: 24 }}
            />
        </Box>
    );
}

function EventRow({ e }) {
    const [open, setOpen] = React.useState(false);
    const st = SEGMENT_STYLE[e.segment];
    const more = e.headlines.length - 1;
    return (
        <Box sx={{ py: 1, borderBottom: '1px solid #eef2f5' }}>
            <Stack direction="row" spacing={1} alignItems="flex-start">
                <Box sx={{ width: 9, height: 9, borderRadius: '50%', bgcolor: st.color, mt: '6px', flexShrink: 0 }} />
                <Box sx={{ minWidth: 0, flex: 1 }}>
                    <Link href={e.link} {...ext} underline="hover" color="inherit" sx={{ fontWeight: 500, fontSize: 14 }}>{e.title}</Link>
                    <Typography variant="caption" color="text.secondary" component="div">
                        {fmtDate(e.first)} · {st.label} · {e.peril_label}{e.region ? ` · ${e.region}` : ''}
                    </Typography>
                    <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap sx={{ mt: 0.5 }}>
                        {e.loss && <Chip size="small" component="a" clickable href={e.loss.link} {...ext}
                            label={`Market loss reported: ${e.loss.label}`} sx={{ height: 20, fontSize: 11, bgcolor: '#fdecea', color: '#8b1e1e', fontWeight: 600 }} />}
                        {e.conflict && <Chip size="small" component="a" clickable href="#conflict" label="Middle East conflict" sx={{ height: 20, fontSize: 11, bgcolor: '#fff1e0', color: '#8a4b0b', fontWeight: 600 }} />}
                        {coversFor(e).map((c) => <Chip key={c} size="small" label={c} sx={{ height: 20, fontSize: 11, bgcolor: '#f3f6f8' }} />)}
                        {more > 0 && <Chip size="small" onClick={() => setOpen(!open)} icon={open ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                            label={`${more} more report${more > 1 ? 's' : ''}`} sx={{ height: 20, fontSize: 11 }} />}
                    </Stack>
                    <Collapse in={open}>
                        {e.headlines.filter((h) => h.link !== e.link).map((h) => (
                            <Typography key={h.link} variant="body2" sx={{ mt: 0.5, fontSize: 13 }}>
                                <Link href={h.link} {...ext} underline="hover" color="text.secondary">{h.title}</Link>
                                <span style={{ color: '#8796a2' }}> · {fmtDate(h.published)} · {h.source}</span>
                            </Typography>
                        ))}
                    </Collapse>
                </Box>
            </Stack>
        </Box>
    );
}

export default function EnergyMonitor() {
    const [d, setD] = React.useState(null);
    const [err, setErr] = React.useState(false);
    const [seg, setSeg] = React.useState('');
    const [showAll, setShowAll] = React.useState(false);
    const [metric, setMetric] = React.useState('fires');
    const isMobile = useMediaQuery('(max-width:600px)');

    React.useEffect(() => {
        setPageMeta('The energy insurance market: losses, offshore safety trends, values and prices · InsuranceWatcher',
            'Refinery, offshore, pipeline, power and renewables loss events with market-loss figures, US offshore incident trends per barrel, oil prices, replacement-cost inflation and energy insurance rate signals. Every item linked to its source.');
        fetch(`${API}energy`).then((r) => (r.ok ? r.json() : Promise.reject())).then(setD).catch(() => setErr(true));
    }, []);

    if (err) return <div className="page"><Alert severity="warning" sx={{ mt: 3 }}>The energy insurance market page couldn't load. Please try again shortly.</Alert></div>;
    if (!d) return <div className="page"><div className="loader-div"><CircularProgress color="secondary" /></div></div>;

    const t = d.tiles;
    const list = d.events.filter((e) => !seg || e.segment === seg);
    const shown = showAll ? list : list.slice(0, 12);
    const brent = d.prices.energy_brent, hh = d.prices.energy_henry_hub, ppi = d.prices.energy_ppi_ogfm;
    const off = d.offshore;
    const m = off && off.metrics.find((x) => x.key === metric);

    return (
        <div className="page">
            <Box sx={{ pt: { xs: 3, sm: 4 }, pb: 1.5 }}>
                <Typography component="h1" sx={{ fontSize: { xs: '1.5rem', sm: '1.9rem' }, fontWeight: 700, letterSpacing: '-0.02em' }}>The energy insurance market</Typography>
                <Typography color="text.secondary" sx={{ mt: 0.5 }}>
                    Energy insurance is what lets the world drill, refine, pipe and generate with confidence, and finance the wind farms and batteries of the
                    transition. This page reads the sector the way an energy underwriter does: what is going wrong, whether the risk is getting better or
                    worse, what is moving values, and where pricing is heading. Every item links to its source.
                </Typography>
                <UpdatedNote name="energy" />
            </Box>

            <LatestLosses lines={ENERGY_LINES} filter="energy" title="Latest energy losses" />

            <Card sx={{ p: { xs: 2, sm: 2.5 }, mb: 2, bgcolor: '#f3faf9', borderColor: '#cfe9e6' }}>
                <Typography variant="subtitle1" component="h2" sx={{ mb: 0.75 }}>What the data says</Typography>
                <Box component="ul" sx={{ m: 0, pl: 2.25 }}>
                    {d.insights.map((s) => <Typography component="li" variant="body2" key={s} sx={{ mb: 0.5 }}>{s}</Typography>)}
                </Box>
            </Card>

            <ThisWeek anchor="losses" anchorLabel="Loss tracker"
                items={(d.events || []).map((x) => ({ date: x.last || x.first, label: x.title, href: x.link, external: true,
                    meta: [x.segment_label, x.peril_label, x.region].filter(Boolean).join(' · ') }))} />

            <Stack direction="row" spacing={1.5} useFlexGap flexWrap="wrap" sx={{ mb: 2 }}>
                {d.conflict && <Tile value={t.conflict_largest || t.conflict_assets} label="Middle East conflict"
                    sub={`${t.conflict_assets} energy assets hit${t.conflict_largest ? ' · largest loss figure reported' : ''}`} color="#b45309" />}
                <Tile value={t.events12} label="Energy loss events" sub={`last 12 months · ${t.with_figure12} with a market-loss figure`} color="#c0392b" />
                {brent && <Tile value={`$${Math.round(brent.latest.value)}`} label="Brent crude" sub={`${monthLabel(brent.latest.month)} average · ${pct(brent.change_pct)} on a year`} color="#1f6f8b" />}
                {ppi && <Tile value={pct(Math.round(ppi.since_base_pct))} label="Oilfield equipment costs" sub="since Jan 2020 · US producer prices" color="#d9822b" />}
                {t.momentum && t.momentum.signals >= 10 && <Tile value={`${t.momentum.value > 0 ? '+' : ''}${t.momentum.value}`} label="Energy rate momentum" sub={`${t.momentum.quarter} · ${t.momentum.signals} rate headlines`} color={t.momentum.value > 0 ? '#d9822b' : '#3b82c4'} />}
            </Stack>

            {d.conflict && <ConflictSection c={d.conflict} />}

            <WeeklyBrief tag="Energy" hideMonitor onTheme={() => navigate('/news/energy/')} />

            <Section id="losses" title="Energy loss tracker" help="Fires, blowouts, ruptures, breakdowns and attacks at energy assets, as reported in the headlines this site collects. Several reports of one loss are grouped into one event. The chips show which covers a loss of that kind usually tests.">
                <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap sx={{ mb: 1.25 }}>
                    <Chip size="small" label={`All · ${d.events.length}`} onClick={() => setSeg('')} color={!seg ? 'secondary' : 'default'} variant={!seg ? 'filled' : 'outlined'} />
                    {d.segments.map((s) => (
                        <Chip key={s.segment} size="small" onClick={() => setSeg(seg === s.segment ? '' : s.segment)}
                            icon={<Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: SEGMENT_STYLE[s.segment].color, ml: '8px !important' }} />}
                            label={`${s.label} · ${s.n12}`} color={seg === s.segment ? 'secondary' : 'default'} variant={seg === s.segment ? 'filled' : 'outlined'} />
                    ))}
                </Stack>
                {list.length === 0 ? <Typography variant="body2" color="text.secondary">No loss events reported in the last 12 months{seg ? ' for this segment' : ''}.</Typography> : (
                    <Box>
                        {shown.map((e) => <EventRow key={e.link} e={e} />)}
                        {list.length > 12 && (
                            <Box sx={{ mt: 1 }}><Chip size="small" icon={showAll ? <ExpandLessIcon /> : <ExpandMoreIcon />} label={showAll ? 'Show fewer' : `Show all ${list.length}`} onClick={() => setShowAll(!showAll)} /></Box>
                        )}
                    </Box>
                )}
                {d.frequency && (
                    <Typography variant="body2" sx={{ mt: 1.5 }}>
                        <b>Frequency check:</b> {d.frequency.last12} events in the last 12 months against {d.frequency.prior12} in the 12 before.
                        {' '}{d.frequency.significant
                            ? `After allowing for the volume of energy news, that is a significant ${d.frequency.ratio > 1 ? 'rise' : 'fall'} (rate ratio ${d.frequency.ratio}, ${pFmt(d.frequency.p)}).`
                            : `After allowing for the volume of energy news, the difference is not statistically significant (${pFmt(d.frequency.p)}).`}
                    </Typography>
                )}
                <Typography variant="caption" color="text.secondary" component="div" sx={{ mt: 1 }}>
                    Found automatically in headlines from public RSS feeds, so it covers losses the insurance and business press reported, not every loss.
                    Lawsuits, fines and inquiries into old events are left out. Covers are general market practice, not advice: wordings vary.
                </Typography>
            </Section>

            {d.market_losses.length > 0 && (
                <Section title="Reported market losses" help="The largest market or insured loss figures the trade press has put on single energy events in the last three years, as the linked report states them. Early figures often move.">
                    {d.market_losses.map((e) => (
                        <Box key={e.loss.link} sx={{ py: 0.75, display: 'flex', gap: 1.5, alignItems: 'baseline', borderBottom: '1px solid #eef2f5', '&:last-child': { borderBottom: 0 } }}>
                            <Typography variant="body2" sx={{ fontWeight: 700, color: '#8b1e1e', minWidth: 104, whiteSpace: 'nowrap' }}>{e.loss.label}</Typography>
                            <Box sx={{ minWidth: 0 }}>
                                <Link href={e.loss.link} {...ext} underline="hover" color="inherit" sx={{ fontSize: 14 }}>{e.loss.title}</Link>
                                <Typography variant="caption" color="text.secondary" component="div">{fmtDate(e.loss.published)} · {SEGMENT_STYLE[e.segment].label}</Typography>
                            </Box>
                        </Box>
                    ))}
                </Section>
            )}

            {off && m && (
                <Section title="Is offshore risk getting better or worse?" help={`US offshore incidents reported to BSEE, per million barrels a day of US offshore crude output (EIA), ${off.metrics[0].first}–${off.metrics[0].last}. Rates rather than counts, so a busier basin doesn't look riskier just because it is busier.`}>
                    <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap sx={{ mb: 1 }}>
                        {off.metrics.map((x) => (
                            <Chip key={x.key} size="small" label={x.label} onClick={() => setMetric(x.key)}
                                color={metric === x.key ? 'secondary' : 'default'} variant={metric === x.key ? 'filled' : 'outlined'} />
                        ))}
                    </Stack>
                    <Box sx={{ height: 190 }}>
                        <LineChart
                            xAxis={[{ scaleType: 'point', data: off.series.map((r) => r.year), tickInterval: (v, i) => i % (isMobile ? 4 : 2) === 0,
                                tickLabelStyle: { fontSize: 12, fill: '#4b5a66' } }]}
                            yAxis={[{ tickNumber: 4, tickLabelStyle: { fontSize: 12, fill: '#4b5a66' } }]}
                            series={[{ data: off.series.map((r) => r[`${metric}_rate`]), color: OFFSHORE_COLOR[metric], label: `${m.label} per million b/d`,
                                valueFormatter: (v) => { const r = off.series.find((x) => x[`${metric}_rate`] === v);
                                    return r ? `${v} per m b/d (${r[metric]} reported, ${r.basis})` : `${v} per m b/d`; } }]}
                            slotProps={{ legend: { hidden: true } }}
                            margin={{ left: 36, right: 10, top: 10, bottom: 24 }}
                        />
                    </Box>
                    <Typography variant="body2" sx={{ mt: 0.5, mb: 1.5 }}><b>{m.label}</b>: {m.meaning}. Latest year: {m.latest} reported, {m.latest_rate} per million b/d.</Typography>
                    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', sm: '1.3fr 1fr 1fr' }, columnGap: 2, rowGap: 1, alignItems: 'start' }}>
                        <Typography variant="caption" sx={{ fontWeight: 700, display: { xs: 'none', sm: 'block' } }}>Measure</Typography>
                        <Typography variant="caption" sx={{ fontWeight: 700, display: { xs: 'none', sm: 'block' } }}>Since {off.metrics[0].first}</Typography>
                        <Typography variant="caption" sx={{ fontWeight: 700, display: { xs: 'none', sm: 'block' } }}>Since 2018</Typography>
                        {off.metrics.map((x) => (
                            <React.Fragment key={x.key}>
                                <Typography variant="body2" sx={{ gridColumn: { xs: '1 / span 2', sm: 'auto' }, fontWeight: 600, pt: { xs: 1, sm: 0 } }}>{x.label}</Typography>
                                <Trend t={x.long} label={`since ${x.first}`} />
                                <Trend t={x.recent} label="since 2018" />
                            </React.Fragment>
                        ))}
                    </Box>
                    <Typography variant="caption" color="text.secondary" component="div" sx={{ mt: 1.25 }}>
                        Trend: log-linear (quasi-Poisson) model of incidents with production as exposure; a trend is shown only where it passes a 5% test after a
                        Holm correction across the seven measures. BSEE counts fiscal years to 2017 and calendar years from 2018, and an incident can fall in more
                        than one category; part of any rise in minor events reflects better reporting. Sources: <Link href={off.source} {...ext}>BSEE Offshore Incident Statistics</Link>,{' '}
                        <Link href={d.sources.eia} {...ext}>EIA Federal Offshore crude production</Link> (US government, public domain).
                    </Typography>
                </Section>
            )}

            {(brent || ppi) && (
                <Section title="What is moving values and exposure" help="Energy prices drive declared business-interruption values and, with a lag, drilling activity and premium. Equipment prices drive what it costs to rebuild.">
                    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2 }}>
                        {brent && (
                            <Box>
                                <Typography variant="body2" sx={{ fontWeight: 700 }}>Brent crude, $/bbl (monthly average)</Typography>
                                <Typography variant="caption" color="text.secondary" component="div">
                                    {monthLabel(brent.latest.month)}: ${brent.latest.value.toFixed(0)} · {pct(brent.change_pct)} on a year · 12-month range ${brent.low12.toFixed(0)}–${brent.high12.toFixed(0)}
                                </Typography>
                                <Line series={[{ data: brent.series, color: '#1f6f8b', label: 'Brent' }]} height={170} isMobile={isMobile} valueFmt={(v) => `$${v.toFixed(1)}`} />
                                {hh && <Typography variant="caption" color="text.secondary" component="div">
                                    Henry Hub gas: ${hh.latest.value.toFixed(2)}/MMBtu in {monthLabel(hh.latest.month)}, {pct(hh.change_pct)} on a year.</Typography>}
                            </Box>
                        )}
                        {ppi && (
                            <Box>
                                <Typography variant="body2" sx={{ fontWeight: 700 }}>Oil & gas field machinery prices (index)</Typography>
                                <Typography variant="caption" color="text.secondary" component="div">
                                    {pct(Math.round(ppi.since_base_pct))} since Jan 2020{ppi.change_12m_pct != null ? ` · ${pct(ppi.change_12m_pct)} in the last 12 months` : ''}
                                </Typography>
                                <Line series={[{ data: ppi.series, color: '#d9822b', label: 'PPI' }]} height={170} isMobile={isMobile} valueFmt={(v) => v.toFixed(1)} />
                                <Typography variant="caption" color="text.secondary" component="div">
                                    A rough guide to replacement-cost inflation for upstream equipment: worth checking against declared values at renewal.
                                </Typography>
                            </Box>
                        )}
                    </Box>
                    <Typography variant="caption" color="text.secondary" component="div" sx={{ mt: 1.25 }}>
                        Sources: US EIA prices (<Link href={`${d.sources.fred}DCOILBRENTEU`} {...ext}>Brent</Link>, <Link href={`${d.sources.fred}DHHNGSP`} {...ext}>Henry Hub</Link>) and
                        BLS producer price index <Link href={`${d.sources.fred}PCU333132333132`} {...ext}>PCU333132333132</Link>, via FRED, Federal Reserve Bank of St. Louis.
                    </Typography>
                </Section>
            )}

            <Section title="Pricing signals" help="Published moves in energy insurance rates, as the linked report states them.">
                {d.rates.length === 0 ? <Typography variant="body2" color="text.secondary">No energy rate headlines in the last two years.</Typography> : d.rates.map((r) => (
                    <Box key={r.link} sx={{ py: 0.5, display: 'flex', gap: 1, alignItems: 'baseline' }}>
                        <Typography variant="body2" sx={{ fontWeight: 700, color: r.direction > 0 ? '#d9822b' : '#3b82c4', minWidth: 52 }}>
                            {r.pct_high != null ? `${r.direction > 0 ? '+' : '−'}${Math.round(Math.abs(r.direction > 0 ? r.pct_high : r.pct_low))}%` : r.direction > 0 ? 'up' : 'down'}
                        </Typography>
                        <Link href={r.link} {...ext} underline="hover" color="inherit" sx={{ fontSize: 14 }}>{r.title}</Link>
                        <Typography variant="caption" color="text.secondary" sx={{ whiteSpace: 'nowrap' }}>{fmtDate(r.published)}</Typography>
                    </Box>
                ))}
            </Section>

            <Section title="Storms near the US Gulf producing region" help="Tropical cyclones tracked by the Cat Monitor near the US Gulf in the last 13 months: the main nat cat peril for offshore and coastal energy.">
                {d.storms.length === 0 ? <Typography variant="body2" color="text.secondary">None in the last 13 months.</Typography> : d.storms.map((s) => (
                    <Typography key={s.slug} variant="body2" sx={{ py: 0.25 }}>
                        <Link {...linkProps(`/cat-monitor/${s.slug}/`)} underline="hover">{s.label}</Link>
                        <span style={{ color: '#8796a2' }}> · {fmtDate(s.start_date)}{s.alert ? ` · ${s.alert} alert` : ''}</span>
                    </Typography>
                ))}
            </Section>

            <Typography variant="caption" color="text.secondary" component="div" sx={{ mb: 3 }}>
                Sources: headlines from public RSS feeds, each linked to its publisher; BSEE and EIA (US government, public domain); prices and producer prices
                from EIA and BLS via FRED. Loss events, segments and cover links are InsuranceWatcher's own classification. Not insurance, legal or investment advice.
            </Typography>
        </div>
    );
}
