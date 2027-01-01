import { Component } from 'react';
import { Button, Empty } from './ui';

// If a page breaks, show a way forward in place of a blank screen. After an
// update an open tab can also ask for files that no longer exist; reloading
// fixes that.
class ErrorBoundary extends Component {
    state = { failed: false };

    static getDerivedStateFromError() {
        return { failed: true };
    }

    componentDidCatch(error) {
        console.error(error);
    }

    render() {
        if (!this.state.failed) return this.props.children;
        return (
            <Empty icon="alert" title="This page didn't open" action={<Button onClick={() => window.location.reload()}>Reload</Button>}>
                Reload to get the latest version of the store.
            </Empty>
        );
    }
}

export default ErrorBoundary;
