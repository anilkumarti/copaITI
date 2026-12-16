// Marks out of 100 that each topic is likely to carry. The subject totals are the ones the full mock uses
// (start_full_mock in the database; a test checks that they agree). Inside a subject, the split follows how often
// each topic was asked in the three COPA papers of 2024. It is a guide, not a forecast.
export const TOPIC_MARKS: Record<string, Record<string, number>> = {
  'os-hardware': { windows: 5, linux: 3.5, dos: 1.5, hardware: 0.5, powershell: 0.5 },
  'computer-hardware': {
    'data-representation-logic-gates': 1.5, fundamentals: 1, cpu: 0.6, 'bios-uefi-cmos-post': 0.6, 'storage-devices': 0.5, memory: 0.4, 'power-smps-ups': 0.4,
    motherboard: 0.3, 'ports-connectors': 0.3, 'output-devices': 0.3, 'input-devices': 0.2, 'pc-assembly': 0.2, troubleshooting: 0.2,
    'network-hardware': 0.1, 'laptops-mobile': 0.1, 'preventive-maintenance': 0.1, 'safety-first-aid-ewaste': 0.1, 'tools-lab-equipment': 0.1,
  },
  networking: { devices: 5, 'osi-tcpip': 3.5, internet: 3.5 },
  'word-ppt': { word: 7.5, presentations: 3.5 },
  spreadsheets: { 'basic-formulas': 6, advanced: 1.8, 'power-query': 0.2 },
  'cyber-security': { security: 7, 'it-act': 1 },
  'html-css': { html: 2.7, css: 1.3 },
  mysql: { 'ddl-dml': 2.5, queries: 1.5 },
  javascript: { basics: 2.5, dom: 0.5 },
  python: { basics: 1, 'control-flow': 1 },
  java: { basics: 0.5, oop: 0.5 },
  'cloud-sdlc': { cloud: 1, sdlc: 1 },
  ecommerce: { basics: 2 },
  'ai-tools': { basics: 0 }, // not in the exam syllabus
  'general-knowledge': { india: 4.5, 'mp-history': 1.5 },
  'basic-computer': { fundamentals: 4, 'networks-web': 2 },
  reasoning: { series: 4, logic: 2 },
  'maths-science': { arithmetic: 4, science: 3 },
};

export const topicMarks = (subject: string, topic: string) => TOPIC_MARKS[subject]?.[topic] ?? 0;
export const subjectMarks = (subject: string) => Math.round(Object.values(TOPIC_MARKS[subject] ?? {}).reduce((a, b) => a + b, 0) * 10) / 10;

export const isOptional = (subject: string) => subject === 'ai-tools';

export function marksLabel(marks: number): string {
  if (marks <= 0) return 'Not in the syllabus';
  if (marks < 1) return 'Under 1 mark';
  const n = Math.round(marks);
  return `About ${n} ${n === 1 ? 'mark' : 'marks'}`;
}
