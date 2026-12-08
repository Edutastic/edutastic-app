import NumberTrainPlayer from "@/components/Game/NumberTrainPlayer";
import Button from "@/components/ui/Button";

export const metadata = { title: "Number Train – Edutastic" };

export default function GamePage() {
  return (
    <main className="ed-container ed-page space-y-4">
      <header className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <Button href="/subjects/math/4-5" variant="ghost" size="sm">← Enchanted Kingdom</Button>
        <h1 className="text-3xl font-bold sm:text-4xl">Number Train</h1>
      </header>
      <NumberTrainPlayer />
      <a href="/games/number-train/godot-license.txt" className="text-xs text-ink-soft underline">Game engine credits</a>
    </main>
  );
}
