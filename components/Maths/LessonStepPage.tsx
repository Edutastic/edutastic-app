import { notFound } from "next/navigation";
import InteractiveMathLesson from "./InteractiveMathLesson";
import { modules } from "../../lib/curriculum/lessonModules";
import type { StageSlug, Topic } from "../../lib/curriculum/types";

export default function LessonStepPage({ ageGroup, topicSlug, topic, stageSlug }: {
  ageGroup: string;
  topicSlug: string;
  topic: Topic;
  stageSlug: StageSlug;
}) {
  const lesson = Object.hasOwn(modules, topicSlug) ? modules[topicSlug] : undefined;
  if (!lesson) notFound();

  return (
    <InteractiveMathLesson
      key={`${ageGroup}/${topicSlug}/${stageSlug}`}
      ageGroup={ageGroup}
      topicSlug={topicSlug}
      title={topic.title}
      emoji={topic.emoji}
      lesson={lesson}
      stage={stageSlug}
    />
  );
}
