import React from 'react';
import { Alert, Box, Button, Card, Chip, CircularProgress, FormControlLabel, InputAdornment, Link, OutlinedInput, Stack, Switch, Tooltip, Typography } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import LinkIcon from '@mui/icons-material/Link';
import EstimateChart from '../components/EstimateChart';
import EventMap from '../components/EventMap';
import { ThisWeek, UpdatedNote } from '../components/MonitorBits';
import { KpiTile } from '../components/CyberTop';
import { SinceStrip, TileRow, usePreviousVisit, weeklyCounts } from '../components/Revisit';
import { linkProps, setPageMeta } from '../router';
import FollowButton from '../components/FollowButton';
import { PERILS } from '../follows';
import "../assets/app.css"

const API = process.env.REACT_APP_API_KEY;
const HAZARDS = [["", "All hazards"], ["TC", "Hurricanes & typhoons"], ["EQ", "Earthquakes"], ["FL", "Floods"], ["WF", "Wildfires"], ["WS", "Windstorms"], ["VO", "Volcanoes"]];
const PERIODS = [[90, "90 days"], [365, "12 months"], [0, "All"]];
const fmtDate = (d) => (d ? new Date(String(d).slice(0, 10) + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '');
// Two dates per event: when it happened, and when the market story last moved (newest headline or loss estimate).
// The update is shown only when it came after the event itself, and flagged when it is recent, so a new estimate for
// a July quake reads as 'updated 19 Dec', not as a new event.
const dayDiff = (a, b) => (new Date(String(a).slice(0, 10)) - new Date(String(b).slice(0, 10))) / 864e5;
const laterUpdate = (ev) => (ev.last_update && dayDiff(ev.last_update, ev.end_date || ev.start_date) >= 2 ? ev.last_update : null);
const recentUpdate = (ev) => { const u = laterUpdate(ev); return u && dayDiff(new Date().toISOString(), u) <= 7 ? u : null; };
const fmtShort = (d) => new Date(String(d).slice(0, 10) + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
function UpdatedTag({ ev }) {
    const u = laterUpdate(ev);
    if (!u) return null;
    const fresh = recentUpdate(ev);
    return <span style={fresh ? { color: '#0b6e69', fontWeight: 700 } : undefined}> · updated {fresh ? fmtShort(u) : fmtDate(u)}</span>;
}
const curSym = (c) => ({ USD: '$', EUR: '€', GBP: '£' }[c] || (c ? c + ' ' : '$'));
const bn = (v) => (v >= 10e9 ? (v / 1e9).toFixed(0) : (v / 1e9).toFixed(1));
// Latest industry range from an event's estimates (oldest first): the last four named estimates, in the currency of the
// most recent one only, ignoring figures below a quarter of the largest (usually partial or misread).
const latestRange = (estimates) => {
    const named = (estimates || []).filter((e) => e.estimator).slice(-4);
    if (!named.length) return null;
    const currency = named[named.length - 1].currency;
    const same = named.filter((e) => e.currency === currency);
    const top = Math.max(...same.map((e) => e.high));
    const kept = same.filter((e) => e.high >= 0.25 * top);
    return { lo: Math.min(...kept.map((e) => e.low)), hi: Math.max(...kept.map((e) => e.high)), currency };
};
// under a billion reads as millions ('CAD 770m', not 'CAD 0.8bn')
const amt = (v) => (v < 1e9 ? `${Math.round(v / 1e6)}m` : `${bn(v)}bn`);
const range = (lo, hi, c) => (lo === null || lo === undefined ? null : lo === hi ? `${curSym(c)}${amt(lo)}`
    : hi < 1e9 || lo >= 1e9 ? `${curSym(c)}${amt(lo).replace(/[mn]+$|bn$/, '')}–${amt(hi)}` : `${curSym(c)}${amt(lo)}–${amt(hi)}`);

function AlertDot({ alert }) {
    if (!alert) return null;
    const color = alert === 'red' ? '#c62828' : alert === 'orange' ? '#d97706' : '#2e7d32';
    return <Chip size="small" label={`${alert[0].toUpperCase() + alert.slice(1)} alert`} variant="outlined"
        sx={{ color, borderColor: color, height: 22, '& .MuiChip-label': { px: 1 } }} />;
}

// Market attention: how much re/insurance coverage an event drew, ranked against every other event (see the API's
// /events/attention for the cut points and the live test of its association with insured losses).
const ATTENTION = {
    high: ['High market attention', 'Among the top fifth of events by market coverage'],
    medium: ['Medium market attention', 'Above the median event by market coverage'],
    low: ['Low market attention', 'Below the median event by market coverage'],
    none: ['No market coverage yet', 'No market headlines linked yet. A quiet event can still produce losses: check the hazard alert'],
};

function AttentionChip({ level }) {
    const a = ATTENTION[level];
    if (!a) return null;
    return (
        <Tooltip title={a[1]} arrow>
            <Chip size="small" label={a[0]} variant="outlined"
                sx={{ height: 22, color: '#33475b', borderColor: level === 'high' ? '#33475b' : '#c3ccd4', fontWeight: level === 'high' ? 600 : 400, '& .MuiChip-label': { px: 1 } }} />
        </Tooltip>
    );
}

const pFmt = (p) => (p < 0.001 ? 'p < 0.001' : `p = ${p.toFixed(3)}`);

// The association is only stated while the live test clears p < 0.05 with at least 30 estimated events.
function AttentionNote({ compact = false }) {
    const [a, setA] = React.useState(null);
    React.useEffect(() => { fetch(`${API}events/attention`).then((r) => (r.ok ? r.json() : null)).then(setA).catch(() => {}); }, []);
    if (!a || !a.significant) return null;
    const t = a.test;
    return (
        <Typography variant="body2" color="text.secondary" sx={{ mt: compact ? 1 : 1.25, fontSize: 13 }}>
            <b>Market attention</b> ranks events by how much re/insurance market coverage they draw, leaving out headlines that quote a loss figure.
            {' '}Across {t.n} events with a published industry estimate, more attention goes with larger insured losses
            {' '}(Spearman ρ = {t.rho.toFixed(2)}, 95% CI {t.ci[0].toFixed(2)}–{t.ci[1].toFixed(2)}, {pFmt(t.p)}).
            {' '}It ranks events; it is not a loss estimate, and a quiet event can still be costly.
        </Typography>
    );
}

const HAZ_NAME = { TC: 'tropical cyclone', EQ: 'earthquake', FL: 'flood', WF: 'wildfire', WS: 'windstorm', VO: 'volcanic eruption', DR: 'drought' };

function EventDetail({ slug, preloaded, full = false }) {
    const [ev, setEv] = React.useState(preloaded || null);
    const [err, setErr] = React.useState(false);
    const [copied, setCopied] = React.useState(false);
    React.useEffect(() => {
        if (preloaded) { setEv(preloaded); return undefined; }
        let cancelled = false;
        fetch(`${API}events/${encodeURIComponent(slug)}`).then((r) => (r.ok ? r.json() : Promise.reject())).then((d) => { if (!cancelled) setEv(d); }).catch(() => !cancelled && setErr(true));
        return () => { cancelled = true; };
    }, [slug, preloaded]);
    if (err) return <Alert severity="warning" sx={{ mt: 1 }}>This event couldn't load.</Alert>;
    if (!ev) return <div className="loader-div"><CircularProgress size={26} color="secondary" /></div>;
    const est = ev.estimates || [];
    const lr = latestRange(est);
    const share = () => {
        const url = `${window.location.origin}/cat-monitor/${ev.slug}/`;
        (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); }).catch(() => {});
    };
    return (
        <Box sx={{ mt: 2 }}>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={{ xs: 1, sm: 4 }} sx={{ mb: 2 }}>
                <Box><Typography variant="caption" color="text.secondary">Event date</Typography><Typography variant="body2" sx={{ fontWeight: 600 }}>{fmtDate(ev.start_date)}{ev.end_date && ev.end_date !== ev.start_date ? ` – ${fmtDate(ev.end_date)}` : ''}</Typography></Box>
                {laterUpdate(ev) && <Box><Typography variant="caption" color="text.secondary">Latest update</Typography><Typography variant="body2" sx={{ fontWeight: 600, color: recentUpdate(ev) ? '#0b6e69' : undefined }}>{fmtDate(laterUpdate(ev))}</Typography></Box>}
                {ev.severity && <Box><Typography variant="caption" color="text.secondary">Severity</Typography><Typography variant="body2" sx={{ fontWeight: 600 }}>{ev.severity}</Typography></Box>}
                {lr && <Box><Typography variant="caption" color="text.secondary">Latest industry estimates</Typography><Typography variant="body2" sx={{ fontWeight: 600 }}>{range(lr.lo, lr.hi, lr.currency)}</Typography></Box>}
                <Box sx={{ flexGrow: 1 }} />
                {!full && <Button size="small" {...linkProps(`/cat-monitor/${ev.slug}/`)}>Event page</Button>}
                <Button size="small" startIcon={<LinkIcon />} onClick={share}>{copied ? 'Link copied' : 'Copy link'}</Button>
            </Stack>
            {est.length > 0 ? (
                <>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>Industry insured loss estimates over time</Typography>
                    <Typography variant="caption" color="text.secondary">Each point is a published estimate; bars show stated ranges. Third-party figures, linked to their source.</Typography>
                    <EstimateChart estimates={est} />
                </>
            ) : <Typography variant="body2" color="text.secondary">No industry loss estimates published yet.</Typography>}
            {ev.articles && ev.articles.length > 0 && (
                <Box sx={{ mt: 2 }}>
                    <Typography component={full ? 'h2' : 'p'} variant="body2" sx={{ fontWeight: 600, mb: 0.5, fontSize: full ? '1.05rem' : undefined }}>Market headlines ({ev.article_count})</Typography>
                    {ev.articles.slice(0, full ? 50 : 10).map((a) => (
                        <Box key={a.Link} sx={{ py: 0.75, borderBottom: '1px solid #eef2f4' }}>
                            <Link href={a.Link} target="_blank" rel="noopener noreferrer" underline="hover" color="inherit" sx={{ fontWeight: 500 }}>{a.Title}</Link>
                            <Typography variant="caption" color="text.secondary" component="div">{new URL(a.Link).hostname.replace('www.', '')} · {fmtDate(a.YearMonthDay)}</Typography>
                        </Box>
                    ))}
                </Box>
            )}
            {ev.news && ev.news.length > 0 && (
                <Box sx={{ mt: 2 }}>
                    <Typography component={full ? 'h2' : 'p'} variant="body2" sx={{ fontWeight: 600, mb: 0.5, fontSize: full ? '1.05rem' : undefined }}>In the wider news</Typography>
                    <Typography variant="caption" color="text.secondary" component="div" sx={{ mb: 0.5 }}>General news reports of the event, before or alongside insurance-market coverage.</Typography>
                    {ev.news.slice(0, full ? 20 : 5).map((a) => (
                        <Box key={a.Link} sx={{ py: 0.75, borderBottom: '1px solid #eef2f4' }}>
                            <Link href={a.Link} target="_blank" rel="noopener noreferrer" underline="hover" color="inherit" sx={{ fontWeight: 500 }}>{a.Title}</Link>
                            <Typography variant="caption" color="text.secondary" component="div">{(a.Source || new URL(a.Link).hostname).replace('www.', '')} · {fmtDate(a.YearMonthDay)}</Typography>
                        </Box>
                    ))}
                </Box>
            )}
            {ev.source_url && <Typography variant="caption" color="text.secondary" component="div" sx={{ mt: 1 }}>Hazard data: <Link href={ev.source_url} target="_blank" rel="noopener noreferrer">{ev.source_url.includes('usgs') ? 'USGS' : 'GDACS'}</Link></Typography>}
        </Box>
    );
}

function EventRow({ e, open, onToggle }) {
    const est = range(e.est_low, e.est_high, e.est_currency);
    return (
        <div className="event-row" id={`event-${e.slug}`}>
            <Card sx={{ p: { xs: 1.75, sm: 2 }, mb: 1.25 }} onClick={(ev) => { if (!ev.target.closest('a,button')) onToggle(); }}>
                <Stack direction="row" spacing={1.5} alignItems="center">
                    <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                        <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                            <Typography component="h2" sx={{ fontWeight: 600, fontSize: '1.05rem' }}>
                                <a href={`/cat-monitor/${e.slug}/`} onClick={(ev) => { if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.button !== 0) return; ev.preventDefault(); onToggle(); }} style={{ color: 'inherit', textDecoration: 'none' }}>{e.label}</a>
                            </Typography>
                            <AlertDot alert={e.alert} />
                            <AttentionChip level={e.attention} />
                        </Stack>
                        <Typography variant="body2" color="text.secondary">
                            {fmtDate(e.start_date)}{e.countries ? ` · ${e.countries}` : ''} · {e.article_count} headline{e.article_count === 1 ? '' : 's'}
                            {est && <> · <b style={{ color: '#14212b' }}>{est}</b> latest estimates</>}
                            <UpdatedTag ev={e} />
                        </Typography>
                    </Box>
                    {open ? <ExpandLessIcon color="action" /> : <ExpandMoreIcon color="action" />}
                </Stack>
                {open && <EventDetail slug={e.slug} />}
            </Card>
        </div>
    );
}

const usd = (v) => (v >= 1e9 ? `$${(v / 1e9).toFixed(v >= 1e10 ? 0 : 1)}bn` : `$${Math.round(v / 1e6)}m`);
const daysAgo = (d) => (Date.now() - new Date(String(d).slice(0, 10) + 'T12:00:00').getTime()) / 864e5;

// Since your last visit, then four headline numbers: new events, red alerts, events with loss estimates, the largest estimate.
function CatTop({ events, prev }) {
    const week = events.filter((e) => daysAgo(e.start_date) <= 7);
    const red = events.filter((e) => e.alert === 'red' && daysAgo(e.start_date) <= 30);
    const est = events.filter((e) => e.est_count > 0 && daysAgo(e.start_date) <= 90);
    const big = events.filter((e) => e.est_high && (e.est_currency || 'USD') === 'USD' && daysAgo(e.start_date) <= 365)
        .sort((a, b) => b.est_high - a.est_high)[0];
    return (
        <>
            <SinceStrip prev={prev} noun="event" items={events.map((e) => ({ key: e.slug, date: e.start_date, label: e.label, href: `/cat-monitor/${e.slug}/` }))} />
            <TileRow>
                <KpiTile value={week.length} label="New events this week" sub="Weekly, last 12 weeks" spark={weeklyCounts(events.map((e) => e.start_date))} color="#c0392b" />
                <KpiTile value={red.length} label="Red alerts" sub="Last 30 days (GDACS)" color="#8b1e1e" />
                <KpiTile value={est.length} label="With loss estimates" sub="Events in the last 90 days" color="#24548a" />
                {big ? <KpiTile value={usd(big.est_high)} label={big.label} sub="Largest insured-loss estimate, recent events" color="#1d6b40" href={`/cat-monitor/${big.slug}/`} />
                    : <KpiTile value="–" label="Largest estimate" sub="None for recent events" color="#5b6b78" />}
            </TileRow>
        </>
    );
}

function CatList() {
    const [open, setOpen] = React.useState(null);
    const [q, setQ] = React.useState("");
    const [debounced, setDebounced] = React.useState("");
    const [hazard, setHazard] = React.useState("");
    const [withEst, setWithEst] = React.useState(false);
    const [events, setEvents] = React.useState(null);
    const [error, setError] = React.useState(false);
    const [usState, setUsState] = React.useState(null);
    const [period, setPeriod] = React.useState(365);
    const [allEvents, setAllEvents] = React.useState(null);   // the unfiltered list, for the tiles and "since your last visit"
    const prev = usePreviousVisit('cat');
    React.useEffect(() => { setUsState(null); }, [period, hazard, debounced, withEst]);

    React.useEffect(() => { const t = setTimeout(() => setDebounced(q), 300); return () => clearTimeout(t); }, [q]);
    React.useEffect(() => {
        setPageMeta("Cat Monitor: catastrophe events, insured loss estimates & market news · InsuranceWatcher",
            "Track global natural catastrophes and the insurance market's response: industry loss estimates over time and linked market headlines.");
    }, []);
    React.useEffect(() => {
        let cancelled = false;
        setError(false);
        const params = new URLSearchParams({ limit: "150" });
        if (debounced) params.set("q", debounced);
        if (hazard) params.set("hazard", hazard);
        if (withEst) params.set("has_estimates", "true");
        fetch(`${API}events?${params}`).then((r) => (r.ok ? r.json() : Promise.reject())).then((d) => {
            if (cancelled) return;
            setEvents(d);
            if (!debounced && !hazard && !withEst) setAllEvents(d);
        }).catch(() => !cancelled && setError(true));
        return () => { cancelled = true; };
    }, [debounced, hazard, withEst]);
    // Expanding an event in the list is local state; each event's own URL renders a dedicated page (EventPage),
    // so search engines see one distinct page per event rather than the whole list again.
    const toggle = (s) => setOpen((o) => (o === s ? null : s));
    const list = events || [];
    const cutoff = period ? new Date(Date.now() - period * 864e5).toISOString().slice(0, 10) : '';
    const mapped = list.filter((e) => String(e.start_date).slice(0, 10) >= cutoff);
    const inState = usState ? new Set(usState.slugs) : null;
    const shownList = inState ? list.filter((e) => inState.has(e.slug)) : list;
    const openFromMap = (s) => {
        setOpen(s);
        setTimeout(() => { const el = document.getElementById(`event-${s}`); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 150);
    };

    return (
        <div className="page">
            <Box sx={{ pt: { xs: 3, sm: 4 }, pb: 1 }}>
                <Typography component="h1" sx={{ fontSize: { xs: '1.5rem', sm: '1.9rem' }, fontWeight: 700, letterSpacing: '-0.02em' }}>Cat Monitor</Typography>
                <Typography color="text.secondary" sx={{ mt: 0.5 }}>
                    Global catastrophes and the insurance market's response: how industry loss estimates developed, and the headlines that followed.
                </Typography>
                <AttentionNote />
                <UpdatedNote name="cat" />
            </Box>
            {allEvents && <CatTop events={allEvents} prev={prev} />}
            {events !== null && !error && (
                <ThisWeek title="New this week"
                    items={events.map((e) => ({ date: e.start_date, label: e.label, href: `/cat-monitor/${e.slug}/`,
                        meta: [e.countries, e.est_count ? `${e.est_count} loss estimate${e.est_count > 1 ? 's' : ''}` : null,
                            e.article_count ? `${e.article_count} market report${e.article_count > 1 ? 's' : ''}` : null].filter(Boolean).join(' · ') }))} />
            )}
            <div className="filters">
                <OutlinedInput fullWidth size="small" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search events, e.g. Ian, Japan, flood…"
                    inputProps={{ 'aria-label': 'Search events' }} sx={{ bgcolor: '#fff', mb: 1 }}
                    startAdornment={<InputAdornment position="start"><SearchIcon sx={{ color: 'text.secondary' }} /></InputAdornment>} />
                <div className="tag-bar">
                    <div className="tag-group">
                        {HAZARDS.map(([code, lab]) => (
                            <Chip key={code || 'all'} label={lab} size="small" onClick={() => setHazard(code)}
                                color={hazard === code ? 'secondary' : 'default'} variant={hazard === code ? 'filled' : 'outlined'} sx={hazard === code ? {} : { bgcolor: '#fff' }} />
                        ))}
                    </div>
                    <FormControlLabel sx={{ ml: 0.5 }} control={<Switch size="small" checked={withEst} onChange={(e) => setWithEst(e.target.checked)} color="secondary" />}
                        label={<Typography variant="body2">With loss estimates</Typography>} />
                    {hazard && PERILS[hazard] && <FollowButton followKey={`peril:${hazard}`} label={PERILS[hazard]} sx={{ ml: 0.5 }} />}
                </div>
            </div>
            {events !== null && !error && list.length > 0 && (
                <Card sx={{ p: { xs: 1.5, sm: 2 }, mb: 2 }}>
                    <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1} sx={{ mb: 1 }}>
                        <Typography variant="subtitle1">Where events struck</Typography>
                        <Stack direction="row" spacing={0.75}>
                            {PERIODS.map(([d, lab]) => (
                                <Chip key={d} size="small" label={lab} onClick={() => setPeriod(d)}
                                    color={period === d ? 'secondary' : 'default'} variant={period === d ? 'filled' : 'outlined'} />
                            ))}
                        </Stack>
                    </Stack>
                    <EventMap events={mapped} onSelect={openFromMap} selected={open} stateFilter={usState && usState.abbr} onStateFilter={setUsState} />
                </Card>
            )}
            {error ? <Alert severity="warning">Events couldn't load. Please try again shortly.</Alert>
                : events === null ? <div className="loader-div"><CircularProgress color="secondary" /></div>
                : list.length === 0 ? <Alert severity="info">No events match. Try a broader search.</Alert>
                : <>
                    {usState && (
                        <Alert severity="info" sx={{ mb: 1.5 }} action={<Chip size="small" label="Show all" onClick={() => setUsState(null)} />}>
                            {shownList.length} event{shownList.length === 1 ? '' : 's'} mapped in {usState.name}{period ? ' in this period' : ''}
                        </Alert>
                    )}
                    {shownList.map((e) => <EventRow key={e.slug} e={e} open={open === e.slug} onToggle={() => toggle(e.slug)} />)}
                </>}
        </div>
    );
}

function EventPage({ slug }) {
    const [ev, setEv] = React.useState(null);
    const [err, setErr] = React.useState(false);
    const [related, setRelated] = React.useState([]);
    React.useEffect(() => {
        let cancelled = false;
        setEv(null); setErr(false); setRelated([]);
        fetch(`${API}events/${encodeURIComponent(slug)}`).then((r) => (r.ok ? r.json() : Promise.reject())).then((d) => {
            if (cancelled) return;
            setEv(d);
            fetch(`${API}events?${new URLSearchParams({ limit: '12', hazard: d.hazard || '' })}`).then((r) => (r.ok ? r.json() : [])).then((l) => {
                if (!cancelled) setRelated((l || []).filter((x) => x.slug !== d.slug).slice(0, 8));
            }).catch(() => {});
        }).catch(() => !cancelled && setErr(true));
        return () => { cancelled = true; };
    }, [slug]);
    React.useEffect(() => {
        if (!ev) return;
        const lr = latestRange(ev.estimates);
        const rng = lr ? range(lr.lo, lr.hi, lr.currency) : null;
        const when = new Date(String(ev.start_date).slice(0, 10) + 'T00:00:00Z').toLocaleDateString('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' });
        const tl = /\b(19|20)\d\d\b/.test(ev.label) ? ev.label : `${ev.label} (${when})`;   // same title as the pre-rendered page
        setPageMeta(`${tl}: insured loss estimates & market news · InsuranceWatcher`,
            `${/\(.*\d{4}\)$/.test(ev.label) ? ev.label : `${ev.label} (${fmtDate(ev.start_date)})`}${rng ? `: industry insured loss estimates ${rng}` : ''}. How estimates developed, and the market headlines that followed.`);
    }, [ev]);
    if (err) return <div className="page"><Alert severity="warning" sx={{ mt: 4 }}>This event couldn't load. <Link {...linkProps('/cat-monitor/')}>Back to Cat Monitor</Link></Alert></div>;
    if (!ev) return <div className="page"><div className="loader-div"><CircularProgress color="secondary" /></div></div>;
    const kind = HAZ_NAME[ev.hazard] || 'natural catastrophe';
    const alertTxt = ev.alert ? `${ev.alert[0].toUpperCase()}${ev.alert.slice(1)} alert` : null;
    return (
        <div className="page">
            <Box sx={{ pt: { xs: 3, sm: 4 }, pb: 1 }}>
                <Link {...linkProps('/cat-monitor/')} underline="hover" sx={{ fontSize: 14 }}>← Cat Monitor</Link>
                <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 1 }}>
                    <Typography component="h1" sx={{ fontSize: { xs: '1.5rem', sm: '1.9rem' }, fontWeight: 700, letterSpacing: '-0.02em' }}>{ev.label}</Typography>
                    <AlertDot alert={ev.alert} />
                    <AttentionChip level={ev.attention} />
                </Stack>
                <Box sx={{ mt: 1 }}><FollowButton followKey={`event:${ev.slug}`} label={ev.label} /></Box>
                <Typography color="text.secondary" sx={{ mt: 0.5 }}>
                    {/^[aeiou]/i.test(kind) ? 'An' : 'A'} {kind} from {fmtDate(ev.start_date)}{ev.countries ? `, affecting ${ev.countries}` : ''}{alertTxt ? ` (${alertTxt.toLowerCase()} from ${ev.source_url && ev.source_url.includes('usgs') ? 'USGS' : 'GDACS'})` : ''}.
                    {laterUpdate(ev) ? ` Last updated ${fmtDate(laterUpdate(ev))}.` : ''}
                    {' '}This page tracks the industry insured loss estimates published for it and the re/insurance market headlines that followed.
                </Typography>
                <AttentionNote compact />
            </Box>
            <Card sx={{ p: { xs: 1.75, sm: 2.5 }, mb: 2 }}><EventDetail slug={ev.slug} preloaded={ev} full /></Card>
            {related.length > 0 && (
                <Card sx={{ p: { xs: 1.75, sm: 2.5 }, mb: 2 }}>
                    <Typography component="h2" sx={{ fontWeight: 600, fontSize: '1.05rem', mb: 1 }}>Other {kind} events</Typography>
                    {related.map((r) => (
                        <Box key={r.slug} sx={{ py: 0.6, borderBottom: '1px solid #eef2f4' }}>
                            <Link {...linkProps(`/cat-monitor/${r.slug}/`)} underline="hover" color="inherit" sx={{ fontWeight: 500 }}>{r.label}</Link>
                            <Typography variant="caption" color="text.secondary" component="div">{fmtDate(r.start_date)}{r.countries ? ` · ${r.countries}` : ''}{r.est_low != null ? ` · ${range(r.est_low, r.est_high, r.est_currency)} latest estimates` : ''}<UpdatedTag ev={r} /></Typography>
                        </Box>
                    ))}
                    <Button sx={{ mt: 1.5 }} size="small" {...linkProps('/cat-monitor/')}>All events and map</Button>
                </Card>
            )}
        </div>
    );
}

export default function CatMonitor({ slug }) {
    return slug ? <EventPage slug={slug} /> : <CatList />;
}
