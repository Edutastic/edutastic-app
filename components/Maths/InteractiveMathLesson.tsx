"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { LessonModule } from "../../lib/curriculum/lessonModules";
import { stagePath, topicPath } from "../../lib/curriculum/paths";
import type { StageSlug } from "../../lib/curriculum/types";
import { HearThis, LessonQuestion, narrate, stopNarration } from "./LessonQuestion";

function TapObjects({ activity, nextHref }: {
  activity: Extract<LessonModule["guided"], { kind: "count" | "explore" }>;
  nextHref: string;
}) {
  const [tapped, setTapped] = useState<number[]>([]);
  const [fact, setFact] = useState("");
  const items = activity.kind === "count"
    ? Array.from({ length: activity.count }, () => ({ art: activity.art, label: "Apple" }))
    : activity.items;

  function tap(index: number) {
    const alreadyTapped = tapped.includes(index);
    if (!alreadyTapped) setTapped([...tapped, index]);
    if (activity.kind === "explore") {
      setFact(items[index].label);
      narrate(items[index].label);
    } else if (!alreadyTapped) {
      narrate(`${tapped.length + 1}`);
    }
  }

  return (
    <section className="ed-card space-y-6 p-6 sm:p-8">
      <p className="text-center text-xl">{activity.prompt}</p>
      <div className="flex flex-wrap justify-center gap-4 rounded-3xl bg-surface-2 p-5">
        {items.map((item, index) => (
          <button key={index} type="button" className={`ed-choice text-5xl ${tapped.includes(index) ? "is-correct" : ""}`}
            aria-label={activity.kind === "count" ? `Apple ${index + 1}` : item.label}
            aria-pressed={tapped.includes(index)} onClick={() => tap(index)}>
            {item.art}
          </button>
        ))}
      </div>
      <p className="min-h-8 text-center text-xl" role="status">
        {activity.kind === "count" ? `${tapped.length} of ${items.length} apples counted` : fact}
      </p>
      <div className="flex flex-wrap justify-end gap-3">
        <Link className="ed-btn ed-btn-mint" href={nextHref}>Continue →</Link>
        <HearThis text={activity.prompt} />
      </div>
    </section>
  );
}

function SplitBerries({ prompt, nextHref }: { prompt: string; nextHref: string }) {
  const [left, setLeft] = useState(0);
  const [right, setRight] = useState(0);
  const remaining = 5 - left - right;
  const complete = remaining === 0;
  const status = complete
    ? `${left} on the first plate and ${right} on the second. Still five berries altogether!`
    : `${remaining} ${remaining === 1 ? "berry" : "berries"} left in the basket.`;

  function place(plate: "left" | "right") {
    if (complete) return;
    const first = left + Number(plate === "left");
    const second = right + Number(plate === "right");
    // Reserve the last berry for an empty plate so the whole is split into two parts.
    if (remaining === 1 && (!first || !second)) {
      narrate("Put the last berry on the empty plate.");
      return;
    }
    setLeft(first);
    setRight(second);
    narrate(remaining === 1
      ? `${first} and ${second} make five!`
      : plate === "left" ? `${first} on the first plate.` : `${second} on the second plate.`);
  }

  return (
    <section className="ed-card space-y-6 p-6 sm:p-8">
      <p className="text-center text-xl">{prompt}</p>
      <p className="rounded-3xl bg-surface-2 p-4 text-center text-4xl" aria-hidden="true">
        🧺 {"🫐".repeat(remaining)}
      </p>
      <div className="flex flex-wrap justify-center gap-4">
        {(["left", "right"] as const).map((plate, index) => {
          const count = index === 0 ? left : right;
          const label = index === 0 ? "First plate" : "Second plate";
          return (
            <button type="button" key={plate} disabled={complete} onClick={() => place(plate)}
              className="ed-choice min-w-36 text-grape-900" aria-label={`${label}, ${count} berries`}>
              <span className="block text-3xl" aria-hidden="true">🍽️ {"🫐".repeat(count)}</span>
              <span className="block text-base">{label} · {count}</span>
            </button>
          );
        })}
      </div>
      <p role="status" className="text-center text-lg">
        {remaining === 1 && (!left || !right) ? "Put the last berry on the empty plate." : status}
      </p>
      <div className="flex flex-wrap justify-end gap-3">
        <button type="button" className="ed-btn ed-btn-ghost" onClick={() => {
          stopNarration();
          setLeft(0);
          setRight(0);
        }}>Reset plates</button>
        {complete && <Link className="ed-btn ed-btn-mint" href={nextHref}>Continue →</Link>}
        <HearThis text={prompt} />
      </div>
    </section>
  );
}

export default function InteractiveMathLesson({ ageGroup, topicSlug, title, emoji, lesson, stage }: {
  ageGroup: string;
  topicSlug: string;
  title: string;
  emoji: string;
  lesson: LessonModule;
  stage: StageSlug;
}) {
  const [sceneIndex, setSceneIndex] = useState(0);
  const [roundIndex, setRoundIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  useEffect(() => stopNarration, []);

  const scene = lesson.story[sceneIndex];
  const guided = lesson.guided;
  const topicHref = topicPath(ageGroup, topicSlug);
  const exerciseHref = stagePath(ageGroup, topicSlug, "exercise");
  const heading = {
    tutorial: scene.title,
    "guided-interaction": "Let’s try together",
    exercise: `Practice ${roundIndex + 1} of ${lesson.exercises.length}`,
    test: "Adventure challenge",
  }[stage];

  function moveScene(index: number) {
    stopNarration();
    setSceneIndex(index);
  }

  return (
    <main className="ed-container ed-page space-y-6">
      <Link href={topicHref} className="ed-chip ed-chip-solid no-underline">← {title}</Link>
      <header className="ed-card flex items-center justify-between gap-4 p-5 sm:p-6">
        <div>
          <p className="font-display text-sm font-semibold text-ink-soft">Ages {ageGroup} · {title}</p>
          <h1 className="mt-1 text-3xl font-bold">{heading}</h1>
        </div>
        <span className="text-5xl" aria-hidden="true">{emoji}</span>
      </header>

      {stage === "tutorial" && (
        <section className="ed-card space-y-6 p-6 sm:p-8">
          <div className="flex min-h-56 flex-wrap items-center justify-center gap-4 rounded-3xl bg-gradient-to-br from-bolt-100 to-mint-100 p-6 text-5xl text-grape-900 sm:text-6xl">
            {scene.art.map((item, index) => <span key={index}>{item}</span>)}
          </div>
          <p className="text-center text-xl leading-relaxed">{scene.text}</p>
          <div className="flex flex-wrap items-center justify-end gap-3">
            <span className="mr-auto text-ink-soft">Story frame {sceneIndex + 1} of {lesson.story.length}</span>
            <button className="ed-btn ed-btn-ghost" type="button" disabled={sceneIndex === 0}
              onClick={() => moveScene(sceneIndex - 1)}>← Back</button>
            {sceneIndex < lesson.story.length - 1 ? (
              <button className="ed-btn ed-btn-mint" type="button" onClick={() => moveScene(sceneIndex + 1)}>Next story frame →</button>
            ) : <Link className="ed-btn ed-btn-mint" href={stagePath(ageGroup, topicSlug, "guided-interaction")}>Start helping →</Link>}
            <HearThis text={scene.text} />
          </div>
        </section>
      )}

      {stage === "guided-interaction" && (
        guided.kind === "split" ? <SplitBerries prompt={guided.prompt} nextHref={exerciseHref} />
        : guided.kind === "choose" ? (
          <LessonQuestion question={guided.question} explanation={guided.explanation} selected={selected} onAnswer={setSelected}>
            <Link className="ed-btn ed-btn-mint" href={exerciseHref}>Continue →</Link>
          </LessonQuestion>
        ) : <TapObjects activity={guided} nextHref={exerciseHref} />
      )}

      {stage === "exercise" && (
<<<<<<< Updated upstream
        <LessonQuestion question={lesson.exercises[roundIndex]} selected={selected} onAnswer={setSelected}>
=======
        <LessonTutorCoach key={lesson.exercises[roundIndex].id} question={lesson.exercises[roundIndex]} topic={title} ageGroup={ageGroup} selected={selected} onAnswer={setSelected}>
>>>>>>> Stashed changes
          {roundIndex < lesson.exercises.length - 1 ? (
            <button className="ed-btn ed-btn-mint" type="button" onClick={() => {
              stopNarration();
              setSelected(null);
              setRoundIndex(roundIndex + 1);
            }}>Next exercise →</button>
          ) : <Link className="ed-btn ed-btn-mint" href={stagePath(ageGroup, topicSlug, "test")}>Start test →</Link>}
        </LessonQuestion>
      )}

      {stage === "test" && (
        <LessonQuestion question={lesson.test} selected={selected} onAnswer={setSelected}>
          <Link className="ed-btn ed-btn-sun" href={topicHref}>Back to adventure</Link>
        </LessonQuestion>
      )}
    </main>
  );
}
