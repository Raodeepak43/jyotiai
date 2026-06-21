type VoiceWaveformProps = {
  variant?: "idle" | "listening" | "speaking";
};

const IDLE_HEIGHTS = [6, 9, 6, 11, 6, 9, 6];
const LISTENING_HEIGHTS = [6, 16, 9, 20, 9, 16, 6];
const SPEAKING_HEIGHTS = [8, 18, 11, 22, 11, 18, 8];
const LISTENING_DELAYS = ["0s", "0.1s", "0.2s", "0.3s", "0.15s", "0.05s", "0.25s"];
const SPEAKING_DELAYS = ["0s", "0.12s", "0.24s", "0.06s", "0.18s", "0.3s", "0.09s"];

export function VoiceWaveform({ variant = "idle" }: VoiceWaveformProps) {
  const animate = variant !== "idle";
  const gold = variant === "speaking";
  const heights =
    variant === "speaking"
      ? SPEAKING_HEIGHTS
      : variant === "listening"
        ? LISTENING_HEIGHTS
        : IDLE_HEIGHTS;
  const delays = variant === "speaking" ? SPEAKING_DELAYS : LISTENING_DELAYS;

  return (
    <div className="voice-wave" aria-hidden>
      {heights.map((height, index) => (
        <div
          key={index}
          className={[
            "voice-bar",
            animate ? "voice-bar-animate anim" : "",
            gold ? "voice-bar-gold" : "",
          ]
            .filter(Boolean)
            .join(" ")}
          style={{
            height: `${height}px`,
            animationDelay: animate ? delays[index] : undefined,
          }}
        />
      ))}
    </div>
  );
}
