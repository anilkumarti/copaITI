import { calendarFile } from '@/lib/rehearsal';

// A weekly reminder for the Sunday rehearsal, to add to any calendar app.
export function GET() {
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://copaitiexam.vercel.app';
  return new Response(calendarFile(site), {
    headers: { 'content-type': 'text/calendar; charset=utf-8', 'content-disposition': 'attachment; filename="copa-weekly-rehearsal.ics"', 'cache-control': 'public, max-age=86400' },
  });
}
