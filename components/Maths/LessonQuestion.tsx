"use client";

import type { ReactNode } from "react";
import type { Question } from "../../lib/curriculum/lessonModules";

export function stopNarration() {
  if (typeof window !== "undefined") window.speechSynthesis?.cancel();
}

export function narrate(message: string) {
  if (!("speechSynthesis" in window) || !("SpeechSynthesisUtterance" in window)) return;
  stopNarration();
  const speech = new SpeechSynthesisUtterance(message);
  speech.lang = "en";
  speech.rate = 0.9;
  window.speechSynthesis.speak(speech);
}

export function HearThis({ text, onReplay }: { text: string; onReplay?: () => void }) {
  return (
    <button className="ed-btn ed-btn-bolt" type="button" onClick={() => {
      onReplay?.();
      narrate(text);
    }}>
      🔊 Hear this
    </button>
  );
}

export function LessonArt({ items, label }: { items: readonly string[]; label: string }) {
  if (!items.length) return null;
  return (
    <div role="group" aria-label={label} className="flex flex-wrap justify-center gap-3 rounded-3xl bg-surface-2 p-5 text-4xl sm:text-5xl">
      {items.map((item, index) => <span key={index}>{item}</span>)}
    </div>
  );
}

export function LessonQuestion({ question, selected, onAnswer, explanation, independent = false, onReplay, children }: {
  question: Question;
  selected: number | null;
  onAnswer: (index: number) => void;
  explanation?: string;
  independent?: boolean;
  onReplay?: () => void;
  children?: ReactNode;
}) {
  const correct = selected === question.correct;
  const feedback = correct ? question.success : question.hint;
  const narration = explanation ? `${explanation} ${question.prompt}` : question.prompt;

  function choose(index: number) {
    if (independent && selected !== null) return;
    onAnswer(index);
    if (!independent) narrate(index === question.correct ? question.success : question.hint);
  }

  return (
    <section className="ed-card space-y-6 p-6 sm:p-8">
      {explanation && <p className="text-center text-lg text-ink-soft">{explanation}</p>}
      <h2 className="text-center text-2xl font-semibold">{question.prompt}</h2>
      <LessonArt items={question.art} label="Picture for this question" />
      <div className="flex flex-wrap justify-center gap-4">
        {question.choices.map((choice, index) => (
          <button
            key={choice.label}
            type="button"
            className={`ed-choice max-w-full text-grape-900 ${
              selected !== index ? "" : independent ? "ring-4 ring-bolt-400" : correct ? "is-correct" : "is-wrong"
            }`}
            aria-label={choice.label}
            aria-pressed={selected === index}
            aria-disabled={independent && selected !== null}
            onClick={() => choose(index)}
          >
            <span className="text-3xl sm:text-4xl">{choice.art}</span>
          </button>
        ))}
      </div>
      <div role="status">
        {selected !== null && !independent && (
          <p className={`rounded-3xl p-4 text-center text-lg text-grape-900 ${correct ? "bg-mint-100" : "bg-coral-100"}`}>
            {correct ? "✨ " : "💡 "}{feedback}
          </p>
        )}
        {selected !== null && independent && <p className="text-center text-ink-soft">Answer selected.</p>}
      </div>
      <div className="flex flex-wrap items-center justify-end gap-3">
        {children}
        <HearThis text={narration} onReplay={onReplay} />
      </div>
    </section>
  );
}
