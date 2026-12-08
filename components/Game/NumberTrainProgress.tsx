"use client";

import { useSyncExternalStore } from "react";
import { NUMBER_TRAIN_CARS, readNumberTrainProgress } from "@/lib/number-train";
import { useChildProfiles } from "../Shared/ChildProfileContext";
import Button from "../ui/Button";
import ProgressBar from "../ui/ProgressBar";

function subscribeToStorage(notify: () => void) {
  window.addEventListener("storage", notify);
  return () => window.removeEventListener("storage", notify);
}

export default function NumberTrainProgress() {
  const { activeProfileId, profilesLoading } = useChildProfiles();
  const cars = useSyncExternalStore(
    subscribeToStorage,
    () => readNumberTrainProgress(activeProfileId),
    () => null,
  );

  return (
    <section className="ed-card flex flex-wrap items-center justify-between gap-5 p-6">
      <div className="min-w-52 flex-1">
        <h2 className="text-2xl font-semibold">Number Train</h2>
        <p className="mb-2 mt-1 text-sm text-ink-soft">
          {profilesLoading ? "Loading train progress…" : cars === null
            ? "Progress storage is unavailable in this browser."
            : `${cars} of ${NUMBER_TRAIN_CARS} cars cleared on this browser`}
        </p>
        {!profilesLoading && cars !== null && (
          <ProgressBar value={cars / NUMBER_TRAIN_CARS * 100} label="Number Train progress" tone="sun" />
        )}
      </div>
      <Button href="/game" variant="sun" size="sm">Play Number Train</Button>
    </section>
  );
}
