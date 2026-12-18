import { NextResponse, type NextRequest } from 'next/server';
import { ITEM_COLS, SOURCE_COLS, papersFor, questionOf, type Item, type Source } from '@/lib/qb';
import { CSV_COLUMNS, QB_FORMAT, effective, toCsv } from '@/lib/qbCore';
import { getProfile } from '@/lib/session';
import { createClient } from '@/lib/supabase/server';

// Admin only. ?source=<id>|all &format=csv|json &status=approved|all
// CSV opens in Excel and Google Sheets and comes back through "Import sheet". JSON is the app's copa-iti-questions/v1 format,
// approved questions only, with each question's source and categorisation in a "pyq" block.
export async function GET(req: NextRequest) {
  if ((await getProfile())?.role !== 'admin') return NextResponse.json({ error: 'admin only' }, { status: 403 });
  const p = req.nextUrl.searchParams;
  const format = p.get('format') === 'json' ? 'json' : 'csv';
  const source = p.get('source') ?? 'all';
  const onlyApproved = format === 'json' || p.get('status') === 'approved';
  const supabase = createClient();

  let sq = supabase.from('qb_sources').select(SOURCE_COLS).order('exam_date');
  if (source !== 'all') sq = sq.eq('id', source);
  const { data: srcs } = await sq;
  const sources = (srcs ?? []) as Source[];
  if (!sources.length) return NextResponse.json({ error: 'no papers' }, { status: 404 });
  let iq = supabase.from('qb_items').select(ITEM_COLS).in('source_id', sources.map((s) => s.id)).order('qno');
  if (onlyApproved) iq = iq.eq('status', 'approved');
  const [{ data: its }, files] = await Promise.all([iq, papersFor(sources)]);
  if (files.failed.length) return NextResponse.json({ error: `could not read: ${files.failed.join(', ')}` }, { status: 502 });
  const items = (its ?? []) as Item[];
  const sById = new Map(sources.map((s) => [s.id, s]));
  const stamp = new Date().toISOString().slice(0, 10);
  const name = source === 'all' ? 'all-papers' : sources[0].paper_id;

  if (format === 'csv') {
    const rows: unknown[][] = [[...CSV_COLUMNS]];
    for (const it of items) {
      const base = questionOf(files.map.get(it.source_id), it.qno);
      if (!base) continue;
      const q = effective(base, it.override);
      const opt = (k: string) => q.options.find((o) => o.key === k);
      rows.push([
        it.source_id, sById.get(it.source_id)?.paper_id, it.qno, it.official_id, it.status, it.subject, it.topic, it.importance, it.relevance,
        it.difficulty, it.qtype, q.stem_en, q.stem_hi, opt('A')?.en, opt('A')?.hi, opt('B')?.en, opt('B')?.hi, opt('C')?.en, opt('C')?.hi,
        opt('D')?.en, opt('D')?.hi, q.correct, it.answer_status, q.explanation_en, q.explanation_hi, it.admin_note,
      ]);
    }
    return new NextResponse(toCsv(rows), {
      headers: { 'content-type': 'text/csv; charset=utf-8', 'content-disposition': `attachment; filename="qb-${name}-${stamp}.csv"`, 'cache-control': 'no-store' },
    });
  }

  const questions = items.flatMap((it) => {
    const base = questionOf(files.map.get(it.source_id), it.qno);
    if (!base) return [];
    const q = effective(base, it.override);
    const s = sById.get(it.source_id)!;
    return [{
      track: it.track ?? q.track, ...(it.subject ? { subject: it.subject } : {}), ...(it.topic ? { topic: it.topic } : {}),
      stem_en: q.stem_en, ...(q.stem_hi ? { stem_hi: q.stem_hi } : {}), options: q.options, correct: q.correct,
      ...(q.explanation_en ? { explanation_en: q.explanation_en } : {}), ...(q.explanation_hi ? { explanation_hi: q.explanation_hi } : {}),
      marks: 1, negative_marks: 0, ...(it.difficulty ? { difficulty: it.difficulty } : {}), ...(s.year ? { source_year: s.year } : {}),
      pyq: {
        paper_id: s.paper_id, exam: s.exam, exam_date: s.exam_date, shift: s.shift, no: it.qno, official_id: it.official_id,
        source_file: s.source_file, page: base.pyq.page, answer_status: it.answer_status, importance: it.importance, relevance: it.relevance,
        qtype: it.qtype, outcome: it.outcome, asked_in_other_papers: it.repeat_papers,
      },
    }];
  });
  const body = { format: QB_FORMAT, title: `PYQ bank – ${source === 'all' ? 'all papers' : sources[0].title} (approved)`, questions };
  return new NextResponse(JSON.stringify(body, null, 1), {
    headers: { 'content-type': 'application/json; charset=utf-8', 'content-disposition': `attachment; filename="qb-${name}-approved-${stamp}.json"`, 'cache-control': 'no-store' },
  });
}
