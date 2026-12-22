import * as React from 'react';
import { AppBar, Badge, Box, Button, Divider, Drawer, IconButton, List, ListItemButton, ListItemText, ListSubheader, Menu, MenuItem, Toolbar, Typography } from '@mui/material';
import MailOutlineIcon from '@mui/icons-material/MailOutline';
import MenuIcon from '@mui/icons-material/Menu';
import NotificationsNoneOutlinedIcon from '@mui/icons-material/NotificationsNoneOutlined';
import CloseIcon from '@mui/icons-material/Close';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import BrandLogo from './BrandLogo';
import { linkProps, navigate } from '../router';
import { useFollows } from '../follows';

// One list drives the desktop bar, the Monitors menu and the phone drawer, so they never drift apart.
export const MONITORS = [
    { to: '/cat-monitor/', label: 'Cat Monitor', blurb: 'Natural catastrophes and loss estimates', dot: '#c0392b' },
    { to: '/cyber-monitor/', label: 'Cyber', blurb: 'Exploited vulnerabilities and breaches', dot: '#7c5cc4' },
    { to: '/large-loss-monitor/', label: 'Large Loss', blurb: 'Fires, ship casualties, crashes, verdicts, insolvencies', dot: '#8b1e1e' },
    { to: '/contingency-monitor/', label: 'Contingency', blurb: 'Cancelled and postponed live events', dot: '#2e9e6a' },
];
// Deeper pages behind the Large Loss Monitor's marine and energy views: linked from it and from the footer
export const GUIDES = [
    { to: '/marine-monitor/', label: 'Marine & war risk' },
    { to: '/energy-monitor/', label: 'Energy insurance market' },
];
// Trackers sit in one menu so the bar fits a 1024px laptop; Cat bonds & ILS also keeps its own place in the bar.
const DATA = [
    { to: '/market-performance/', label: 'Market performance', long: 'Market performance', blurb: 'Combined ratios and results by company' },
    { to: '/securities-class-actions/', label: 'Class actions', long: 'Securities class action tracker', blurb: 'New D&O lawsuits and claims frequency' },
    { to: '/insurance-m-and-a/', label: 'M&A', long: 'Insurance M&A tracker', blurb: 'Deals, buyers and deals in play' },
    { to: '/people-moves/', label: 'People moves', long: 'Insurance people moves', blurb: 'Appointments, exits and who is hiring' },
    { to: '/reinsurance/', label: 'Cat bonds & ILS', long: 'Reinsurance, cat bonds & ILS', blurb: 'Cat bonds, towers and live event watch' },
];
const MAIL = 'mailto:insurancewatcher@outlook.com';
const SUBSCRIBE = 'https://insurancewatcher.beehiiv.com/subscribe?utm_source=insurancewatcher.news&utm_medium=nav';
// Cat bonds lead the trackers list (the most-built tracker); everything we track sits under one Data menu
const TRACKERS = [DATA[4], DATA[3], DATA[2], DATA[1], DATA[0]];
const isWeek = (path) => path.startsWith('/week');
const isBrief = (path) => path.startsWith('/brief');
const isAnalysis = (path) => path.startsWith('/analysis');
const isFollowing = (path) => path.startsWith('/following') || path.startsWith('/alerts');

const isNews = (path) => path === '/' || path.startsWith('/news');
const on = (path, to) => path.startsWith(to);

function BarLink({ to, active, children, ...rest }) {
    return (
        <Button {...(to ? linkProps(to) : {})} {...rest} color="inherit" size="small" aria-current={active ? 'page' : undefined}
            sx={{ opacity: active ? 1 : 0.8, fontWeight: active ? 700 : 500, borderRadius: 0, px: 1.25, minWidth: 0, whiteSpace: 'nowrap',
                height: 68, borderBottom: '3px solid', borderColor: active ? '#3dd2cc' : 'transparent',
                '&:hover': { opacity: 1, bgcolor: 'rgba(255,255,255,0.06)' },
                '&:focus-visible': { outline: '2px solid #3dd2cc', outlineOffset: -4 } }}>
            {children}
        </Button>
    );
}

export default function NavigationBar({ path = '/' }) {
    const [dataEl, setDataEl] = React.useState(null);
    const [drawer, setDrawer] = React.useState(false);
    const nFollows = useFollows().length;
    const onData = DATA.find((d) => on(path, d.to)) || (on(path, '/cat-bonds') ? DATA[4] : null);
    const onMonitor = MONITORS.find((m) => on(path, m.to));
    const current = onMonitor ? (onMonitor.label === 'Cat Monitor' ? onMonitor.label : `${onMonitor.label} Monitor`) : onData && onData.label;
    const go = (to) => (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault(); setDataEl(null); setDrawer(false); navigate(to);
    };
    const groupTitle = (t) => <Typography variant="caption" sx={{ display: 'block', px: 2, pt: 1.25, pb: 0.5, fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{t}</Typography>;

    return (
        <AppBar position="static" color="primary" elevation={0} component="header">
            <Toolbar sx={{ maxWidth: isNews(path) ? 1272 : 952, width: '100%', mx: 'auto', gap: 1, minHeight: { xs: 60, md: 68 }, px: { xs: 2, md: 2 } }}>
                <Box component="a" {...linkProps('/')} aria-label="InsuranceWatcher home" sx={{ display: 'flex', flexShrink: 0, textDecoration: 'none', mr: { md: 2 } }}>
                    <BrandLogo />
                </Box>

                {/* Desktop and tablet landscape: News, everything we track under Data, the weekly roundups */}
                <Box component="nav" aria-label="Main" sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'stretch' }}>
                    <BarLink to="/" active={isNews(path)}>News</BarLink>
                    <BarLink active={!!(onMonitor || onData)} aria-haspopup="true" aria-expanded={Boolean(dataEl)} aria-controls="data-menu"
                        onClick={(e) => setDataEl(e.currentTarget)} endIcon={<KeyboardArrowDownIcon sx={{ transition: 'transform 150ms', transform: dataEl ? 'rotate(180deg)' : 'none' }} />}>
                        Data{current && <Box component="span" sx={{ display: { xs: 'none', lg: 'inline' } }}>&nbsp;· {current}</Box>}
                    </BarLink>
                    <BarLink to="/brief/" active={isBrief(path)}>Brief</BarLink>
                    <BarLink to="/week/" active={isWeek(path)}>Weekly</BarLink>
                    <BarLink to="/analysis/" active={isAnalysis(path)}>Analysis</BarLink>
                </Box>
                <Menu id="data-menu" anchorEl={dataEl} open={Boolean(dataEl)} onClose={() => setDataEl(null)}
                    anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }} transformOrigin={{ vertical: 'top', horizontal: 'left' }}
                    slotProps={{ paper: { sx: { mt: 0.5, borderRadius: 2, boxShadow: '0 12px 32px rgba(15,31,43,0.18)' } } }}
                    MenuListProps={{ sx: { display: 'grid', gridTemplateColumns: '290px 290px', py: 0.5 } }}>
                    <Box>
                        {groupTitle('Live monitors')}
                        {MONITORS.map((m) => (
                            <MenuItem key={m.to} component="a" href={m.to} onClick={go(m.to)} selected={on(path, m.to)} sx={{ py: 1, gap: 1.5, alignItems: 'flex-start', whiteSpace: 'normal' }}>
                                <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: m.dot, mt: '6px', flexShrink: 0 }} />
                                <Box>
                                    <Typography variant="body2" sx={{ fontWeight: 600 }}>{m.label === 'Cat Monitor' ? m.label : `${m.label} Monitor`}</Typography>
                                    <Typography variant="caption" color="text.secondary">{m.blurb}</Typography>
                                </Box>
                            </MenuItem>
                        ))}
                    </Box>
                    <Box>
                        {groupTitle('Trackers')}
                        {TRACKERS.map((d) => (
                            <MenuItem key={d.to} component="a" href={d.to} onClick={go(d.to)} selected={on(path, d.to)} sx={{ py: 1, display: 'block', whiteSpace: 'normal' }}>
                                <Typography variant="body2" sx={{ fontWeight: 600 }}>{d.long}</Typography>
                                <Typography variant="caption" color="text.secondary">{d.blurb}</Typography>
                            </MenuItem>
                        ))}
                    </Box>
                    <MenuItem component="a" href="/methodology/" onClick={go('/methodology/')} sx={{ gridColumn: '1 / -1', borderTop: '1px solid #eef2f4', py: 1 }}>
                        <Typography variant="caption" color="text.secondary">How every number is built: sources, dates and methods →</Typography>
                    </MenuItem>
                </Menu>

                <Box sx={{ flexGrow: 1 }} />
                <Button {...linkProps('/following/')} color="inherit" size="small" aria-current={isFollowing(path) ? 'page' : undefined}
                    startIcon={<Badge badgeContent={nFollows} max={30} sx={{ mr: nFollows ? 0.75 : 0, '& .MuiBadge-badge': { bgcolor: '#3dd2cc', color: '#0f1f2b', fontWeight: 800, fontSize: 10, height: 16, minWidth: 16 } }}><NotificationsNoneOutlinedIcon sx={{ fontSize: 20 }} /></Badge>}
                    sx={{ display: { xs: 'none', md: 'inline-flex' }, mr: 1.5, opacity: isFollowing(path) ? 1 : 0.85, fontWeight: isFollowing(path) ? 700 : 500, whiteSpace: 'nowrap',
                        borderRadius: 2, px: 1.25, '&:hover': { opacity: 1, bgcolor: 'rgba(255,255,255,0.06)' } }}>
                    Following
                </Button>
                <Button href={SUBSCRIBE} target="_blank" rel="noopener noreferrer" variant="contained" size="small" disableElevation
                    sx={{ display: { xs: 'none', md: 'inline-flex' }, bgcolor: '#3dd2cc', color: '#0f1f2b', fontWeight: 700, borderRadius: 2, px: 1.75,
                        '&:hover': { bgcolor: '#6fe0db' } }}>
                    Subscribe free
                </Button>

                {/* Phones and narrow tablets: one menu button, everything in a drawer */}
                <IconButton color="inherit" aria-label={`Following${nFollows ? ` (${nFollows})` : ''}`} {...linkProps('/following/')} href="/following/" sx={{ display: { xs: 'inline-flex', md: 'none' }, mr: 0.5 }}>
                    <Badge badgeContent={nFollows} max={30} sx={{ '& .MuiBadge-badge': { bgcolor: '#3dd2cc', color: '#0f1f2b', fontWeight: 800, fontSize: 10, height: 16, minWidth: 16 } }}><NotificationsNoneOutlinedIcon /></Badge>
                </IconButton>
                <IconButton color="inherit" aria-label="Open menu" onClick={() => setDrawer(true)} sx={{ display: { xs: 'inline-flex', md: 'none' }, mr: -1 }}>
                    <MenuIcon />
                </IconButton>
            </Toolbar>

            <Drawer anchor="right" open={drawer} onClose={() => setDrawer(false)} PaperProps={{ sx: { width: 300, maxWidth: '86vw' } }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', px: 2, py: 1.25, bgcolor: '#0f1f2b', color: '#fff' }}>
                    <BrandLogo />
                    <IconButton color="inherit" aria-label="Close menu" onClick={() => setDrawer(false)}><CloseIcon /></IconButton>
                </Box>
                <List component="nav" aria-label="Main" sx={{ py: 0 }}>
                    <ListItemButton component="a" href="/" onClick={go('/')} selected={isNews(path)}><ListItemText primary="News" primaryTypographyProps={{ fontWeight: 600 }} /></ListItemButton>
                    <ListItemButton component="a" href="/following/" onClick={go('/following/')} selected={isFollowing(path)}><ListItemText primary={`Following${nFollows ? ` (${nFollows})` : ''}`} secondary="Your own feed of what you follow" primaryTypographyProps={{ fontWeight: 600 }} /></ListItemButton>
                    <Divider />
                    <ListSubheader sx={{ lineHeight: '36px' }}>Live monitors</ListSubheader>
                    {MONITORS.map((m) => (
                        <ListItemButton key={m.to} component="a" href={m.to} onClick={go(m.to)} selected={on(path, m.to)} sx={{ gap: 1.5, alignItems: 'flex-start' }}>
                            <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: m.dot, mt: '7px', flexShrink: 0 }} />
                            <ListItemText primary={m.label === 'Cat Monitor' ? m.label : `${m.label} Monitor`} secondary={m.blurb} primaryTypographyProps={{ fontWeight: 600, fontSize: 15, sx: { whiteSpace: 'normal' } }} secondaryTypographyProps={{ fontSize: 12.5, sx: { whiteSpace: 'normal', overflowWrap: 'anywhere' } }} />
                        </ListItemButton>
                    ))}
                    <Divider />
                    <ListSubheader sx={{ lineHeight: '36px' }}>Trackers</ListSubheader>
                    {TRACKERS.map((d) => (
                        <ListItemButton key={d.to} component="a" href={d.to} onClick={go(d.to)} selected={on(path, d.to)}>
                            <ListItemText primary={d.long} primaryTypographyProps={{ fontWeight: 600, fontSize: 15, sx: { whiteSpace: 'normal' } }} />
                        </ListItemButton>
                    ))}
                    <Divider />
                    <ListItemButton component="a" href="/brief/" onClick={go('/brief/')} selected={isBrief(path)}><ListItemText primary="Morning brief" secondary="What moved since yesterday, weekdays 7am" primaryTypographyProps={{ fontWeight: 600 }} /></ListItemButton>
                    <ListItemButton component="a" href="/week/" onClick={go('/week/')} selected={isWeek(path)}><ListItemText primary="Weekly roundups" primaryTypographyProps={{ fontWeight: 600 }} /></ListItemButton>
                    <ListItemButton component="a" href="/analysis/" onClick={go('/analysis/')} selected={isAnalysis(path)}><ListItemText primary="Analysis" secondary="Original articles from our trackers" primaryTypographyProps={{ fontWeight: 600 }} /></ListItemButton>
                    <ListItemButton component="a" href={SUBSCRIBE} target="_blank" rel="noopener noreferrer"><ListItemText primary="Subscribe free" secondary="InsuranceWatcher Weekly, every Sunday" primaryTypographyProps={{ fontWeight: 600, color: '#0b6e69' }} /></ListItemButton>
                    <ListItemButton component="a" href="/methodology/" onClick={go('/methodology/')}><ListItemText primary="How we count" /></ListItemButton>
                    <Divider />
                    <ListItemButton component="a" href={MAIL} sx={{ gap: 1.5 }}>
                        <MailOutlineIcon fontSize="small" color="action" /><ListItemText primary="Contact us" />
                    </ListItemButton>
                </List>
            </Drawer>
        </AppBar>
    );
}
