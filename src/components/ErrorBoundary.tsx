// Catches a crash inside a portal and shows what went wrong instead of a blank white page.
import { Component, type ErrorInfo, type ReactNode } from "react";

const DATA_KEYS = ["sm_m_assignments_v3", "sm_m_submissions_v3", "sm_m_quizzes_v3", "sm_lectures_v2", "sm_sessions_v1", "vvm_notifications"];

export default class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) { return { error }; }
  componentDidCatch(error: Error, info: ErrorInfo) { console.error("Portal crashed:", error, info.componentStack); }
  resetData = () => {
    try { DATA_KEYS.forEach((k) => localStorage.removeItem(k)); } catch { /* storage unavailable */ }
    window.location.reload();
  };
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FBFF] p-6">
        <div className="w-full max-w-lg rounded-2xl border border-[#D8E8F7] bg-white p-6 shadow-sm">
          <h1 className="text-xl font-bold text-[#23405F]">This page hit a problem</h1>
          <p className="mt-2 text-sm text-[#6B7F95]">Try reloading. If it keeps happening, clear the saved classroom data (assignments, quizzes, resources, sessions) and reload. Accounts are not touched.</p>
          <pre className="mt-4 max-h-40 overflow-auto rounded-xl bg-[#F8FBFF] p-3 text-xs text-red-600">{this.state.error.message}</pre>
          <div className="mt-4 flex gap-2">
            <button onClick={() => window.location.reload()} className="rounded-xl bg-[#4A90E2] px-4 py-2 text-sm font-semibold text-white">Reload</button>
            <button onClick={this.resetData} className="rounded-xl border border-[#D8E8F7] px-4 py-2 text-sm font-semibold text-[#46627F]">Clear classroom data</button>
          </div>
        </div>
      </div>
    );
  }
}
