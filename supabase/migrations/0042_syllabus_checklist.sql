-- Syllabus tracker: every topic can be ticked off.
-- A topic is complete when all its subtopics are ticked (syllabus_set_topic_status ticks them all at once).
-- The 18 Computer hardware topics and the 2 Java topics had no subtopics, so they could not be ticked. This adds them.
-- Study-time columns and functions stay, so no saved data is lost; the app just no longer asks for time.

insert into public.syllabus_subtopics (topic_id, name_en, importance, est_minutes, sort_order)
select t.id, v.name, v.imp, 0, v.ord
from (values
  ('computer-hardware','fundamentals','Types of computer and their generations','high',1),
  ('computer-hardware','fundamentals','Hardware, software and programming languages','high',2),
  ('computer-hardware','fundamentals','History: Babbage, ENIAC and early machines','medium',3),
  ('computer-hardware','data-representation-logic-gates','Binary, octal and hexadecimal conversion','high',1),
  ('computer-hardware','data-representation-logic-gates','Bits, bytes and units of storage','high',2),
  ('computer-hardware','data-representation-logic-gates','Codes: ASCII, EBCDIC, BCD and Unicode','medium',3),
  ('computer-hardware','data-representation-logic-gates','Logic gates and truth tables','medium',4),
  ('computer-hardware','cpu','ALU, control unit and registers','high',1),
  ('computer-hardware','cpu','Cores, clock speed and the instruction cycle','medium',2),
  ('computer-hardware','memory','RAM types: static and dynamic','high',1),
  ('computer-hardware','memory','ROM types: PROM, EPROM, EEPROM','high',2),
  ('computer-hardware','memory','Cache, registers and the memory hierarchy','medium',3),
  ('computer-hardware','storage-devices','Hard disk and SSD','high',1),
  ('computer-hardware','storage-devices','Optical discs: CD, DVD, Blu-ray','medium',2),
  ('computer-hardware','storage-devices','Pen drives, memory cards and partitions','medium',3),
  ('computer-hardware','motherboard','Motherboard parts and chipset','medium',1),
  ('computer-hardware','motherboard','Buses and expansion slots (PCI, PCIe, AGP)','medium',2),
  ('computer-hardware','bios-uefi-cmos-post','BIOS and UEFI','medium',1),
  ('computer-hardware','bios-uefi-cmos-post','CMOS settings and POST','medium',2),
  ('computer-hardware','power-smps-ups','SMPS and its voltages','medium',1),
  ('computer-hardware','power-smps-ups','UPS, inverter and surge protection','low',2),
  ('computer-hardware','ports-connectors','USB, HDMI, VGA and audio ports','medium',1),
  ('computer-hardware','ports-connectors','Network and fibre connectors','low',2),
  ('computer-hardware','input-devices','Keyboard and pointing devices','high',1),
  ('computer-hardware','input-devices','Scanners, MICR, OCR, OMR and barcode readers','high',2),
  ('computer-hardware','output-devices','Monitors and display terms','medium',1),
  ('computer-hardware','output-devices','Printers: impact and non-impact, and plotters','medium',2),
  ('computer-hardware','network-hardware','Network cards, cables and connectors','low',1),
  ('computer-hardware','laptops-mobile','Laptop and mobile device parts','low',1),
  ('computer-hardware','pc-assembly','Assembling a PC step by step','low',1),
  ('computer-hardware','preventive-maintenance','Cleaning, updates and backups','low',1),
  ('computer-hardware','troubleshooting','Common faults, beep codes and fixes','medium',1),
  ('computer-hardware','safety-first-aid-ewaste','Electrical and fire safety','medium',1),
  ('computer-hardware','safety-first-aid-ewaste','Anti-static care, first aid and e-waste','low',2),
  ('computer-hardware','tools-lab-equipment','Hand tools, multimeter and crimping tool','low',1),
  ('java','basics','JDK, JRE, JVM and file extensions','high',1),
  ('java','basics','Data types, variables and operators','high',2),
  ('java','basics','Conditions, loops and arrays','medium',3),
  ('java','oop','Classes and objects','high',1),
  ('java','oop','Inheritance and polymorphism','high',2),
  ('java','oop','Encapsulation, abstraction and interfaces','medium',3)
) as v(sslug, tslug, name, imp, ord)
join public.subjects s on s.slug = v.sslug
join public.topics t on t.subject_id = s.id and t.slug = v.tslug
where not exists (select 1 from public.syllabus_subtopics x where x.topic_id = t.id);

insert into public.schema_updates (name, ran_at) values ('0042_syllabus_checklist', now()) on conflict (name) do nothing;
