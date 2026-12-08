"use client";

import { useState, type FormEvent } from "react";
import { useChildProfiles } from "../Shared/ChildProfileContext";
import { askTutor } from "../../lib/tutor/client";
import type { TutorClientRequest } from "../../lib/tutor/types";

type Props = {
  topic: string;
  ageGroup: string;
  exercise: string;
  hint?: string;
  correctAnswer?: string;
};
type ChatMessage = { id: number; from: "child" | "felix"; text: string };

/** Child-to-Felix chat grounded in the currently open math lesson. */
export default function LessonChat({ topic, ageGroup, exercise, hint = "", correctAnswer = "" }: Props) {
  const { activeProfile } = useChildProfiles();
  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const childMessage = draft.trim();
    if (!childMessage || sending) return;
    if (!activeProfile) {
      setError("Select a child profile to chat with Felix.");
      return;
    }

    const messageId = Date.now();
    setMessages((current) => [...current, { id: messageId, from: "child", text: childMessage }]);
    setDraft("");
    setError("");
    setSending(true);

    const request: TutorClientRequest = {
      childProfileId: activeProfile.id,
      event: "child_message",
      mathTopic: topic,
      ageGroup,
      exercise,
      hintText: hint,
      correctAnswer,
      childMessage,
    };

    try {
      const reply = await askTutor(request);
      setMessages((current) => [...current, { id: messageId + 1, from: "felix", text: reply.message }]);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Felix could not connect to the tutor service.");
    } finally {
      setSending(false);
    }
  }

  return (
    <section className="ed-card space-y-4 p-5" aria-label="Chat with Felix">
      <h2 className="font-display text-xl font-semibold">Chat with Felix</h2>
      {messages.length > 0 && (
        <div className="max-h-72 space-y-2 overflow-y-auto" aria-live="polite">
          {messages.map((message) => (
            <p key={message.id} className={`max-w-[90%] rounded-2xl px-4 py-3 font-semibold text-black ${message.from === "child" ? "ml-auto bg-bolt-100" : "mr-auto border-2 border-grape-200 bg-white"}`}>
              {message.from === "felix" && <span className="font-bold">Felix: </span>}{message.text}
            </p>
          ))}
          {sending && <p className="mr-auto rounded-2xl border-2 border-grape-200 bg-white px-4 py-3 text-black" role="status">Felix is thinking…</p>}
        </div>
      )}
      <form className="flex items-center gap-3" onSubmit={send}>
        <label className="sr-only" htmlFor="lesson-felix-message">Your message to Felix</label>
        <input id="lesson-felix-message" className="ed-input text-black" value={draft}
          onChange={(event) => setDraft(event.target.value)} maxLength={300}
          placeholder="Type your answer or ask Felix…" disabled={sending} />
        <button className="ed-btn ed-btn-bolt" type="submit" disabled={sending || !draft.trim()}>Send</button>
      </form>
      {error && <p className="ed-error text-sm" role="alert">{error}</p>}
    </section>
  );
}
