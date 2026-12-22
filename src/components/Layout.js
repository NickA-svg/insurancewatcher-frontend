import "../assets/app.css";
import NavigationBar, { MONITORS, GUIDES } from "./Navigation"
import ScrollButton from "./ScrollComponent";
import ErrorBoundary from "./ErrorBoundary";
import NewsletterNudge from "./NewsletterNudge";
import SubscribeForm from "./SubscribeForm";
import AdSlot, { showsAd } from "./AdSlot";
import { tagGroups } from "./TitleTags";
import { linkProps, tagSlug } from "../router";

const NEWSLETTER = 'https://insurancewatcher.beehiiv.com/subscribe?utm_source=insurancewatcher.news&utm_medium=site';

const Layout = ({ children, path }) => {
    return (
        <>
            <a className="skip-link" href="#main">Skip to content</a>
            <NavigationBar path={path} />
            <main id="main" tabIndex={-1}><ErrorBoundary resetKey={path}>{children}</ErrorBoundary></main>
            {showsAd(path) && <AdSlot key={path} />}
            <ScrollButton />
            <NewsletterNudge path={path} />
            <aside className="newsletter-band" aria-label="Newsletter">
                <div className="newsletter-in">
                    <div><b>InsuranceWatcher Weekly</b><span>The re/insurance week in five minutes: cat losses, cat bonds, deals, people moves and cyber. Free, every Sunday.</span></div>
                    <div className="newsletter-form">
                        <SubscribeForm />
                        <a className="newsletter-alt" href={NEWSLETTER} target="_blank" rel="noopener noreferrer">or subscribe on beehiiv</a>
                    </div>
                </div>
            </aside>
            <footer className="site-footer">
                <div className="footer-cols">
                    <nav className="footer-col footer-col-wide" aria-label="News by line of business">
                        <h2>News by line</h2>
                        <div className="footer-links">
                            {tagGroups.flatMap((g) => g.tags).map((t) => (
                                <a key={t} {...linkProps(`/news/${tagSlug(t)}/`)}>{t}</a>
                            ))}
                        </div>
                    </nav>
                    <nav className="footer-col" aria-label="Monitors">
                        <h2>Monitors</h2>
                        {MONITORS.map((m) => (
                            <a key={m.to} {...linkProps(m.to)}>{m.label === 'Cat Monitor' ? m.label : `${m.label} Monitor`}</a>
                        ))}
                        {GUIDES.map((m) => <a key={m.to} {...linkProps(m.to)}>{m.label}</a>)}
                    </nav>
                    <nav className="footer-col" aria-label="Data">
                        <h2>Data</h2>
                        <a {...linkProps('/market-performance/')}>Market performance</a>
                        <a {...linkProps('/securities-class-actions/')}>Securities class actions</a>
                        <a {...linkProps('/reinsurance/')}>Cat bonds &amp; ILS</a>
                        <a {...linkProps('/insurance-m-and-a/')}>Insurance M&amp;A tracker</a>
                        <a {...linkProps('/people-moves/')}>People moves</a>
                        <a {...linkProps('/brief/')}>Morning brief</a>
                        <a {...linkProps('/following/')}>Following</a>
                        <a {...linkProps('/week/')}>Week in review</a>
                        <a {...linkProps('/analysis/')}>Analysis</a>
                        <a {...linkProps('/about/')}>About</a>
                        <a {...linkProps('/methodology/')}>How we count</a>
                        <a {...linkProps('/contact/')}>Contact us</a>
                        <a {...linkProps('/privacy/')}>Privacy policy</a>
                    </nav>
                </div>
                <p className="footer-note">InsuranceWatcher collects headlines from public RSS feeds and links every article to its original publisher. Event data from GDACS and USGS; cyber data from CISA and the SEC; oil flows, energy prices and offshore output from the US EIA; offshore incidents from BSEE; worldwide news from the GDELT Project; BBC News and BBC Sport headlines. Litigation data from public law-firm announcements. InsuranceWatcher's own compiled data is licensed <a href="https://creativecommons.org/licenses/by-nc/4.0/" rel="license noopener noreferrer" target="_blank">CC BY-NC 4.0</a>; headlines belong to their publishers. Not financial advice.</p>
            </footer>
        </>
    )
}

export default Layout
