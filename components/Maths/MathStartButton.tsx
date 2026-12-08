"use client";

import Button from "../ui/Button";
import { useChildProfiles } from "../Shared/ChildProfileContext";
import { ageGroups } from "../../lib/sampleData";

/*
  The age group is chosen when the child profile is created, so the math page
  no longer asks for it. This button sends the active child straight to the
  topics for their own age group.
*/
export default function MathStartButton({ availableAgeGroups }: { availableAgeGroups: string[] }) {
  const { activeProfile, profilesLoading } = useChildProfiles();

  if (profilesLoading || !activeProfile) {
    return <p role="status" className="font-semibold text-white/85">Loading your adventure…</p>;
  }

  const group = ageGroups.find((g) => g.value === activeProfile.ageGroupKey);

  if (!availableAgeGroups.includes(activeProfile.ageGroupKey)) {
    return (
      <p className="font-semibold text-white/85">
        Math for {group?.label ?? "this age group"} is coming soon!
      </p>
    );
  }

  return (
    <Button href={`/subjects/math/${activeProfile.ageGroupKey}`} variant="sun" size="lg">
      {activeProfile.avatar} Start learning, {activeProfile.nickname} →
    </Button>
  );
}
