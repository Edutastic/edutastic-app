import { headers } from "next/headers";
import { auth } from "../../../lib/auth";
import { prisma } from "../../../lib/prisma";

// Address of the Python tutor service (tutor-service/). Add TUTOR_URL to .env if it runs elsewhere.
const TUTOR_URL = process.env.TUTOR_URL ?? "http://localhost:8000";

const EVENTS = [
  "session_start",
  "diagnostic_start",
  "answer_submitted",
  "hint_requested",
  "lesson_end",
  "off_topic_question",
  "return_after_break",
] as const;
const CONFIDENCE = ["sure", "not_sure", "guessing", "none"] as const;

// The tutor only accepts letters, spaces, hyphens and apostrophes in a name.
// A nickname with digits or symbols falls back to a neutral word.
function tutorName(nickname: string): string {
  const trimmed = nickname.trim().slice(0, 30);
  return /^[\p{L}][\p{L} '-]*$/u.test(trimmed) ? trimmed : "friend";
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

  // The child must belong to the logged-in parent.
  const child = await prisma.childProfile.findFirst({
    where: { id: body.childProfileId, parentId: parentAccount.id },
    select: { id: true, nickname: true, ageGroupKey: true },
  });
  if (!child) {
    return Response.json({ message: "Child profile not found." }, { status: 404 });
  }

  const tutorRequest = {
    child_first_name: tutorName(child.nickname),
    age_profile: child.ageGroupKey,
    child_id: child.id,
    event,
    math_topic: text(body.mathTopic, 80),
    exercise: text(body.exercise, 200),
    child_answer: text(body.childAnswer, 100),
    is_correct: typeof body.isCorrect === "boolean" ? body.isCorrect : null,
    attempt_number: whole(body.attemptNumber, 1, 99, 1),
    hints_used: whole(body.hintsUsed, 0, 2, 0),
    confidence: CONFIDENCE.find((c) => c === body.confidence) ?? "none",
  };

  try {
    const reply = await fetch(`${TUTOR_URL}/tutor/respond`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(tutorRequest),
      signal: AbortSignal.timeout(20_000),
    });

    if (!reply.ok) {
      return Response.json({ message: "The tutor could not answer." }, { status: 502 });
    }
    return Response.json(await reply.json());
  } catch {
    return Response.json({ message: "The tutor service is not reachable." }, { status: 502 });
  }
}
