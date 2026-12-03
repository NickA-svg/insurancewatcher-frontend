import NavigationBar from "./Navigation"
import { tagGroups } from "./TitleTags";
import { linkProps, tagSlug } from "../router";

const Layout = ({ children, path }) => {
    return (
        <>
            <NavigationBar path={path} />
            <main>{children}</main>
            <footer className="site-footer">
                <nav className="footer-links" aria-label="Browse news by line of business">
                    {tagGroups.flatMap((g) => g.tags).map((t) => (
                        <a key={t} {...linkProps(`/news/${tagSlug(t)}/`)}>{t} news</a>
                    ))}
                    <a {...linkProps('/cat-monitor/')}>Cat Monitor</a>
                    <a {...linkProps('/cyber-monitor/')}>Cyber Monitor</a>
                    <a {...linkProps('/marine-monitor/')}>Marine War Monitor</a>
                    <a {...linkProps('/energy-monitor/')}>Energy Insurance Monitor</a>
                    <a {...linkProps('/contingency-monitor/')}>Contingency Monitor</a>
                    <a {...linkProps('/market-performance/')}>Market performance</a>
                    <a {...linkProps('/securities-class-actions/')}>Securities class action tracker</a>
                </nav>
                <p>InsuranceWatcher collects headlines from public RSS feeds and links every article to its original publisher. Event data from GDACS and USGS; cyber data from CISA and the SEC; oil flows, energy prices and offshore output from the US EIA; offshore incidents from BSEE; worldwide news from the GDELT Project; BBC News and BBC Sport headlines. Litigation data from public law-firm announcements. InsuranceWatcher's own compiled data is licensed <a href="https://creativecommons.org/licenses/by-nc/4.0/" rel="license noopener noreferrer" target="_blank">CC BY-NC 4.0</a>; headlines belong to their publishers. Not financial advice.</p>
                <p><a href="mailto:insurancewatcher@outlook.com">Contact</a></p>
            </footer>
        </>
    )
}

export default Layout
