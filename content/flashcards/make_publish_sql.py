"""Builds publish.sql: one shared set of flashcards per topic, taken from the official notes in ../notes.
No AI is involved. Cards come from "Important definitions" and "Asked in past papers" (term -> meaning), "Commonly confused" (A vs B -> difference)
and the tables under "Important facts for the exam" (first column -> the rest of the row).
Run publish.sql in the Supabase SQL editor after the notes. Safe to run again: new cards are added and cards already
there keep any edits an admin made."""
import glob, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
NOTES = os.path.join(HERE, '..', 'notes')
sys.path.insert(0, NOTES)
from note_index import NOTES as INDEX  # file name: (subject slug, topic slug, title)

def section(text, name):
    m = re.search(rf'^## {re.escape(name)}\n(.*?)(?=^## |\Z)', text, re.M | re.S)
    return m.group(1) if m else ''

def plain(s):
    return re.sub(r'\s+', ' ', s.replace('**', '').replace('`', '')).strip()

MOST = 24  # per topic

def table_cards(text):
    out = []
    head = None
    for line in section(text, 'Important facts for the exam').splitlines():
        if not line.startswith('|'):
            head = None
            continue
        # A pipe inside `code` belongs to the code.
        cells = [plain(c.replace('\x01', '|')) for c in re.sub(r'`[^`]*`', lambda m: m.group(0).replace('|', '\x01'), line).strip().strip('|').split('|')]
        if all(re.fullmatch(r':?-+:?', c) for c in cells):
            continue
        if head is None:
            head = cells
            continue
        rest = [(h, c) for h, c in zip(head[1:], cells[1:]) if c and c not in ('-', '–')]
        if len(cells) < 2 or not rest or len(cells[0]) > 60:
            continue
        back = rest[0][1] if len(rest) == 1 else '. '.join(f'{h}: {c}' for h, c in rest)
        # The column names say what is being asked: "Wire colour: Black. Voltage?"
        front = f'{head[0]}: {cells[0]}' if head[0] else cells[0]
        if len(rest) == 1 and rest[0][0] and len(rest[0][0]) < 30:
            front += f'. {rest[0][0]}?'
        out.append((front, back))
    return out

def cards(text):
    out = []
    for name, confused in (('Important definitions', False), ('Asked in past papers', False), ('Commonly confused', True)):
        for line in section(text, name).splitlines():
            if not line.startswith('- '):
                continue
            # "**MAN**: city. **WAN**: countries." holds two definitions.
            for term, meaning in re.findall(r'\*\*(.+?)\*\*\s*(?:[:–—]|:)\s*(.+?)(?=\s\*\*[^*]+\*\*\s*[:–—]|$)', line[2:]):
                front, back = plain(term).rstrip(':'), plain(meaning)
                if len(front) < 2 or len(back) < 4:
                    continue
                if confused:
                    front = f'{front}: what is the difference?' if re.search(r'\b(vs|and)\b', front) else front
                back = back[0].upper() + back[1:] if not re.match(r'[a-z]+[A-Z(_./]', back) else back
                out.append((front, back))
    seen, unique = set(), []
    for f, b in out + table_cards(text):
        if f.lower() not in seen:
            seen.add(f.lower())
            unique.append((f, b))
    return unique[:MOST]

rows, per = [], {}
for path in sorted(glob.glob(os.path.join(NOTES, '*.md'))):
    key = os.path.basename(path)[:-3]
    subject, topic, _ = INDEX[key]
    deck = cards(open(path, encoding='utf-8').read())
    per[key] = len(deck)
    for i, (f, b) in enumerate(deck, 1):
        assert len(f) <= 300 and len(b) <= 500 and '$c$' not in f + b, (key, f)
        rows.append(f"  ('{subject}', '{topic}', $c${f}$c$, $c${b}$c$, {i})")

open(os.path.join(HERE, 'publish.sql'), 'w', encoding='utf-8').write(f"""-- {len(rows)} shared flashcards for {len(per)} topics. Made by make_publish_sql.py from the official notes.
insert into public.flashcards (topic_id, front_en, back_en, status, sort_order)
select t.id, v.front, v.back, 'published', v.n
from (values
{(','+chr(10)).join(rows)}
) as v(subject, topic, front, back, n)
join public.subjects s on s.slug = v.subject
join public.topics t on t.subject_id = s.id and t.slug = v.topic
on conflict do nothing;

select count(*) as cards, count(distinct topic_id) as topics from public.flashcards where status = 'published';
""")
print(len(rows), 'cards;', min(per.values()), 'to', max(per.values()), 'per topic')
print([k for k, n in per.items() if n < 6])
