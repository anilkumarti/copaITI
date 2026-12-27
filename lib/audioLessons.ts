// Audio lessons. The files stay in Google Drive (shared as "Anyone with the link can view") and play in Drive's own
// player. To add a lesson, add a line here: nothing else needs to change. No imports, so tests can load it directly.

export type AudioLesson = {
  id: string;          // the Drive file id
  part: number;
  title: string;
  covers: string;
  subject: string;     // subject slug
  topic: string | null; // topic slug, or null for a lesson that belongs to the whole subject
  place: 'start' | 'topic' | 'end'; // first in the subject, under its topic, or last in the subject
};

export const AUDIO_LESSONS: AudioLesson[] = [
  { id: '1FfsCINHCpM_9qpvTnmY44ZFWBTr_ayTQ', part: 1, title: 'Networking basics', covers: 'Basics, network types and topologies', subject: 'networking', topic: null, place: 'start' },
  { id: '1jvP4EyQjgJ0cQmHrRdg91ml-fVsdhfYx', part: 2, title: 'Devices, media and cables', covers: 'Network devices, transmission media and cables', subject: 'networking', topic: 'devices', place: 'topic' },
  { id: '1THkTeaP3KizAxahNURcAddInVK0tYc7f', part: 3, title: 'Ethernet and IP addressing', covers: 'Ethernet, MAC, IP addressing and subnetting', subject: 'networking', topic: 'osi-tcpip', place: 'topic' },
  { id: '1hbrAWsFVIhvaI-EBKg9wcEEibjDHE8OP', part: 4, title: 'OSI, TCP/IP and ports', covers: 'OSI and TCP/IP models, protocols and ports', subject: 'networking', topic: 'osi-tcpip', place: 'topic' },
  { id: '1lsdfuGHzd1etMNgpobK-U4gHSY16rGpY', part: 5, title: 'Internet services', covers: 'Internet, Web, e-mail, DNS, DHCP and routing', subject: 'networking', topic: 'internet', place: 'topic' },
  { id: '1rTvdXORxEKArC-d5BMEcWZMVs4rcPH-G', part: 6, title: 'Wi-Fi, security and commands', covers: 'Wi-Fi, network security and network commands', subject: 'networking', topic: null, place: 'end' },
  { id: '1dazwWexTSL6iEqCeC3IQUtoGmstCSRaG', part: 7, title: 'Revision and quiz', covers: 'Revision of all parts, with a quiz', subject: 'networking', topic: null, place: 'end' },
];

/** How many parts the subject's series has, for "Part 3 of 7". */
export const partsIn = (subject: string) => AUDIO_LESSONS.filter((l) => l.subject === subject).length;

const byPart = (a: AudioLesson, b: AudioLesson) => a.part - b.part;
/** The lessons for one topic, in order. */
export const lessonsForTopic = (subject: string, topic: string) => AUDIO_LESSONS.filter((l) => l.subject === subject && l.place === 'topic' && l.topic === topic).sort(byPart);
/** The lessons shown first or last in a subject, in order. */
export const lessonsAt = (subject: string, place: 'start' | 'end') => AUDIO_LESSONS.filter((l) => l.subject === subject && l.place === place).sort(byPart);
/** Every lesson of a subject, in order. */
export const lessonsInSubject = (subject: string) => AUDIO_LESSONS.filter((l) => l.subject === subject).sort(byPart);

export const previewUrl = (id: string) => `https://drive.google.com/file/d/${encodeURIComponent(id)}/preview`;
export const driveUrl = (id: string) => `https://drive.google.com/file/d/${encodeURIComponent(id)}/view`;
