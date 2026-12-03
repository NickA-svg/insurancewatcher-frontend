import React from 'react';

// Catches a crash in one page section so the rest of the site (nav, footer) stays up instead of going blank.
export default class ErrorBoundary extends React.Component {
    constructor(props) { super(props); this.state = { failed: false }; }
    static getDerivedStateFromError() { return { failed: true }; }
    componentDidCatch(error, info) { console.error('Section failed to render', error, info && info.componentStack); }
    componentDidUpdate(prev) { if (prev.resetKey !== this.props.resetKey && this.state.failed) this.setState({ failed: false }); }
    render() {
        if (!this.state.failed) return this.props.children;
        return this.props.fallback !== undefined ? this.props.fallback : (
            <div className="page" style={{ padding: '2rem 0' }}>
                <p>Sorry, part of this page couldn't be displayed. <a href={typeof window !== 'undefined' ? window.location.pathname : '/'}>Reload the page</a> to try again.</p>
            </div>
        );
    }
}
