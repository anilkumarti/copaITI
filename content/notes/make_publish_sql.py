"""Builds publish.sql from the notes in this folder. Run in the Supabase SQL editor. Safe to run again:
a note with the same topic and title is updated, not duplicated."""
import glob, os

HERE = os.path.dirname(os.path.abspath(__file__))
NOTES = {  # file name: (subject slug, topic slug, title)
    'networking-osi-tcpip': ('networking', 'osi-tcpip', 'OSI and TCP/IP: exam notes'),
    'networking-devices': ('networking', 'devices', 'Network devices and cabling: exam notes'),
    'networking-internet': ('networking', 'internet', 'Internet services and protocols: exam notes'),
    'os-hardware-windows': ('os-hardware', 'windows', 'Windows operating system: exam notes'),
    'os-hardware-dos': ('os-hardware', 'dos', 'DOS commands: exam notes'),
    'os-hardware-powershell': ('os-hardware', 'powershell', 'PowerShell: exam notes'),
    'os-hardware-linux': ('os-hardware', 'linux', 'Linux: exam notes'),
    'os-hardware-hardware': ('os-hardware', 'hardware', 'Computer hardware basics: exam notes'),
    'word-ppt-word': ('word-ppt', 'word', 'MS Word: exam notes'),
    'word-ppt-presentations': ('word-ppt', 'presentations', 'Presentations: exam notes'),
    'spreadsheets-basic-formulas': ('spreadsheets', 'basic-formulas', 'Spreadsheet basics and formulas: exam notes'),
    'spreadsheets-advanced': ('spreadsheets', 'advanced', 'Advanced spreadsheet tools: exam notes'),
    'spreadsheets-power-query': ('spreadsheets', 'power-query', 'Power Query and Power BI: exam notes'),
    'mysql-queries': ('mysql', 'queries', 'SELECT and joins: exam notes'),
    'mysql-ddl-dml': ('mysql', 'ddl-dml', 'DDL, DML and database concepts: exam notes'),
    'html-css-html': ('html-css', 'html', 'HTML: exam notes'),
    'html-css-css': ('html-css', 'css', 'CSS: exam notes'),
    'javascript-basics': ('javascript', 'basics', 'JavaScript basics: exam notes'),
    'javascript-dom': ('javascript', 'dom', 'DOM and events: exam notes'),
    'computer-hardware-fundamentals': ('computer-hardware', 'fundamentals', 'Computer fundamentals: exam notes'),
    'computer-hardware-data-representation-logic-gates': ('computer-hardware', 'data-representation-logic-gates', 'Number systems and logic gates: exam notes'),
    'computer-hardware-cpu': ('computer-hardware', 'cpu', 'CPU: exam notes'),
    'computer-hardware-memory': ('computer-hardware', 'memory', 'Memory: exam notes'),
    'computer-hardware-storage-devices': ('computer-hardware', 'storage-devices', 'Storage devices: exam notes'),
    'computer-hardware-motherboard': ('computer-hardware', 'motherboard', 'Motherboard: exam notes'),
    'computer-hardware-bios-uefi-cmos-post': ('computer-hardware', 'bios-uefi-cmos-post', 'BIOS, UEFI, CMOS and POST: exam notes'),
    'computer-hardware-power-smps-ups': ('computer-hardware', 'power-smps-ups', 'Power supply, SMPS and UPS: exam notes'),
    'computer-hardware-input-devices': ('computer-hardware', 'input-devices', 'Input devices: exam notes'),
    'computer-hardware-output-devices': ('computer-hardware', 'output-devices', 'Output devices: exam notes'),
    'computer-hardware-ports-connectors': ('computer-hardware', 'ports-connectors', 'Ports and connectors: exam notes'),
    'computer-hardware-network-hardware': ('computer-hardware', 'network-hardware', 'Network hardware: exam notes'),
    'computer-hardware-pc-assembly': ('computer-hardware', 'pc-assembly', 'PC assembly: exam notes'),
    'computer-hardware-troubleshooting': ('computer-hardware', 'troubleshooting', 'Troubleshooting: exam notes'),
    'computer-hardware-preventive-maintenance': ('computer-hardware', 'preventive-maintenance', 'Preventive maintenance: exam notes'),
    'computer-hardware-tools-lab-equipment': ('computer-hardware', 'tools-lab-equipment', 'Tools and lab equipment: exam notes'),
    'computer-hardware-safety-first-aid-ewaste': ('computer-hardware', 'safety-first-aid-ewaste', 'Safety, first aid and e-waste: exam notes'),
    'computer-hardware-laptops-mobile': ('computer-hardware', 'laptops-mobile', 'Laptops and mobiles: exam notes'),
    'python-basics': ('python', 'basics', 'Python basics: exam notes'),
    'python-control-flow': ('python', 'control-flow', 'Python control flow and functions: exam notes'),
    'java-basics': ('java', 'basics', 'Java basics: exam notes'),
    'java-oop': ('java', 'oop', 'Java OOP: exam notes'),
    'cloud-sdlc-cloud': ('cloud-sdlc', 'cloud', 'Cloud computing: exam notes'),
    'cloud-sdlc-sdlc': ('cloud-sdlc', 'sdlc', 'SDLC: exam notes'),
    'cyber-security-security': ('cyber-security', 'security', 'Cyber security: exam notes'),
    'cyber-security-it-act': ('cyber-security', 'it-act', 'IT Act 2000: exam notes'),
    'ecommerce-basics': ('ecommerce', 'basics', 'E-commerce: exam notes'),
    'ai-tools-basics': ('ai-tools', 'basics', 'AI tools: exam notes'),
    'general-knowledge-mp-history': ('general-knowledge', 'mp-history', 'Madhya Pradesh GK: exam notes'),
    'general-knowledge-india': ('general-knowledge', 'india', 'India: polity, economy and science: exam notes'),
    'reasoning-series': ('reasoning', 'series', 'Series and coding-decoding: exam notes'),
    'reasoning-logic': ('reasoning', 'logic', 'Relations, directions and statements: exam notes'),
    'maths-science-arithmetic': ('maths-science', 'arithmetic', 'Arithmetic: exam notes'),
    'maths-science-science': ('maths-science', 'science', 'General science: exam notes'),
    'basic-computer-fundamentals': ('basic-computer', 'fundamentals', 'Basic computer fundamentals: exam notes'),
    'basic-computer-networks-web': ('basic-computer', 'networks-web', 'Basic networks and web: exam notes'),
}

rows = []
for path in sorted(glob.glob(os.path.join(HERE, '*.md'))):
    name = os.path.basename(path)[:-3]
    subject, topic, title = NOTES[name]
    body = open(path, encoding='utf-8').read().strip()
    assert 20 <= len(body) <= 8000 and '$n$' not in body and '$q$' not in body, name
    rows.append(f"    ('{subject}', '{topic}', '{title}', $n${body}$n$)")

sql = """-- Official notes. Notes can only be created by a signed-in user, so this acts as the first admin account
-- for this one transaction; the notes appear under that admin's name.
do $q$
declare
  v_admin uuid := (select p.id from profiles p join auth.users u on u.id = p.id where p.role = 'admin' order by u.created_at limit 1);
  r record; v_topic uuid; v_new int := 0; v_upd int := 0;
begin
  if v_admin is null then raise exception 'no admin account'; end if;
  perform set_config('request.jwt.claims', json_build_object('sub', v_admin, 'role', 'authenticated')::text, true);
  for r in select * from (values
""" + ',\n'.join(rows) + """
  ) as t(subject_slug, topic_slug, title, body) loop
    select t.id into v_topic from topics t join subjects s on s.id = t.subject_id
      where s.slug = r.subject_slug and t.slug = r.topic_slug;
    if v_topic is null then raise exception 'unknown topic % / %', r.subject_slug, r.topic_slug; end if;
    update notes set body = r.body where topic_id = v_topic and title = r.title and official;
    if found then v_upd := v_upd + 1;
    else
      insert into notes (topic_id, title, body, difficulty) values (v_topic, r.title, r.body, 2);
      v_new := v_new + 1;
    end if;
  end loop;
  raise notice 'notes: added %, updated %', v_new, v_upd;
end
$q$;
select s.slug, t.slug as topic, n.title, n.official, n.status, char_length(n.body) as chars
from notes n join topics t on t.id = n.topic_id join subjects s on s.id = t.subject_id
where n.title like '%: exam notes' order by s.slug, t.sort_order;
"""
open(os.path.join(HERE, 'publish.sql'), 'w', encoding='utf-8').write(sql)
print(len(rows), 'notes,', len(sql), 'chars')
