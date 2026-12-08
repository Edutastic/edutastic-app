import type { ReactNode } from "react";
import ChildProfileGate from "../../components/Shared/ChildProfileGate";

export default function SubjectsLayout({ children }: { children: ReactNode }) {
  return <ChildProfileGate>{children}</ChildProfileGate>;
}
