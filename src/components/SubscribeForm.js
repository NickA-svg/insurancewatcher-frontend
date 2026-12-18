import React from 'react';

// beehiiv embedded subscribe form (email box + button, no title), created 18 Dec 2026 in beehiiv > Subscribe forms.
// The loader script draws the form where the script sits, so it is appended into this box once. If beehiiv cannot load
// (blocked or offline), the plain subscribe link beside it still works.
const FORM_ID = '0d757b8d-3844-4b00-bbed-c2dee1689893';

export default function SubscribeForm() {
    const box = React.useRef(null);
    React.useEffect(() => {
        const el = box.current;
        if (!el || el.querySelector('script')) return;
        const s = document.createElement('script');
        s.async = true;
        s.src = 'https://subscribe-forms.beehiiv.com/v3/loader.js';
        s.setAttribute('data-beehiiv-form', FORM_ID);
        el.appendChild(s);
    }, []);
    return <div className="subscribe-form" ref={box} />;
}
