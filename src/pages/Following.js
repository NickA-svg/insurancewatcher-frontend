import React from 'react';
import { Alert, Box, Button, Card, Chip, CircularProgress, FormControlLabel, Link, Radio, RadioGroup, TextField, ToggleButton, ToggleButtonGroup, Typography, useMediaQuery } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import MailOutlineIcon from '@mui/icons-material/MailOutline';
import { linkProps, setPageMeta } from '../router';
import { follow, getAlertsToken, MAX_FOLLOWS, setAlertsToken, TYPE_COLOR, TYPE_LABEL, unfollow, useFollows } from '../follows';
import FollowPicker, { useFollowOptions } from '../components/FollowPicker';
import "../assets/app.css"

// Following: a personal feed of what the reader follows (kept in this browser), with optional email alerts.
// API: /follow/feed, /follow/options, /alerts/* (backend alerts/ and app/components/get_follow.py).
const API = process.env.REACT_APP_API_KEY;
const PERIODS = [[1, 'Today'], [3, '3 days'], [7, '7 days'], [30, '30 days']];
export const FREQ = [
    ['daily', 'Every weekday at 7am', 'One email, only on days something new matched'],
    ['weekly', 'Weekly, Monday 7am', 'The week in one email'],
    ['instant', 'As it happens', 'Checked every hour; an email only when something new matched'],
];
const STARTERS = ['line:Reinsurance', 'line:Cyber', 'line:M&A', 'line:People', 'peril:TC', 'peril:EQ', 'line:Property', 'line:Financial Lines'];
const fmtDay = (d) => (d ? new Date(String(d).slice(0, 10) + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : '');
const ItemLink = ({ href, children, ...p }) => (href.startsWith('/') ? <Link {...linkProps(href)} {...p}>{children}</Link>
    : <Link href={href} target="_blank" rel="noopener" {...p}>{children}</Link>);

export function FollowChip({ f, onDelete }) {
    const t = f.key.split(':')[0];
    return (
        <Chip size="medium" label={<span><Box component="span" sx={{ color: 'text.secondary', fontWeight: 600, mr: 0.5 }}>{TYPE_LABEL[t]}</Box>{f.label}</span>}
            onDelete={onDelete} deleteIcon={<CloseIcon aria-label={`Unfollow ${f.label}`} />}
            sx={{ bgcolor: '#fff', border: '1px solid #d5dee5', borderLeft: `4px solid ${TYPE_COLOR[t]}`, borderRadius: 1.5, fontWeight: 600, maxWidth: '100%' }} />
    );
}

const SuggestChip = ({ o, onAdd }) => (
    <Chip label={`+ ${o.label}`} onClick={() => onAdd(o)} size="small"
        sx={{ fontWeight: 600, bgcolor: '#fff', border: '1px solid #d5dee5', '&:hover': { bgcolor: '#eefaf9', borderColor: '#0b7f7a' } }} />
);

function Item({ i }) {
    return (
        <Box component="li" sx={{ listStyle: 'none', py: 1.1, borderTop: '1px solid #eef2f5', '&:first-of-type': { borderTop: 'none' } }}>
            <ItemLink href={i.link} underline="hover" color="text.primary" sx={{ fontWeight: 650, fontSize: 15, lineHeight: 1.4, display: 'block' }}>{i.title}</ItemLink>
            <Typography variant="caption" color="text.secondary" component="div" sx={{ mt: 0.25 }}>
                {i.kind !== 'news' && <Box component="span" sx={{ fontWeight: 700, color: '#41525e' }}>{i.detail}{i.host ? ' · ' : ''}</Box>}
                {i.host}{i.date ? ` · ${fmtDay(i.date)}` : ''}
                {i.outlets > 1 && <> · <Box component="span" sx={{ color: '#0b6e69', fontWeight: 700 }}>{i.outlets} outlets</Box></>}
                {i.page && <> · <Link {...linkProps(i.page)} color="inherit">Cat Monitor</Link></>}
                {i.also && i.also.length > 0 && <Box component="span" sx={{ display: 'block' }}>Also: {i.also.slice(0, 4).map((o, k) => <React.Fragment key={o.link}>{k > 0 && ', '}<Link href={o.link} target="_blank" rel="noopener" color="inherit">{o.host}</Link></React.Fragment>)}</Box>}
            </Typography>
        </Box>
    );
}

function Feed({ follows }) {
    const [days, setDays] = React.useState(7);
    const [data, setData] = React.useState(null);
    const [err, setErr] = React.useState(false);
    const keys = follows.map((f) => f.key);
    const q = keys.map((k) => `f=${encodeURIComponent(k)}`).join('&');
    React.useEffect(() => {
        let live = true;
        setErr(false);
        fetch(`${API}follow/feed?${q}&days=${days}`).then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
            .then((d) => { if (live) setData(d); }).catch(() => { if (live) setErr(true); });
        return () => { live = false; };
    }, [q, days]);
    const quiet = data ? data.follows.filter((f) => !data.groups.some((g) => g.key === f.key)) : [];
    return (
        <Box component="section" aria-labelledby="feed-h">
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, flexWrap: 'wrap', mb: 1.5 }}>
                <Typography id="feed-h" component="h2" sx={{ fontWeight: 800, fontSize: 19 }}>Your feed</Typography>
                <ToggleButtonGroup size="small" exclusive value={days} onChange={(e, v) => v && setDays(v)} aria-label="Period">
                    {PERIODS.map(([d, l]) => <ToggleButton key={d} value={d} sx={{ textTransform: 'none', px: 1.5, py: 0.4 }}>{l}</ToggleButton>)}
                </ToggleButtonGroup>
            </Box>
            {err ? <Alert severity="warning">The feed couldn't load. Please try again shortly.</Alert>
                : !data ? <div className="loader-div"><CircularProgress color="secondary" /></div>
                    : (
                        <>
                            {data.groups.length === 0 && <Alert severity="info" sx={{ mb: 2 }}>Nothing new for what you follow in this period. Try a longer period, or follow something broader.</Alert>}
                            {data.groups.map((g) => (
                                <Card key={g.key} component="article" sx={{ p: { xs: 1.75, sm: 2 }, mb: 2, borderLeft: `4px solid ${TYPE_COLOR[g.type]}` }}>
                                    <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 1 }}>
                                        <Box sx={{ minWidth: 0 }}>
                                            <Typography variant="caption" sx={{ fontWeight: 800, color: TYPE_COLOR[g.type], textTransform: 'uppercase', letterSpacing: '0.06em' }}>{TYPE_LABEL[g.type]}</Typography>
                                            <Typography component="h3" sx={{ fontWeight: 800, fontSize: 17, lineHeight: 1.3 }}>{g.label}</Typography>
                                        </Box>
                                        <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: 'nowrap' }}>{g.total} new</Typography>
                                    </Box>
                                    <Box component="ul" sx={{ m: 0, mt: 0.5, p: 0 }}>{g.items.map((i) => <Item key={i.key} i={i} />)}</Box>
                                    {g.total > g.items.length && <ItemLink href={g.href} variant="body2" sx={{ fontWeight: 700, display: 'inline-block', mt: 0.75 }}>{g.total - g.items.length} more →</ItemLink>}
                                </Card>
                            ))}
                            {quiet.length > 0 && data.groups.length > 0 && (
                                <Typography variant="body2" color="text.secondary">Nothing new in this period for {quiet.map((f) => f.label).join(', ')}.</Typography>
                            )}
                            <Typography variant="caption" color="text.secondary" component="p" sx={{ mt: 2 }}>
                                Headlines from several outlets about the same story are shown once. Every item links to its source. <Link {...linkProps('/methodology/')} color="inherit">How we count</Link>
                            </Typography>
                        </>
                    )}
        </Box>
    );
}

export function FrequencyPicker({ value, onChange }) {
    return (
        <RadioGroup value={value} onChange={(e) => onChange(e.target.value)} sx={{ my: 0.5 }}>
            {FREQ.map(([v, l, h]) => (
                <FormControlLabel key={v} value={v} control={<Radio size="small" />} sx={{ alignItems: 'flex-start', mr: 0, '& .MuiRadio-root': { pt: '5px' } }}
                    label={<Box sx={{ py: 0.5 }}><Typography sx={{ fontSize: 14.5, fontWeight: 600, lineHeight: 1.3 }}>{l}</Typography><Typography variant="caption" color="text.secondary">{h}</Typography></Box>} />
            ))}
        </RadioGroup>
    );
}

function AlertsCard({ follows }) {
    const [status, setStatus] = React.useState(null);
    const [token, setToken] = React.useState(getAlertsToken());
    const [sub, setSub] = React.useState(null);
    const [email, setEmail] = React.useState('');
    const [freq, setFreq] = React.useState('daily');
    const [hp, setHp] = React.useState('');
    const [state, setState] = React.useState({ busy: false, done: null, err: null });
    React.useEffect(() => { fetch(`${API}alerts/status`).then((r) => r.json()).then(setStatus).catch(() => setStatus({ enabled: false })); }, []);
    React.useEffect(() => {
        if (!token) { setSub(null); return; }
        fetch(`${API}alerts/manage?token=${encodeURIComponent(token)}`).then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
            .then(setSub).catch((s) => { if (s === 404) { setAlertsToken(null); setToken(null); } });
    }, [token]);

    if (!status || !status.enabled) return null;
    const local = follows.map((f) => f.key);

    if (sub) {
        const remote = sub.follows.map((f) => f.key);
        const differs = local.length > 0 && (local.length !== remote.length || local.some((k) => !remote.includes(k)));
        const sync = () => {
            setState({ busy: true, done: null, err: null });
            fetch(`${API}alerts/manage`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ token, follows: local }) })
                .then((r) => (r.ok ? r.json() : r.json().then((j) => Promise.reject(j.detail))))
                .then((d) => { setSub(d); setState({ busy: false, done: 'Email alerts updated.', err: null }); })
                .catch((e) => setState({ busy: false, done: null, err: typeof e === 'string' ? e : 'Could not update. Please try again.' }));
        };
        return (
            <Card sx={{ p: 2 }}>
                <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}><MailOutlineIcon sx={{ color: '#0b7f7a' }} /><Typography sx={{ fontWeight: 800 }}>Email alerts are on</Typography></Box>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                    {sub.email} · {(FREQ.find((f) => f[0] === sub.frequency) || FREQ[0])[1].toLowerCase()} · {remote.length} follow{remote.length !== 1 ? 's' : ''}
                </Typography>
                {differs && (
                    <Box sx={{ mt: 1.25, p: 1.25, bgcolor: '#f3f6f8', borderRadius: 1.5 }}>
                        <Typography variant="body2">Your email alerts don't match the follows on this page.</Typography>
                        <Button size="small" variant="contained" disableElevation onClick={sync} disabled={state.busy} sx={{ mt: 1, textTransform: 'none', fontWeight: 700, bgcolor: '#0F1F2B' }}>Update email alerts to match</Button>
                    </Box>
                )}
                {state.done && <Alert severity="success" sx={{ mt: 1 }}>{state.done}</Alert>}
                {state.err && <Alert severity="error" sx={{ mt: 1 }}>{state.err}</Alert>}
                <Link {...linkProps(`/alerts/?token=${encodeURIComponent(token)}`)} variant="body2" sx={{ display: 'inline-block', mt: 1.25, fontWeight: 600 }}>Manage or unsubscribe</Link>
            </Card>
        );
    }

    const submit = (e) => {
        e.preventDefault();
        setState({ busy: true, done: null, err: null });
        fetch(`${API}alerts/subscribe`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email, follows: local, frequency: freq, website: hp }) })
            .then((r) => r.json().then((j) => (r.ok ? j : Promise.reject(j.detail))))
            .then((d) => {
                setState({ busy: false, done: d.message, err: null });
                try { if (window.gtag) window.gtag('event', 'alerts_signup', { frequency: freq, follows: local.length }); } catch (x) { /* optional */ }
            })
            .catch((m) => setState({ busy: false, done: null, err: typeof m === 'string' ? m : 'Something went wrong. Please try again.' }));
    };
    return (
        <Card component="form" onSubmit={submit} sx={{ p: 2 }} aria-labelledby="alerts-h">
            <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}><MailOutlineIcon sx={{ color: '#0b7f7a' }} /><Typography id="alerts-h" component="h2" sx={{ fontWeight: 800, fontSize: 16 }}>Get these by email</Typography></Box>
            {state.done ? (
                <Alert severity="success" sx={{ mt: 1.25 }}><b>Nearly there.</b> {state.done} The link works for 7 days; check spam if it hasn't arrived in a few minutes.</Alert>
            ) : (
                <>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                        {local.length ? `Alerts for your ${local.length} follow${local.length !== 1 ? 's' : ''}, only when something new comes up.` : 'Follow something first, then choose how often to hear about it.'}
                    </Typography>
                    <FrequencyPicker value={freq} onChange={setFreq} />
                    <TextField type="email" required fullWidth size="small" label="Email address" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" sx={{ mt: 0.5 }} />
                    <Box aria-hidden sx={{ position: 'absolute', left: -9999, width: 1, height: 1, overflow: 'hidden' }}>
                        <label>Website<input tabIndex={-1} autoComplete="off" value={hp} onChange={(e) => setHp(e.target.value)} name="website" /></label>
                    </Box>
                    <Button type="submit" fullWidth variant="contained" disableElevation disabled={state.busy || !local.length}
                        sx={{ mt: 1.25, py: 1, textTransform: 'none', fontWeight: 800, fontSize: 15, bgcolor: '#3DD2CC', color: '#0F1F2B', '&:hover': { bgcolor: '#2fc0ba' } }}>
                        {state.busy ? 'Sending…' : 'Email me these alerts'}
                    </Button>
                    {state.err && <Alert severity="error" sx={{ mt: 1 }}>{state.err}</Alert>}
                    <Typography variant="caption" color="text.secondary" component="p" sx={{ mt: 1, lineHeight: 1.5 }}>
                        Free. We email once to confirm, then only when something new matches. Every email has a one-click unsubscribe, which deletes your address. We keep your email and follows only to send these alerts: <Link {...linkProps('/privacy/')} color="inherit">privacy policy</Link>.
                    </Typography>
                </>
            )}
        </Card>
    );
}

export default function Following() {
    const follows = useFollows();
    const options = useFollowOptions();
    const wide = useMediaQuery('(min-width:1100px)');
    React.useEffect(() => {
        setPageMeta('Following: your re/insurance feed and alerts', 'Follow companies, lines of business, catastrophe perils, people and any phrase, and get a feed of what is new for them, with optional email alerts. Free, no account needed.');
    }, []);
    const add = (o) => follow(o.key, o.label);
    const starters = STARTERS.map((k) => options.find((o) => o.key === k)).filter(Boolean).filter((o) => !follows.some((f) => f.key === o.key));
    const companies = options.filter((o) => o.type === 'company' && !follows.some((f) => f.key === o.key)).slice(0, 8);

    const top = (
        <Box sx={{ pt: { xs: 3, sm: 4 }, pb: 2 }}>
            <Typography component="h1" sx={{ fontSize: { xs: '1.6rem', sm: '2rem' }, fontWeight: 800, letterSpacing: '-0.02em' }}>Following</Typography>
            <Typography color="text.secondary" sx={{ mt: 0.5, maxWidth: 760 }}>
                Your own feed of the companies, lines, perils, people and phrases you care about, drawn from the news and every InsuranceWatcher tracker. Saved in this browser: no account needed.
            </Typography>
            <Box sx={{ mt: 2, maxWidth: 760 }}>
                <FollowPicker onPick={add} exclude={follows.map((f) => f.key)} />
            </Box>
            {follows.length > 0 && (
                <Box sx={{ mt: 1.5 }}>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
                        {follows.map((f) => <FollowChip key={f.key} f={f} onDelete={() => unfollow(f.key)} />)}
                    </Box>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.75 }}>{follows.length} of {MAX_FOLLOWS} follows</Typography>
                    {follows.length < 5 && (starters.length > 0 || companies.length > 0) && (
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, mt: 1.25, alignItems: 'center' }}>
                            <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: '0.06em', mr: 0.5 }}>Suggested</Typography>
                            {[...starters.slice(0, wide ? 5 : 3), ...companies.slice(0, wide ? 4 : 2)].map((o) => <SuggestChip key={o.key} o={o} onAdd={add} />)}
                        </Box>
                    )}
                </Box>
            )}
        </Box>
    );

    const empty = (
        <Card sx={{ p: { xs: 2, sm: 2.5 } }}>
            <Typography component="h2" sx={{ fontWeight: 800, fontSize: 18 }}>Start with a few</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, mb: 1.5 }}>Tap to follow. You can also use the Follow buttons on line, company and catastrophe pages across the site.</Typography>
            {[['Lines and perils', starters], ['Most active companies', companies]].map(([h, list]) => list.length > 0 && (
                <Box key={h} sx={{ mb: 1.5 }}>
                    <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{h}</Typography>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, mt: 0.5 }}>
                        {list.map((o) => <SuggestChip key={o.key} o={o} onAdd={add} />)}
                    </Box>
                </Box>
            ))}
            <Typography variant="body2" color="text.secondary">Or type any phrase, such as “cat bond” or “Lloyd's syndicate”, to follow every headline that contains it.</Typography>
        </Card>
    );

    const rail = (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <AlertsCard follows={follows} />
            <Card sx={{ p: 2 }}>
                <Typography sx={{ fontWeight: 800, fontSize: 15 }}>How it works</Typography>
                <Box component="ul" sx={{ m: 0, mt: 0.75, pl: 2.25, '& li': { fontSize: 14, color: 'text.secondary', mb: 0.75, lineHeight: 1.5 } }}>
                    <li><b>Companies</b> bring their headlines, deals, people moves and cyber incidents.</li>
                    <li><b>Lines</b> bring their headlines; M&amp;A, People and Cyber also bring new deals, senior moves and incidents.</li>
                    <li><b>Perils</b> and <b>events</b> bring new catastrophes and loss estimates.</li>
                    <li><b>Phrases</b> match whole words in headlines.</li>
                </Box>
            </Card>
        </Box>
    );

    return (
        <div className={wide ? 'page page-wide' : 'page'}>
            {top}
            {follows.length === 0 ? (
                <div className={wide ? 'home-grid' : undefined}>{empty}{wide && rail}</div>
            ) : (
                <div className={wide ? 'home-grid' : undefined}>
                    <div>{!wide && <Box sx={{ mb: 2 }}><AlertsCard follows={follows} /></Box>}<Feed follows={follows} /></div>
                    {wide && rail}
                </div>
            )}
            <Box sx={{ height: 32 }} />
        </div>
    );
}
