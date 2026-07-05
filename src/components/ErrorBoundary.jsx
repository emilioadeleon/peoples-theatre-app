import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    // eslint-disable-next-line no-console
    console.error('App crashed:', error, info);
  }

  render() {
    if (this.state.error) {
      return (
        <div style={{ padding: 32, color: '#eef1f6', fontFamily: 'sans-serif' }}>
          <h2>Something went wrong.</h2>
          <p>
            Press F12, open the Console tab, and check the red error text — that
            will say exactly what broke.
          </p>
          <pre style={{ whiteSpace: 'pre-wrap', color: '#e05a5a' }}>
            {String(this.state.error?.message || this.state.error)}
          </pre>
          <button onClick={() => window.location.reload()}>Reload</button>
        </div>
      );
    }
    return this.props.children;
  }
}
