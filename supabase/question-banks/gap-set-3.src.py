# Source for gap-set-3.json / .sql. Run: python3 supabase/question-banks/gap-set-3.src.py
# "Syllabus gap practice set 3 (DOS and Madhya Pradesh)": original questions on two areas the December 2026 question
# audit left thin: DOS internal and external commands, redirection and startup files, and Madhya Pradesh general
# knowledge beyond history (geography, wildlife, tribes, culture, legislature, industry and minerals). Facts that
# change often, such as the number of districts or scheme amounts, are left out. See docs/question-audit-2026-12.md.
#
# Each item: (subject, topic, difficulty 1-4, stem, right answer, [three wrong answers], explanation).
import json, os, random

Q = [
# ---- os-hardware / dos: internal and external commands, redirection, system files
('os-hardware', 'dos', 2, 'A DOS command that is built into COMMAND.COM, so no separate file is needed on disk, is called:', 'An internal command', ['An external command', 'A batch command', 'A device driver'], 'Internal commands (DIR, COPY, DEL, CD, MD, CLS, TYPE, REN) load with COMMAND.COM and stay in memory. External commands are separate .COM or .EXE files on disk.'),
('os-hardware', 'dos', 2, 'Which of these is an internal DOS command?', 'DIR', ['FORMAT', 'XCOPY', 'CHKDSK'], 'DIR is part of COMMAND.COM. FORMAT, XCOPY and CHKDSK are external: each is its own program file.'),
('os-hardware', 'dos', 2, 'Why does an external command such as FORMAT fail with "Bad command or file name" on some systems?', 'Its program file is not in the current directory or the PATH', ['It is not allowed on floppy disks', 'It must be typed in lower case', 'It works only in Windows'], 'External commands are files on disk. DOS finds them only in the current directory or in a folder listed in PATH.'),
('os-hardware', 'dos', 1, 'Which DOS command prepares a new disk for use by creating a file system on it, erasing what was there?', 'FORMAT', ['LABEL', 'DISKCOPY', 'VOL'], 'FORMAT A: creates a fresh file system. /S also copies the system files to make the disk bootable, and /Q does a quick format.'),
('os-hardware', 'dos', 2, 'Which DOS command shows the folder structure of a drive as a graphical tree?', 'TREE', ['DIR /W', 'PATH', 'MD'], 'TREE shows the directory structure; TREE /F lists the files in each folder too.'),
('os-hardware', 'dos', 2, 'Which DOS command shows the volume label and serial number of a disk?', 'VOL', ['LABEL', 'VER', 'DATE'], 'VOL only shows them; LABEL creates, changes or deletes the label. VER shows the DOS version.'),
('os-hardware', 'dos', 2, 'Which DOS command sets the list of folders searched for program files?', 'PATH', ['PROMPT', 'SET HOME', 'CD'], 'PATH C:\\DOS;C:\\UTILS lets you run programs in those folders from anywhere. Typed alone, PATH shows the current list.'),
('os-hardware', 'dos', 2, 'Which command changes the DOS prompt to show the current drive and folder, such as C:\\GAMES>?', 'PROMPT $P$G', ['PATH $P$G', 'SET $P', 'CD $G'], 'In PROMPT, $P shows the current drive and path and $G shows the > sign.'),
('os-hardware', 'dos', 2, 'What does DIR > LIST.TXT do?', 'Saves the directory listing in LIST.TXT instead of showing it', ['Shows LIST.TXT on screen', 'Adds LIST.TXT to the listing', 'Deletes LIST.TXT'], 'The > symbol redirects output to a file, replacing the file if it exists. >> adds to the end, and < takes input from a file.'),
('os-hardware', 'dos', 2, 'Which DOS command searches for a text string inside files?', 'FIND', ['TYPE', 'TREE', 'ATTRIB'], 'FIND "error" LOG.TXT shows the lines that contain "error". /I ignores case and /C counts the matching lines.'),
('os-hardware', 'dos', 2, 'Which command compares two files and shows the differences between them?', 'FC', ['COMP /W', 'DIFF', 'CMP'], 'FC (File Compare) lists the lines that differ. COMP is an older command that compares files byte by byte.'),
('os-hardware', 'dos', 2, 'Which batch file runs automatically every time DOS starts?', 'AUTOEXEC.BAT', ['CONFIG.BAT', 'START.BAT', 'COMMAND.BAT'], 'AUTOEXEC.BAT is read after CONFIG.SYS at boot and usually sets PATH, PROMPT and loads programs.'),
('os-hardware', 'dos', 3, 'Which DOS startup file loads device drivers and sets values such as FILES and BUFFERS?', 'CONFIG.SYS', ['AUTOEXEC.BAT', 'COMMAND.COM', 'IO.SYS'], 'CONFIG.SYS holds DEVICE=, FILES= and BUFFERS= lines. It is read before AUTOEXEC.BAT.'),
('os-hardware', 'dos', 2, 'Which file is the DOS command interpreter that reads and runs what you type?', 'COMMAND.COM', ['CONFIG.SYS', 'AUTOEXEC.BAT', 'MSDOS.SYS'], 'COMMAND.COM shows the prompt, holds the internal commands and runs batch files. IO.SYS and MSDOS.SYS are the hidden system files.'),
('os-hardware', 'dos', 2, 'Which command opens a full-screen text editor in MS-DOS 5 and later?', 'EDIT', ['TYPE', 'EDLIN /F', 'WRITE'], 'EDIT opens the MS-DOS Editor. EDLIN was the older line editor.'),
('os-hardware', 'dos', 2, 'Which DOS command shows how much memory is free and used?', 'MEM', ['CHKDSK /M', 'VER', 'SYS'], 'MEM reports conventional, upper and extended memory. MEM /C lists the programs loaded in memory.'),
('os-hardware', 'dos', 3, 'Which command copies the system files to a disk so that it can boot DOS?', 'SYS', ['FORMAT /Q', 'BOOT', 'DISKCOPY'], 'SYS A: makes an already formatted disk bootable. FORMAT A: /S formats and adds the system files in one step.'),
# ---- general-knowledge / mp-history: geography, economy, wildlife, people, culture, polity
('general-knowledge', 'mp-history', 1, 'By area, Madhya Pradesh is the ______ largest state of India.', 'Second', ['First', 'Third', 'Fifth'], 'Rajasthan is the largest state by area and Madhya Pradesh comes second. MP became second after Chhattisgarh was formed in 2000.'),
('general-knowledge', 'mp-history', 2, 'Which is the highest peak of Madhya Pradesh?', 'Dhupgarh', ['Amarkantak', 'Guru Shikhar', 'Mahendragiri'], 'Dhupgarh (about 1,350 m) is near Pachmarhi in the Satpura range. Guru Shikhar is in Rajasthan.'),
('general-knowledge', 'mp-history', 2, 'The Narmada flows between which two ranges in Madhya Pradesh?', 'Vindhya and Satpura', ['Aravalli and Vindhya', 'Satpura and Western Ghats', 'Maikal and Aravalli'], 'The Narmada flows west through a rift valley between the Vindhya range to the north and the Satpura range to the south, into the Arabian Sea.'),
('general-knowledge', 'mp-history', 2, 'The Gandhi Sagar Dam in Madhya Pradesh is on which river?', 'Chambal', ['Narmada', 'Betwa', 'Tapti'], 'Gandhi Sagar is in Mandsaur district on the Chambal. Indira Sagar and Omkareshwar dams are on the Narmada.'),
('general-knowledge', 'mp-history', 1, 'Madhya Pradesh shares its borders with how many states?', 'Five', ['Four', 'Six', 'Seven'], 'Uttar Pradesh, Chhattisgarh, Maharashtra, Gujarat and Rajasthan. MP is landlocked.'),
('general-knowledge', 'mp-history', 2, 'In which national park of Madhya Pradesh were cheetahs from Namibia released in September 2022?', 'Kuno National Park', ['Kanha National Park', 'Satpura National Park', 'Pench National Park'], 'Kuno, in Sheopur district, received cheetahs from Namibia in 2022 and from South Africa in 2023 under Project Cheetah.'),
('general-knowledge', 'mp-history', 2, 'Kanha National Park is best known for saving which animal, the state animal of Madhya Pradesh?', 'Barasingha (hard-ground swamp deer)', ['Asiatic lion', 'One-horned rhinoceros', 'Wild ass'], 'Kanha, in Mandla and Balaghat districts, brought the hard-ground barasingha back from near extinction.'),
('general-knowledge', 'mp-history', 1, 'Madhya Pradesh is often called the "Tiger State" because:', 'It has the largest number of tigers among Indian states', ['The tiger is its state animal', 'It has the only tiger reserve in India', 'It was the first state to ban hunting'], 'The All India Tiger Estimation of 2018 and 2022 counted the most tigers in MP. Its state animal is the barasingha.'),
('general-knowledge', 'mp-history', 2, 'Which is the largest tribe of Madhya Pradesh by population?', 'Bhil', ['Gond', 'Baiga', 'Sahariya'], 'The Census 2011 counted the Bhils as MP\'s largest Scheduled Tribe, followed by the Gonds.'),
('general-knowledge', 'mp-history', 2, 'Bhagoria, a festival held before Holi, is celebrated mainly by the tribes of which region?', 'Jhabua and Alirajpur', ['Rewa and Sidhi', 'Gwalior and Bhind', 'Sagar and Damoh'], 'Bhagoria haats are held by the Bhil and Bhilala tribes of western MP, mainly in Jhabua and Alirajpur.'),
('general-knowledge', 'mp-history', 2, 'The Tansen Samaroh, a festival of Hindustani classical music, is held every year in which city?', 'Gwalior', ['Bhopal', 'Ujjain', 'Khajuraho'], 'It is held near Tansen\'s tomb in Gwalior. Tansen was one of the nine jewels of Akbar\'s court.'),
('general-knowledge', 'mp-history', 2, 'Rai is a folk dance of which region of Madhya Pradesh?', 'Bundelkhand', ['Malwa', 'Nimar', 'Baghelkhand'], 'Rai is performed in Bundelkhand (Sagar, Chhatarpur, Tikamgarh) to the beat of the mridang.'),
('general-knowledge', 'mp-history', 2, 'Chanderi, famous for its handwoven sarees, is in which district?', 'Ashoknagar', ['Khargone', 'Dhar', 'Sidhi'], 'Chanderi sarees have a GI tag. Maheshwari sarees come from Maheshwar in Khargone district.'),
('general-knowledge', 'mp-history', 2, 'Jangarh Singh Shyam is known for bringing which art form of Madhya Pradesh to the world?', 'Gond painting', ['Madhubani painting', 'Warli painting', 'Pithora painting'], 'Jangarh Singh Shyam, from Patangarh in Dindori district, created the Jangarh Kalam style of Gond art.'),
('general-knowledge', 'mp-history', 1, 'How many seats does Madhya Pradesh have in the Lok Sabha?', '29', ['25', '40', '11'], 'MP elects 29 members to the Lok Sabha and 11 to the Rajya Sabha. Its Vidhan Sabha has 230 seats.'),
('general-knowledge', 'mp-history', 1, 'How many seats are there in the Madhya Pradesh Vidhan Sabha?', '230', ['320', '200', '403'], 'The Madhya Pradesh Legislative Assembly has 230 elected seats. It is unicameral, with no Legislative Council.'),
('general-knowledge', 'mp-history', 2, 'Who was the first Chief Minister of the present state of Madhya Pradesh?', 'Pandit Ravishankar Shukla', ['Dwarka Prasad Mishra', 'Kailash Nath Katju', 'Arjun Singh'], 'Ravishankar Shukla became Chief Minister when the state was formed on 1 November 1956.'),
('general-knowledge', 'mp-history', 2, 'In which year was Chhattisgarh carved out of Madhya Pradesh?', '2000', ['1956', '1998', '2005'], 'Chhattisgarh became a separate state on 1 November 2000, the same day MP celebrates its foundation day.'),
('general-knowledge', 'mp-history', 2, 'Where is the Bank Note Press of Madhya Pradesh?', 'Dewas', ['Indore', 'Jabalpur', 'Satna'], 'Bank Note Press, Dewas prints currency notes. The Security Paper Mill that makes note paper is at Narmadapuram (Hoshangabad).'),
('general-knowledge', 'mp-history', 2, 'Pithampur, near Indore, is called the "Detroit of India" because it is a hub of:', 'The automobile industry', ['Textile mills', 'Diamond cutting', 'Software companies'], 'Pithampur, in Dhar district, has many vehicle and auto-parts makers.'),
('general-knowledge', 'mp-history', 2, 'Singrauli is called the "energy capital" of India because of its:', 'Coal mines and thermal power plants', ['Solar parks only', 'Nuclear plants', 'Oil refineries'], 'Singrauli has large coalfields and some of the country\'s biggest thermal power stations.'),
('general-knowledge', 'mp-history', 2, 'Malanjkhand in Balaghat district is known for mining:', 'Copper', ['Diamond', 'Gold', 'Bauxite'], 'Malanjkhand has one of India\'s largest open-cast copper mines. Diamonds come from Panna.'),
('general-knowledge', 'mp-history', 2, 'The NEPA newsprint mill of Madhya Pradesh is at:', 'Nepanagar', ['Narmadapuram', 'Dewas', 'Katni'], 'Nepanagar, in Burhanpur district, has India\'s first newsprint mill, started in 1956.'),
('general-knowledge', 'mp-history', 1, 'Which city of Madhya Pradesh has been ranked the cleanest city of India for several years in a row in Swachh Survekshan?', 'Indore', ['Bhopal', 'Jabalpur', 'Gwalior'], 'Indore has topped the Swachh Survekshan rankings every year since 2017.'),
('general-knowledge', 'mp-history', 2, 'The Omkareshwar Jyotirlinga is on an island in which river?', 'Narmada', ['Shipra', 'Chambal', 'Betwa'], 'Omkareshwar is in Khandwa district on Mandhata island in the Narmada. Mahakaleshwar at Ujjain is on the Shipra.'),
('general-knowledge', 'mp-history', 1, 'Malwa plateau\'s black soil is best suited to which crops, making MP a leading producer?', 'Soybean and cotton', ['Tea and coffee', 'Rubber and coconut', 'Jute and rice'], 'Black (regur) soil holds moisture well. MP is known as the "Soya State" of India.'),
]

N_EXPECTED = 43
assert len(Q) == N_EXPECTED, len(Q)

rng = random.Random(2613)
positions = [i % 4 for i in range(len(Q))]
rng.shuffle(positions)

out = []
for i, (subject, topic, diff, stem, right, wrong, why) in enumerate(Q):
    assert len(wrong) == 3 and right not in wrong and len(set(wrong)) == 3, stem
    assert diff in (1, 2, 3, 4), stem
    pos = positions[i]
    opts = wrong[:pos] + [right] + wrong[pos:]
    out.append({
        'subject': subject, 'topic': topic, 'stem_en': stem,
        'options': [{'key': k, 'en': o} for k, o in zip('ABCD', opts)],
        'correct': 'ABCD'[pos], 'explanation_en': why, 'marks': 1, 'negative_marks': 0, 'difficulty': diff,
    })

HERE = os.path.dirname(os.path.abspath(__file__))
TITLE = 'Syllabus gap practice set 3 (DOS and Madhya Pradesh)'
json.dump({'format': 'copa-iti-questions/v1', 'title': TITLE, 'questions': out},
          open(os.path.join(HERE, 'gap-set-3.json'), 'w'), ensure_ascii=False, indent=1)

# One paper. Skipped if a paper of that title exists; each question is skipped if a published question of the same
# subject has the same stem.
tpl = open(os.path.join(HERE, 'computer-hardware-3.sql')).read()
head, rest = tpl.split('$j$[', 1)
tail = rest.split(']$j$', 1)[1]
old_title = 'Computer Hardware - Practice Set 3 (All Topics) - 130 Questions'
assert tpl.count(old_title) == 2 and '$j$' not in json.dumps(out)
block = head + '$j$' + json.dumps(out, ensure_ascii=False) + '$j$' + tail
block = block.replace(old_title, TITLE).replace('computer-hardware-3', 'gap-set-3')
sql = f'-- {TITLE}: {len(out)} questions. Built by gap-set-3.src.py.\n' + (block.split('\n', 1)[1] if block.startswith('--') else block)
open(os.path.join(HERE, 'gap-set-3.sql'), 'w').write(sql)
print(len(out), TITLE)
