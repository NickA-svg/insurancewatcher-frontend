import React from 'react';
import { Alert, Box, Button, Card, Chip, CircularProgress, InputAdornment, Link, MenuItem, OutlinedInput, Select, Stack, Typography } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import { linkProps, setPageMeta } from '../router';
import { KpiRow, KpiTile } from '../components/CyberTop';
import { UpdatedNote } from '../components/MonitorBits';
import FollowButton from '../components/FollowButton';
import "../assets/app.css"

// People moves tracker: one record per move, read from the appointment, departure and retirement headlines we collect.
// API: app/components/get_people.py. Every move links to its reports; no per-person pages.
const API = process.env.REACT_APP_API_KEY;
const BASE = '/people-moves/';
const BAR = '#3b6fa8';
const LEVEL_STYLE = {
    ceo: { bgcolor: '#fdf0e1', color: '#8a4b0f' }, board: { bgcolor: '#f1ecfa', color: '#5b3f99' }, csuite: { bgcolor: '#e8f1fb', color: '#24548a' },
    head: { bgcolor: '#e6f4ec', color: '#1d6b40' }, specialist: { bgcolor: '#eef2f6', color: '#41525e' },
};
const SHORT_LEVEL = { ceo: 'CEO', board: 'Board', csuite: 'C-suite', head: 'Head', specialist: 'Specialist' };
const KIND_LABEL = { retirement: 'Retiring', departure: 'Leaving' };
const MONO = ['#3b6fa8', '#7c5cc4', '#1d6b40', '#b4661f', '#24548a', '#9b2c2c', '#41525e', '#5b3f99'];
const fmtDate = (d) => (d ? new Date(String(d).slice(0, 10) + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '');
const fmtDay = (d) => new Date(String(d).slice(0, 10) + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
const initials = (p) => { const w = p.replace(/[^A-Za-z\u00C0-\u024F\s-]/g, '').trim().split(/\s+/); return ((w[0] || '')[0] + (w.length > 1 ? w[w.length - 1][0] : '')).toUpperCase(); };
const hue = (s) => MONO[[...s].reduce((a, c) => a + c.charCodeAt(0), 0) % MONO.length];
const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return ''; } };
const KEY = 'iw-people-last-visit';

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

function CompanyLink({ name, slug, companies }) {
    return companies.has(slug)
        ? <Link {...linkProps(`${BASE}${slug}/`)} underline="hover" sx={{ fontWeight: 600, color: 'text.primary' }}>{name}</Link>
        : <Box component="span" sx={{ fontWeight: 600 }}>{name}</Box>;
}

function MoveCard({ m, prev, companies, labels }) {
    const exit = m.kind !== 'appointment';
    return (
        <Box id={m.move_id} sx={{ display: 'flex', gap: 1.5, py: 1.4, borderTop: '1px solid #eef2f4' }}>
            <Box aria-hidden sx={{ width: 40, height: 40, borderRadius: '50%', flexShrink: 0, display: 'grid', placeItems: 'center', fontSize: 14, fontWeight: 700,
                color: exit ? '#41525e' : '#fff', bgcolor: exit ? '#eef2f6' : hue(m.person), border: exit ? '1px dashed #9aa9b5' : 0 }}>
                {initials(m.person)}
            </Box>
            <Box sx={{ minWidth: 0, flex: 1 }}>
                <Stack direction="row" spacing={0.75} alignItems="center" flexWrap="wrap" useFlexGap>
                    <Typography sx={{ fontWeight: 700 }}>{m.person}</Typography>
                    {m.level && <Chip size="small" label={SHORT_LEVEL[m.level]} title={labels[m.level]} sx={{ height: 20, fontSize: 11.5, ...LEVEL_STYLE[m.level] }} />}
                    {exit && <Chip size="small" label={KIND_LABEL[m.kind]} sx={{ height: 20, fontSize: 11.5, bgcolor: '#fdecec', color: '#9b2c2c' }} />}
                    {m.team && <Chip size="small" label="Team move" sx={{ height: 20, fontSize: 11.5, bgcolor: '#fff4e5', color: '#8a5300' }} />}
                    {isNew(prev, m.first_seen) && <Box component="span" sx={{ fontSize: 10.5, fontWeight: 700, color: '#fff', bgcolor: '#d9822b', px: 0.6, borderRadius: 1 }}>NEW</Box>}
                </Stack>
                <Typography variant="body2" sx={{ mt: 0.25 }}>
                    {exit ? <>{m.role ? `${m.role}, ` : ''}<CompanyLink name={m.company} slug={m.company_slug} companies={companies} /></>
                        : /\bteam$/i.test(m.role || '') ? <>Joins <CompanyLink name={m.company} slug={m.company_slug} companies={companies} />'s {m.role}</>
                        : <>{m.role && m.role !== 'board' ? `${m.role} at ` : m.role === 'board' ? 'Joins the board of ' : 'Joins '}<CompanyLink name={m.company} slug={m.company_slug} companies={companies} /></>}
                    {m.from_company && <Box component="span" sx={{ color: 'text.secondary' }}>{' '}· from <CompanyLink name={m.from_company} slug={m.from_slug} companies={companies} /></Box>}
                    {m.succeeds && <Box component="span" sx={{ color: 'text.secondary' }}>{' '}· succeeds {m.succeeds}</Box>}
                </Typography>
                <Typography variant="caption" color="text.secondary" component="div" sx={{ mt: 0.25 }}>
                    {fmtDate(m.first_seen)} · {[m.function, m.line, m.region].filter(Boolean).join(' · ')}{(m.function || m.line || m.region) ? ' · ' : ''}
                    <Link href={m.latest_link} target="_blank" rel="noopener noreferrer" underline="hover">{host(m.latest_link)}</Link>
                    {m.n_reports > 1 && ` + ${m.n_reports - 1} more report${m.n_reports === 2 ? '' : 's'}`}
                </Typography>
            </Box>
        </Box>
    );
}

function Bars({ rows, labelKey = 'label', max = 8, total, hrefFor }) {
    const top = Math.max(1, ...rows.map((r) => r.n));
    return rows.slice(0, max).map((r) => (
        <Box key={r[labelKey]} sx={{ display: 'flex', alignItems: 'center', gap: 1, py: 0.4 }}>
            <Box sx={{ width: 150, flexShrink: 0, fontSize: 14, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {hrefFor ? <Link {...linkProps(hrefFor(r))} underline="hover" color="inherit" sx={{ fontWeight: 600 }}>{r[labelKey]}</Link> : r[labelKey]}
            </Box>
            <Box sx={{ flexGrow: 1, height: 8, bgcolor: '#eef2f5', borderRadius: 4, overflow: 'hidden' }}>
                <Box sx={{ width: `${(100 * r.n) / top}%`, height: '100%', bgcolor: BAR, borderRadius: 4 }} />
            </Box>
            <Typography variant="body2" color="text.secondary" sx={{ width: 40, textAlign: 'right', flexShrink: 0 }}>
                {total ? `${Math.round((100 * r.n) / total)}%` : r.n}
            </Typography>
        </Box>
    ));
}

const SIDE = { p: { xs: 2, sm: 2.5 }, mb: 2 };
const H2 = ({ children, sub }) => (
    <>
        <Typography component="h2" variant="subtitle1" sx={{ fontWeight: 600 }}>{children}</Typography>
        {sub && <Typography variant="caption" color="text.secondary" component="div" sx={{ mb: 1 }}>{sub}</Typography>}
    </>
);

function Feed({ data, prev, companies }) {
    const [q, setQ] = React.useState('');
    const [level, setLevel] = React.useState('all');
    const [fn, setFn] = React.useState('all');
    const [kind, setKind] = React.useState('all');
    const [n, setN] = React.useState(25);
    const fns = data.mix90.function.map((r) => r.label).filter((l) => l !== 'Not stated');
    const needle = q.trim().toLowerCase();
    const rows = data.moves.filter((m) => (level === 'all' || m.level === level)
        && (fn === 'all' || m.function === fn)
        && (kind === 'all' || (kind === 'exits' ? m.kind !== 'appointment' : m.kind === 'appointment'))
        && (!needle || [m.person, m.company, m.role, m.from_company, m.line, m.region].some((v) => v && v.toLowerCase().includes(needle))));
    return (
        <Card id="moves" sx={SIDE}>
            <Stack direction="row" justifyContent="space-between" alignItems="baseline">
                <H2>Latest moves</H2>
                <Typography variant="caption" color="text.secondary">{rows.length} in the last 12 months</Typography>
            </Stack>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ my: 1 }}>
                <OutlinedInput size="small" value={q} onChange={(e) => { setQ(e.target.value); setN(25); }} placeholder="Search a name, company, role or line"
                    startAdornment={<InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment>} sx={{ flex: 1, bgcolor: '#fff' }} inputProps={{ 'aria-label': 'Search moves' }} />
                <Select size="small" value={fn} onChange={(e) => { setFn(e.target.value); setN(25); }} sx={{ minWidth: 190, bgcolor: '#fff' }} inputProps={{ 'aria-label': 'Function' }}>
                    <MenuItem value="all">All functions</MenuItem>
                    {fns.map((f) => <MenuItem key={f} value={f}>{f}</MenuItem>)}
                </Select>
            </Stack>
            <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap sx={{ mb: 0.5 }}>
                {[['all', 'All levels'], ...Object.entries(SHORT_LEVEL)].map(([k, l]) => (
                    <Chip key={k} size="small" label={l} clickable onClick={() => { setLevel(k); setN(25); }} color={level === k ? 'primary' : 'default'} variant={level === k ? 'filled' : 'outlined'} />
                ))}
                <Box sx={{ width: 8 }} />
                {[['all', 'Joins & exits'], ['joins', 'Joins'], ['exits', 'Exits & retirements']].map(([k, l]) => (
                    <Chip key={k} size="small" label={l} clickable onClick={() => { setKind(k); setN(25); }} color={kind === k ? 'primary' : 'default'} variant={kind === k ? 'filled' : 'outlined'} />
                ))}
            </Stack>
            {rows.slice(0, n).map((m) => <MoveCard key={m.move_id} m={m} prev={prev} companies={companies} labels={data.level_labels} />)}
            {!rows.length && <Typography color="text.secondary" sx={{ py: 2 }}>No moves match.</Typography>}
            {rows.length > n && <Button size="small" sx={{ mt: 1 }} onClick={() => setN(n + 50)}>Show more ({rows.length - n} left)</Button>}
        </Card>
    );
}

function Overview() {
    const [data, setData] = React.useState(undefined);
    const prev = usePreviousVisit();
    React.useEffect(() => {
        fetch(`${API}people`).then((r) => (r.ok ? r.json() : null)).then(setData).catch(() => setData(null));
    }, []);
    if (data === undefined) return <div className="loader-div"><CircularProgress color="secondary" /></div>;
    if (!data || !data.tiles) return <Alert severity="info">The people moves tracker is updating. Please check back shortly, or see the latest <Link {...linkProps('/news/people/')}>people headlines</Link>.</Alert>;
    const companies = new Set(data.companies.map((c) => c.slug));
    const t = data.tiles;
    const fresh = prev ? data.moves.filter((m) => isNew(prev, m.first_seen)) : [];
    const days = prev ? Math.max(0, Math.round((Date.now() - prev.getTime()) / 864e5)) : 0;
    const mix = data.mix90;
    const apps90 = mix.level.reduce((a, r) => a + r.n, 0);
    return (
        <>
            {prev && (
                <Box sx={{ mb: 2, px: 2, py: 1.25, borderRadius: 2, bgcolor: fresh.length ? '#fff7ed' : '#f3f6f8', border: '1px solid', borderColor: fresh.length ? '#fbd9b4' : '#e3e8ec' }}>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {fresh.length ? `${fresh.length} new move${fresh.length === 1 ? '' : 's'} since your last visit` : 'No new moves since your last visit'} ({days === 0 ? 'earlier today' : days === 1 ? 'yesterday' : `${days} days ago`})
                    </Typography>
                    {fresh.length > 0 && (
                        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
                            {fresh.slice(0, 5).map((m, i) => <React.Fragment key={m.move_id}>{i ? ' · ' : ''}<Link href={`#${m.move_id}`} underline="hover">{m.person} ({m.company})</Link></React.Fragment>)}
                            {fresh.length > 5 ? ` and ${fresh.length - 5} more` : ''}
                        </Typography>
                    )}
                </Box>
            )}
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' }, gap: { xs: 1, sm: 1.25 }, mb: 2 }}>
                <KpiTile value={t.week} label="Moves this week" sub="Line: the last 26 weeks" spark={data.weeks.map((w) => w.moves)} href="#moves" />
                <KpiTile value={t.ceo90} label="CEO changes" sub="Last 90 days" color="#b4661f" href="#ceo-watch" />
                <KpiTile value={t.exits90} label="Exits & retirements" sub="Last 90 days" color="#9b2c2c" />
                {t.top_hirer90 && <KpiTile value={t.top_hirer90.n} label={`Hires: ${t.top_hirer90.company}`} sub="Most active hirer, 90 days" color="#1d6b40" href={companies.has(t.top_hirer90.slug) ? `${BASE}${t.top_hirer90.slug}/` : undefined} />}
            </Box>

            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 1.65fr) minmax(0, 1fr)' }, gap: 2, alignItems: 'start' }}>
                <Box sx={{ minWidth: 0 }}>
                    <Feed data={data} prev={prev} companies={companies} />
                </Box>
                <Box sx={{ minWidth: 0 }}>
                    {(data.sec_changes || []).length > 0 && (
                        <Card id="sec" sx={{ ...SIDE, borderTop: '3px solid #24548a', scrollMarginTop: 80 }}>
                            <H2 sub="Officer and director changes US-listed insurers and brokers have filed with the SEC (Form 8-K, Item 5.02), often before the trade press reports them">From SEC filings</H2>
                            {data.sec_changes.slice(0, 8).map((f) => (
                                <Box key={f.link} sx={{ py: 0.9, borderTop: '1px solid #eef2f4' }}>
                                    <Typography variant="body2">
                                        <b>{f.person || 'Officer change'}</b>{' '}
                                        {{ appointment: 'appointed', retirement: 'retiring', departure: 'leaving', board: 'joins the board' }[f.change] || ''}
                                        {f.role ? `, ${f.role}` : ''} · {f.company}{f.ticker ? ` (${f.ticker})` : ''}
                                    </Typography>
                                    <Typography variant="caption" color="text.secondary" component="div">
                                        Filed {fmtDate(f.filed)} · {f.type} · <Link href={f.link} target="_blank" rel="noopener noreferrer" underline="hover">8-K on SEC EDGAR</Link>
                                    </Typography>
                                </Box>
                            ))}
                        </Card>
                    )}
                    {data.building && data.building.firms && (
                        <Card sx={{ ...SIDE, borderTop: '3px solid #f0a35b' }}>
                            <H2 sub={`Hiring well above their own usual pace in the last ${data.building.window || 60} days, measured against their share of all reported hires`}>Building teams</H2>
                            {data.building.firms.map((b) => (
                                <Box key={b.slug} sx={{ py: 0.9, borderTop: '1px solid #eef2f4' }}>
                                    <Stack direction="row" justifyContent="space-between" alignItems="baseline" spacing={1}>
                                        <CompanyLink name={b.company} slug={b.slug} companies={companies} />
                                        <Typography variant="body2" sx={{ fontWeight: 700, color: '#8a5300', whiteSpace: 'nowrap' }}>{b.n} hires · about {b.expected < 1 ? '<1' : Math.round(b.expected)} usual</Typography>
                                    </Stack>
                                    <Typography variant="caption" color="text.secondary" component="div">
                                        {fmtDay(b.from)} to {fmtDay(b.to)}{b.focus ? ` · mostly ${b.focus}` : ''}: {b.people.map((p) => p.person).join(', ')}
                                    </Typography>
                                </Box>
                            ))}
                            {!data.building.firms.length && (
                                <Typography variant="body2" color="text.secondary">
                                    {data.building.baseline_days < 120 ? 'Needs a few more months of history before firms can be compared with their usual pace.' : 'No firm is hiring well above its usual pace right now.'}
                                </Typography>
                            )}
                            <Typography variant="caption" color="text.secondary" component="div" sx={{ mt: 0.75 }}>
                                Tested firm by firm against the previous {Math.round((data.building.baseline_days || 0) / 30)} months, allowing for {data.building.tested || 0} firms tested at once. Large firms that always hire a lot appear only when they hire far more than usual.
                            </Typography>
                        </Card>
                    )}
                    <Card id="ceo-watch" sx={SIDE}>
                        <H2 sub="New, departing and retiring chief executives and presidents">CEO watch</H2>
                        {data.ceo_watch.slice(0, 8).map((m) => (
                            <Box key={m.move_id} sx={{ py: 0.8, borderTop: '1px solid #eef2f4' }}>
                                <Typography variant="body2">
                                    <b>{m.person}</b> {m.kind === 'appointment' ? '→' : m.kind === 'retirement' ? 'retiring,' : 'leaving'} <CompanyLink name={m.company} slug={m.company_slug} companies={companies} />
                                </Typography>
                                <Typography variant="caption" color="text.secondary">{fmtDate(m.first_seen)} · {m.role} · <Link href={m.latest_link} target="_blank" rel="noopener noreferrer" underline="hover">{host(m.latest_link)}</Link></Typography>
                            </Box>
                        ))}
                    </Card>
                    <Card sx={SIDE}>
                        <H2 sub="Appointments, last 12 months">Most active hirers</H2>
                        <Bars rows={data.top_hirers.map((h) => ({ label: h.company, n: h.n, slug: h.slug }))} hrefFor={(r) => (companies.has(r.slug) ? `${BASE}${r.slug}/` : null) || BASE} />
                    </Card>
                    {apps90 > 0 && (
                        <Card sx={SIDE}>
                            <H2 sub={`Share of ${apps90} appointments, last 90 days`}>Where the hiring is</H2>
                            <Bars rows={mix.function.filter((r) => r.label !== 'Not stated')} total={apps90} max={6} />
                            <Typography variant="body2" sx={{ fontWeight: 600, mt: 1.5, mb: 0.25 }}>By seniority</Typography>
                            <Bars rows={mix.level.filter((r) => r.label !== 'Not stated')} total={apps90} max={5} />
                            {mix.line.some((r) => r.label !== 'Not stated') && <>
                                <Typography variant="body2" sx={{ fontWeight: 600, mt: 1.5, mb: 0.25 }}>By line</Typography>
                                <Bars rows={mix.line.filter((r) => r.label !== 'Not stated')} total={apps90} max={6} />
                            </>}
                            <Typography variant="caption" color="text.secondary">Where a headline states it. Shares don't add to 100%.</Typography>
                        </Card>
                    )}
                    {data.flows.length > 0 && (
                        <Card sx={SIDE}>
                            <H2 sub="Where the headline names both firms, last 12 months">Talent flows</H2>
                            {data.flows.slice(0, 8).map((f) => (
                                <Typography key={f.from_slug + f.to_slug} variant="body2" sx={{ py: 0.5, borderTop: '1px solid #eef2f4' }}>
                                    <CompanyLink name={f.from} slug={f.from_slug} companies={companies} /> → <CompanyLink name={f.to} slug={f.to_slug} companies={companies} />
                                    {f.n > 1 && <Box component="span" sx={{ color: 'text.secondary' }}> ×{f.n}</Box>}
                                </Typography>
                            ))}
                        </Card>
                    )}
                    {data.companies.length > 0 && (
                        <Card sx={SIDE}>
                            <H2 sub="Every company with three or more moves in two years">Company pages</H2>
                            <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
                                {data.companies.slice(0, 40).map((c) => <Chip key={c.slug} size="small" variant="outlined" clickable component="a" {...linkProps(`${BASE}${c.slug}/`)} label={`${c.company} · ${c.moves}`} />)}
                            </Stack>
                        </Card>
                    )}
                </Box>
            </Box>
            <Typography variant="caption" color="text.secondary" component="div" sx={{ mb: 3 }}>{data.method}</Typography>
        </>
    );
}

function Company({ slug }) {
    const [data, setData] = React.useState(undefined);
    React.useEffect(() => {
        setData(undefined);
        fetch(`${API}people/company/${encodeURIComponent(slug)}`).then((r) => (r.ok ? r.json() : null)).then((d) => {
            setData(d);
            if (d) setPageMeta(`${d.company} people moves: hires, exits and appointments | InsuranceWatcher`,
                `Who has joined and left ${d.company}: ${d.joined.length} appointments and ${d.left.length} exits reported since ${fmtDate(d.first)}, each linked to its source.`);
        }).catch(() => setData(null));
    }, [slug]);
    if (data === undefined) return <div className="loader-div"><CircularProgress color="secondary" /></div>;
    if (!data) return <Alert severity="warning">We haven't tracked people moves for this company. <Link {...linkProps(BASE)}>See all people moves</Link>.</Alert>;
    const companies = new Set([slug]);
    return (
        <>
            <KpiRow>
                <KpiTile value={data.joined.length} label="Joined" sub={`Since ${fmtDate(data.first)}`} color="#1d6b40" />
                <KpiTile value={data.left.length} label="Left or retired" sub="Including moves to other firms" color="#9b2c2c" />
                <KpiTile value={fmtDay(data.latest)} label="Latest move" sub="Reported" />
            </KpiRow>
            {data.functions.filter((f) => f.label !== 'Not stated').length > 1 && (
                <Card sx={SIDE}>
                    <H2 sub="Share of appointments, where the headline states the function">What they hire for</H2>
                    <Bars rows={data.functions.filter((f) => f.label !== 'Not stated')} total={data.joined.length} max={6} />
                </Card>
            )}
            <Card sx={SIDE}>
                <H2>Joined {data.company}</H2>
                {data.joined.map((m) => <MoveCard key={m.move_id} m={m} companies={companies} labels={data.level_labels} />)}
                {!data.joined.length && <Typography color="text.secondary">None reported.</Typography>}
            </Card>
            {data.left.length > 0 && (
                <Card sx={SIDE}>
                    <H2>Left {data.company}</H2>
                    {data.left.map((m) => <MoveCard key={m.move_id} m={m} companies={companies} labels={data.level_labels} />)}
                </Card>
            )}
            <Typography variant="caption" color="text.secondary" component="div" sx={{ mb: 3 }}>
                Built from the people headlines InsuranceWatcher collects; each move links to its reports. <Link {...linkProps(`/insurance-m-and-a/`)}>Insurance M&A tracker</Link>.
            </Typography>
        </>
    );
}

export default function PeopleMoves({ slug }) {
    const [name, setName] = React.useState(null);
    React.useEffect(() => {
        setName(null);
        if (slug) fetch(`${API}people/company/${encodeURIComponent(slug)}`).then((r) => (r.ok ? r.json() : null)).then((d) => d && setName(d.company)).catch(() => {});
    }, [slug]);
    return (
        <div className="page">
            <Box sx={{ pt: { xs: 3, sm: 4 }, pb: 1.5 }}>
                {slug && <Link {...linkProps(BASE)} underline="hover" color="text.secondary" sx={{ fontSize: 14 }}>← People moves tracker</Link>}
                <Typography component="h1" sx={{ fontSize: { xs: '1.5rem', sm: '1.9rem' }, fontWeight: 700, letterSpacing: '-0.02em' }}>
                    {slug ? `${name || slug.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join(' ')} people moves` : 'Insurance people moves'}
                </Typography>
                <Typography color="text.secondary" sx={{ mt: 0.5 }}>
                    {slug ? 'Who has joined and who has left, as reported in the trade press. Each move links to its source.'
                        : 'Who is moving where across insurance, reinsurance and broking: every appointment, exit and retirement in the trade press, one record per move, with who is hiring, CEO changes and the firms building teams.'}
                </Typography>
                {!slug && <UpdatedNote name="people" />}
                {slug && name && <Box sx={{ mt: 1.25 }}><FollowButton followKey={`company:${name}`} label={name} /></Box>}
            </Box>
            {slug ? <Company slug={slug} /> : <Overview />}
        </div>
    );
}
