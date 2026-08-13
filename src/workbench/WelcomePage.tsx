import { useEffect, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, Pause, Play, ShieldCheck, Sparkles } from 'lucide-react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';

/* oxlint-disable react/only-export-components -- Page-load constants are part of the welcome-gate public contract. */

// Retained for compatibility with existing browser sessions created before the TraceForge rename.
export const WELCOME_SESSION_KEY = 'productiq.welcomeSeen.v1';
export const WELCOME_LOAD_ID = crypto.randomUUID();

type WelcomeLocationState = {
  from?: string;
};

function requestedPath(pathname: string, search: string, hash: string) {
  return `${pathname}${search}${hash}`;
}

export function WelcomeGate({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const welcomeSeen = window.sessionStorage.getItem(WELCOME_SESSION_KEY) === WELCOME_LOAD_ID;

  if (!welcomeSeen) {
    return <Navigate to="/welcome" replace state={{ from: requestedPath(location.pathname, location.search, location.hash) }} />;
  }

  return children;
}

export function WelcomePage() {
  const location = useLocation();
  const navigate = useNavigate();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoReady, setVideoReady] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [reducedMotion] = useState(() => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);
  const state = location.state as WelcomeLocationState | null;
  const destination = state?.from?.startsWith('/') && !state.from.startsWith('/welcome') ? state.from : '/';

  useEffect(() => {
    if (reducedMotion || !videoRef.current) return;
    try {
      const playPromise = videoRef.current.play();
      if (playPromise) void playPromise.catch(() => setPlaying(false));
    } catch {
      setPlaying(false);
    }
  }, [reducedMotion]);

  const enterWorkspace = () => {
    window.sessionStorage.setItem(WELCOME_SESSION_KEY, WELCOME_LOAD_ID);
    navigate(destination, { replace: true });
  };

  const togglePlayback = async () => {
    const video = videoRef.current;
    if (!video || videoFailed) return;
    if (video.paused) {
      try {
        await video.play();
      } catch {
        setPlaying(false);
      }
    } else {
      video.pause();
    }
  };

  return (
    <main className="welcome-page">
      <div className="welcome-fallback" aria-hidden="true" />
      <video
        ref={videoRef}
        className={`welcome-video ${videoReady && !videoFailed ? 'welcome-video-ready' : ''}`}
        src="/media/traceforge-welcome.mp4"
        muted
        loop
        playsInline
        preload="auto"
        autoPlay={!reducedMotion}
        tabIndex={-1}
        aria-hidden="true"
        onCanPlay={() => setVideoReady(true)}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={() => { setVideoFailed(true); setPlaying(false); }}
      />
      <div className="welcome-scrim" aria-hidden="true" />

      <header className="welcome-header">
        <div className="welcome-brand" aria-label="TraceForge">
          <span className="welcome-brand-mark"><Sparkles aria-hidden="true" /></span>
          <span><strong>TraceForge</strong><small>Catalog quality workbench</small></span>
        </div>
        <button type="button" className="welcome-skip" onClick={enterWorkspace}>Skip intro</button>
      </header>

      <section className="welcome-copy" aria-labelledby="welcome-title">
        <p className="welcome-eyebrow"><ShieldCheck aria-hidden="true" /> Supplier Catalog Quality Workbench</p>
        <h1 id="welcome-title">Turn supplier files into trusted catalog data.</h1>
        <p className="welcome-summary">Import industrial parts data, resolve clear exceptions, and export a publish-ready catalog—with every change traceable.</p>
        <div className="welcome-proof" aria-label="TraceForge capabilities">
          <span><CheckCircle2 aria-hidden="true" /> Deterministic validation</span>
          <span><CheckCircle2 aria-hidden="true" /> Auditable decisions</span>
          <span><CheckCircle2 aria-hidden="true" /> Data stays local</span>
        </div>
        <button type="button" className="welcome-enter" onClick={enterWorkspace}>Enter workspace <ArrowRight aria-hidden="true" /></button>
      </section>

      {!videoFailed && (
        <button
          type="button"
          className="welcome-playback"
          aria-label={playing ? 'Pause background video' : 'Play background video'}
          title={playing ? 'Pause background video' : 'Play background video'}
          onClick={togglePlayback}
        >
          {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
        </button>
      )}
      <p className="welcome-storage-note">Member protected · Autosaved on this device</p>
    </main>
  );
}
