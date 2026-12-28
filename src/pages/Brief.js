import React from 'react';
import { Alert, Box, Button, Card, CircularProgress, Link, Typography } from '@mui/material';
import { linkProps, navigate, setPageMeta } from '../router';
import { StoryItem, host } from '../components/TopStories';
import SubscribeForm from '../components/SubscribeForm';
import { richLinks } from '../components/TodaySummary';
import "../assets/app.css"

// The weekday morning brief: what moved since the previous weekday, built from the headlines (clustered into
// stories) and the trackers. API: /brief/{day}, /brief/days (backend app/components/get_stories.py).
const API = process.env.REACT_APP_API_KEY;
const longDate = (d) => new Date(d + 'T00:00:00').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const shortDate = (d) => new Date(d + 'T00:00:00').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
const LEVEL = { ceo: 'CEO', board: 'Board', csuite: 'C-suite', head: 'Head', specialist: 'Specialist' };

function Section({ title, href, more, children }) {
    return (
        <Box component="section" sx={{ mt: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 1, borderBottom: '2px solid #0F1F2B', pb: 0.5, mb: 0.75 }}>
                <Typography component="h2" sx={{ fontWeight: 800, fontSize: 18 }}>{title}</Typography>
                {href && <Link {...linkProps(href)} variant="body2" sx={{ fontWeight: 600, whiteSpace: 'nowrap' }}>{more || 'Tracker'} →</Link>}
            </Box>
            {children}
        </Box>
    );
}

const Row = ({ children, sub }) => (
    <Box component="li" sx={{ listStyle: 'none', py: 0.9, borderTop: '1px solid #eef2f5', '&:first-of-type': { borderTop: 'none' } }}>
        <Typography sx={{ fontSize: 15, lineHeight: 1.45 }}>{children}</Typography>
        {sub && <Typography variant="caption" color="text.secondary">{sub}</Typography>}
    </Box>
);
const Src = ({ link }) => <> · <Link href={link} target="_blank" rel="noopener" color="inherit">{host(link)}</Link></>;

export default function Brief({ day }) {
    const [b, setB] = React.useState(null);
    const [days, setDays] = React.useState([]);
    const [err, setErr] = React.useState(null);
    React.useEffect(() => {
        let live = true;
        setB(null); setErr(null);
        fetch(`${API}brief/${day || 'latest'}`).then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
            .then((d) => { if (live) setB(d); }).catch((e) => { if (live) setErr(e); });
        return () => { live = false; };
    }, [day]);
    React.useEffect(() => {
        fetch(`${API}brief/days?n=30`).then((r) => r.json()).then((d) => setDays(d.days)).catch(() => {});
    }, []);
    React.useEffect(() => {
        if (!b) return;
        const lead = b.stories[0] ? `: ${b.stories[0].title}` : '';
        setPageMeta(`Re/insurance morning brief, ${shortDate(b.date)}${lead}`.slice(0, 110),
            `What moved in re/insurance and the London market since the last weekday: the most-reported stories, new deals, senior moves, loss estimates and new catastrophe and cyber events.`);
    }, [b]);

    const i = b ? days.indexOf(b.date) : -1;
    const older = i >= 0 ? days[i + 1] : null;
    const newer = i > 0 ? days[i - 1] : null;
    const reached = b && b.stories_from && b.stories_from < b.from;   // a quiet window: stories reach back further
    const standing = (b && b.standing) || [];
    const quiet = b && !b.deals.length && !b.people.length && !b.estimates.length && !b.events.length && !b.cyber.length && !b.large_losses.length;

    return (
        <div className="page">
            <Box sx={{ pt: { xs: 3, sm: 4 } }}>
                <Typography variant="overline" sx={{ color: '#0b6e69', fontWeight: 800, letterSpacing: '0.08em' }}>Morning brief · every weekday, 7am UK</Typography>
                <Typography component="h1" sx={{ fontSize: { xs: '1.6rem', sm: '2rem' }, fontWeight: 800, letterSpacing: '-0.02em', lineHeight: 1.2 }}>
                    {b ? longDate(b.date) : 'The re/insurance morning brief'}
                </Typography>
                {b && (
                    <Typography color="text.secondary" sx={{ mt: 0.5 }}>
                        What moved {b.from === b.to ? `on ${shortDate(b.from)}` : `from ${shortDate(b.from)} to ${shortDate(b.to)}`}: {reached
                            ? `a quiet stretch for the trade press (${b.headlines === 0 ? 'no headlines' : `${b.headlines} headline${b.headlines === 1 ? '' : 's'}`}), so the top stories go back to ${shortDate(b.stories_from)}`
                            : `${b.headlines.toLocaleString('en-GB')} headlines read, grouped into stories`}, plus what changed in our trackers. Every item links to its publisher.
                    </Typography>
                )}
            </Box>

            {err ? (
                <Alert severity="info" sx={{ mt: 3 }} action={<Button color="inherit" size="small" onClick={() => navigate('/brief/')}>Latest brief</Button>}>
                    {err === 404 ? 'There is no brief for that date: briefs come out on weekdays.' : "The brief couldn't load. Please try again."}
                </Alert>
            ) : !b ? (
                <div className="loader-div"><CircularProgress color="secondary" /></div>
            ) : (
                <>
                    {standing.length > 0 && (
                        <Section title="Where things stand">
                            <Box component="ul" sx={{ m: 0, mt: 0.5, pl: 2.25, display: 'grid', gap: 0.75 }}>
                                {standing.map((it) => <Typography component="li" key={it.key} sx={{ fontSize: 15, lineHeight: 1.55 }}>{richLinks(it.text)}</Typography>)}
                            </Box>
                            <Typography variant="caption" color="text.secondary">The seven days to {shortDate(b.date)}, from our trackers.</Typography>
                        </Section>
                    )}

                    <Section title={reached ? `Top stories since ${shortDate(b.stories_from)}` : 'Top stories'}>
                        {b.stories.length ? (
                            <Box component="ol" sx={{ m: 0, p: 0 }}>{b.stories.map((s, k) => <StoryItem key={s.link} s={s} rank={k + 1} dense />)}</Box>
                        ) : <Typography color="text.secondary" sx={{ py: 1 }}>No headlines in this window.</Typography>}
                    </Section>

                    {b.deals.length > 0 && (
                        <Section title="Deals" href="/insurance-m-and-a/" more="M&A tracker">
                            <Box component="ul" sx={{ m: 0, p: 0 }}>{b.deals.map((d) => (
                                <Row key={d.deal_id}><b>{d.acquirer}</b> {d.status === 'completed' ? 'completes' : d.status === 'terminated' ? 'drops' : 'agrees'} {d.target}{d.value_label ? <> ({d.value_label})</> : null}<Src link={d.latest_link} /></Row>
                            ))}</Box>
                        </Section>
                    )}

                    {b.people.length > 0 && (
                        <Section title="People moves" href="/people-moves/" more={b.people_total > b.people.length ? `All ${b.people_total} moves` : 'People tracker'}>
                            <Box component="ul" sx={{ m: 0, p: 0 }}>{b.people.map((p) => (
                                <Row key={`${p.person}-${p.company}`}>
                                    {LEVEL[p.level] && <Box component="span" sx={{ fontSize: 11, fontWeight: 800, color: '#24548a', bgcolor: '#e8f1fb', px: 0.75, py: 0.25, borderRadius: 1, mr: 0.75 }}>{LEVEL[p.level]}</Box>}
                                    <b>{p.person}</b> {p.kind === 'retirement' ? 'to retire from' : p.kind === 'departure' ? 'leaves' : `${p.role ? `${p.role},` : 'joins'}`} {p.company}<Src link={p.latest_link} />
                                </Row>
                            ))}</Box>
                        </Section>
                    )}

                    {(b.estimates.length > 0 || b.events.length > 0) && (
                        <Section title="Catastrophes" href="/cat-monitor/" more="Cat Monitor">
                            <Box component="ul" sx={{ m: 0, p: 0 }}>
                                {b.estimates.map((x) => (
                                    <Row key={x.link + x.label}>New estimate: <Link {...linkProps(`/cat-monitor/${x.slug}/`)} sx={{ fontWeight: 700 }}>{x.label}</Link> insured loss {x.range} from {x.estimator}<Src link={x.link} /></Row>
                                ))}
                                {b.events.map((e) => (
                                    <Row key={e.slug}>New event: <Link {...linkProps(`/cat-monitor/${e.slug}/`)} sx={{ fontWeight: 700 }}>{e.label}</Link>{e.alert && e.alert !== 'green' ? ` (GDACS ${e.alert} alert)` : ''}</Row>
                                ))}
                            </Box>
                        </Section>
                    )}

                    {(b.large_losses.length > 0 || b.cyber.length > 0) && (
                        <Section title="Losses and incidents" href="/large-loss-monitor/" more="Large Loss Monitor">
                            <Box component="ul" sx={{ m: 0, p: 0 }}>
                                {b.large_losses.map((l) => (
                                    <Row key={l.link}><Box component="span" sx={{ color: 'text.secondary', fontWeight: 700 }}>{l.line}:</Box> <Link href={l.link} target="_blank" rel="noopener" color="text.primary">{l.title}</Link>{l.outlets > 1 ? ` · ${l.outlets} outlets` : ''}</Row>
                                ))}
                                {b.cyber.map((c) => (
                                    <Row key={c.slug}><Box component="span" sx={{ color: 'text.secondary', fontWeight: 700 }}>Cyber:</Box> <Link {...linkProps('/cyber-monitor/')} color="text.primary">{c.label}</Link> · {c.kind}</Row>
                                ))}
                            </Box>
                        </Section>
                    )}

                    {quiet && <Typography color="text.secondary" sx={{ mt: 2 }}>No new deals, senior moves, loss estimates or new events in the trackers for this window.</Typography>}
                </>
            )}

            <Box component="nav" aria-label="Other briefs" sx={{ display: 'flex', justifyContent: 'space-between', gap: 1, mt: 3, flexWrap: 'wrap' }}>
                {older ? <Button {...linkProps(`/brief/${older}/`)} component="a" variant="outlined" size="small">← {shortDate(older)}</Button> : <span />}
                {newer && <Button {...linkProps(`/brief/${newer}/`)} component="a" variant="outlined" size="small">{shortDate(newer)} →</Button>}
            </Box>

            <Card sx={{ p: 2, mt: 3, mb: 4 }}>
                <Typography sx={{ fontWeight: 700 }}>Get the week in five minutes</Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, mb: 1.25 }}>InsuranceWatcher Weekly is free every Sunday. Briefs are also on <Link href={`${API}brief/rss`} target="_blank" rel="noopener">RSS</Link>.</Typography>
                <SubscribeForm />
            </Card>
        </div>
    );
}
