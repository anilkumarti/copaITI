import Link from 'next/link';
import SeeIt from '@/components/SeeIt';
import { notFound } from 'next/navigation';
import { startMistakesAttempt, startPastQuestions, startTopicQuiz } from '@/app/actions';
import { TopicQuickSetButton } from '@/components/QuickSet';
import CopyPrompt from '@/components/CopyPrompt';
import LangSwitch from '@/components/LangSwitch';
import ReadAloud from '@/components/ReadAloud';
import DriveAudio from '@/components/DriveAudio';
import { lessonsForTopic } from '@/lib/audioLessons';
import SubmitButton from '@/components/SubmitButton';
import { weightOf } from '@/lib/examWeights';
import WeightBadge from '@/components/WeightBadge';
import { asLang, biText } from '@/lib/lang';
import { NoteBody, NoteToc, noteSpeech } from '@/lib/noteMarkdown';
import { peekSetFor } from '@/lib/visulator/peek';
import { loadTopic, topicPrompt, type NoteRow } from '@/lib/notes';
import { FEW, getTopics, pctOf, progressText, progressTone } from '@/lib/overview';
import { getProfile, requireUser } from '@/lib/session';
import { createClient } from '@/lib/supabase/server';
import { shortTitle } from '@/lib/titles';
import NoteCard from '../../notes/NoteCard';
import AskNote from './AskNote';
import VisualLink from '@/components/VisualLink';
import { tipsFor } from '@/lib/simpleTips';

const UUID = /^[0-9a-f-]{36}$/i;

export async function generateMetadata(props: { params: Promise<{ topicId: string }> }) {
  const { topicId } = await props.params;
  const t = UUID.test(topicId) ? (await getTopics()).find((x) => x.topic_id === topicId) : null;
  return { title: t?.name_en ?? 'Topic' };
}

type Note = { id: string; title: string; body: string; title_hi: string | null; body_hi: string | null; hi_status: string };

// Everything for one topic: its note, cards, quiz, past questions and the student's progress.
export default async function TopicPage(props: { params: Promise<{ topicId: string }>; searchParams: Promise<{ error?: string }> }) {
  const [{ topicId }, { error }] = await Promise.all([props.params, props.searchParams]);
  const user = await requireUser();
  const topics = await getTopics();
  const at = topics.findIndex((t) => t.topic_id === topicId);
  if (at < 0) notFound();
  const t = topics[at];
  const next = topics.slice(at + 1).find((x) => x.subject_id === t.subject_id);

  const supabase = createClient();
  const [noteRes, listRes, pastRes, mistakeRes, paperRes, profile, info, tipRes] = await Promise.all([
    t.note_id ? supabase.from('notes').select('id, title, body, title_hi, body_hi, hi_status').eq('id', t.note_id).maybeSingle() : null,
    supabase.rpc('list_notes', { p_topic: topicId, p_limit: 50 }),
    supabase.rpc('past_question_counts'),
    supabase.from('review_items').select('item_id').eq('kind', 'question').eq('reason', 'wrong').eq('topic_id', topicId).lt('step', 2).not('due_on', 'is', null),
    supabase.from('papers').select('id, title, question_count').eq('topic_id', topicId).eq('status', 'published').order('created_at'),
    getProfile(),
    loadTopic(supabase, topicId),
    // Asked on its own, so a missing column (before its migration runs) only means "tips on".
    supabase.from('profiles').select('simple_tips').eq('id', user.id).maybeSingle(),
  ]);
  const audio = lessonsForTopic(t.subject_slug, t.topic_slug);
  const note = noteRes?.data as Note | null | undefined;
  const others = ((listRes.data ?? []) as NoteRow[]).filter((n) => n.id !== t.note_id);
  const past = ((pastRes.data ?? []) as { topic_id: string; n: number }[]).filter((p) => p.topic_id === topicId).reduce((a, p) => a + p.n, 0);
  const mistakes = mistakeRes.data?.length ?? 0;
  const papers = (paperRes.data ?? []) as { id: string; title: string; question_count: number }[];
  const prompt = info ? await topicPrompt(supabase, info, user.id) : null;

  const language = asLang(profile?.language);
  const hindi = note?.hi_status === 'approved' && note.body_hi ? note.body_hi : null;
  const body = language !== 'en' && hindi ? hindi : note?.body ?? '';
  // "In simple words" cards match the English headings, so they show with the English note only.
  const tipMap = body !== hindi && (tipRes.data as { simple_tips?: boolean } | null)?.simple_tips !== false ? tipsFor(t.subject_slug, t.topic_slug) : undefined;

  return (
    <>
      <div className="page-head">
        <div>
          <div className="crumbs"><Link href="/learn">Learn</Link> › <Link href={`/practice/${t.subject_id}`}>{biText(t.subject_en, t.subject_hi, language)}</Link></div>
          <h1>{biText(t.name_en, t.name_hi, language)}</h1>
          <div className="tp-weight" aria-label="Expected share of the exam">
            <span className="tp-w"><small>This topic</small><WeightBadge w={weightOf(t.subject_slug, t.topic_slug)} info /></span>
            <span className="tp-w"><small>{biText(t.subject_en, t.subject_hi, language)}</small><WeightBadge w={weightOf(t.subject_slug)} info /></span>
          </div>
        </div>
      </div>
      <VisualLink topic={t.name_en} banner />
      {audio.length > 0 && (
        <section className="da-group" aria-label="Audio lessons for this topic">
          {audio.map((l) => <DriveAudio key={l.id} lesson={l} />)}
        </section>
      )}
      {error && <div className="notice error" role="alert">{error}</div>}

      <div className="card topic-card">
        <div className="topic-progress">
          <b>{progressText(t)}</b>
          {t.attempted >= FEW && <span className={`bar ${progressTone(t)}`} aria-hidden="true"><span style={{ width: `${pctOf(t.correct, t.attempted)}%` }} /></span>}
        </div>
        <div className="topic-actions">
          {t.available > 0 && <form action={startTopicQuiz}><input type="hidden" name="topic" value={topicId} /><SubmitButton className="btn" pendingText="Starting…">Quiz: {Math.min(10, t.available)} questions</SubmitButton></form>}
          {t.available > 0 && <TopicQuickSetButton topicId={topicId} />}
          {t.cards > 0 && <Link href={`/flashcards/${topicId}`} className="btn secondary">{t.cards} flashcards</Link>}
          {past > 0 && <form action={startPastQuestions}><input type="hidden" name="topic" value={topicId} /><SubmitButton className="btn secondary" pendingText="Starting…">Past-paper questions ({past})</SubmitButton></form>}
          {mistakes > 0 && <form action={startMistakesAttempt}><input type="hidden" name="topic" value={topicId} /><SubmitButton className="btn secondary" pendingText="Starting…">Fix {mistakes} {mistakes === 1 ? 'mistake' : 'mistakes'}</SubmitButton></form>}
        </div>
        {t.available > 0 && <p className="muted topic-hint" style={{ margin: 0 }}>The quiz gets harder as you improve. 80% right moves you up a level.</p>}
      </div>

      {note ? (
        <>
          {hindi && <div style={{ margin: '0 0 12px' }}><LangSwitch value={language} userId={user.id} /></div>}
          <ReadAloud segments={noteSpeech(body)} containerId="note-reader" title="Listen to this note" resumeKey={`note-${note.id}`} />
          <NoteToc text={body} />
          <div className="card" id="note-reader" lang={body === hindi ? 'hi' : undefined}><NoteBody text={body} reader explore={{ topic: t.name_en, subject: t.subject_en }} peek={body !== hindi ? peekSetFor(t.subject_slug, t.topic_slug) : undefined} tips={tipMap && { map: tipMap, hindiFirst: language === 'hi' }} /></div>
          {/* The note is many screens long; the quiz is also offered where reading ends, not only at the top. */}
          {t.available > 0 && (
            <div className="note-end">
              <span><b>Done reading?</b> Check what stuck.</span>
              <form action={startTopicQuiz}><input type="hidden" name="topic" value={topicId} /><SubmitButton className="btn" pendingText="Starting…">Quiz: {Math.min(10, t.available)} questions</SubmitButton></form>
            </div>
          )}
          <SeeIt text={note.body ?? ''} max={8} order="most" label="See these in real photos" />
          <AskNote noteId={note.id} guest={user.guest} />
          <p><Link href={`/notes/${note.id}`}>Report a mistake in this note</Link></p>
        </>
      ) : <div className="card empty">There are no notes for this topic yet.</div>}

      {papers.length > 0 && (
        <div className="card">
          <div className="card-head"><h2>Longer papers on this topic</h2></div>
          <div className="mini-list">{papers.map((p) => <div className="mini-row" key={p.id}><Link href={`/practice/paper/${p.id}`}><b>{shortTitle(p.title)}</b><small>{p.question_count} questions, by level</small></Link></div>)}</div>
        </div>
      )}

      {next && <Link href={`/learn/${next.topic_id}`} className="card next-link"><span className="muted">Next topic</span><b>{biText(next.name_en, next.name_hi, language)} →</b></Link>}

      <details className="plain-fold">
        <summary>Other notes{others.length > 0 ? ` (${others.length})` : ''} and writing your own</summary>
        {others.length > 0 && <div className="note-grid">{others.map((n) => <NoteCard key={n.id} n={n} />)}</div>}
        <p>{user.guest ? <Link href="/signup">Sign up to write notes</Link> : <Link href={`/notes/new?topic=${topicId}`} className="btn secondary">Write a note</Link>}</p>
        {prompt && (
          <>
            <p className="muted">You can also ask an AI app for notes. This prompt is written for {t.name_en} and includes your weak points. Check what it gives you against the note above.</p>
            <CopyPrompt prompt={prompt} />
          </>
        )}
      </details>
    </>
  );
}
