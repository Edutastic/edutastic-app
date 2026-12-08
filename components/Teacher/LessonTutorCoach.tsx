"use client";

import { useCallback, useState, type ReactNode } from "react";
import { useChildProfiles } from "../Shared/ChildProfileContext";
import TutorBubble from "../Tutor/TutorBubble";
import LessonChat from "./LessonChat";
import { askTutor } from "../../lib/tutor/client";
import type { TutorClientRequest, TutorReply } from "../../lib/tutor/types";
import type { Question } from "../../lib/curriculum/lessonModules";
import { LessonQuestion } from "../Maths/LessonQuestion";

type Props = {
  question: Question;
  topic: string;
  ageGroup: string;
  selected: number | null;
  onAnswer: (index: number) => void;
  children?: ReactNode;
};

/** Connects syllabus answer choices and their authored hints to Felix. */
export default function LessonTutorCoach({ question, topic, ageGroup, selected, onAnswer, children }: Props) {
  const { activeProfile, profilesLoading } = useChildProfiles();
  const [replyState, setReplyState] = useState<{ questionId: string; reply: TutorReply } | null>(null);
  const [loadingState, setLoadingState] = useState<{ questionId: string; loading: boolean }>({ questionId: question.id, loading: false });
  const [errorState, setErrorState] = useState<{ questionId: string; message: string }>({ questionId: question.id, message: "" });
  const [attemptState, setAttemptState] = useState<{ questionId: string; count: number }>({ questionId: question.id, count: 0 });
  const [hintState, setHintState] = useState<{ questionId: string; count: number }>({ questionId: question.id, count: 0 });
  const reply = replyState?.questionId === question.id ? replyState.reply : null;
  const loading = loadingState.questionId === question.id && loadingState.loading;
  const error = errorState.questionId === question.id ? errorState.message : "";
  const attempts = attemptState.questionId === question.id ? attemptState.count : 0;
  const hintsUsed = hintState.questionId === question.id ? hintState.count : 0;

  const requestTutor = useCallback(async (request: TutorClientRequest) => {
    setLoadingState({ questionId: question.id, loading: true });
    setErrorState({ questionId: question.id, message: "" });
    try {
      const result = await askTutor(request);
      setReplyState({ questionId: question.id, reply: result });
    } catch (cause) {
      setErrorState({ questionId: question.id, message: cause instanceof Error ? cause.message : "Felix could not connect." });
    } finally {
      setLoadingState({ questionId: question.id, loading: false });
    }
  }, [question.id]);

  function handleAnswer(index: number) {
    onAnswer(index);
    if (!activeProfile) {
      setErrorState({ questionId: question.id, message: "Select a child profile to ask Felix for help." });
      return;
    }
    const attemptNumber = attempts + 1;
    setAttemptState({ questionId: question.id, count: attemptNumber });
    void requestTutor({
      childProfileId: activeProfile.id,
      event: "answer_submitted",
      mathTopic: topic,
      ageGroup,
      exercise: question.prompt,
      childAnswer: question.choices[index].label,
      isCorrect: index === question.correct,
      attemptNumber,
      hintText: question.hint,
      successText: question.success,
      correctAnswer: question.choices[question.correct].label,
    });
  }

  function askForHint() {
    if (!activeProfile) {
      setErrorState({ questionId: question.id, message: "Select a child profile to ask Felix for help." });
      return;
    }
    void requestTutor({
      childProfileId: activeProfile.id,
      event: "hint_requested",
      mathTopic: topic,
      ageGroup,
      exercise: question.prompt,
      hintsUsed,
      hintText: question.hint,
      correctAnswer: question.choices[question.correct].label,
    });
    setHintState({ questionId: question.id, count: Math.min(hintsUsed + 1, 2) });
  }

  return (
    <div className="space-y-4">
      <LessonQuestion question={question} selected={selected} onAnswer={handleAnswer}>{children}</LessonQuestion>
      <TutorBubble reply={reply} loading={loading} onHint={askForHint} />
      {error && <p className="ed-error text-sm" role="alert">{error}</p>}
      {!profilesLoading && !activeProfile && <p className="text-sm text-ink-soft">Select a child profile to start Felix.</p>}
      <LessonChat topic={topic} ageGroup={ageGroup} exercise={question.prompt}
        hint={question.hint} correctAnswer={question.choices[question.correct].label} />
    </div>
  );
}
