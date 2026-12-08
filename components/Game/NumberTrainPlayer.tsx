"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { NUMBER_TRAIN_CARS, NUMBER_TRAIN_WEB_GAME, isNumberTrainProgress } from "@/lib/number-train";
import { useChildProfiles } from "../Shared/ChildProfileContext";
import Button from "../ui/Button";

type GameStatus = { carsCompleted: number; saved: boolean } | "error" | null;

function GameFrame({ profileId, nickname }: { profileId: string; nickname?: string }) {
  const iframe = useRef<HTMLIFrameElement>(null);
  const [status, setStatus] = useState<GameStatus>(null);
  const [attempt, setAttempt] = useState(0);
  const [fullscreenError, setFullscreenError] = useState(false);

  useLayoutEffect(() => {
    function receive(event: MessageEvent) {
      if (event.origin !== window.location.origin || event.source !== iframe.current?.contentWindow) return;
      const data: unknown = event.data;
      if (typeof data !== "object" || data === null || !("type" in data)) return;

      if (data.type === "edutastic:number-train-error") {
        setStatus("error");
      } else if (
        data.type === "edutastic:number-train-progress" &&
        "carsCompleted" in data && isNumberTrainProgress(data.carsCompleted) &&
        "saved" in data && typeof data.saved === "boolean"
      ) {
        setStatus({ carsCompleted: data.carsCompleted, saved: data.saved });
      }
    }

    window.addEventListener("message", receive);
    return () => window.removeEventListener("message", receive);
  }, []);

  async function enterFullscreen() {
    try {
      if (!iframe.current?.requestFullscreen) throw new Error("Fullscreen unavailable");
      await iframe.current.requestFullscreen();
      setFullscreenError(false);
    } catch {
      setFullscreenError(true);
    }
  }

  return (
    <section aria-label="Play Number Train" className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-bold text-ink-soft" aria-live="polite">
          {nickname ? `Playing as ${nickname}` : "Playing as a guest"}
          {status && status !== "error" && (
            <> · {status.carsCompleted} of {NUMBER_TRAIN_CARS} cars cleared</>
          )}
        </p>
        {status === "error" ? (
          <Button size="sm" variant="sun" onClick={() => {
            setStatus(null);
            setFullscreenError(false);
            setAttempt((previous) => previous + 1);
          }}>Reload game</Button>
        ) : (
          <Button size="sm" variant="ghost" onClick={enterFullscreen}>Full screen</Button>
        )}
      </div>
      {(fullscreenError || (status && status !== "error" && !status.saved)) && (
        <p role="status" className="text-sm text-ink-soft">
          {fullscreenError ? "Full screen is unavailable in this browser." : "This browser can’t save your game progress."}
        </p>
      )}
      <iframe
        key={attempt}
        ref={iframe}
        title="Number Train"
        src={`${NUMBER_TRAIN_WEB_GAME}#profile=${encodeURIComponent(profileId)}`}
        allowFullScreen
        className="block aspect-[20/13] w-full rounded-2xl border-0 bg-[#f8f2e6] shadow-lg"
      />
      <p className="text-sm text-ink-soft sm:hidden">Turn your device sideways for larger controls.</p>
    </section>
  );
}

export default function NumberTrainPlayer() {
  const { activeProfile, profilesLoading, profileLoadError } = useChildProfiles();

  if (profilesLoading) {
    return <p role="status" className="ed-card p-5 text-ink-soft">Loading your player profile…</p>;
  }

  return (
    <>
      {profileLoadError && (
        <p role="status" className="text-sm text-ink-soft">Your profile couldn’t load. You can play as a guest.</p>
      )}
      <GameFrame key={activeProfile?.id ?? "guest"} profileId={activeProfile?.id ?? ""} nickname={activeProfile?.nickname} />
    </>
  );
}
