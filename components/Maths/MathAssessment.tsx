"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Question } from "../../lib/curriculum/lessonModules";
import { HearThis, LessonQuestion, stopNarration } from "./LessonQuestion";

type Attempt = { choice: number; replayedPrompt: boolean };

export default function MathAssessment({ title, questions, backHref }: {
  title: string;
  questions: readonly [Question, Question];
  backHref: string;
}) {
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [choice, setChoice] = useState<number | null>(null);
  const [replayedPrompt, setReplayedPrompt] = useState(false);
  useEffect(() => stopNarration, []);

  const current = questions[attempts.length];

  function advance() {
    if (choice === null || !current) return;
    stopNarration();
    setAttempts([...attempts, { choice, replayedPrompt }]);
    setChoice(null);
    setReplayedPrompt(false);
  }

  return (
    <main className="ed-container ed-page space-y-6">
      <Link href={backHref} className="ed-chip ed-chip-solid no-underline">← Ages 4–5</Link>
      <h1 className="text-4xl font-bold">{title}</h1>
      {current ? (
        <>
          <p className="text-ink-soft">Question {attempts.length + 1} of {questions.length}</p>
          <LessonQuestion question={current} selected={choice} onAnswer={setChoice}
            independent onReplay={() => setReplayedPrompt(true)}>
            <button type="button" className="ed-btn ed-btn-mint" disabled={choice === null} onClick={advance}>
              {attempts.length === questions.length - 1 ? "See how you did →" : "Next question →"}
            </button>
          </LessonQuestion>
        </>
      ) : (
        <section className="ed-card space-y-5 p-6 sm:p-8">
          <h2 className="text-3xl font-semibold">You finished!</h2>
          <p className="text-xl" role="status">
            {attempts.filter((attempt, index) => attempt.choice === questions[index].correct).length} of {questions.length} correct
          </p>
          <ol className="space-y-4">
            {questions.map((question, index) => {
              const attempt = attempts[index];
              return (
                <li key={question.id} className="space-y-2 rounded-3xl bg-surface-2 p-4">
                  <p className="font-semibold">{question.prompt}</p>
                  <p>
                    {attempt.choice === question.correct ? "✓ Correct. " : "Keep practising. "}
                    {question.success}
                  </p>
                  {attempt.replayedPrompt && <p className="text-sm text-ink-soft">Listened to the question.</p>}
                  <HearThis text={question.success} />
                </li>
              );
            })}
          </ol>
          <Link className="ed-btn ed-btn-mint" href={backHref}>Back to topics →</Link>
        </section>
      )}
    </main>
  );
}
