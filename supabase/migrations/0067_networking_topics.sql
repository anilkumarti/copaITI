-- Networking: ten topics in place of three, so a student can practise one narrow area at a time.
-- The three old topics stay (same slugs, so notes, flashcards, audio lessons and podcasts keep working) with
-- narrower names; seven new topics are added. Every networking question is then re-tagged by ordered keyword
-- rules on its stem and correct answer (first match wins). A question that no rule matches keeps its topic.
-- Students' history moves with each question: attempt and challenge rows, revision items and per-topic totals.
-- Syllabus checklist items move to the matching topic (ticks are kept), and each new topic gets its own items.
-- Safe to run again: the rules give the same answer the second time, so nothing moves twice.

-- 1. Topics: rename the three kept ones, add seven, set the order, Hindi names and importance.
insert into public.topics (subject_id, slug, name_en, sort_order)
select s.id, v.slug, v.name, v.ord
from public.subjects s, (values
  ('network-basics', 'Network basics and topologies', 1),
  ('transmission-media', 'Transmission media and cables', 2),
  ('devices', 'Network devices', 3),
  ('osi-tcpip', 'OSI and TCP/IP models', 4),
  ('protocols-ports', 'Protocols and port numbers', 5),
  ('ip-addressing', 'IP addressing and subnetting', 6),
  ('wireless-mobile', 'Wireless and mobile networks', 7),
  ('commands-troubleshooting', 'Network commands, sharing and troubleshooting', 8),
  ('internet', 'Internet, WWW and browsers', 9),
  ('email-communication', 'Email and online communication', 10)
) as v(slug, name, ord)
where s.slug = 'networking' and s.track = 'trade'
on conflict (subject_id, slug) do update set name_en = excluded.name_en, sort_order = excluded.sort_order;

update public.topics t set name_hi = v.hi, importance = v.imp
from public.subjects s, (values
  ('network-basics', 'नेटवर्क की मूल बातें और टोपोलॉजी', 'high'),
  ('transmission-media', 'ट्रांसमिशन मीडिया और केबल', 'medium'),
  ('devices', 'नेटवर्क उपकरण', 'high'),
  ('osi-tcpip', 'OSI और TCP/IP मॉडल', 'high'),
  ('protocols-ports', 'प्रोटोकॉल और पोर्ट नंबर', 'high'),
  ('ip-addressing', 'IP एड्रेसिंग और सबनेटिंग', 'high'),
  ('wireless-mobile', 'वायरलेस और मोबाइल नेटवर्क', 'medium'),
  ('commands-troubleshooting', 'नेटवर्क कमांड, शेयरिंग और समस्या निवारण', 'medium'),
  ('internet', 'इंटरनेट, WWW और ब्राउज़र', 'high'),
  ('email-communication', 'ई-मेल और ऑनलाइन संचार', 'medium')
) as v(slug, hi, imp)
where s.id = t.subject_id and s.slug = 'networking' and s.track = 'trade' and t.slug = v.slug;

do $$
declare
  v_subject uuid := (select id from public.subjects where slug = 'networking' and track = 'trade');
  v_moved int;
begin
  if v_subject is null then return; end if;

  -- 2. Work out each question's new topic.
  create temp table _net_moves on commit drop as
  with qs as (
    select q.id as question_id, q.topic_id as old_topic,
           lower(coalesce(qv.stem_en, '') || ' || ' || coalesce((
             select o->>'en' from jsonb_array_elements(qv.options) o
             where o->>'key' = (select k.correct_key from public.question_keys k where k.question_version_id = qv.id limit 1)
             limit 1), '')) as txt
    from public.questions q
    join public.question_versions qv on qv.id = q.current_version_id
    where q.subject_id = v_subject
  ), tagged as (
    select question_id, old_topic, case
      when txt ~ $r$\y(ipconfig|ifconfig|ip addr|netstat|tracert|traceroute|pathping|nslookup|getmac|nbtstat|route print|hostname)\y|\yping\y|arp -a|timed out|169\.254|no internet|address conflict|same ip address|can ping|cannot open any website|workgroup|domain controller|shared folder|network drive|network discovery|network profile|public network|share permission|hidden share|share name|\\\\\\\\|shared with the lab|printer attached|share files and printers$r$ then 'commands-troubleshooting'
      when txt ~ $r$^(which (network )?device|which hardware|an? (hub|switch|router|bridge|gateway|repeater|modem)\y|how does a switch|how is a managed switch|what does a network bridge|which of these is an intermediary)|spanning tree|mac (address )?table|link light|network port shows|^a network port$r$ then 'devices'
      when txt ~ $r$\yipv6\y|subnet|\ycidr\y|\yslaac\y|link-local|loopback|dual stack|\ynat\y|\ypat\y|port forwarding$r$ then 'ip-addressing'
      when txt ~ $r$topolog|\y(bus|star|ring|mesh|tree)\y|peer-to-peer|client-server|intranet|extranet|\yvpn\y|terminator|backbone|token|fddi|purpose of joining|network that covers|network limited|full form of lan|\ypan\y|internet is an example$r$ then 'network-basics'
      when txt ~ $r$\yport (number|does|is used)|which port|default port|\yport \d|listens on|(tcp|udp) port|port numbers (from|are available)|well-known ports|together with a port$r$ then 'protocols-ports'
      when txt ~ $r$\y(tcp|udp)\y(?!/)|\yttl\y|time to live|handshake|\ysyn\y|sliding window|sequence number$r$ then 'protocols-ports'
      when txt ~ $r$wi-?fi|wireless|\ywlan\y|\yssid\y|\ywep\y|\ywpa|\ywps\y|802\.11|bluetooth|piconet|hotspot|access point|range extender|li-?fi|\ymimo\y|csma/ca|ad hoc|\d(\.\d)? ghz|\y[1-5]g\y|\ygsm\y|\ylte\y|mobile (data|network|phone)|tethering$r$ then 'wireless-mobile'
      when txt ~ $r$e-?mail|\ysmtp\y|\ypop3\y|\yimap|\ybcc\y|\ycc\y|attachment|inbox|\yspam|webmail|thunderbird|reply all|drafts? folder|\ysignature\y|\ymime\y|\yvoip\y|video (conferenc|call|chat)|\yzoom\y|google meet|\ychat|social network|linkedin|microblog|digilocker|umang|netiquette|capital letters|delivery failed|mail server|\ymx\y$r$ then 'email-communication'
      when txt ~ $r$\yosi\y|layer|tcp/ip model|encapsulat|\ypdu\y|\yllc\y|duplex|simplex|switching$r$ then 'osi-tcpip'
      when txt ~ $r$\ydns\y|domain|\"hosts\" file|icann|whois|registrar|root server|ietf|isoc|w3c|\yrfc\y|arpanet|cerf|filezilla|\yurl\y|web address|browser|website|web page|search engine|\ywww\y|world wide web$r$ then 'internet'
      when txt ~ $r$protocol|\y(dhcp|arp|rarp|bootp|icmp|snmp|ntp|smb|nfs|rdp|ppp|slip|rpc|bgp|rip|ospf|samba|s?ftp|tftp|ssh|telnet|https?)\y|stateless|status code|\ypost\y|static routes?$r$ then 'protocols-ports'
      when txt ~ $r$\yipv[46]\y|\yip address|subnet|\y/\d\d?\y|\ycidr\y|class [a-e]\y|private ip|public ip|loopback|link-local|\yslaac\y|dual stack|\ynat\y|\ypat\y|port forwarding|broadcast address|network address|default gateway|default route|dotted decimal|\yoctet|mac address|\y48 bits?\y|hexadecimal digits|apipa|::|\d+\.\d+\.\d+\.\d+|usable host|logical address$r$ then 'ip-addressing'
      when txt ~ $r$\yisp\y|internet service|broadband|\ydsl\y|adsl|ftth|isdn|dial-?up|leased line|fair usage|arpanet|isoc|ietf|w3c|nixi|vsnl|\yernet\y|cerf|berners-lee|mosaic|hyperlink|hosting|web server|apache|\yiis\y|nginx|cookie|bookmark|incognito|inprivate|ctrl \+|crawler|filetype|site:|streaming|upload|download|blog|wiki|web 2|\yrfc\y|internet of things|certificate|\yhtml\y|filezilla|geostationary|pop-up|google|\.org|gtld|\.com|\.in\y$r$ then 'internet'
      when txt ~ $r$cable|coax|twisted|\yutp\y|\ystp\y|fibre|fiber|optical|rj-?45|rj-?11|\ybnc\y|connector|\ycat ?[3-6]|crossover|straight-through|rollover|t568|crimp|punch|attenuation|guided|microwave|infrared|crosstalk|base-?[a-z0-9]|fast ethernet|gigabit|impedance|\yrg-|transmission medi|total internal|multimode|single-mode$r$ then 'transmission-media'
      when txt ~ $r$\yhub\y|switch(es)?\y|router|bridge|repeater|gateway|modem|\ynic\y|network interface|network card|\yvlan|media converter|patch panel|proxy|brouter|flood|broadcast domain|collision domain|wake-on-lan|\yont\y$r$ then 'devices'
      when txt ~ $r$\yframe|mtu|\ycrc\y$r$ then 'osi-tcpip'
      when txt ~ $r$ethernet|802\.3|xerox|csma/cd$r$ then 'network-basics'
      when txt ~ $r$\ypacket|bandwidth|latency|jitter|bits per second|\ygbps\y|\ymbps\y|parity|error$r$ then 'osi-tcpip'
      else null end as new_slug
    from qs
  )
  select g.question_id, g.old_topic, t.id as new_topic
  from tagged g join public.topics t on t.subject_id = v_subject and t.slug = g.new_slug
  where g.new_slug is not null and t.id is distinct from g.old_topic;

  -- 3. Per-topic totals: take each moved question's past answers off its old topic and add them to the new one.
  create temp table _net_stats on commit drop as
  select a.user_id, m.old_topic, m.new_topic, count(*)::int as n, (count(*) filter (where aa.is_correct))::int as c
  from public.attempt_questions aq
  join public.question_versions qv on qv.id = aq.question_version_id
  join _net_moves m on m.question_id = qv.question_id and aq.topic_id = m.old_topic
  join public.attempts a on a.id = aq.attempt_id and a.status = 'submitted'
  join public.attempt_answers aa on aa.attempt_id = aq.attempt_id and aa.question_version_id = aq.question_version_id and aa.selected_key is not null
  group by a.user_id, m.old_topic, m.new_topic;

  update public.topic_stats ts set attempted = greatest(0, ts.attempted - x.n), correct = greatest(0, ts.correct - x.c), updated_at = now()
  from (select user_id, old_topic, sum(n)::int n, sum(c)::int c from _net_stats group by 1, 2) x
  where ts.user_id = x.user_id and ts.topic_id = x.old_topic;

  insert into public.topic_stats (user_id, topic_id, attempted, correct, updated_at)
  select user_id, new_topic, sum(n)::int, sum(c)::int, now() from _net_stats group by 1, 2
  on conflict (user_id, topic_id) do update set
    attempted = public.topic_stats.attempted + excluded.attempted,
    correct = public.topic_stats.correct + excluded.correct,
    updated_at = now();

  -- 4. Move the questions and the rows that copy their topic.
  update public.attempt_questions aq set topic_id = m.new_topic
  from public.question_versions qv, _net_moves m
  where qv.id = aq.question_version_id and m.question_id = qv.question_id and aq.topic_id = m.old_topic;

  update public.challenge_questions cq set topic_id = m.new_topic
  from public.question_versions qv, _net_moves m
  where qv.id = cq.question_version_id and m.question_id = qv.question_id and cq.topic_id = m.old_topic;

  update public.review_items r set topic_id = m.new_topic
  from _net_moves m where r.kind = 'question' and r.item_id = m.question_id;

  update public.questions q set topic_id = m.new_topic from _net_moves m where q.id = m.question_id;
  get diagnostics v_moved = row_count;

  -- A paper keeps a topic only while all its questions share one.
  update public.papers p set topic_id = (
    select case when count(distinct q.topic_id) = 1 then min(q.topic_id::text)::uuid end from public.questions q where q.paper_id = p.id)
  where exists (select 1 from public.questions q where q.paper_id = p.id and q.subject_id = v_subject);

  raise notice 'networking topics: % questions re-tagged', v_moved;
end $$;

-- 5. Syllabus checklist: move items to the matching topic (students' ticks stay with the item), then add items
--    so every topic can be ticked off.
update public.syllabus_subtopics ss set topic_id = nt.id
from public.topics ot, public.topics nt, public.subjects s, (values
  ('osi-tcpip', 'IP addressing, subnetting and ports', 'ip-addressing'),
  ('devices', 'Network topologies and cables', 'network-basics'),
  ('devices', 'Wireless networking and Wi-Fi', 'wireless-mobile'),
  ('internet', 'DNS, DHCP, HTTP and HTTPS', 'protocols-ports'),
  ('internet', 'Email, FTP and web browsers', 'email-communication')
) as v(old_slug, name, new_slug)
where s.slug = 'networking' and s.track = 'trade' and ot.subject_id = s.id and ot.slug = v.old_slug
  and nt.subject_id = s.id and nt.slug = v.new_slug and ss.topic_id = ot.id and ss.name_en = v.name;

insert into public.syllabus_subtopics (topic_id, name_en, importance, est_minutes, sort_order)
select t.id, v.name, v.imp, 0, v.ord
from (values
  ('network-basics', 'Network types: LAN, MAN, WAN, PAN, intranet and VPN', 'high', 2),
  ('network-basics', 'Peer-to-peer and client-server networks', 'medium', 3),
  ('transmission-media', 'Twisted pair, coaxial and optical fibre cables', 'high', 1),
  ('transmission-media', 'Connectors, cable standards and wiring (RJ-45, T568A/B)', 'medium', 2),
  ('protocols-ports', 'TCP, UDP and common protocols', 'high', 2),
  ('protocols-ports', 'Well-known port numbers', 'high', 3),
  ('ip-addressing', 'IPv4 classes, private addresses and the default gateway', 'high', 2),
  ('ip-addressing', 'IPv6 basics', 'medium', 3),
  ('wireless-mobile', 'Bluetooth, hotspots and mobile networks (2G to 5G)', 'medium', 2),
  ('commands-troubleshooting', 'ipconfig, ping, tracert, netstat and nslookup', 'high', 1),
  ('commands-troubleshooting', 'Sharing files and printers in Windows', 'medium', 2),
  ('internet', 'WWW, URLs, domain names and DNS', 'high', 2),
  ('internet', 'Web browsers and search engines', 'medium', 3),
  ('email-communication', 'Chat, video calls and social networking', 'medium', 2)
) as v(tslug, name, imp, ord)
join public.subjects s on s.slug = 'networking' and s.track = 'trade'
join public.topics t on t.subject_id = s.id and t.slug = v.tslug
where not exists (select 1 from public.syllabus_subtopics x where x.topic_id = t.id and x.name_en = v.name);

insert into public.schema_updates (name, ran_at) values ('0067_networking_topics', now()) on conflict (name) do nothing;
