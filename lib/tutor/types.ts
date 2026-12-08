export type TutorEvent =
  | "session_start"
  | "diagnostic_start"
  | "answer_submitted"
  | "hint_requested"
  | "lesson_end"
  | "off_topic_question"
  | "return_after_break"
  | "child_message";

export type TutorConfidence = "sure" | "not_sure" | "guessing" | "none";

/** The child identity is resolved server-side from the authenticated parent profile. */
export type TutorClientRequest = {
  childProfileId: string;
  event: TutorEvent;
  mathTopic?: string;
  ageGroup?: string;
  exercise?: string;
  childAnswer?: string;
  isCorrect?: boolean;
  attemptNumber?: number;
  hintsUsed?: number;
  confidence?: TutorConfidence;
  hintText?: string;
  successText?: string;
  correctAnswer?: string;
  childMessage?: string;
};

export type TutorExpression = "wave" | "think" | "cheer" | "encourage" | "calm";

export type TutorReply = {
  message: string;
  message_type: string;
  hint_level: number;
  show_hint_button: boolean;
  expression: TutorExpression;
  read_aloud: boolean;
  next_step: "stay" | "next_exercise" | "easier_exercise" | "refresh_topic" | "end_lesson";
  progress_note: string;
  mastery_state: "new" | "practising" | "understood" | "mastered" | null;
  mastery_probability: number | null;
};
