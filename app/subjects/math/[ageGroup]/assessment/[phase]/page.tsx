import { notFound } from "next/navigation";
import MathAssessment from "../../../../../../components/Maths/MathAssessment";
import { assessmentQuestions } from "../../../../../../lib/curriculum/lessonModules";

export const instant = false;

export default async function AssessmentPage({ params }: {
  params: Promise<{ ageGroup: string; phase: string }>;
}) {
  const { ageGroup, phase } = await params;
  if (ageGroup !== "4-5" || (phase !== "baseline" && phase !== "final")) notFound();

  return (
    <MathAssessment
      key={phase}
      title={phase === "baseline" ? "Before you start" : "Final adventure check"}
      questions={assessmentQuestions[phase]}
      backHref="/subjects/math/4-5"
    />
  );
}
