# Shared builder for the practice sets written as Python source (practice-5-*.src.py).
# Each item: (subject, topic, difficulty 1-4, stem, right answer, [three wrong answers], explanation).
# Writes <name>.json (copa-iti-questions/v1) and <name>.sql (one paper; skipped if a paper of that title exists;
# each question skipped if a published question of the same subject has the same stem), like the earlier sets.
import json, os, random

HERE = os.path.dirname(os.path.abspath(__file__))


def build(name, title, Q, seed, expected):
    assert len(Q) == expected, (name, len(Q))
    assert len(Q) <= 200, 'a paper holds at most 200 questions'
    stems = [q[3] for q in Q]
    assert len(set(stems)) == len(stems), [s for s in stems if stems.count(s) > 1]
    rng = random.Random(seed)
    positions = [i % 4 for i in range(len(Q))]
    rng.shuffle(positions)
    out = []
    for i, (subject, topic, diff, stem, right, wrong, why) in enumerate(Q):
        assert len(wrong) == 3 and right not in wrong and len(set(wrong)) == 3, stem
        assert diff in (1, 2, 3, 4), stem
        assert len(why) >= 30 and stem.strip() == stem and right.strip() == right, stem
        pos = positions[i]
        opts = wrong[:pos] + [right] + wrong[pos:]
        out.append({
            'subject': subject, 'topic': topic, 'stem_en': stem,
            'options': [{'key': k, 'en': o} for k, o in zip('ABCD', opts)],
            'correct': 'ABCD'[pos], 'explanation_en': why, 'marks': 1, 'negative_marks': 0, 'difficulty': diff,
        })
    json.dump({'format': 'copa-iti-questions/v1', 'title': title, 'questions': out},
              open(os.path.join(HERE, f'{name}.json'), 'w'), ensure_ascii=False, indent=1)
    tpl = open(os.path.join(HERE, 'computer-hardware-3.sql')).read()
    head, rest = tpl.split('$j$[', 1)
    tail = rest.split(']$j$', 1)[1]
    old_title = 'Computer Hardware - Practice Set 3 (All Topics) - 130 Questions'
    assert tpl.count(old_title) == 2 and '$j$' not in json.dumps(out)
    block = head + '$j$' + json.dumps(out, ensure_ascii=False) + '$j$' + tail
    block = block.replace(old_title, title).replace('computer-hardware-3', name)
    sql = f'-- {title}: {len(out)} questions. Built by {name}.src.py.\n' + (block.split('\n', 1)[1] if block.startswith('--') else block)
    open(os.path.join(HERE, f'{name}.sql'), 'w').write(sql)
    print(len(out), title)
    return out
