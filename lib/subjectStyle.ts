// A small icon and colour for each subject, so the lists are easier to scan.
const ICONS: Record<string, string> = {
  'os-hardware': '🖥️', 'word-ppt': '📝', spreadsheets: '📊', mysql: '🗄️', networking: '🌐', 'html-css': '🎨',
  javascript: '⚡', ecommerce: '🛒', 'cloud-sdlc': '☁️', 'cyber-security': '🔒', 'ai-tools': '🤖', python: '🐍',
  'computer-hardware': '🔧', 'basic-computer': '💻', 'general-knowledge': '🌍', reasoning: '🧩', 'maths-science': '🧮',
};
const HUES = [215, 160, 28, 275, 340, 190, 95, 250];

export function subjectStyle(slug: string): { icon: string; hue: number } {
  let h = 0;
  for (const c of slug) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return { icon: ICONS[slug] ?? '📘', hue: HUES[h % HUES.length] };
}
