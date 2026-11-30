let audio: HTMLAudioElement | undefined;

/** Called only by the theme button's activation handler. */
export function playThemeSound() {
  try {
    if (typeof window === "undefined") return;
    if (!audio) {
      audio = new Audio(`${import.meta.env.BASE_URL}audio/toggle.mp3`);
      audio.volume = 0.2;
      audio.playbackRate = 1.25;
      audio.loop = false;
    }
    // One shared player: rapid activations restart rather than overlap.
    audio.pause();
    audio.currentTime = 0;
    if (audio.muted) return;
    void audio.play().catch(() => {
      // Includes interrupted playback and browser autoplay restrictions.
    });
  } catch {
    // Audio is optional; the theme has its own independent interaction path.
  }
}
