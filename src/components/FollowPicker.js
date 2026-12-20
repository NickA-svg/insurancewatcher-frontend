import React from 'react';
import { Autocomplete, Box, TextField, Typography } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import { TYPE_COLOR } from '../follows';

// Search box over everything followable (API /follow/options); any other phrase becomes a keyword follow.
const API = process.env.REACT_APP_API_KEY;
const ORDER = { line: 0, peril: 1, company: 2, event: 3, person: 4, kw: 5 };
const GROUP = { line: 'Lines and themes', peril: 'Catastrophe perils', company: 'Companies', event: 'Catastrophe events', person: 'People', kw: 'Any phrase in headlines' };
let optionsPromise = null;

export function useFollowOptions() {
    const [opts, setOpts] = React.useState([]);
    React.useEffect(() => {
        let live = true;
        if (!optionsPromise) optionsPromise = fetch(`${API}follow/options`).then((r) => (r.ok ? r.json() : { options: [] })).then((d) => d.options).catch(() => { optionsPromise = null; return []; });
        optionsPromise.then((o) => { if (live) setOpts(o); });
        return () => { live = false; };
    }, []);
    return opts;
}

const norm = (s) => s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '');

export default function FollowPicker({ onPick, exclude = [], placeholder = 'Follow a company, line, peril, person or any phrase', autoFocus }) {
    const options = useFollowOptions();
    const [input, setInput] = React.useState('');
    const taken = React.useMemo(() => new Set(exclude), [exclude]);
    const filter = (opts, { inputValue }) => {
        const q = norm(inputValue.trim());
        let out;
        if (!q) {
            out = opts.filter((o) => (o.type === 'line' || o.type === 'peril') && !taken.has(o.key));
        } else {
            const starts = [], within = [];
            for (const o of opts) {
                if (taken.has(o.key)) continue;
                const l = norm(o.label);
                if (l.startsWith(q) || l.split(/[\s(-]+/).some((w) => w.startsWith(q))) starts.push(o);
                else if (l.includes(q) || (o.hint && norm(o.hint).includes(q) && o.type === 'person')) within.push(o);
            }
            out = [...starts, ...within].slice(0, 40);
            const phrase = inputValue.trim().replace(/^["“']|["”']$/g, '');
            if (phrase.replace(/\W/g, '').length >= 3 && !out.some((o) => norm(o.label) === q) && !taken.has(`kw:${phrase}`)) {
                out.push({ key: `kw:${phrase}`, label: `“${phrase}”`, type: 'kw', hint: 'Any headline containing these words' });
            }
        }
        return out.sort((a, b) => ORDER[a.type] - ORDER[b.type]);
    };
    return (
        <Autocomplete
            options={options} filterOptions={filter} groupBy={(o) => GROUP[o.type]} getOptionLabel={(o) => o.label || ''}
            value={null} inputValue={input} onInputChange={(e, v, reason) => { if (reason !== 'reset') setInput(v); }}
            onChange={(e, o) => { if (o) { onPick(o); setInput(''); } }} blurOnSelect clearOnBlur={false}
            isOptionEqualToValue={(a, b) => a.key === b.key} noOptionsText={input.trim().length < 3 ? 'Type a name or a phrase' : 'No match'}
            renderOption={(props, o) => {
                const { key, ...rest } = props;
                return (
                    <Box component="li" key={o.key} {...rest} sx={{ display: 'flex', gap: 1.25, alignItems: 'flex-start !important', py: '7px !important' }}>
                        <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: TYPE_COLOR[o.type], mt: '7px', flexShrink: 0 }} />
                        <Box sx={{ minWidth: 0 }}>
                            <Typography sx={{ fontSize: 14.5, fontWeight: 600, lineHeight: 1.35 }}>{o.label}</Typography>
                            {o.hint && <Typography variant="caption" color="text.secondary" sx={{ display: 'block', lineHeight: 1.35 }}>{o.hint}</Typography>}
                        </Box>
                    </Box>
                );
            }}
            renderInput={(params) => (
                <TextField {...params} placeholder={placeholder} autoFocus={autoFocus} size="medium"
                    inputProps={{ ...params.inputProps, 'aria-label': 'Find something to follow' }}
                    InputProps={{ ...params.InputProps, startAdornment: <SearchIcon sx={{ color: 'text.secondary', ml: 0.5, mr: 0.25 }} />, sx: { borderRadius: 2, bgcolor: '#fff' } }} />
            )}
            ListboxProps={{ sx: { maxHeight: 380 } }}
        />
    );
}
