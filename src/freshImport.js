// After a new version of the site goes live, a page that was already open still asks for the old code files,
// which no longer exist (Cloudflare answers with the home page instead). When a code file fails to load, reload
// once to pick up the current version; the stamp stops a reload loop if the failure has another cause.
const KEY = 'iw-reloaded-for-new-version';

export const isChunkError = (e) => !!e && (e.name === 'ChunkLoadError' || /Loading (CSS )?chunk [\w-]+ failed|Failed to fetch dynamically imported module|error loading dynamically imported module/i.test(String(e.message || e)));

export function freshImport(load) {
    return load().catch((e) => {
        if (typeof window === 'undefined' || !isChunkError(e)) throw e;
        let last = 0;
        try { last = Number(window.sessionStorage.getItem(KEY)) || 0; } catch { /* storage blocked */ }
        if (Date.now() - last < 60000) throw e;
        try { window.sessionStorage.setItem(KEY, String(Date.now())); } catch { throw e; }
        window.location.reload();
        return new Promise(() => {}); // keep waiting while the page reloads
    });
}
