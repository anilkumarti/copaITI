// 60-second speed drills built from the cheat sheet (lib/cheatsheet.ts). No imports, so the tests can run it directly.
// Each fact is asked both ways ("what does dir do?" and "which command lists files?"); ports also by number.

export type SpeedGroup = { id: string; title: string; items: { cmd: string; what: string }[] };
export type SpeedQ = { prompt: string; options: string[]; correct: number; topic: string };
type Shuffle = <T>(list: T[]) => T[];

export const SPEED_SETS: { id: string; label: string; groups: string[] }[] = [
  { id: 'mixed', label: 'Mixed', groups: ['dos', 'linux', 'keys', 'ports', 'numbers', 'sql', 'html', 'excel', 'python'] },
  { id: 'dos', label: 'DOS', groups: ['dos'] },
  { id: 'linux', label: 'Linux', groups: ['linux'] },
  { id: 'keys', label: 'Shortcuts', groups: ['keys'] },
  { id: 'ports', label: 'Ports', groups: ['ports'] },
  { id: 'numbers', label: 'Number systems', groups: ['numbers'] },
  { id: 'sql', label: 'SQL', groups: ['sql'] },
  { id: 'html', label: 'HTML', groups: ['html'] },
  { id: 'excel', label: 'Excel', groups: ['excel'] },
  { id: 'python', label: 'Python', groups: ['python'] },
];

const PORT = /^([A-Za-z0-9]+): (\d+)$/;

/** Up to 3 wrong options from the same group: unique, and never equal to the right one. */
function wrongs(right: string, pool: string[], mix: Shuffle): string[] {
  const seen = new Set([right.toLowerCase()]);
  const out: string[] = [];
  for (const p of mix(pool)) {
    const k = p.toLowerCase();
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(p);
    if (out.length === 3) break;
  }
  return out;
}

function ask(prompt: string, right: string, pool: string[], topic: string, mix: Shuffle): SpeedQ | null {
  const w = wrongs(right, pool, mix);
  if (w.length < 3) return null;
  const options = mix([right, ...w]);
  return { prompt, options, correct: options.indexOf(right), topic };
}

/** Every question for the chosen set, shuffled. Long enough that nobody runs out in 60 seconds. */
export function speedQuiz(all: SpeedGroup[], setId: string, mix: Shuffle): SpeedQ[] {
  const set = SPEED_SETS.find((s) => s.id === setId) ?? SPEED_SETS[0];
  const out: SpeedQ[] = [];
  for (const g of all.filter((x) => set.groups.includes(x.id))) {
    const ports = g.items.map((i) => PORT.exec(i.cmd)).filter((m): m is RegExpExecArray => !!m);
    const cmds = g.items.map((i) => i.cmd);
    const whats = g.items.map((i) => i.what);
    for (const it of g.items) {
      const pm = PORT.exec(it.cmd);
      if (pm) {
        const [, name, num] = pm;
        const q1 = ask(`Which port does ${name} use?`, num, ports.map((m) => m[2]), g.title, mix);
        const q2 = ask(`Port ${num} is used by…`, name, ports.map((m) => m[1]), g.title, mix);
        if (q1) out.push(q1);
        if (q2) out.push(q2);
        continue;
      }
      const portLike = (s: string) => PORT.test(s);
      const q1 = ask(`“${it.cmd}” means…`, it.what, whats, g.title, mix);
      const q2 = ask(`Which one: ${it.what.charAt(0).toLowerCase()}${it.what.slice(1)}?`, it.cmd, cmds.filter((c) => !portLike(c)), g.title, mix);
      if (q1) out.push(q1);
      if (q2) out.push(q2);
    }
  }
  return mix(out);
}
