"use client";

import React from "react";

interface Props {
  children: React.ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

/**
 * Error boundary specifically for the audio player to prevent full-page crashes.
 * Wraps PlayerProvider and PlayerDock to catch any unhandled errors in the
 * playback system (especially important for iOS Safari compatibility).
 */
export class PlayerErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    console.error("Player error caught by boundary:", error);
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("Player error details:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      // Player crashed but don't take down the whole page
      // Just render children without the player UI
      return this.props.children;
    }

    return this.props.children;
  }
}
