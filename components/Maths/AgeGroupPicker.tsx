"use client";

import Link from "next/link";
import { useState } from "react";
import { ageGroups } from "../../lib/sampleData";

export default function AgeGroupPicker() {
  const [selected, setSelected] = useState("4-5");
  return (
    <div role="radiogroup" aria-label="Choose an age group" className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {ageGroups.map((group) => {
        const isSelected = selected === group.value;
        const content = <><div className="text-5xl">{group.emoji}</div><p className="mt-1 font-display text-xl font-semibold">{group.label}</p><p className={"text-sm " + (isSelected ? "text-grape-800" : "text-ink-soft")}>{group.blurb}</p>{isSelected && <span className="ed-chip ed-chip-mint mt-2">✓ Selected</span>}</>;
        const className = "rounded-3xl border-[3px] p-5 text-center transition-all hover:-translate-y-1 " + (isSelected ? "border-grape-600 bg-grape-100 text-grape-900 shadow-[0_6px_0_#6234e0]" : "border-line bg-surface shadow-[0_6px_0_var(--line)]");
        return <Link key={group.value} href={`/subjects/math/${encodeURIComponent(group.value)}`} role="radio" aria-checked={isSelected} onClick={() => setSelected(group.value)} className={className}>{content}</Link>;
      })}
    </div>
  );
}
