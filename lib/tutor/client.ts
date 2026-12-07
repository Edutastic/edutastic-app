import type { TutorClientRequest, TutorReply } from "./types";

/** Calls the app's own /api/tutor route. Throws if the tutor cannot answer, so the page can show its own text instead. */
export async function askTutor(request: TutorClientRequest): Promise<TutorReply> {
  const response = await fetch("/api/tutor", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    throw new Error(`Tutor unavailable (${response.status})`);
  }

  return (await response.json()) as TutorReply;
}
