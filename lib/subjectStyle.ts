// A small icon and colour for each subject, so the lists are easier to scan.
const ICONS: Record<string, string> = {
  'os-hardware': 'monitor', 'word-ppt': 'pencil', spreadsheets: 'chart', mysql: 'database', networking: 'globe', 'html-css': 'palette',
  javascript: 'bolt', ecommerce: 'cart', 'cloud-sdlc': 'cloud', 'cyber-security': 'lock', 'ai-tools': 'bot', python: 'code',
  'computer-hardware': 'wrench', 'basic-computer': 'laptop', 'general-knowledge': 'compass', reasoning: 'puzzle', 'maths-science': 'calculator',
};
const HUES = [215, 160, 28, 275, 340, 190, 95, 250];

export function subjectStyle(slug: string): { icon: string; hue: number } {
  let h = 0;
  for (const c of slug) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return { icon: ICONS[slug] ?? 'book', hue: HUES[h % HUES.length] };
}
