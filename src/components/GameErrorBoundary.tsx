import { Component, type ErrorInfo, type ReactNode } from 'react';
import { clearSaveData } from '../game/storage';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

/**
 * Top-level crash recovery boundary so unexpected runtime errors never trap
 * mobile players on a blank screen during App Store / Google Play review or live play.
 */
export class GameErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo): void {
    // Intentionally silent in production (zero telemetry/external logging)
  }

  private handleReload = () => {
    window.location.reload();
  };

  private handleResetAndReload = () => {
    clearSaveData();
    window.location.reload();
  };

  render(): ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="min-h-dvh w-full bg-[#1C1612] flex items-center justify-center p-5">
        <div
          className="w-full max-w-[360px] rounded-xl p-5 text-center space-y-3"
          style={{
            backgroundColor: '#F9F3E6',
            color: '#3A2B23',
            border: '2px solid #3A2B23',
            boxShadow: '0 4px 0 #3A2B23',
          }}
        >
          <h1 className="font-display-serif text-xl font-extrabold">
            The Ink Settled Unexpectedly
          </h1>
          <p className="text-xs text-[#6B5A4D] leading-relaxed">
            Your battle progress is safely stored on this device. Tap below to reload Inkfolk Clash.
          </p>
          <div className="space-y-2 pt-1">
            <button
              type="button"
              onClick={this.handleReload}
              className="w-full py-2.5 rounded-xl border-2 border-[#3A2B23] bg-[#C98A2C] text-[#FFFDF7] text-sm font-extrabold cursor-pointer"
            >
              Reload Game
            </button>
            <button
              type="button"
              onClick={this.handleResetAndReload}
              className="w-full py-2 rounded-xl border border-[#A4423C]/50 bg-[#EFE5D1] text-[#A4423C] text-xs font-bold cursor-pointer"
            >
              Reset Local Save &amp; Reload
            </button>
          </div>
        </div>
      </div>
    );
  }
}
