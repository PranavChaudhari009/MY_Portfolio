import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { Volume2, VolumeX } from "lucide-react";

const MusicContext = createContext<{ playing: boolean; toggle: () => void } | null>(null);

export function BackgroundMusicProvider({ children }: { children: ReactNode }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const requested = useRef(false);
  const requestId = useRef(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    const requests = requestId;
    if (audio) audio.volume = 0.12;
    return () => {
      requests.current++;
      requested.current = false;
      audio?.pause();
    };
  }, []);

  const toggle = () => {
    const audio = audioRef.current;
    if (!audio) return;
    const id = ++requestId.current;
    if (requested.current || !audio.paused) {
      requested.current = false;
      audio.pause(); // Preserve currentTime for the next play.
      setPlaying(false);
      return;
    }
    requested.current = true;
    audio.volume = 0.12;
    // Call play synchronously from the user gesture, including on mobile.
    void audio.play().catch(() => {
      if (id !== requestId.current) return;
      requested.current = false;
      setPlaying(false);
    });
  };

  return (
    <MusicContext.Provider value={{ playing, toggle }}>
      <audio
        ref={audioRef}
        data-background-music
        src="/audio/portfolio-music.mp3"
        loop
        preload="none"
        onPlaying={() => {
          if (requested.current) setPlaying(true);
          else audioRef.current?.pause();
        }}
        onPause={() => {
          if (!audioRef.current?.paused) return;
          requested.current = false;
          setPlaying(false);
        }}
        onError={() => {
          requested.current = false;
          setPlaying(false);
        }}
      />
      {children}
    </MusicContext.Provider>
  );
}

export function BackgroundMusicButton() {
  const music = useContext(MusicContext);
  if (!music) throw new Error("BackgroundMusicButton requires BackgroundMusicProvider");
  const label = music.playing ? "Pause background music" : "Play background music";
  const Icon = music.playing ? Volume2 : VolumeX;

  return (
    <button
      type="button"
      onClick={music.toggle}
      aria-label={label}
      aria-pressed={music.playing}
      title={label}
      className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-900 shadow-xs transition-colors hover:border-zinc-300 hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:border-zinc-700 dark:hover:bg-zinc-800/70 dark:focus-visible:ring-zinc-500 dark:focus-visible:ring-offset-zinc-950"
    >
      <Icon size={14} aria-hidden="true" />
    </button>
  );
}
