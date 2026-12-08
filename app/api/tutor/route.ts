import { headers } from "next/headers";
import { auth } from "../../../lib/auth";
import { prisma } from "../../../lib/prisma";

const TUTOR_URL = process.env.TUTOR_URL ?? "http://tutor:8000";

const EVENTS = [
  "session_start",
  "diagnostic_start",
  "answer_submitted",
  "hint_requested",
  "lesson_end",
  "off_topic_question",
  "return_after_break",
  "child_message",
] as const;
const CONFIDENCE = ["sure", "not_sure", "guessing", "none"] as const;

function tutorName(nickname: string): string {
  const trimmed = nickname.trim().slice(0, 30);
  return /^[\p{L}][\p{L} '-]*$/u.test(trimmed) ? trimmed : "friend";
}

function ageProfile(value: unknown, fallback: string): string {
  const allowed = ["4-5", "6-8", "9-10", "11-12"];
  return typeof value === "string" && allowed.includes(value) ? value : fallback;
}

function text(value: unknown, max: number): string {
  return typeof value === "string" ? value.slice(0, max) : "";
}

function whole(value: unknown, min: number, max: number, fallback: number): number {
  return typeof value === "number" && Number.isInteger(value) && value >= min && value <= max ? value : fallback;
}

export async function POST(request: Request) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return Response.json({ message: "Authentication required." }, { status: 401 });
  }

  const parentAccount = await prisma.parentAccount.findUnique({
    where: { authUserId: session.user.id },
    select: { id: true },
  });
  if (!parentAccount) {
    return Response.json({ message: "Parent account not found." }, { status: 403 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return Response.json({ message: "Invalid JSON." }, { status: 400 });
  }

  const event = EVENTS.find((e) => e === body.event);
  if (!event || typeof body.childProfileId !== "string") {
    return Response.json({ message: "event and childProfileId are required." }, { status: 400 });
  }

  const child = await prisma.childProfile.findFirst({
    where: { id: body.childProfileId, parentId: parentAccount.id },
    select: { id: true, nickname: true, ageGroupKey: true },
  });
  if (!child) {
    return Response.json({ message: "Child profile not found." }, { status: 404 });
  }

  const tutorRequest = {
    child_first_name: tutorName(child.nickname),
    child_id: child.id,
    event,
    math_topic: text(body.mathTopic, 80),
    age_profile: ageProfile(body.ageGroup, child.ageGroupKey),
    exercise: text(body.exercise, 200),
    child_answer: text(body.childAnswer, 100),
    is_correct: typeof body.isCorrect === "boolean" ? body.isCorrect : null,
    attempt_number: whole(body.attemptNumber, 1, 99, 1),
    hints_used: whole(body.hintsUsed, 0, 2, 0),
    confidence: CONFIDENCE.find((c) => c === body.confidence) ?? "none",
    hint_text: text(body.hintText, 300),
    success_text: text(body.successText, 300),
    correct_answer: text(body.correctAnswer, 100),
    child_message: text(body.childMessage, 300),
  };

  try {
    const reply = await fetch(`${TUTOR_URL}/tutor/respond`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(tutorRequest),
      signal: AbortSignal.timeout(60_000),
    });

    if (!reply.ok) {
      const detail = await reply.text();
      console.error("Tutor service rejected the request:", reply.status, detail);
      return Response.json({ message: "The tutor could not answer." }, { status: 502 });
    }
    return Response.json(await reply.json());
  } catch (error) {
    console.error("Tutor service request failed:", error);
    return Response.json({ message: "Felix could not reach Ollama. Check the tutor service and Ollama model." }, { status: 502 });
  }
}
