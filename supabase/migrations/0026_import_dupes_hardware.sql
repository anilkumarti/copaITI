-- 1. Duplicate check now looks at the whole exam (any topic, any subject), ignoring case, punctuation and spacing.
create or replace function public.admin_find_duplicates(p_items jsonb)
returns table (item_no int, paper_title text)
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then raise exception 'admin only'; end if;
  return query
    select (i.ord)::int, coalesce(p.title, q.source, 'an earlier paper')
    from jsonb_array_elements(p_items) with ordinality as i(item, ord)
    join question_versions qv
      on lower(regexp_replace(qv.stem_en, '[^a-zA-Z0-9]+', ' ', 'g')) = lower(regexp_replace(i.item->>'stem_en', '[^a-zA-Z0-9]+', ' ', 'g'))
    join questions q on q.current_version_id = qv.id and q.status in ('draft', 'published')
    left join papers p on p.id = q.paper_id;
end;
$$;

-- 2. The import function accepts up to 200 per call (the app splits larger files into parts). No change needed.

-- 3. Computer hardware subject (trade) and topics.
insert into subjects (exam_id, trade_id, track, slug, name_en, sort_order)
select e.id, t.id, 'trade', 'computer-hardware', 'Computer hardware', 13
from exams e, trades t where e.slug = 'mp-iti-to' and t.slug = 'copa'
on conflict (exam_id, track, slug) do nothing;

insert into topics (subject_id, slug, name_en, sort_order)
select s.id, v.slug, v.name, v.ord
from subjects s, (values
  ('fundamentals', 'Fundamentals', 1),
  ('data-representation-logic-gates', 'Data representation and logic gates', 2),
  ('cpu', 'CPU', 3),
  ('memory', 'Memory', 4),
  ('storage-devices', 'Storage devices', 5),
  ('motherboard', 'Motherboard and buses', 6),
  ('bios-uefi-cmos-post', 'BIOS, UEFI, CMOS and POST', 7),
  ('power-smps-ups', 'Power: SMPS and UPS', 8),
  ('ports-connectors', 'Ports and connectors', 9),
  ('input-devices', 'Input devices', 10),
  ('output-devices', 'Output devices', 11),
  ('network-hardware', 'Network hardware', 12),
  ('laptops-mobile', 'Laptops and mobile devices', 13),
  ('pc-assembly', 'PC assembly', 14),
  ('preventive-maintenance', 'Preventive maintenance', 15),
  ('troubleshooting', 'Troubleshooting', 16),
  ('safety-first-aid-ewaste', 'Safety, first aid and e-waste', 17),
  ('tools-lab-equipment', 'Tools and lab equipment', 18)
) as v(slug, name, ord)
where s.slug = 'computer-hardware' and s.track = 'trade'
on conflict (subject_id, slug) do nothing;
