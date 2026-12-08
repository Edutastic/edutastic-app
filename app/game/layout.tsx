import type { ReactNode } from "react";
import ChildProfileGate from "../../components/Shared/ChildProfileGate";

export default function GameLayout({ children }: { children: ReactNode }) {
  return <ChildProfileGate>{children}</ChildProfileGate>;
}
