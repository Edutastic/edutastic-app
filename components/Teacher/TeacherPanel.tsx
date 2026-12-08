"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { curriculum } from "../../lib/curriculum/data";
import { stagePath } from "../../lib/curriculum/paths";
import Mascot from "../ui/Mascot";
import TutorBubble from "../Tutor/TutorBubble";
import { useChildProfiles } from "../Shared/ChildProfileContext";
import { askTutor } from "../../lib/tutor/client";
import type { TutorClientRequest, TutorReply } from "../../lib/tutor/types";

export type TeacherMessage = { from: "teacher" | "child"; text: string };
type Props = { messages?: TeacherMessage[]; enabled?: boolean };

export default function TeacherPanel({ enabled = true }: Props) {
  const router = useRouter();
  const { activeProfile, profilesLoading } = useChildProfiles();
  const [reply, setReply] = useState<TutorReply | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function openLesson(stage: "tutorial" | "exercise") {
    if (!activeProfile) {
      setError("Choose or create a child profile first.");
      return;
    }

    const topics = curriculum[activeProfile.ageGroupKey];
    const topicSlug = topics ? Object.keys(topics)[0] : undefined;
    if (!topicSlug) {
      setError(`Lessons for ages ${activeProfile.ageGroupKey} are not available yet.`);
      return;
    }

    router.push(stagePath(activeProfile.ageGroupKey, topicSlug, stage));
  }

  const send = useCallback(async (request: TutorClientRequest) => {
    setLoading(true);
    setError("");
    try {
      setReply(await askTutor(request));
    } catch (error) {
      setError(error instanceof Error ? error.message : "Felix could not connect to the tutor service.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (profilesLoading || !activeProfile) return;
    const timer = window.setTimeout(() => {
      void send({ childProfileId: activeProfile.id, event: "session_start" });
    }, 0);
    return () => window.clearTimeout(timer);
  }, [activeProfile, profilesLoading, send]);

  return (
    <section className="ed-card overflow-hidden" aria-label="AI Teacher chat">
      <header className="flex items-center gap-3 bg-grape-600 px-5 py-3 text-white">
        <Mascot size={44} />
        <div className="flex-1">
          <p className="font-display text-xl font-semibold leading-none">Felix the Teacher</p>
          <p className="text-sm text-white/80">{enabled ? "Ready to help" : "Coming soon"}</p>
        </div>
        <span className="ed-chip">🦊 Felix</span>
      </header>

      <div className="space-y-3 p-5" data-teacher-messages>
        <TutorBubble reply={reply} loading={loading} />
        {error && <p className="ed-error text-sm" role="alert">{error}</p>}
        {!profilesLoading && !activeProfile && <p className="text-sm">Choose or create a child profile to start.</p>}
      </div>

      {activeProfile && (
        <div className="flex flex-wrap gap-3 border-t-2 border-line bg-surface-2 p-4">
          <button type="button" className="ed-btn ed-btn-bolt" disabled={loading} onClick={() => openLesson("tutorial")}>
            Start a lesson
          </button>
          <button type="button" className="ed-btn ed-btn-ghost" onClick={() => openLesson("exercise")}>
            Ask Felix for help
          </button>
          <button type="button" className="ed-btn ed-btn-mint" disabled={loading} onClick={() => {
            void send({ childProfileId: activeProfile.id, event: "lesson_end" });
          }}>Finish lesson</button>
        </div>
      )}
    </section>
  );
}
