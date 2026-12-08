import Button from "../../../components/ui/Button";
import Decor from "../../../components/ui/Decor";
import MathStartButton from "../../../components/Maths/MathStartButton";
import { curriculum } from "../../../lib/curriculum/data";

export default function MathPage() {
  const availableAgeGroups = Object.keys(curriculum);

  return (
    <main className="ed-container ed-page space-y-10">
      <section className="ed-hero ed-hero-math px-6 py-10 sm:px-10">
        <Decor symbols={["➕", "➖", "✖️", "➗", "π", "🔷"]} />
        <div className="grid items-center gap-6 md:grid-cols-[1.5fr_1fr]">
          <div className="space-y-4"><span className="ed-chip">🔢 Subject</span><h1 className="text-4xl font-bold sm:text-6xl">Math <span className="text-sun-400">Adventure!</span></h1><p className="max-w-lg text-lg text-white/90">Play, puzzle and power up your number skills. Every level earns you shiny stars!</p><div className="flex flex-wrap items-center gap-3"><MathStartButton availableAgeGroups={availableAgeGroups} /><Button href="/game" variant="ghost" size="lg">▶ Play Number Train</Button></div></div>
          <div className="hidden justify-center md:flex" aria-hidden="true"><div className="grid grid-cols-2 gap-4 text-6xl"><span className="ed-float grid h-24 w-24 place-items-center rounded-3xl bg-white/20">➕</span><span className="ed-float-slow grid h-24 w-24 place-items-center rounded-3xl bg-white/20">✖️</span><span className="ed-float-slow grid h-24 w-24 place-items-center rounded-3xl bg-white/20">➗</span><span className="ed-float grid h-24 w-24 place-items-center rounded-3xl bg-white/20">➖</span></div></div>
        </div>
      </section>
    </main>
  );
}
