import { useEffect } from 'react';
import { Box, Container, Link, Typography } from '@mui/material';
import { setPageMeta } from '../router';
import { INFO_PAGES } from '../infoPages';

// '[text](url)' -> link; everything else is plain text
const rich = (s) => s.split(/(\[[^\]]+\]\([^)]+\))/g).map((part, i) => {
    const m = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (!m) return part;
    const external = /^https?:/.test(m[2]);
    return <Link key={i} href={m[2]} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{m[1]}</Link>;
});

export default function InfoPage({ page }) {
    useEffect(() => { setPageMeta(page.title, page.description); }, [page]);
    return (
        <Container maxWidth="md" sx={{ py: { xs: 3, sm: 5 } }}>
            {page.guide && <Link href="/reinsurance/" underline="hover" color="text.secondary" sx={{ fontSize: 14 }}>← Reinsurance, cat bonds & ILS</Link>}
            <Typography variant="h4" component="h1" sx={{ fontWeight: 800, mb: 2 }}>{page.h1}</Typography>
            {page.sections.map((s, i) => (
                <Box key={i} sx={{ mb: 2.5 }}>
                    {s.h && <Typography variant="h6" component="h2" sx={{ fontWeight: 700, mb: 1 }}>{s.h}</Typography>}
                    {s.p.map((t, j) => <Typography key={j} variant="body1" sx={{ mb: 1.25, lineHeight: 1.65 }}>{rich(t)}</Typography>)}
                    {i === 0 && page.images && (
                        // the week's slides, swipeable on a phone
                        <Box sx={{ display: 'flex', gap: 1.5, overflowX: 'auto', scrollSnapType: 'x mandatory', pb: 1, mt: 1.5 }}>
                            {page.images.map((src, k) => (
                                <Box key={src} component="img" src={src} loading="lazy" alt={k === 0 ? page.imageAlt : `Slide ${k + 1} of ${page.images.length}`}
                                    sx={{ width: { xs: '78%', sm: 300 }, flexShrink: 0, borderRadius: 2, scrollSnapAlign: 'start', boxShadow: 1 }} />
                            ))}
                        </Box>
                    )}
                </Box>
            ))}
            {page.guide && (
                <Box sx={{ mt: 3, pt: 2, borderTop: '1px solid #e3e8ec' }}>
                    <Typography variant="subtitle2" sx={{ mb: 0.5 }}>More guides</Typography>
                    {Object.values(INFO_PAGES).filter((g) => g.guide && g.path !== page.path).map((g) => (
                        <Typography key={g.path} variant="body2" sx={{ py: 0.25 }}><Link href={g.path}>{g.h1}</Link></Typography>
                    ))}
                </Box>
            )}
        </Container>
    );
}
