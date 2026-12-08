"use client";

import { useEffect, useState } from "react";
import TutorBubble from "../../components/Tutor/TutorBubble";
import { askTutor } from "../../lib/tutor/client";
import type { TutorReply } from "../../lib/tutor/types";

type Profile = { id: string; nickname: string; ageGroupKey: string; avatar: string };

// One demo exercise per age group. These match tutor-service/app/content.py.
const EXERCISES: Record<string, { question: string; answer: string; wrong: string; topic: string }> = {
  "4-5": { question: "3 apples and 2 apples. How many?", answer: "5", wrong: "4", topic: "Counting to 10" },
  "6-8": { question: "7 + 5 = ?", answer: "12", wrong: "11", topic: "Addition to 20" },
  "9-10": { question: "6 x 4 = ?", answer: "24", wrong: "20", topic: "Multiplication tables" },
  "11-12": { question: "3x + 3 = 18. What is x?", answer: "5", wrong: "6", topic: "Two-step equations" },
};

/** Test page for the tutor, so it can be tried without the finished level screens. Remove before release. */
export default function TutorDemoPage() {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [childId, setChildId] = useState("");
  const [reply, setReply] = useState<TutorReply | null>(null);
  const [loading, setLoading] = useState(false);
  const [attempt, setAttempt] = useState(1);
  const [hints, setHints] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/child-profiles")
      .then((r) => (r.ok ? r.json() : []))
      .then((list: Profile[]) => {
        setProfiles(list);
        if (list[0]) setChildId(list[0].id);
      })
      .catch(() => setError("Could not load child profiles. Are you logged in?"));
  }, []);

  const child = profiles.find((p) => p.id === childId);
  const exercise = child ? EXERCISES[child.ageGroupKey] : undefined;

  async function send(request: Parameters<typeof askTutor>[0]) {
    setLoading(true);
    setError("");
    try {
      setReply(await askTutor(request));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  function answer(correct: boolean) {
    if (!exercise) return;
    const n = attempt;
    setAttempt(correct ? 1 : n + 1);
    void send({
      childProfileId: childId,
      event: "answer_submitted",
      mathTopic: exercise.topic,
      exercise: exercise.question,
      childAnswer: correct ? exercise.answer : exercise.wrong,
      attemptNumber: n,
      hintsUsed: hints,
    });
    if (correct) setHints(0);
  }

  function hint() {
    if (!exercise) return;
    void send({
      childProfileId: childId,
      event: "hint_requested",
      exercise: exercise.question,
      hintsUsed: hints,
    });
    setHints((h) => Math.min(h + 1, 2));
  }

  return (
    <main className="ed-container max-w-3xl space-y-4 py-10">
      <h1 className="text-2xl font-bold">Tutor test page</h1>

      {error && <p role="alert">{error}</p>}

      <label className="block">
        Child profile{" "}
        <select value={childId} onChange={(e) => { setChildId(e.target.value); setReply(null); setAttempt(1); setHints(0); }}>
          {profiles.map((p) => (
            <option key={p.id} value={p.id}>
              {p.avatar} {p.nickname} ({p.ageGroupKey})
            </option>
          ))}
        </select>
      </label>

      {exercise && <p>Exercise: <strong>{exercise.question}</strong> (attempt {attempt})</p>}

      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => send({ childProfileId: childId, event: "session_start" })}>Start session</button>
        <button type="button" onClick={() => answer(false)}>Send wrong answer</button>
        <button type="button" onClick={() => answer(true)}>Send correct answer</button>
        <button type="button" onClick={() => send({ childProfileId: childId, event: "lesson_end" })}>End lesson</button>
      </div>

      <TutorBubble reply={reply} loading={loading} onHint={hint} />

      {reply && (
        <pre className="overflow-auto rounded bg-gray-100 p-3 text-sm">{JSON.stringify(reply, null, 2)}</pre>
      )}
    </main>
  );
}
