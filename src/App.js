import Layout from "./components/Layout";
import { ThemeProvider, responsiveFontSizes } from '@mui/material/styles';
import theme from './Theme'
import { Page, pageKey } from "./pages";
import { infoPageFor } from "./infoPages";
import { weekPageFor } from "./weeks";
import { analysisPageFor } from "./analysis";
import { usePath, tagSlug } from "./router";
import { tagWords } from "./components/TitleTags";

function App() {
    const path = usePath();
    const info = infoPageFor(path) || weekPageFor(path) || analysisPageFor(path);
    const k = pageKey(path, !!info);
    let page;
    if (k === 'info') {
        page = <Page k="info" page={info} />;
    } else if (k === 'deals') {
        page = <Page k="deals" slug={path.split('/')[2] || null} />;
    } else if (k === 'ils') {
        page = <Page k="ils" path={path} />;
    } else if (k === 'people') {
        page = <Page k="people" slug={path.split('/')[2] || null} />;
    } else if (k === 'cat') {
        page = <Page k="cat" slug={path.split('/')[2] || null} />;
    } else if (k === 'brief') {
        const d = path.split('/')[2];
        page = <Page k="brief" day={/^\d{4}-\d{2}-\d{2}$/.test(d || '') ? d : null} />;
    } else if (k === 'news') {
        const slug = path.startsWith('/news/') ? path.split('/')[2] : null;
        const tag = (slug && tagWords.find((t) => tagSlug(t) === slug)) || 'All';
        page = <Page k="news" key="news" tag={tag} />;
    } else {
        page = <Page k={k} />;
    }
    return (
        <ThemeProvider theme={responsiveFontSizes(theme)}>
            <Layout path={path}>{page}</Layout>
        </ThemeProvider>
    );
}

export default App;
