import React from "react";
import ReactDOM from "react-dom/client";
import Dashboard from './Dashboard';
import App from "./App";
import "./styles.css";

class ErrorBoundary extends React.Component<React.PropsWithChildren, { error?: Error }> {
  state: { error?: Error } = {};
  static getDerivedStateFromError(error: Error) { return { error }; }
  render() { return this.state.error ? <main className="crash"><h1>Pearl could not start</h1><p>{this.state.error.message}</p><button onClick={() => location.reload()}>Reload</button></main> : this.props.children; }
}
ReactDOM.createRoot(document.getElementById("root")!).render(<React.StrictMode><ErrorBoundary>{location.hash==='#monitor'?<main className="monitorShell"><Dashboard/></main>:<App/>}</ErrorBoundary></React.StrictMode>);
