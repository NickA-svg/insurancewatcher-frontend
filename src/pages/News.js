import { HOME_INTRO, LINE_INTROS } from '../lineIntros';
import { WeekCard, TrackersCard } from '../components/FeedCards';
import React from 'react';
import { Alert, Box, Button, Card, CircularProgress, Link, Stack, Typography, useMediaQuery } from '@mui/material';
import InfiniteScroll from "react-infinite-scroller";
import { useInfiniteQuery } from "react-query";
import NewsCard from '../components/NewsCard';
import Tags from '../components/TitleTags';
import SearchBar from '../components/SearchBar';
import Responses from '../services/GetResponse';
import EventMap from '../components/EventMap';
import { linkProps, navigate, setPageMeta, tagSlug } from '../router';
import WeeklyBrief from '../components/WeeklyBrief';
import AtAGlance from '../components/AtAGlance';
import TopStories from '../components/TopStories';
import TodaySummary from '../components/TodaySummary';
import FollowButton from '../components/FollowButton';
import SubscribeForm from '../components/SubscribeForm';
import { newsDescription, newsLabel, newsTitle } from '../newsLabels';
import "../assets/app.css"

const PAGE_SIZE = 10;
const fmtMonth = (d) => new Date(d + 'T00:00:00').toLocaleDateString('en-GB', { month: 'short', year: 'numeric' });

const MAP_TAGS = ["All", "Property", "Reinsurance", "Climate"];
const MAP_DAYS = 120;

// Compact world map of recent catastrophes on the news pages; the full, filterable map is on Cat Monitor.
function RecentCatMap() {
    const [events, setEvents] = React.useState(null);
    React.useEffect(() => {
        let cancelled = false;
        fetch(process.env.REACT_APP_API_KEY.concat("events?limit=80"))
            .then((r) => (r.ok ? r.json() : Promise.reject()))
            .then((d) => { if (!cancelled) setEvents(d); })
            .catch(() => { if (!cancelled) setEvents([]); });
        return () => { cancelled = true; };
    }, []);
    const cutoff = new Date(Date.now() - MAP_DAYS * 864e5).toISOString().slice(0, 10);
    const recent = (events || []).filter((e) => String(e.start_date).slice(0, 10) >= cutoff && e.lat !== null && e.lat !== undefined);
    if (!recent.length) return null;
    return (
        <Card sx={{ p: { xs: 1.5, sm: 2 }, mb: 2 }}>
            <Stack direction="row" alignItems="baseline" justifyContent="space-between" spacing={1} sx={{ mb: 1 }}>
                <Box>
                    <Typography variant="subtitle1">Catastrophes in the last four months</Typography>
                    <Typography variant="body2" color="text.secondary">Click an event for its loss estimates and market coverage.</Typography>
                </Box>
                <Link {...linkProps('/cat-monitor/')} underline="hover" sx={{ flexShrink: 0, fontSize: 14 }}>Cat Monitor →</Link>
            </Stack>
            <EventMap events={recent} onSelect={(s) => navigate(`/cat-monitor/${s}/`)} />
        </Card>
    );
}

// On Financial Lines: the newest filed securities class actions, from the litigation tracker.
function LatestSuits() {
    const [cases, setCases] = React.useState([]);
    React.useEffect(() => {
        let cancelled = false;
        fetch(process.env.REACT_APP_API_KEY.concat("securities-cases?kind=sca&limit=5"))
            .then((r) => (r.ok ? r.json() : Promise.reject()))
            .then((d) => { if (!cancelled) setCases(d.cases || []); })
            .catch(() => {});
        return () => { cancelled = true; };
    }, []);
    if (!cases.length) return null;
    return (
        <Card sx={{ p: { xs: 1.5, sm: 2 }, mb: 2 }}>
            <Stack direction="row" alignItems="baseline" justifyContent="space-between" spacing={1} sx={{ mb: 0.5 }}>
                <Typography variant="subtitle1">New securities class actions</Typography>
                <Link {...linkProps('/securities-class-actions/')} underline="hover" sx={{ flexShrink: 0, fontSize: 14 }}>Tracker →</Link>
            </Stack>
            {cases.map((c) => (
                <Typography key={c.case_key} variant="body2" sx={{ py: 0.3 }}>
                    <b>{c.company || c.ticker}</b> ({c.ticker}){c.sector_group ? ` · ${c.sector_group}` : ''}
                    <Typography component="span" variant="caption" color="text.secondary"> · announced {new Date(String(c.first_seen) + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</Typography>
                </Typography>
            ))}
        </Card>
    );
}

// On the Reinsurance news page, the latest cat bonds and a way into the ILS hub.
function LatestBonds() {
    const [d, setD] = React.useState(null);
    React.useEffect(() => {
        let cancelled = false;
        fetch(process.env.REACT_APP_API_KEY.concat("ils"))
            .then((r) => (r.ok ? r.json() : Promise.reject()))
            .then((x) => { if (!cancelled) setD(x); })
            .catch(() => {});
        return () => { cancelled = true; };
    }, []);
    if (!d || !d.deals.length) return null;
    const sym = { USD: '$', EUR: '€', GBP: '£', CAD: 'C$' };
    return (
        <Card sx={{ p: { xs: 1.5, sm: 2 }, mb: 2 }}>
            <Stack direction="row" alignItems="baseline" justifyContent="space-between" spacing={1} sx={{ mb: 0.5 }}>
                <Typography variant="subtitle1">Latest cat bonds</Typography>
                <Link {...linkProps('/reinsurance/')} underline="hover" sx={{ flexShrink: 0, fontSize: 14 }}>Cat bond tracker →</Link>
            </Stack>
            {d.deals.slice(0, 5).map((x) => (
                <Typography key={x.deal_id} variant="body2" sx={{ py: 0.3 }}>
                    <Link {...linkProps(`/cat-bonds/${x.deal_id}/`)} underline="hover" color="inherit" sx={{ fontWeight: 700 }}>{x.name}{x.series ? ` ${x.series}` : ''}</Link>
                    {x.sponsor ? ` · ${x.sponsor}` : ''}{x.size ? ` · ${sym[x.currency] || ''}${Math.round(x.size / 1e6)}m` : ''}{x.trigger ? ` · ${x.trigger}` : ''}
                </Typography>
            ))}
            <Typography variant="caption" color="text.secondary" component="div" sx={{ mt: 0.5 }}>
                {d.tiles.ytd_deals} cat bonds tracked in {d.tiles.year}, reinsurance towers from sponsors' own figures and which bonds sit near live catastrophes.
            </Typography>
        </Card>
    );
}

// On the People news page, the latest moves (one line per move) and a way into the tracker.
function LatestMoves() {
    const [d, setD] = React.useState(null);
    React.useEffect(() => {
        let cancelled = false;
        fetch(process.env.REACT_APP_API_KEY.concat("people"))
            .then((r) => (r.ok ? r.json() : Promise.reject()))
            .then((x) => { if (!cancelled) setD(x); })
            .catch(() => {});
        return () => { cancelled = true; };
    }, []);
    if (!d || !d.moves.length) return null;
    return (
        <Card sx={{ p: { xs: 1.5, sm: 2 }, mb: 2 }}>
            <Stack direction="row" alignItems="baseline" justifyContent="space-between" spacing={1} sx={{ mb: 0.5 }}>
                <Typography variant="subtitle1">Latest people moves</Typography>
                <Link {...linkProps('/people-moves/')} underline="hover" sx={{ flexShrink: 0, fontSize: 14 }}>People moves tracker →</Link>
            </Stack>
            {d.moves.slice(0, 5).map((m) => (
                <Typography key={m.move_id} variant="body2" sx={{ py: 0.3 }}>
                    <b>{m.person}</b> {m.kind === 'appointment' ? `→ ${m.company}${m.role && m.role !== 'board' ? ` as ${m.role}` : ''}` : `${m.kind === 'retirement' ? 'retiring from' : 'leaving'} ${m.company}`}
                    <Typography component="span" variant="caption" color="text.secondary"> · {new Date(String(m.first_seen) + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</Typography>
                </Typography>
            ))}
            <Typography variant="caption" color="text.secondary" component="div" sx={{ mt: 0.5 }}>
                {d.tiles.moves90} moves and {d.tiles.ceo90} CEO changes in the last 90 days, with who is hiring and the firms building teams.
            </Typography>
        </Card>
    );
}

// On the M&A news page, the latest deals (one line per deal, not per headline) and a way into the tracker.
function LatestDeals() {
    const [d, setD] = React.useState(null);
    React.useEffect(() => {
        let cancelled = false;
        fetch(process.env.REACT_APP_API_KEY.concat("deals"))
            .then((r) => (r.ok ? r.json() : Promise.reject()))
            .then((x) => { if (!cancelled) setD(x); })
            .catch(() => {});
        return () => { cancelled = true; };
    }, []);
    if (!d || !d.deals.length) return null;
    const top = d.top_acquirers.slice(0, 3).map((t) => `${t.acquirer} (${t.deals})`).join(', ');
    return (
        <Card sx={{ p: { xs: 1.5, sm: 2 }, mb: 2 }}>
            <Stack direction="row" alignItems="baseline" justifyContent="space-between" spacing={1} sx={{ mb: 0.5 }}>
                <Typography variant="subtitle1">Latest insurance deals</Typography>
                <Link {...linkProps('/insurance-m-and-a/')} underline="hover" sx={{ flexShrink: 0, fontSize: 14 }}>Deal tracker →</Link>
            </Stack>
            {d.deals.slice(0, 5).map((x) => (
                <Typography key={x.deal_id} variant="body2" sx={{ py: 0.3 }}>
                    <b>{x.acquirer}</b> acquires {x.target}{x.segment ? ` · ${x.segment}` : ''}
                    <Typography component="span" variant="caption" color="text.secondary"> · {new Date(String(x.first_seen) + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</Typography>
                </Typography>
            ))}
            <Typography variant="caption" color="text.secondary" component="div" sx={{ mt: 0.5 }}>
                {d.last12.deals} deals in the last 12 months{top ? `; most active: ${top}` : ''}.
            </Typography>
        </Card>
    );
}

// The line intro: two lines, then "More" opens the rest, so the headlines stay near the top.
function LineIntro({ text }) {
    const [open, setOpen] = React.useState(false);
    return (
        <Box sx={{ mt: 0.75, maxWidth: 820 }}>
            <Typography color="text.secondary" sx={{ lineHeight: 1.6, ...(open ? {} : { display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }) }}>
                {text}
            </Typography>
            <Button size="small" onClick={() => setOpen(!open)} aria-expanded={open} sx={{ p: 0, minWidth: 0, mt: 0.25, textTransform: 'none' }}>
                {open ? 'Less' : 'More about this line'}
            </Button>
        </Box>
    );
}

export default function Home({ tag = "All" }) {
    // ?q= opens the page on a search (links from alert emails and the Following page)
    const [searchQuery, setSearchQueryRaw] = React.useState(() => {
        try {
            const q = (new URLSearchParams(window.location.search).get('q') || '').trim().slice(0, 80);
            return q ? q.replaceAll('/', ' ').trim().replace(/\s+/g, '+') : "All";
        } catch (e) { return "All"; }
    });
    // a market event picked on the chart: its coverage comes from the event's own search phrases and dates
    const [event, setEvent] = React.useState(null);
    const setSearchQuery = (q) => { setEvent(null); setSearchQueryRaw(q); };
    const listRef = React.useRef(null);

    React.useEffect(() => {
        if (tag === "All") setPageMeta("Insurance & reinsurance news today · InsuranceWatcher", "Today's insurance and reinsurance news from every major trade outlet, grouped into top stories, with free trackers for cat losses, M&A, people moves, cyber and the London market.");
        else setPageMeta(newsTitle(tag), newsDescription(tag));
    }, [tag]);

    const selectTag = (t) => navigate(t === "All" ? "/" : `/news/${tagSlug(t)}/`, { scroll: false });

    const onEventClick = (e) => {
        setSearchQueryRaw("All");
        setEvent(e.key ? e : null);
        setTimeout(() => listRef.current && listRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
    };

    const fetchArticles = async ({ pageParam = 0 }) => {
        const url = process.env.REACT_APP_API_KEY.concat(
            `articles/${pageParam}/${event ? 'All' : encodeURIComponent(tag)}/${encodeURIComponent(searchQuery)}`
            + (event ? `?event=${encodeURIComponent(event.key)}` : '')
        );
        const response = await fetch(url);
        if (!response.ok) throw new Error(`Request failed: ${response.status}`);
        const results = await response.json();
        return { results, nextPage: pageParam + 1 };
    }

    const { data, isLoading, isError, hasNextPage, fetchNextPage, isFetchingNextPage, refetch } = useInfiniteQuery(
        ["articles", tag, searchQuery, event && event.key],
        fetchArticles,
        {
            getNextPageParam: (lastPage) => (lastPage.results.length === PAGE_SIZE ? lastPage.nextPage : undefined),
            staleTime: 5 * 60 * 1000,
        }
    );

    const articles = data ? data.pages.flatMap((p) => p.results) : [];
    const searching = searchQuery !== "All";
    // Headlines come first at every width. On wide screens (1100px+) the page is two columns: the news river on the left,
    // a rail on the right with the glance numbers, this line's trackers, the map and the newsletter. Below that width the
    // same context sits inside the river after the first few headlines, so the page still opens on the news.
    const wide = useMediaQuery('(min-width:1100px)');
    const HEADLINES_FIRST = 5;
    // the site's own writing sits in the homepage feed, after a few headlines (see FeedCards)
    const WEEK_AT = 3, TRACKERS_AT = 8;
    const feedCards = tag === "All" && !searching && !event;

    // context that needs the full column width (the market cycle chart, the weekly brief): always in the river
    const inlineContext = (
        <>
            {tag !== "All" && !searching && <WeeklyBrief tag={tag} setsMeta onTheme={(t) => { setSearchQuery(t.replace(/ /g, '+')); setTimeout(() => listRef.current && listRef.current.scrollIntoView({ behavior: 'smooth' }), 50); }} />}
            <Responses root="market" tag={tag} search="All" onEventClick={onEventClick} />
        </>
    );
    // context that fits a narrow column: in the rail on wide screens, in the river otherwise
    const sideContext = (
        <>
            {tag === "M&A" && !searching && <LatestDeals />}
            {tag === "People" && !searching && <LatestMoves />}
            {tag === "Reinsurance" && !searching && <LatestBonds />}
            {tag === "Financial Lines" && <LatestSuits />}
            {MAP_TAGS.includes(tag) && <RecentCatMap />}
        </>
    );
    const context = <>{!wide && sideContext}{inlineContext}</>;
    const showGlance = tag === "All" && !searching && !event;
    const listReady = !isLoading && !isError && articles.length > 0;

    const rail = (
        <Box component="aside" aria-label="Market at a glance" sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {showGlance && <AtAGlance rail />}
            {sideContext}
            <Card sx={{ p: 2 }}>
                <Typography sx={{ fontWeight: 700, fontSize: 15 }}>InsuranceWatcher Weekly</Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, mb: 1.25 }}>The re/insurance week in five minutes, free every Sunday.</Typography>
                <SubscribeForm />
                <Link href="https://insurancewatcher.beehiiv.com/subscribe?utm_source=insurancewatcher.news&utm_medium=rail" target="_blank" rel="noopener noreferrer" variant="caption" color="text.secondary">or subscribe on beehiiv</Link>
            </Card>
        </Box>
    );

    return (
        <div className={wide ? "page page-wide" : "page"}>
            <Box sx={{ pt: { xs: 3, sm: 4 }, pb: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
                    <Typography component="h1" sx={{ fontSize: { xs: '1.5rem', sm: '1.9rem' }, fontWeight: 700, letterSpacing: '-0.02em' }}>
                        {tag === "All" ? "Latest re/insurance news" : newsLabel(tag)}
                    </Typography>
                    {tag !== "All" && <FollowButton followKey={`line:${tag}`} label={tag} />}
                </Box>
                {tag === "All" ? (
                    <Typography color="text.secondary" sx={{ mt: 0.5 }}>{HOME_INTRO.tagline}</Typography>
                ) : LINE_INTROS[tag] ? (
                    <LineIntro key={tag} text={LINE_INTROS[tag]} />
                ) : (
                    <Typography color="text.secondary" sx={{ mt: 0.5 }}>{`${tag} headlines, rate momentum and the events moving the market.`}</Typography>
                )}
            </Box>

            {showGlance && !wide && <AtAGlance />}

            <div className={wide ? "home-grid" : undefined}>
            <div className="home-main">
            {showGlance && <TodaySummary />}
            {showGlance && <TopStories />}
            <div className="filters">
                <Tags tag={tag} onSelect={selectTag} />
                <SearchBar key={searchQuery === "All" ? "empty" : searchQuery} initial={searchQuery === "All" ? "" : searchQuery.replaceAll("+", " ")} setSearchQuery={setSearchQuery} />
            </div>

            <div ref={listRef} style={{ scrollMarginTop: 120 }} />
            {event && (
                <Box sx={{ mb: 1.5, p: 1.25, px: 1.5, borderRadius: 2, bgcolor: '#f3f6f8', border: '1px solid #e3e9ee' }}>
                    <Typography variant="body2">
                        Coverage of <b>{event.label}</b> since {fmtMonth(event.date)} ·{' '}
                        <Button size="small" onClick={() => setEvent(null)} sx={{ p: 0, minWidth: 0 }}>show all news</Button>
                    </Typography>
                </Box>
            )}
            {searching && (
                <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
                    Showing results for “{searchQuery.replaceAll("+", " ")}”{tag !== "All" ? ` in ${tag}` : ""} ·{' '}
                    <Button size="small" onClick={() => setSearchQuery("All")} sx={{ p: 0, minWidth: 0 }}>clear</Button>
                    {searchQuery.replace(/[^A-Za-z0-9]/g, '').length >= 3 && <> · <FollowButton followKey={`kw:${searchQuery.replaceAll("+", " ").trim()}`} label={`“${searchQuery.replaceAll("+", " ").trim()}”`} sx={{ py: 0, ml: 0.5, fontSize: 13 }} /></>}
                </Typography>
            )}

            {isLoading ? (
                <div className="loader-div"><CircularProgress color="secondary" /></div>
            ) : isError ? (
                <Alert severity="warning" action={<Button color="inherit" size="small" onClick={() => refetch()}>Retry</Button>}>
                    Articles couldn't load. Please try again.
                </Alert>
            ) : articles.length === 0 ? (
                <Alert severity="info">{event ? "No stored headlines for this event yet." : "No articles match this filter. Try another line of business or a broader search."}</Alert>
            ) : (
                <InfiniteScroll
                    hasMore={!!hasNextPage}
                    loadMore={() => { if (!isFetchingNextPage) fetchNextPage(); }}
                    threshold={600}
                    loader={<div className="loader-div" key="loader"><CircularProgress size={28} color="secondary" /></div>}
                >
                    {articles.map((card, i) => (
                        <React.Fragment key={card.Link}>
                            {i === HEADLINES_FIRST && <Box sx={{ my: 2 }}>{context}</Box>}
                            {feedCards && i === WEEK_AT && <WeekCard />}
                            {feedCards && i === TRACKERS_AT && <TrackersCard />}
                            <NewsCard title={card.Title} date={card.YearMonthDay} context={card.Context}
                                url={card.Link} tags={card.Tags} searchTag={tag} />
                        </React.Fragment>
                    ))}
                </InfiniteScroll>
            )}
            {!(listReady && articles.length > HEADLINES_FIRST) && <Box sx={{ mt: 2 }}>{context}</Box>}
            </div>
            {wide && <div className="home-rail">{rail}</div>}
            </div>
        </div>
    )
}
