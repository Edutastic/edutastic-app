"use client";

import { useCallback, useState, type FormEvent, type ReactNode } from "react";
import { useChildProfiles } from "../Shared/ChildProfileContext";
import TutorBubble from "../Tutor/TutorBubble";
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

/** Uses the syllabus question and its own hint/success text while retaining the team's renderer. */
export default function LessonTutorCoach({ question, topic, ageGroup, selected, onAnswer, children }: Props) {
  const { activeProfile, profilesLoading } = useChildProfiles();
  const [replyState, setReplyState] = useState<{ questionId: string; reply: TutorReply } | null>(null);
  const [loadingState, setLoadingState] = useState<{ questionId: string; loading: boolean }>({ questionId: question.id, loading: false });
  const [errorState, setErrorState] = useState<{ questionId: string; message: string }>({ questionId: question.id, message: "" });
  const [attemptState, setAttemptState] = useState<{ questionId: string; count: number }>({ questionId: question.id, count: 0 });
  const [hintState, setHintState] = useState<{ questionId: string; count: number }>({ questionId: question.id, count: 0 });
  const [chatText, setChatText] = useState("");
  const [conversation, setConversation] = useState<{ from: "child" | "felix"; text: string }[]>([]);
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
      return result;
    } catch (error) {
      setErrorState({
        questionId: question.id,
        message: error instanceof Error ? error.message : "Felix could not connect to the tutor service.",
      });
      return null;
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

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const message = chatText.trim();
    if (!message || loading) return;
    if (!activeProfile) {
      setErrorState({ questionId: question.id, message: "Select a child profile to chat with Felix." });
      return;
    }

    setChatText("");
    setConversation((items) => [...items, { from: "child", text: message }]);
    const answerBeforeChat = await requestTutor({
      childProfileId: activeProfile.id,
      event: "child_message",
      mathTopic: topic,
      ageGroup,
      exercise: question.prompt,
      childMessage: message,
      hintText: question.hint,
      correctAnswer: question.choices[question.correct].label,
    });
    if (answerBeforeChat) {
      setConversation((items) => [...items, { from: "felix", text: answerBeforeChat.message }]);
    }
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
      <LessonQuestion question={question} selected={selected} onAnswer={handleAnswer}>
        {children}
      </LessonQuestion>
      {conversation.length > 0 && (
        <div className="space-y-2" aria-live="polite" aria-label="Felix chat">
          {conversation.map((message, index) => (
            <p key={`${question.id}-${index}`} className={`max-w-[90%] rounded-2xl px-4 py-3 font-semibold text-black ${message.from === "child" ? "ml-auto bg-bolt-100" : "mr-auto border-2 border-grape-200 bg-white"}`}>
              {message.from === "felix" && <span className="font-bold">Felix: </span>}{message.text}
            </p>
          ))}
        </div>
      )}
      <TutorBubble reply={reply} loading={loading} onHint={askForHint} />
      <form className="flex items-center gap-3" onSubmit={sendMessage}>
        <label htmlFor={`felix-message-${question.id}`} className="sr-only">Message Felix about this lesson</label>
        <input id={`felix-message-${question.id}`} className="ed-input text-black" value={chatText}
          onChange={(event) => setChatText(event.target.value)} maxLength={300}
          placeholder="Type a message to Felix…" disabled={loading} />
        <button type="submit" className="ed-btn ed-btn-bolt" disabled={loading || !chatText.trim()}>Send</button>
      </form>
      {error && <p className="ed-error text-sm" role="alert">{error}</p>}
      {!profilesLoading && !activeProfile && (
        <p className="text-sm text-ink-soft">Select a child profile to start Felix.</p>
      )}
    </div>
  );
}
