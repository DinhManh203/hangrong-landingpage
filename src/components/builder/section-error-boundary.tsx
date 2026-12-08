"use client";

import { AlertTriangle } from "lucide-react";
import { Component, type ErrorInfo, type ReactNode } from "react";

interface Props {
  sectionName: string;
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string | null;
}

export class SectionErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, errorMessage: null };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, errorMessage: error.message || "Lỗi hiển thị khối." };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(`[SectionErrorBoundary:${this.props.sectionName}]`, error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="mx-auto my-4 flex max-w-2xl items-center gap-3 rounded-2xl border-2 border-red-400/50 bg-red-950/70 px-5 py-4 text-sm text-red-100"
        >
          <AlertTriangle className="size-5 shrink-0 text-red-300" />
          <div className="min-w-0 flex-1">
            <div className="font-bold">Lỗi render khối “{this.props.sectionName}”</div>
            <div className="truncate text-xs text-red-200/80">{this.state.errorMessage}</div>
          </div>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false, errorMessage: null })}
            className="cursor-pointer rounded-lg border border-red-300/40 px-3 py-1 text-xs font-semibold hover:bg-white/10"
          >
            Thử lại
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
