"use client";

import Mascot from "../ui/Mascot";
import Button from "../ui/Button";
import type { TutorExpression, TutorReply } from "../../lib/tutor/types";

const FACE: Record<TutorExpression, string> = {
  wave: "👋",
  think: "🤔",
  cheer: "🎉",
  encourage: "💪",
  calm: "😌",
};

type Props = {
  reply: TutorReply | null;
  loading?: boolean;
  /** Called when the child taps the hint button. */
  onHint?: () => void;
};

/**
 * Shows the tutor's message. Layout and colours are only a first version for the designer (Aaron) to restyle.
 * The text always comes from the tutor service, which has already checked it for the child's age.
 */
export default function TutorBubble({ reply, loading = false, onHint }: Props) {
  function readAloud() {
    if (!reply || typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(new SpeechSynthesisUtterance(reply.message));
  }

  return (
    <section
      aria-live="polite"
      className="flex items-start gap-4 rounded-3xl border-4 border-grape-200 bg-white p-4 shadow-xl"
    >
      <Mascot size={96} />
      <div className="flex-1">
        {loading || !reply ? (
          <p className="text-lg">…</p>
        ) : (
          <>
            <p className="text-xl font-bold text-black">
              <span aria-hidden="true">{FACE[reply.expression]} </span>
              {reply.message}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {reply.read_aloud && (
                <Button variant="sun" size="sm" type="button" onClick={readAloud}>
                  🔊 Read to me
                </Button>
              )}
              {reply.show_hint_button && onHint && (
                <Button variant="mint" size="sm" type="button" onClick={onHint}>
                  💡 Hint
                </Button>
              )}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
