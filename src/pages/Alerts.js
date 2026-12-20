import React from 'react';
import { Alert, Box, Button, Card, CircularProgress, Link, Typography } from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { linkProps, setPageMeta } from '../router';
import { defaultLabel, getFollows, replaceFollows, setAlertsToken } from '../follows';
import FollowPicker from '../components/FollowPicker';
import { FollowChip, FrequencyPicker, FREQ } from './Following';
import "../assets/app.css"

// The page behind the links in alert emails: ?confirm=<token> starts alerts, ?token=<token> manages them,
// &unsubscribe=1 opens on the unsubscribe step. Tokens are signed by the API; nothing here is secret.
const API = process.env.REACT_APP_API_KEY;
const post = (path, body) => fetch(`${API}${path}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })
    .then((r) => r.json().then((j) => (r.ok ? j : Promise.reject(j.detail || 'Something went wrong.'))));
const freqText = (f) => (FREQ.find((x) => x[0] === f) || FREQ[0])[1].toLowerCase();

function Manage({ sub, setSub, focusUnsub }) {
    const [follows, setFollows] = React.useState(sub.follows);
    const [freq, setFreq] = React.useState(sub.frequency);
    const [msg, setMsg] = React.useState(null);
    const [gone, setGone] = React.useState(false);
    const unsubRef = React.useRef(null);
    React.useEffect(() => { if (focusUnsub && unsubRef.current) unsubRef.current.scrollIntoView({ block: 'center' }); }, [focusUnsub]);
    const changed = freq !== sub.frequency || follows.length !== sub.follows.length || follows.some((f, i) => f.key !== sub.follows[i].key);
    const save = () => post('alerts/manage', { token: sub.token, follows: follows.map((f) => f.key), frequency: freq })
        .then((d) => { setSub(d); setFollows(d.follows); setMsg({ ok: true, t: 'Saved.' }); })
        .catch((e) => setMsg({ ok: false, t: String(e) }));
    const unsubscribe = () => post('alerts/unsubscribe', { token: sub.token })
        .then(() => { setAlertsToken(null); setGone(true); })
        .catch((e) => setMsg({ ok: false, t: String(e) }));
    const useHere = () => { replaceFollows(follows.map((f) => ({ key: f.key, label: f.label }))); setMsg({ ok: true, t: 'This browser now follows the same things.' }); };

    if (gone) {
        return (
            <Card sx={{ p: { xs: 2, sm: 3 }, mt: 2 }}>
                <Typography sx={{ fontWeight: 800, fontSize: 18 }}>You're unsubscribed</Typography>
                <Typography color="text.secondary" sx={{ mt: 0.5 }}>We've deleted your email address and follows, and won't email you again. Your follows in this browser are untouched.</Typography>
                <Button {...linkProps('/following/')} component="a" variant="outlined" sx={{ mt: 2, textTransform: 'none', fontWeight: 700 }}>Back to Following</Button>
            </Card>
        );
    }
    return (
        <>
            <Card sx={{ p: { xs: 2, sm: 2.5 }, mt: 2 }}>
                <Typography component="h2" sx={{ fontWeight: 800, fontSize: 18 }}>What you get alerts for</Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25, mb: 1.5 }}>Sent to {sub.email}.</Typography>
                <FollowPicker onPick={(o) => setFollows((l) => (l.some((f) => f.key === o.key) || l.length >= 30 ? l : [...l, { key: o.key, label: o.label }]))} exclude={follows.map((f) => f.key)} placeholder="Add a company, line, peril, person or phrase" />
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, mt: 1.5 }}>
                    {follows.map((f) => <FollowChip key={f.key} f={{ ...f, label: f.label || defaultLabel(f.key) }} onDelete={() => setFollows((l) => l.filter((x) => x.key !== f.key))} />)}
                </Box>
                {follows.length === 0 && <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>Add at least one, or unsubscribe below.</Typography>}
                <Typography component="h2" sx={{ fontWeight: 800, fontSize: 16, mt: 2.5 }}>How often</Typography>
                <FrequencyPicker value={freq} onChange={setFreq} />
                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mt: 1 }}>
                    <Button variant="contained" disableElevation disabled={!changed || !follows.length} onClick={save}
                        sx={{ textTransform: 'none', fontWeight: 800, bgcolor: '#3DD2CC', color: '#0F1F2B', '&:hover': { bgcolor: '#2fc0ba' } }}>Save changes</Button>
                    <Button variant="text" onClick={useHere} sx={{ textTransform: 'none', fontWeight: 600 }}>Follow the same on this browser</Button>
                </Box>
                {msg && <Alert severity={msg.ok ? 'success' : 'error'} sx={{ mt: 1.5 }}>{msg.t}</Alert>}
            </Card>
            <Card ref={unsubRef} sx={{ p: { xs: 2, sm: 2.5 }, mt: 2, ...(focusUnsub ? { outline: '2px solid #c0392b' } : {}) }}>
                <Typography component="h2" sx={{ fontWeight: 800, fontSize: 16 }}>Unsubscribe</Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, mb: 1.25 }}>Stops all alert emails and deletes your email address and follows from our records.</Typography>
                <Button variant="outlined" color="error" onClick={unsubscribe} sx={{ textTransform: 'none', fontWeight: 700 }}>Unsubscribe and delete my address</Button>
            </Card>
        </>
    );
}

export default function Alerts() {
    const params = React.useMemo(() => new URLSearchParams(window.location.search), []);
    const confirmTok = params.get('confirm');
    const manageTok = params.get('token');
    const [sub, setSub] = React.useState(null);
    const [err, setErr] = React.useState(null);
    const [justConfirmed, setJustConfirmed] = React.useState(false);
    React.useEffect(() => { setPageMeta('Your email alerts · InsuranceWatcher', 'Confirm, change or stop your InsuranceWatcher email alerts.'); }, []);
    React.useEffect(() => {
        const done = (d) => {
            setSub(d);
            setAlertsToken(d.token);
            // tidy the address bar: the manage link is remembered on this browser instead
            try { window.history.replaceState({}, '', '/alerts/' + (params.get('unsubscribe') ? '?unsubscribe=1' : '')); } catch (e) { /* ignore */ }
        };
        if (confirmTok) {
            post('alerts/confirm', { token: confirmTok }).then((d) => {
                setJustConfirmed(true);
                done(d);
                if (!getFollows().length) replaceFollows(d.follows);
                try { if (window.gtag) window.gtag('event', 'alerts_confirmed', { frequency: d.frequency }); } catch (e) { /* optional */ }
            }).catch((e) => setErr(String(e)));
        } else if (manageTok) {
            fetch(`${API}alerts/manage?token=${encodeURIComponent(manageTok)}`).then((r) => r.json().then((j) => (r.ok ? j : Promise.reject(j.detail))))
                .then(done).catch((e) => setErr(String(e || 'This link is not valid.')));
        } else {
            const t = (() => { try { return window.localStorage.getItem('iw-alerts-token'); } catch (e) { return null; } })();
            if (t) fetch(`${API}alerts/manage?token=${encodeURIComponent(t)}`).then((r) => (r.ok ? r.json() : Promise.reject())).then(setSub).catch(() => setAlertsToken(null));
        }
    }, [confirmTok, manageTok, params]);

    const nextSend = (f) => (f === 'weekly' ? 'next Monday at 7am UK' : f === 'instant' ? 'within the hour, whenever something new matches' : 'next weekday at 7am UK');
    return (
        <div className="page">
            <Box sx={{ pt: { xs: 3, sm: 4 }, maxWidth: 760 }}>
                <Typography component="h1" sx={{ fontSize: { xs: '1.6rem', sm: '2rem' }, fontWeight: 800, letterSpacing: '-0.02em' }}>Email alerts</Typography>
                {err ? (
                    <Alert severity="warning" sx={{ mt: 2 }} action={<Button color="inherit" size="small" {...linkProps('/following/')} component="a">Following</Button>}>{err}</Alert>
                ) : (confirmTok || manageTok) && !sub ? (
                    <div className="loader-div"><CircularProgress color="secondary" /></div>
                ) : sub ? (
                    <>
                        {justConfirmed && (
                            <Card sx={{ p: { xs: 2, sm: 2.5 }, mt: 2, bgcolor: '#eefaf9', border: '1px solid #b6e9e6' }}>
                                <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}><CheckCircleIcon sx={{ color: '#0b7f7a' }} /><Typography sx={{ fontWeight: 800, fontSize: 18 }}>Your alerts are on</Typography></Box>
                                <Typography sx={{ mt: 0.75 }}>You'll hear from us {freqText(sub.frequency)}, starting {nextSend(sub.frequency)}, and only when something new matches. Add <b>alerts@insurancewatcher.news</b> to your contacts so the emails don't land in spam.</Typography>
                            </Card>
                        )}
                        <Manage sub={sub} setSub={setSub} focusUnsub={params.get('unsubscribe') === '1'} />
                    </>
                ) : (
                    <Typography color="text.secondary" sx={{ mt: 1 }}>
                        Follow companies, lines, perils, people or any phrase on your <Link {...linkProps('/following/')}>Following page</Link>, then choose to get them by email. Each alert email has a link back here to change or stop them.
                    </Typography>
                )}
            </Box>
            <Box sx={{ height: 40 }} />
        </div>
    );
}
