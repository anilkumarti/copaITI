import Link from 'next/link';
import PasswordInput from '@/components/PasswordInput';
import SubmitButton from '@/components/SubmitButton';
import { formatDate } from '@/lib/format';
import { getProfile, requireUser } from '@/lib/session';
import { createClient } from '@/lib/supabase/server';
import { changePassword, deleteAccount, signOut, updateFocus, updateProfile, updateQuickSets } from '../actions';
import { subjectStyle } from '@/lib/subjectStyle';
import Icon from '@/components/Icon';
import ReminderSettings from '@/components/ReminderSettings';
import PushSettings from '@/components/PushSettings';
import QuickSetSwitch from '@/components/QuickSetSwitch';
import SimpleTipSwitch from '@/components/SimpleTipSwitch';

export const metadata = { title: 'Your profile' };

export default async function ProfilePage(props: { searchParams: Promise<{ error?: string; ok?: string }> }) {
  const searchParams = await props.searchParams;
  const supabase = createClient();
  const user = await requireUser();
  const [{ data: profile }, { data: stats }, { data: subjData }, focus, { data: tipData }] = await Promise.all([
    supabase.from('profiles').select('display_name, phone, language, target_date, role, created_at').eq('id', user.id).maybeSingle(),
    supabase.rpc('my_dashboard'),
    supabase.from('subjects').select('id, name_en, slug, track').order('track').order('sort_order'),
    getProfile(),
    // Asked on its own, so a missing column (before its migration runs) only means "tips on".
    supabase.from('profiles').select('simple_tips').eq('id', user.id).maybeSingle(),
  ]);
  const tipsOn = (tipData as { simple_tips?: boolean } | null)?.simple_tips !== false;
  const isGuest = user.guest;
  const focusSubjects = focus?.focus_subjects ?? [];
  const isAdmin = profile?.role === 'admin';
  const s = (stats ?? { tests: 0, answered: 0 }) as { tests: number; answered: number };
  const name = profile?.display_name ?? user.email?.split('@')[0] ?? 'Guest';

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Your profile</h1>
          <div className="sub">
            <span className={`badge ${isGuest ? 'practice' : 'exam'}`}>{isGuest ? 'Guest' : 'Member'}</span>
            {profile?.created_at && <> · Joined {formatDate(profile.created_at)}</>}
            {' '}· {s.tests} {s.tests === 1 ? 'test' : 'tests'} · {s.answered} questions answered
          </div>
        </div>
      </div>

      <nav className="pf-jump" aria-label="Profile sections">
        <a href="#edit">Profile</a>
        <a href="#focus">Studying</a>
        <a href="#quick-sets">Quick sets</a>
        <a href="#tips">Tips</a>
        {!isGuest && <a href="#notifications">Notifications</a>}
        <a href="#reminder">Reminder</a>
        {!isGuest && <a href="#password">Password</a>}
        <a href="#account">Account</a>
      </nav>

      {searchParams.ok && <div className="notice ok">{searchParams.ok}</div>}
      {searchParams.error && <div className="notice error">{searchParams.error}</div>}

      {isGuest && (
        <div className="notice info">
          This is a guest session. Your results are saved on this browser only and are lost if you clear data.{' '}
          <Link href="/signup">Sign up</Link> to keep them, or <Link href="/login">sign in</Link> to an existing account.
        </div>
      )}

      <div className="card" id="edit">
        <div className="card-head"><h2>Edit profile</h2></div>
        <form action={updateProfile} style={{ display: 'grid', gap: 12, maxWidth: 460 }}>
          <label className="field">
            Name
            <input name="name" defaultValue={name} required maxLength={60} autoComplete="name" />
          </label>
          <label className="field">
            Email
            <input value={user.email ?? 'No email (guest)'} disabled readOnly />
          </label>
          <label className="field">
            Phone (optional)
            <input name="phone" type="tel" defaultValue={profile?.phone ?? ''} placeholder="+91 98765 43210" autoComplete="tel" />
          </label>
          <label className="field">
            Language
            <select name="language" defaultValue={profile?.language ?? 'en'}>
              <option value="en">English</option>
              <option value="both">English and Hindi together</option>
              <option value="hi">Hindi (English where Hindi is not ready)</option>
            </select>
          </label>
          <label className="field">
            Exam date (optional)
            <input name="target_date" type="date" defaultValue={profile?.target_date ?? ''} />
          </label>
          {!isGuest && <p className="muted" id="ranking" style={{ margin: 0 }}>Your name is shown to other students on the leaderboard.</p>}
          <div><SubmitButton pendingText="Saving…">Save changes</SubmitButton></div>
        </form>
      </div>

      <div className="card" id="focus">
        <div className="card-head"><h2>Currently studying</h2><span className="hint">Up to 3 subjects</span></div>
        <form action={updateFocus} style={{ display: 'grid', gap: 14, maxWidth: 560 }}>
          <p className="muted" style={{ margin: 0 }}>These subjects show first on Home, Learn and Practice, and the daily challenge takes all its questions from them. With none chosen, it uses what you practised most last week.</p>
          <div className="fp-chips">
            {((subjData ?? []) as { id: string; name_en: string; slug: string; track: string }[]).map((sj) => (
              <label key={sj.id} className="fp-chip fp-check">
                <input type="checkbox" name="subject" value={sj.id} defaultChecked={focusSubjects.includes(sj.id)} />
                <Icon name={subjectStyle(sj.slug).icon} size={18} />
                <span>{sj.name_en}</span>
              </label>
            ))}
          </div>
          <label className="field">
            How often should we ask?
            <select name="mode" defaultValue={focus?.focus_mode ?? 'ask'}>
              <option value="ask">Ask me once a day when I open the site</option>
              <option value="keep">Keep my choice, don’t ask</option>
            </select>
          </label>
          <div><SubmitButton pendingText="Saving…">Save focus subjects</SubmitButton></div>
        </form>
      </div>

      <div className="card" id="quick-sets">
        <div className="card-head"><h2>Quick sets</h2><span className="hint">Short practice in a popup</span></div>
        <form action={updateQuickSets} style={{ display: 'grid', gap: 14, maxWidth: 560 }}>
          <p className="muted" style={{ margin: 0 }}>
            A set of questions from the topics you are studying now, most of all the ones where you make mistakes. Open it any time from
            the <Icon name="bolt" size={14} /> button at the top. Finish a set and the next one is ready.
          </p>
          <QuickSetSwitch on={!!focus?.quick_sets} />
          <p className="muted" style={{ margin: '-6px 0 0', fontSize: '0.88rem' }}>While this is on, the set opens instead of the one-question popup.</p>
          <label className="field">
            Questions in each set
            <select name="size" defaultValue={String(focus?.quick_set_size ?? 15)}>
              {[5, 10, 15, 20, 25, 30].map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
          </label>
          <label className="field">
            How often it opens by itself
            <select name="every" defaultValue={focus?.quick_set_every ?? 'visit'}>
              <option value="visit">Each time I open the app</option>
              <option value="3h">At most every 3 hours</option>
              <option value="day">Once a day</option>
            </select>
          </label>
          <label style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <input type="checkbox" name="remind" defaultChecked={!!focus?.quick_set_remind} />
            Send an evening reminder to my phone when I have not done a set that day
          </label>
          {!isGuest && <p className="muted" style={{ margin: '-6px 0 0', fontSize: '0.85rem' }}>The reminder needs phone notifications, which you can turn on in the next card.</p>}
          <div><SubmitButton pendingText="Saving…">Save quick sets</SubmitButton></div>
        </form>
      </div>

      <div className="card" id="tips">
        <div className="card-head"><h2>Simple-words tips</h2><span className="hint">In notes</span></div>
        <div style={{ display: 'grid', gap: 10, maxWidth: 560 }}>
          <p className="muted" style={{ margin: 0 }}>
            Rest the mouse on a note heading, or tap the small bulb beside it on a phone, to see that section explained in
            simple English or Hindi. Ready for Networking and Computer Hardware; more subjects are coming.
          </p>
          <SimpleTipSwitch on={tipsOn} userId={user.id} />
        </div>
      </div>

      {!isGuest && <PushSettings />}

      <ReminderSettings />

      {!isGuest && (
        <details className="card pf-fold" id="password">
          <summary className="card-head"><h2>Change password</h2><span className="hint pf-show" aria-hidden="true">Show ▾</span></summary>
          <form action={changePassword} style={{ display: 'grid', gap: 12, maxWidth: 460, marginTop: 14 }}>
            <label className="field">
              Current password
              <PasswordInput name="current" required autoComplete="current-password" />
            </label>
            <label className="field">
              New password
              <PasswordInput name="password" required minLength={8} autoComplete="new-password" />
            </label>
            <label className="field">
              Confirm new password
              <PasswordInput name="confirm" required minLength={8} autoComplete="new-password" />
            </label>
            <div><SubmitButton className="btn secondary" pendingText="Saving…">Change password</SubmitButton></div>
          </form>
        </details>
      )}

      <div className="card" id="account">
        <div className="card-head"><h2>Account</h2></div>
        {!isGuest && (
          <form action={signOut} style={{ marginBottom: 18 }}>
            <SubmitButton className="btn secondary" pendingText="Signing out…">Sign out</SubmitButton>
          </form>
        )}
        {isAdmin ? (
          <p className="muted" style={{ margin: 0 }}>Admin accounts cannot be deleted from here.</p>
        ) : (
          <details>
            <summary style={{ cursor: 'pointer', color: 'var(--danger)', fontWeight: 600 }}>Delete my account</summary>
            <form action={deleteAccount} style={{ display: 'grid', gap: 12, maxWidth: 460, marginTop: 12 }}>
              <p className="muted" style={{ margin: 0 }}>
                This permanently deletes your account and all your results. It cannot be undone. Type <b>DELETE</b> to confirm.
              </p>
              <input name="confirm" required autoComplete="off" aria-label="Type DELETE to confirm" />
              <div><SubmitButton className="btn danger" pendingText="Deleting…">Delete everything</SubmitButton></div>
            </form>
          </details>
        )}
      </div>
    </>
  );
}
