-- Notes review, December 2026: fixes to three notes that live only in the database
-- (the official notes from content/notes are republished from their .md files instead).
-- Each change applies only while the old text is still there, so running this again changes nothing.
do $$
declare v int := 0; n int;
begin
  -- Transmission media (added in 0068): RJ-11 has 6 positions; 2 or 4 of them carry contacts.
  update public.notes set body = replace(body,
      'RJ-11 = 4 or 6 positions, telephone.',
      'RJ-11 = 6 positions (usually 2 or 4 contacts: 6P2C / 6P4C), telephone.')
    where official and title = 'Transmission media and cables: exam notes'
      and position('RJ-11 = 4 or 6 positions, telephone.' in body) > 0;
  get diagnostics n = row_count; v := v + n;

  -- "Javascript": escaped list numbers and an HTML entity showed literally; the memory aid did not match its list.
  update public.notes set body =
      replace(replace(replace(replace(replace(replace(replace(replace(body,
        E'1\\. **typeof null**', '1. **typeof null**'),
        E'2\\. **NaN**', '2. **NaN**'),
        E'3\\. **const**', '3. **const**'),
        E'4\\. **Array indexing**', '4. **Array indexing**'),
        E'5\\. **Hoisting**', '5. **Hoisting**'),
        'output of&#x20;**`', 'output of** `'),
        'S N B U N S O – String', 'S N B U N S B – String'),
        '(remember all seven).', '(remember all seven; Object is not a primitive).')
    where title = 'Javascript'
      and (position('&#x20;' in body) > 0 or position(E'1\\. **typeof' in body) > 0 or position('S N B U N S O' in body) > 0);
  get diagnostics n = row_count; v := v + n;

  -- "Polity notes by Anil": the 11th Fundamental Duty came in 2002, SDF is the corridor floor, and the
  -- body had been cut off at 8000 characters (the old limit) in the middle of Q8.
  update public.notes set body = replace(replace(body,
      'Article 51A; added by the 42nd Constitutional Amendment, 1976.',
      'Article 51A; ten added by the 42nd Constitutional Amendment (1976), the eleventh (education for children aged 6–14) by the 86th Amendment (2002).'),
      'Rate at which RBI absorbs funds from banks under the reverse repo mechanism.',
      'Rate at which RBI absorbs funds from banks under the reverse repo mechanism. Since April 2022 the Standing Deposit Facility (SDF) is the floor of the rate corridor instead.')
    where title = 'Polity notes by Anil'
      and position('added by the 42nd Constitutional Amendment, 1976.' in body) > 0;
  get diagnostics n = row_count; v := v + n;

  update public.notes set body = rtrim(body) || E'\n- D. 73rd Amendment\n\n'
      || E'**Answer: C** – The 61st Amendment (1988) lowered the voting age from 21 to 18.\n\n'
      || E'**Q9. Which Article of the Constitution lists the Fundamental Duties?**\n\n'
      || E'- A. Article 21A\n- B. Article 32\n- C. Article 51A\n- D. Article 368\n\n'
      || E'**Answer: C** – Article 51A, Part IVA; there are 11 duties.\n\n'
      || E'**Q10. Since April 2022, which RBI tool forms the floor of the interest-rate corridor?**\n\n'
      || E'- A. Reverse repo rate\n- B. Standing Deposit Facility (SDF)\n- C. Marginal Standing Facility (MSF)\n- D. Bank rate\n\n'
      || E'**Answer: B** – The SDF replaced the fixed reverse repo rate as the floor; MSF is the ceiling.'
    where title = 'Polity notes by Anil'
      and rtrim(body) like '%- C. 61st Amendment';
  get diagnostics n = row_count; v := v + n;

  raise notice 'notes review: % updates', v;
end
$$;
