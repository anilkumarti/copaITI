'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Icon from '@/components/Icon';
import { hasDevanagari, isGoodVoice, prepareForSpeech, splitChunks, voiceScore } from '@/lib/speech';

// Read Aloud with the browser's own speech engine (window.speechSynthesis). Free, nothing is sent anywhere.
// segments: the text of each section. labels: a name for each (shown while reading).
// containerId: an element whose children carry data-ra="n" (section n) so the active one is highlighted and scrolled to;
// children with data-ra-play="n" start reading from that section when clicked.
type Status = 'idle' | 'playing' | 'paused';
// gaps: silence after each section in milliseconds, for "question, time to think, answer".
// resumeKey: remembers the section in this browser, so the next visit carries on from there.
type Props = { segments: string[]; labels?: string[]; containerId?: string; title?: string; sticky?: boolean; gaps?: number[]; resumeKey?: string };

const SPEEDS = [0.75, 1, 1.25, 1.5, 2];
const VOICE_KEY = 'copa:tts:voice';
const RATE_KEY = 'copa:tts:rate';
const OWNER_EVENT = 'copa:tts:start';

export default function ReadAloud({ segments, labels, containerId, title = 'Listen', sticky = true, gaps, resumeKey }: Props) {
  const id = useRef(`ra-${Math.random().toString(36).slice(2)}`).current;
  const [supported, setSupported] = useState<boolean | null>(null);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [voiceURI, setVoiceURI] = useState('');
  const [rate, setRate] = useState(1);
  const [status, setStatus] = useState<Status>('idle');
  const [seg, setSeg] = useState(-1);
  const [resumeAt, setResumeAt] = useState(0);

  // Everything the speaker needs is read through refs so callbacks always see the latest values.
  const chunks = useMemo(() => segments.flatMap((t, seg) => splitChunks(prepareForSpeech(t)).map((text) => ({ seg, text }))), [segments]);
  const segStart = useMemo(() => {
    const m = new Map<number, number>();
    chunks.forEach((c, i) => { if (!m.has(c.seg)) m.set(c.seg, i); });
    return m;
  }, [chunks]);
  const readable = useMemo(() => [...segStart.keys()].sort((a, b) => a - b), [segStart]);
  const chunksRef = useRef(chunks);
  const voicesRef = useRef(voices);
  const voiceRef = useRef(voiceURI);
  const rateRef = useRef(rate);
  const statusRef = useRef<Status>('idle');
  const posRef = useRef(0);
  const genRef = useRef(0);
  chunksRef.current = chunks;
  voicesRef.current = voices;
  voiceRef.current = voiceURI;
  rateRef.current = rate;
  const gapsRef = useRef(gaps);
  gapsRef.current = gaps;
  const remember = useCallback((n: number) => {
    if (!resumeKey) return;
    setResumeAt(n);
    try { if (n > 0) window.localStorage.setItem(`copa:tts:at:${resumeKey}`, String(n)); else window.localStorage.removeItem(`copa:tts:at:${resumeKey}`); } catch { /* ignore */ }
  }, [resumeKey]);
  useEffect(() => {
    if (!resumeKey) return;
    try { setResumeAt(Number(window.localStorage.getItem(`copa:tts:at:${resumeKey}`)) || 0); } catch { /* ignore */ }
  }, [resumeKey]);

  const setState = useCallback((s: Status) => {
    statusRef.current = s;
    setStatus(s);
  }, []);

  // Detect support and voices on the client only; browsers often load the voice list a moment later.
  useEffect(() => {
    const ok = typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
    setSupported(ok);
    if (!ok) return;
    const synth = window.speechSynthesis;
    const load = () => setVoices(synth.getVoices().filter((v) => /^(en|hi)/i.test(v.lang)).sort((a, b) => a.lang.slice(0, 2).localeCompare(b.lang.slice(0, 2)) || voiceScore(b) - voiceScore(a) || a.name.localeCompare(b.name)));
    load();
    synth.addEventListener('voiceschanged', load);
    try {
      setVoiceURI(window.localStorage.getItem(VOICE_KEY) ?? '');
      const r = Number(window.localStorage.getItem(RATE_KEY));
      if (SPEEDS.includes(r)) setRate(r);
    } catch { /* storage may be blocked */ }
    return () => synth.removeEventListener('voiceschanged', load);
  }, []);

  const halt = useCallback((to: Status) => {
    genRef.current++;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel();
    setState(to);
    if (to === 'idle') setSeg(-1);
  }, [setState]);

  // The voice for a piece of text: the chosen one if it speaks that language, else any voice that does.
  const voiceFor = useCallback((text: string) => {
    const lang = hasDevanagari(text) ? 'hi' : 'en';
    const list = voicesRef.current;
    const chosen = list.find((v) => v.voiceURI === voiceRef.current);
    if (chosen && chosen.lang.toLowerCase().startsWith(lang)) return { voice: chosen, lang: chosen.lang };
    // The most natural-sounding voice for that language (Indian accents slightly preferred).
    const same = list.filter((v) => v.lang.toLowerCase().startsWith(lang));
    const other = [...same].sort((a, b) => voiceScore(b) - voiceScore(a) || Number(b.default) - Number(a.default))[0];
    return { voice: other, lang: other?.lang ?? (lang === 'hi' ? 'hi-IN' : 'en-IN') };
  }, []);

  const speakFrom = useCallback((i: number) => {
    const synth = window.speechSynthesis;
    const list = chunksRef.current;
    const gen = ++genRef.current;
    synth.cancel();
    if (i >= list.length) { setState('idle'); setSeg(-1); remember(0); return; }
    posRef.current = i;
    const u = new SpeechSynthesisUtterance(list[i].text);
    const { voice, lang } = voiceFor(list[i].text);
    if (voice) u.voice = voice;
    u.lang = lang;
    u.rate = rateRef.current;
    // Events from an utterance we already replaced (pause, skip, speed change) are ignored by the generation check.
    // A short breath between sections (headings, paragraphs, list items) sounds more natural than running on.
    u.onend = () => {
      if (gen !== genRef.current) return;
      const gap = list[i + 1] && list[i + 1].seg !== list[i].seg ? gapsRef.current?.[list[i].seg] ?? 350 : 0;
      if (!gap) speakFrom(i + 1);
      else window.setTimeout(() => { if (gen === genRef.current) speakFrom(i + 1); }, gap);
    };
    u.onerror = (e) => { if (gen === genRef.current && e.error !== 'interrupted' && e.error !== 'canceled') halt('idle'); };
    setSeg(list[i].seg);
    remember(list[i].seg);
    setState('playing');
    synth.speak(u);
  }, [halt, remember, setState, voiceFor]);

  const startAt = useCallback((segment: number) => {
    const at = segStart.get(segment);
    if (at === undefined) return;
    // Only one reader at a time: tell any other player on the page to stop.
    window.dispatchEvent(new CustomEvent(OWNER_EVENT, { detail: id }));
    speakFrom(at);
  }, [id, segStart, speakFrom]);

  const play = () => {
    if (statusRef.current === 'paused') { window.dispatchEvent(new CustomEvent(OWNER_EVENT, { detail: id })); speakFrom(posRef.current); }
    else if (readable.length) startAt(resumeAt > 0 && segStart.has(resumeAt) ? resumeAt : readable[0]);
  };
  // Pause stops the engine and remembers the chunk, which behaves the same in every browser (native pause is unreliable on phones).
  const pause = () => halt('paused');
  const move = (dir: 1 | -1) => {
    const here = readable.indexOf(seg);
    const next = readable[Math.min(Math.max((here < 0 ? 0 : here + dir), 0), readable.length - 1)];
    if (next !== undefined) startAt(next);
  };

  // Another player started, the page is closing, or the text changed: stop speaking.
  useEffect(() => {
    const onOther = (e: Event) => { if ((e as CustomEvent).detail !== id && statusRef.current !== 'idle') halt('idle'); };
    const onHide = () => { if (statusRef.current !== 'idle') window.speechSynthesis.cancel(); };
    window.addEventListener(OWNER_EVENT, onOther);
    window.addEventListener('pagehide', onHide);
    return () => {
      window.removeEventListener(OWNER_EVENT, onOther);
      window.removeEventListener('pagehide', onHide);
      if (statusRef.current !== 'idle' && 'speechSynthesis' in window) { genRef.current++; window.speechSynthesis.cancel(); }
    };
  }, [halt, id]);
  useEffect(() => {
    if (statusRef.current !== 'idle') halt('idle');
    // Only when the text itself changes (another topic or note).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [segments]);

  // Highlight the section being read and keep it in view.
  useEffect(() => {
    if (!containerId) return;
    const box = document.getElementById(containerId);
    if (!box) return;
    box.querySelectorAll('.ra-active').forEach((el) => el.classList.remove('ra-active'));
    if (seg < 0 || status === 'idle') return;
    const el = box.querySelector<HTMLElement>(`[data-ra="${seg}"]`);
    if (!el) return;
    el.classList.add('ra-active');
    const r = el.getBoundingClientRect();
    if (status === 'playing' && (r.top < 120 || r.bottom > window.innerHeight - 90)) {
      el.scrollIntoView({ block: 'center', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }
    return () => el.classList.remove('ra-active');
  }, [containerId, seg, status]);

  // A listen button beside a section starts reading from that section.
  useEffect(() => {
    if (!containerId || !supported) return;
    const box = document.getElementById(containerId);
    if (!box) return;
    const onClick = (e: Event) => {
      const b = (e.target as HTMLElement).closest<HTMLElement>('[data-ra-play]');
      if (b && box.contains(b)) startAt(Number(b.dataset.raPlay));
    };
    box.addEventListener('click', onClick);
    return () => box.removeEventListener('click', onClick);
  }, [containerId, supported, startAt]);

  const changeRate = (r: number) => {
    setRate(r);
    rateRef.current = r;
    try { window.localStorage.setItem(RATE_KEY, String(r)); } catch { /* ignore */ }
    if (statusRef.current === 'playing') speakFrom(posRef.current);
  };
  const changeVoice = (uri: string) => {
    setVoiceURI(uri);
    voiceRef.current = uri;
    try { window.localStorage.setItem(VOICE_KEY, uri); } catch { /* ignore */ }
    if (statusRef.current === 'playing') speakFrom(posRef.current);
  };

  if (supported === null || readable.length === 0) return null;
  if (!supported) return <div className="muted ra-off">Read aloud is not available in this browser.</div>;

  const needsHindi = segments.some(hasDevanagari);
  const noHindiVoice = voices.length > 0 && !voices.some((v) => /^hi/i.test(v.lang));
  const active = status !== 'idle';
  const at = readable.indexOf(seg);
  const label = seg >= 0 ? labels?.[seg] : undefined;
  const text = status === 'playing' ? `Reading${label ? `: ${label}` : ''}${readable.length > 1 ? ` (${at + 1} of ${readable.length})` : ''}` : status === 'paused' ? 'Paused' : resumeAt > 0 && segStart.has(resumeAt) ? 'Carries on from where you stopped' : 'Read this aloud';

  return (
    <div className={`ra-bar${sticky ? ' sticky' : ''}`} role="group" aria-label="Read aloud">
      <button type="button" className="ra-main" onClick={status === 'playing' ? pause : play}>
        <Icon name={status === 'playing' ? 'pause' : status === 'paused' ? 'play' : 'speaker'} size={16} />
        <span>{status === 'playing' ? 'Pause' : status === 'paused' ? 'Resume' : title}</span>
      </button>
      {active && (
        <>
          {readable.length > 1 && <button type="button" className="ra-icon" onClick={() => move(-1)} aria-label="Previous section" disabled={at <= 0}><Icon name="skipback" size={16} /></button>}
          {readable.length > 1 && <button type="button" className="ra-icon" onClick={() => move(1)} aria-label="Next section" disabled={at >= readable.length - 1}><Icon name="skipfwd" size={16} /></button>}
          <button type="button" className="ra-icon" onClick={() => halt('idle')} aria-label="Stop"><Icon name="stop" size={16} /></button>
        </>
      )}
      {!active && resumeAt > 0 && segStart.has(resumeAt) && <button type="button" className="star-btn" onClick={() => startAt(readable[0])}>From the start</button>}
      <span className={`ra-status${!active && text === 'Read this aloud' ? ' idle' : ''}`} role="status" aria-live="polite" translate="no">{text}</span>
      <label className="ra-speed">
        <span className="sr-only">Speed</span>
        <select value={rate} onChange={(e) => changeRate(Number(e.target.value))} aria-label="Reading speed">
          {SPEEDS.map((s) => <option key={s} value={s}>{s}x</option>)}
        </select>
      </label>
      {voices.length > 0 && (
        <details className="ra-more">
          <summary>Voice</summary>
          <select value={voiceURI} onChange={(e) => changeVoice(e.target.value)} aria-label="Voice">
            <option value="">Automatic</option>
            {voices.map((v) => <option key={v.voiceURI} value={v.voiceURI}>{isGoodVoice(v) ? '★ ' : ''}{v.name} ({v.lang})</option>)}
          </select>
          <p className="muted ra-hint">★ marks the most natural voices on this device. {voices.some(isGoodVoice) ? '' : 'Only basic voices were found; installing a better one in your phone or computer settings (Text-to-speech) improves the sound.'}</p>
        </details>
      )}
      {needsHindi && noHindiVoice && <p className="muted ra-hint" style={{ flexBasis: '100%', margin: 0 }}>No Hindi voice found on this device, so Hindi text may be read poorly. Install one in Settings, under Language or Text-to-speech.</p>}
    </div>
  );
}
