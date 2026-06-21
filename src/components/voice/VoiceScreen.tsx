"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { VoiceWaveform } from "@/components/voice/VoiceWaveform";
import { buildChartContext } from "@/lib/ai/chart-context";
import { getAgentOrDefault, type AgentId } from "@/lib/agents";
import { sendVoice } from "@/lib/client/api";
import { useSpeechRecognition } from "@/hooks/useSpeechRecognition";
import { useUserProfile } from "@/hooks/useUserProfile";
import { useAuth } from "@/providers/AuthProvider";
import type { OrchestrationState } from "@/orchestrator";
import { createInitialState } from "@/orchestrator";

type VoicePhase = "idle" | "listening" | "processing" | "speaking";

type VoiceScreenProps = {
  agentId: AgentId;
};

function BackIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M15 18l-6-6 6-6" />
    </svg>
  );
}

function MicIcon({ filled = false }: { filled?: boolean }) {
  if (filled) {
    return (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="var(--text)" aria-hidden>
        <rect x="9" y="2" width="6" height="12" rx="3" />
      </svg>
    );
  }

  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="var(--text)"
      strokeWidth="1.6"
      aria-hidden
    >
      <rect x="9" y="2" width="6" height="12" rx="3" />
      <path d="M5 10a7 7 0 0014 0M12 19v3" />
    </svg>
  );
}

function splitTranscript(finalText: string, interimText: string) {
  const combined = [finalText, interimText].filter(Boolean).join(" ").trim();
  if (!combined) {
    return { said: "", live: "" };
  }

  if (interimText.trim()) {
    return {
      said: finalText.trim(),
      live: interimText.trim(),
    };
  }

  const words = combined.split(/\s+/);
  if (words.length <= 3) {
    return { said: "", live: combined };
  }

  return {
    said: words.slice(0, -3).join(" "),
    live: words.slice(-3).join(" "),
  };
}

type TalkButtonProps = {
  listening: boolean;
  onHoldStart: () => void;
  onHoldEnd: () => void;
  label: string;
};

function TalkButton({ listening, onHoldStart, onHoldEnd, label }: TalkButtonProps) {
  return (
    <button
      type="button"
      className="voice-talk-btn"
      aria-label={label}
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        onHoldStart();
      }}
      onPointerUp={() => onHoldEnd()}
      onPointerCancel={() => onHoldEnd()}
      onPointerLeave={(event) => {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
          onHoldEnd();
        }
      }}
    >
      {listening ? <span className="voice-pulse-ring anim" aria-hidden /> : null}
      <MicIcon filled={listening} />
    </button>
  );
}

function LiveTranscript({
  said,
  live,
  showCaret,
}: {
  said: string;
  live: string;
  showCaret: boolean;
}) {
  if (!said && !live) return null;

  return (
    <div className="voice-transcript">
      {said ? <span className="voice-transcript-said">{said} </span> : null}
      {live ? (
        <span className="voice-transcript-live">
          {live}
          {showCaret ? <span className="voice-caret anim" aria-hidden /> : null}
        </span>
      ) : null}
    </div>
  );
}

export function VoiceScreen({ agentId }: VoiceScreenProps) {
  const router = useRouter();
  const { user } = useAuth();
  const { profile } = useUserProfile();
  const agent = getAgentOrDefault(agentId);
  const language =
    profile?.language === "hi"
      ? "hi-IN"
      : profile?.language === "pa"
        ? "pa-IN"
        : "en-IN";

  const [phase, setPhase] = useState<VoicePhase>("idle");
  const [agentReply, setAgentReply] = useState("");
  const [frozenTranscript, setFrozenTranscript] = useState("");
  const [error, setError] = useState<string>();
  const [orchestrationState, setOrchestrationState] = useState<OrchestrationState>(
    () => createInitialState(agentId),
  );

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const holdingRef = useRef(false);
  const transcriptRef = useRef("");

  const {
    supported,
    finalTranscript,
    interimTranscript,
    startListening,
    stopListening,
    resetTranscript,
  } = useSpeechRecognition(language);

  useEffect(() => {
    transcriptRef.current = [finalTranscript, interimTranscript]
      .filter(Boolean)
      .join(" ")
      .trim();
  }, [finalTranscript, interimTranscript]);

  const stopAudio = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
  }, []);

  const playReplyAudio = useCallback(
    (audioBase64?: string, mimeType?: string) => {
      stopAudio();
      if (!audioBase64) return false;

      const type = mimeType ?? "audio/wav";
      const audio = new Audio(`data:${type};base64,${audioBase64}`);
      audioRef.current = audio;
      void audio.play().catch(() => {
        setError("Could not play voice audio. Check browser sound permissions.");
        setPhase("idle");
        setAgentReply("");
        setFrozenTranscript("");
      });
      audio.onended = () => {
        audioRef.current = null;
        setPhase("idle");
        setAgentReply("");
        setFrozenTranscript("");
      };
      return true;
    },
    [stopAudio],
  );

  const submitTranscript = useCallback(
    async (message: string) => {
      if (!user || !message.trim()) {
        setPhase("idle");
        return;
      }

      setFrozenTranscript(message.trim());
      setPhase("processing");
      setError(undefined);

      try {
        const response = await sendVoice(user, {
          agent: agentId,
          message: message.trim(),
          synthesize: true,
          chartContext: buildChartContext(profile ?? undefined),
          language: profile?.language ?? "en",
          orchestrationState,
        });

        if (response.orchestrationState) {
          setOrchestrationState(response.orchestrationState as OrchestrationState);
        }

        setAgentReply(response.reply);
        setPhase("speaking");
        const played = playReplyAudio(response.audioBase64, response.audioMimeType);
        if (!played) {
          window.setTimeout(() => {
            setPhase("idle");
            setAgentReply("");
            setFrozenTranscript("");
          }, Math.min(response.reply.length * 45, 12000));
        }
      } catch (submitError) {
        const messageText =
          submitError instanceof Error ? submitError.message : "Voice request failed.";
        setError(messageText);
        setPhase("idle");
        setFrozenTranscript("");
      } finally {
        resetTranscript();
      }
    },
    [
      agentId,
      orchestrationState,
      playReplyAudio,
      profile,
      resetTranscript,
      router,
      user,
    ],
  );

  const beginListening = useCallback(() => {
    if (!user) return;
    holdingRef.current = true;
    stopAudio();
    setAgentReply("");
    setError(undefined);
    resetTranscript();
    setPhase("listening");
    startListening();
  }, [resetTranscript, startListening, stopAudio, user]);

  const endListening = useCallback(() => {
    if (!holdingRef.current) return;
    holdingRef.current = false;
    stopListening();

    const message = transcriptRef.current;
    if (message) {
      void submitTranscript(message);
      return;
    }

    if (!supported) {
      setError("Voice input is not supported in this browser. Use type instead.");
    }

    setPhase("idle");
    resetTranscript();
  }, [resetTranscript, stopListening, submitTranscript, supported]);

  const handleInterrupt = useCallback(() => {
    stopAudio();
    setAgentReply("");
    setFrozenTranscript("");
    setPhase("idle");
  }, [stopAudio]);

  const beginBargeIn = useCallback(() => {
    stopAudio();
    setAgentReply("");
    setFrozenTranscript("");
    holdingRef.current = true;
    setError(undefined);
    resetTranscript();
    setPhase("listening");
    startListening();
  }, [resetTranscript, startListening, stopAudio]);

  useEffect(() => {
    return () => {
      stopAudio();
      stopListening();
    };
  }, [stopAudio, stopListening]);

  const isListening = phase === "listening";
  const isProcessing = phase === "processing";
  const isSpeaking = phase === "speaking";
  const isActive = isListening || isProcessing || isSpeaking;

  const statusLabel = isSpeaking
    ? "Speaking…"
    : isListening || isProcessing
      ? "Listening…"
      : "Ready";

  const liveSplit = splitTranscript(finalTranscript, interimTranscript);
  const frozenSplit = splitTranscript(frozenTranscript, "");
  const transcriptSaid = isProcessing ? frozenSplit.said : liveSplit.said;
  const transcriptLive = isProcessing ? frozenSplit.live : liveSplit.live;
  const showTranscript = isListening || isProcessing;
  const showCaret = isListening && Boolean(liveSplit.live);

  return (
    <div className="voice-screen mx-auto w-full max-w-lg">
      <header className="voice-topbar">
        <button type="button" onClick={() => router.back()} className="text-muted" aria-label="Back">
          <BackIcon />
        </button>
        <div className="voice-agent-id">
          <div className="voice-agent-name">{agent.name}</div>
          <div className="voice-agent-status">
            <span
              className={[
                "voice-status-dot",
                isActive ? "voice-status-dot-live" : "",
              ].join(" ")}
            />
            {statusLabel}
          </div>
        </div>
      </header>

      <main className="voice-center-stack">
        {isSpeaking ? (
          <>
            <VoiceWaveform variant="speaking" />
            <p className="voice-agent-line">&ldquo;{agentReply}&rdquo;</p>
            <button type="button" className="voice-ghost-btn" onClick={handleInterrupt}>
              Tap to interrupt
            </button>
          </>
        ) : (
          <>
            {showTranscript ? (
              <LiveTranscript
                said={transcriptSaid}
                live={transcriptLive}
                showCaret={showCaret}
              />
            ) : null}

            {!isProcessing ? (
              <TalkButton
                listening={isListening}
                onHoldStart={beginListening}
                onHoldEnd={endListening}
                label={isListening ? "Release to send your question" : "Hold to talk"}
              />
            ) : null}

            {phase === "idle" ? (
              <p className="voice-hint">Tap to talk to {agent.name}</p>
            ) : null}

            <VoiceWaveform
              variant={
                isListening || isProcessing ? "listening" : "idle"
              }
            />
          </>
        )}
      </main>

      {error ? <p className="voice-hint voice-error">{error}</p> : null}

      <footer className="voice-bottom-link">
        {isSpeaking ? (
          <button
            type="button"
            className="voice-bottom-hold"
            onPointerDown={(event) => {
              event.currentTarget.setPointerCapture(event.pointerId);
              beginBargeIn();
            }}
            onPointerUp={() => endListening()}
            onPointerCancel={() => endListening()}
          >
            Hold the mic to speak over {agent.name}
          </button>
        ) : isListening || isProcessing ? (
          "Release to send"
        ) : (
          <>
            or{" "}
            <Link href={`/consult/${agentId}`} className="voice-bottom-link-action">
              type instead
            </Link>
          </>
        )}
      </footer>
    </div>
  );
}
