# Source for exam-pattern-security.json / .sql. Run: python3 supabase/question-banks/exam-pattern-security.src.py
# Cyber security, the IT Act, networking devices, OSI and TCP/IP, the internet, network hardware and cloud, written
# in the style of the official MPESB COPA papers: attack names, malware types, hacker types, defences, devices and
# layers, acronyms and standards. Cyber security is the single most-asked trade topic in the 2016-2024 papers.
# Checked against every published question so no fact is asked again with the same answer. No past-paper text is
# copied.
from _bank import build

SEC = ('cyber-security', 'security')
ACT = ('cyber-security', 'it-act')
DEV = ('networking', 'devices')
OSI = ('networking', 'osi-tcpip')
NET = ('networking', 'internet')
NHW = ('computer-hardware', 'network-hardware')
CLD = ('cloud-sdlc', 'cloud')


def q(t, d, stem, right, wrong, why):
    return (t[0], t[1], d, stem, right, wrong, why)


Q = [
# ======================================================================== cyber security
q(SEC, 2, 'A phishing e-mail made for one particular person, using their name and job details, is called:', 'Spear phishing', ['Mass phishing', 'Spamming', 'Vishing'], 'Spear phishing is targeted and personal, which makes it more believable than mass phishing.'),
q(SEC, 2, 'Phishing aimed at senior officers such as a CEO or a director is called:', 'Whaling', ['Smishing', 'Baiting', 'Tailgating'], 'Whaling targets "big fish", often with fake legal notices or urgent payment requests.'),
q(SEC, 2, 'In a botnet, each infected computer controlled by the attacker is called a:', 'Zombie', ['Host', 'Honeypot', 'Proxy'], 'A botnet is a network of zombies run by a bot herder, often used for DDoS attacks and spam.'),
q(SEC, 3, 'Which attack sends IP fragments with overlapping offsets, so the target crashes while putting them back together?', 'Teardrop attack', ['Smurf attack', 'SYN flood', 'Phishing'], 'Old systems could not handle overlapping fragments and crashed. Modern systems discard them.'),
q(SEC, 3, 'Which attack floods a network with ICMP echo requests sent to a broadcast address using the victim\'s spoofed IP?', 'Smurf attack', ['Teardrop attack', 'Ping sweep', 'Pharming'], 'Every host replies to the victim, so a small request is multiplied into a flood.'),
q(SEC, 3, 'A SYN flood attack works by:', 'Starting many TCP connections and never completing the handshake', ['Sending e-mails with fake links', 'Guessing passwords one by one', 'Overwriting the boot sector'], 'The server keeps waiting for the final ACK of each half-open connection until it runs out of resources.'),
q(SEC, 2, 'The man-in-the-middle attack is also known as the:', 'Bucket brigade attack', ['Teardrop attack', 'Ping of death', 'Salami attack'], 'Like a bucket passed along a line, the attacker sits between two parties and relays (and reads) their messages.'),
q(SEC, 2, 'Wireshark is used to:', 'Capture and analyse network packets', ['Crack Wi-Fi passwords', 'Remove viruses', 'Encrypt hard disks'], 'Wireshark shows every packet passing through a network card, layer by layer.'),
q(SEC, 3, 'In computer security, the part that checks every access request against the security policy is called the:', 'Reference monitor', ['Firewall log', 'Kernel panic', 'Boot loader'], 'A reference monitor must always be invoked, be tamper-proof and be small enough to verify.'),
q(SEC, 2, 'A threat in which a user falsely denies having performed an action, such as sending a message, is called:', 'Repudiation', ['Spoofing', 'Tampering', 'Elevation of privilege'], 'Digital signatures and logs provide non-repudiation, which proves who did what.'),
q(SEC, 1, 'Hacking done to promote a political or social cause is called:', 'Hacktivism', ['Cyberstalking', 'Cryptojacking', 'Phishing'], 'Hacktivists deface websites or leak documents to make a political point.'),
q(SEC, 1, 'A hacker who breaks into systems illegally for personal gain is called a:', 'Black hat hacker', ['White hat hacker', 'Grey hat hacker', 'Blue team member'], 'White hats test systems with permission, black hats attack for profit or harm, and grey hats fall in between.'),
q(SEC, 2, 'A hacker who breaks into a system without permission but then reports the weakness to the owner is a:', 'Grey hat hacker', ['Black hat hacker', 'White hat hacker', 'Script kiddie'], 'Grey hats act without permission, so it is still illegal, but they do not mean harm.'),
q(SEC, 1, 'An unskilled attacker who uses ready-made tools written by others is called a:', 'Script kiddie', ['Hacktivist', 'Ethical hacker', 'Cracker'], 'Script kiddies run downloaded tools without understanding how they work.'),
q(SEC, 2, 'A website that offers pirated software, with copy protection removed, is called a:', 'Warez site', ['Archive site', 'Mirror site', 'Portal'], 'Warez sites distribute cracked software illegally and often hide malware inside the downloads.'),
q(SEC, 1, 'Malware that secretly records every key a user presses is called a:', 'Keylogger', ['Adware', 'Worm', 'Logic bomb'], 'Keyloggers steal passwords and card numbers. On-screen keyboards and 2FA reduce the risk.'),
q(SEC, 1, 'Malware that copies itself across a network on its own, without attaching to a file, is a:', 'Worm', ['Virus', 'Trojan horse', 'Spyware'], 'A virus needs a host file and a user to run it. A worm spreads by itself through network weaknesses.'),
q(SEC, 2, 'A virus written in the macro language of Word or Excel documents is a:', 'Macro virus', ['Boot sector virus', 'Polymorphic virus', 'Rootkit'], 'Macro viruses run when the document is opened with macros enabled. Office now blocks macros from the internet.'),
q(SEC, 2, 'Which virus infects the Master Boot Record and loads before the operating system?', 'Boot sector virus', ['Macro virus', 'Logic bomb', 'Adware'], 'Boot sector viruses spread through infected floppy disks and pen drives.'),
q(SEC, 3, 'A virus that changes its own code each time it infects a file, to escape antivirus signatures, is:', 'Polymorphic', ['Resident', 'Boot sector', 'Companion'], 'Polymorphic viruses encrypt themselves with a new key each time, so each copy looks different.'),
q(SEC, 2, 'A security flaw that the software maker does not yet know about or has not yet fixed is called a:', 'Zero-day vulnerability', ['Patch', 'Firewall rule', 'Backdoor key'], 'Developers have had "zero days" to fix it, so attackers can use it freely until a patch is released.'),
q(SEC, 2, 'In public-key encryption, a message sent to Ravi is encrypted with:', 'Ravi\'s public key', ['Ravi\'s private key', 'The sender\'s private key', 'A shared password'], 'Anyone can encrypt with the public key, but only Ravi\'s private key can decrypt it.'),
q(SEC, 2, 'Which of these is an asymmetric (public-key) encryption method?', 'RSA', ['AES', 'DES', 'Caesar cipher'], 'RSA, named after Rivest, Shamir and Adleman, uses a key pair. It is used in HTTPS and digital signatures.'),
q(SEC, 2, 'Hashing such as SHA-256 is different from encryption because it is:', 'One-way and cannot be reversed to get the original data', ['Faster to decrypt', 'Used only for images', 'Always 8 characters long'], 'Passwords are stored as hashes. When you log in, your typed password is hashed and compared.'),
q(SEC, 2, 'Hiding a secret message inside an ordinary image or audio file is called:', 'Steganography', ['Cryptography', 'Compression', 'Hashing'], 'In steganography the very existence of the message is hidden, not just its meaning.'),
q(SEC, 2, 'An attack that tries every possible combination until the password is found is a:', 'Brute force attack', ['Dictionary attack', 'Phishing attack', 'Replay attack'], 'Long passwords with mixed characters make brute force take too long to be practical.'),
q(SEC, 2, 'An attack that tries passwords from a list of common words is a:', 'Dictionary attack', ['Brute force attack', 'Smurf attack', 'Teardrop attack'], 'Dictionary attacks are fast against passwords like "password123" or names.'),
q(SEC, 2, 'Searching through thrown-away papers and devices to find useful information is called:', 'Dumpster diving', ['Data mining', 'Shoulder surfing', 'Baiting'], 'Shred documents and wipe old disks before throwing them away.'),
q(SEC, 2, 'Stealing data or installing malware through a public USB charging point is called:', 'Juice jacking', ['Cryptojacking', 'Clickjacking', 'Bluejacking'], 'Use your own charger in a wall socket or a charge-only cable in public places.'),
q(SEC, 2, 'Secretly using someone\'s computer to mine cryptocurrency is called:', 'Cryptojacking', ['Ransomware', 'Juice jacking', 'Spamming'], 'Signs are a slow computer, a hot processor and a loud fan even when idle.'),
q(SEC, 2, 'A web attack that tricks a logged-in user\'s browser into sending an unwanted request to a site is:', 'Cross-site request forgery (CSRF)', ['SQL injection', 'Cross-site scripting (XSS)', 'Buffer overflow'], 'Websites stop CSRF with secret tokens in each form.'),
q(SEC, 2, 'An attack that puts malicious script into a web page, which then runs in other users\' browsers, is:', 'Cross-site scripting (XSS)', ['SQL injection', 'CSRF', 'Pharming'], 'Sites prevent XSS by escaping user input before showing it on a page.'),
q(SEC, 2, 'Hiding a real button under a harmless-looking one so that the user clicks something they did not intend is called:', 'Clickjacking', ['Juice jacking', 'Cryptojacking', 'Typosquatting'], 'Websites block clickjacking by refusing to be shown inside frames on other sites.'),
q(SEC, 2, 'Stealing tiny amounts from many accounts so that each loss goes unnoticed is called a:', 'Salami attack', ['Smurf attack', 'Teardrop attack', 'Logic bomb'], 'Rounding off a few paise from thousands of transactions is a classic salami attack.'),
q(SEC, 3, 'In the cyber kill chain, which stage comes first?', 'Reconnaissance', ['Delivery', 'Exploitation', 'Installation'], 'The attacker first gathers information, then builds a weapon, delivers it, exploits, installs, takes control and acts.'),
q(SEC, 2, 'A security system that watches traffic and also blocks attacks automatically is an:', 'Intrusion Prevention System (IPS)', ['Intrusion Detection System (IDS)', 'Hub', 'Proxy cache'], 'An IDS only raises an alert. An IPS sits in the traffic path and can stop the attack.'),
q(SEC, 3, 'A small network area that holds public servers, kept apart from the internal network by firewalls, is the:', 'DMZ (demilitarised zone)', ['VLAN', 'Intranet', 'WAN'], 'Web and mail servers sit in the DMZ, so a break-in there does not reach the internal LAN.'),
q(SEC, 1, 'Quick Heal, a popular antivirus brand, was developed in which country?', 'India', ['Russia', 'USA', 'Israel'], 'Quick Heal Technologies is based in Pune. Kaspersky is Russian and Norton is American.'),
q(SEC, 2, 'Running a suspicious program in an isolated environment where it cannot harm the real system is called:', 'Sandboxing', ['Patching', 'Phishing', 'Partitioning'], 'Windows Sandbox and browser sandboxes keep untrusted code away from your files.'),
q(SEC, 2, 'Malicious ads placed on genuine websites to spread malware are called:', 'Malvertising', ['Adware', 'Spamdexing', 'Pop-under'], 'Even trusted sites can show such ads through ad networks. Ad blockers and updates reduce the risk.'),
q(SEC, 2, 'Registering a website name with a small spelling mistake of a famous brand, such as "gooogle.com", is called:', 'Typosquatting', ['Pharming', 'Phreaking', 'Spoofing'], 'Typosquatters catch users who mistype a web address and show fake login pages or ads.'),

# ======================================================================== IT Act
q(ACT, 2, 'Which section of the IT Act deals with identity theft, such as using someone else\'s password or digital signature?', 'Section 66C', ['Section 66D', 'Section 67', 'Section 43'], '66C punishes identity theft with up to 3 years\' jail and a fine up to Rs 1 lakh.'),
q(ACT, 2, 'Which section of the IT Act punishes cheating by impersonation using a computer, such as fake profiles?', 'Section 66D', ['Section 66C', 'Section 66F', 'Section 72'], 'Online frauds where someone pretends to be another person are booked under 66D.'),
q(ACT, 2, 'Which authority licenses Certifying Authorities that issue digital signature certificates in India?', 'Controller of Certifying Authorities (CCA)', ['CERT-In', 'TRAI', 'NIC'], 'The CCA, under the IT Act, regulates the CAs that issue Digital Signature Certificates.'),
q(ACT, 2, 'Section 79 of the IT Act gives "safe harbour" protection to:', 'Intermediaries such as social media sites and ISPs', ['Hackers who report bugs', 'Government websites only', 'Banks'], 'Intermediaries are not liable for users\' content if they follow due diligence and remove unlawful content when told.'),

# ======================================================================== networking devices and topologies
q(DEV, 2, 'Which IEEE standard defines wired Ethernet?', '802.3', ['802.11', '802.15', '802.16'], '802.3 is Ethernet, 802.11 is Wi-Fi, 802.15 covers Bluetooth and 802.16 is WiMAX.'),
q(DEV, 2, 'Which IEEE standard family covers Bluetooth (wireless personal area networks)?', '802.15', ['802.3', '802.11', '802.5'], '802.15.1 was based on Bluetooth. 802.5 was Token Ring.'),
q(DEV, 2, 'Which device is used to extend a wireless network to places the router\'s signal cannot reach?', 'Wi-Fi range extender', ['Modem', 'Patch panel', 'Hub'], 'A range extender receives the Wi-Fi signal and transmits it again further away.'),
q(DEV, 2, 'Which command traces the path packets take to reach a host on Linux?', 'traceroute', ['tracert', 'ping -t', 'arp'], 'Windows uses tracert and Linux uses traceroute. Both list each router on the way.'),

# ======================================================================== OSI and TCP/IP
q(OSI, 2, 'What is the largest TCP or UDP port number?', '65535', ['1023', '9999', '255'], 'Port numbers are 16-bit, from 0 to 65535. Ports 0–1023 are the well-known ports.'),

# ======================================================================== internet
q(NET, 2, 'What does ISOC stand for?', 'Internet Society', ['International Standards Organisation for Computers', 'Internet Security Operations Centre', 'Indian Society of Computing'], 'ISOC, founded in 1992, promotes the open development of the internet and supports the IETF.'),
q(NET, 3, 'Which RFC defines the format of internet e-mail messages (headers such as From, To and Subject)?', 'RFC 5322', ['RFC 2131', 'RFC 791', 'RFC 2616'], 'RFC 5322 replaced the older RFC 822 and RFC 2822. RFC 2131 is DHCP and RFC 791 is IPv4.'),
q(NET, 1, 'Yandex is a search engine from which country?', 'Russia', ['China', 'Japan', 'South Korea'], 'Yandex is the leading search engine in Russia. Baidu leads in China and Naver in South Korea.'),
q(NET, 1, 'Baidu is the most used search engine in:', 'China', ['Russia', 'India', 'Japan'], 'Baidu, founded in 2000, is to China what Google is to most other countries.'),
q(NET, 2, 'A Wi-Fi network that needs no password and does not encrypt traffic is called:', 'An open (unsecured) network', ['A VPN', 'A private network', 'An extranet'], 'Anyone nearby can join an open network and may be able to read unencrypted traffic.'),
q(NET, 1, 'ARPANET, the network that grew into the internet, first went online in:', '1969', ['1983', '1990', '1975'], 'ARPANET linked UCLA and Stanford in October 1969. It switched to TCP/IP on 1 January 1983.'),
q(NET, 2, 'Making voice calls over the internet instead of a telephone line is called:', 'VoIP', ['VPN', 'VLAN', 'FTP'], 'Voice over IP is used by WhatsApp calls, Google Meet and office IP phones.'),
q(NET, 1, 'The rules of polite behaviour on the internet are called:', 'Netiquette', ['Protocol', 'Cyber law', 'Bandwidth'], 'Netiquette includes not typing in ALL CAPITALS and not forwarding chain messages.'),
q(NET, 2, 'The amount of data that can pass through a connection per second is called:', 'Bandwidth', ['Latency', 'Ping', 'Jitter'], 'Bandwidth is measured in bits per second (Mbps, Gbps). Latency is the delay.'),

# ======================================================================== network hardware
q(NHW, 3, 'What is the ferrule diameter of an LC fibre connector?', '1.25 mm', ['2.5 mm', '0.5 mm', '3.5 mm'], 'LC (Lucent Connector) uses a 1.25 mm ferrule, half the 2.5 mm of SC and ST connectors.'),
q(NHW, 2, 'A panel with many ports where cables from the rooms end, so they can be connected to switches with short cables, is a:', 'Patch panel', ['Switchboard', 'Motherboard', 'Breadboard'], 'Patch panels keep wiring tidy and let ports be changed without touching the wall cables.'),
q(NHW, 2, 'In the T568B wiring standard, which wire goes to pin 1?', 'White-orange', ['White-green', 'Blue', 'Brown'], 'T568B order: white-orange, orange, white-green, blue, white-blue, green, white-brown, brown.'),
q(NHW, 3, 'Which instrument finds the location of a break or bad joint in a fibre optic cable?', 'OTDR', ['Multimeter', 'Tone generator', 'Crimper'], 'An Optical Time Domain Reflectometer sends light pulses and measures the reflections.'),
q(NHW, 2, 'Which type of switch can be configured with VLANs and monitored remotely?', 'Managed switch', ['Unmanaged switch', 'Hub', 'Repeater'], 'Unmanaged switches are plug-and-play with no settings. Managed switches suit offices and labs.'),

# ======================================================================== cloud
q(CLD, 2, 'Amazon S3 is a cloud service mainly used for:', 'Storing files (object storage)', ['Sending SMS', 'Writing code', 'Video calls'], 'S3 stands for Simple Storage Service. EC2 gives virtual servers.'),
q(CLD, 2, 'Moving an organisation\'s data and applications from its own servers to the cloud is called:', 'Cloud migration', ['Cloud bursting', 'Load balancing', 'Data mining'], 'Migration reduces hardware cost and makes scaling easier.'),
q(CLD, 2, 'The cloud\'s ability to add or remove resources automatically as demand rises and falls is called:', 'Elasticity', ['Latency', 'Redundancy', 'Encryption'], 'A shopping site can add servers during a sale and release them afterwards, paying only for what it uses.'),
q(CLD, 2, 'Google Cloud\'s service that provides virtual machines is called:', 'Compute Engine', ['App Engine', 'BigQuery', 'Cloud Storage'], 'Compute Engine is IaaS. App Engine is PaaS, and BigQuery is a data warehouse.'),
q(CLD, 1, 'Paying for cloud services only for the amount actually used is called the:', 'Pay-as-you-go model', ['Fixed licence model', 'Freeware model', 'Buy-once model'], 'Cloud bills are like electricity bills: you pay for hours of computing and gigabytes stored.'),
# ---------------------------------------------------------------- fresher items (networking basics are already well covered)
q(SEC, 2, 'Stealing a user\'s session cookie to take over their logged-in account without the password is called:', 'Session hijacking', ['Shoulder surfing', 'Dictionary attack', 'Typosquatting'], 'HTTPS everywhere, short session times and logging out on shared PCs protect against it.'),
q(SEC, 2, 'Sending packets with a forged source IP address to hide the sender or pretend to be another host is:', 'IP spoofing', ['Port scanning', 'Packet sniffing', 'Load balancing'], 'IP spoofing is used in DDoS and smurf attacks. Routers can filter packets with impossible source addresses.'),
q(SEC, 1, 'When an antivirus moves a suspicious file to a safe, isolated folder where it cannot run, this is called:', 'Quarantine', ['Deletion', 'Encryption', 'Compression'], 'A quarantined file can later be deleted or restored if it turns out to be safe.'),
q(SEC, 2, 'Sending unwanted messages to nearby phones over Bluetooth is called:', 'Bluejacking', ['Bluesnarfing', 'Smishing', 'War driving'], 'Bluejacking is mostly a nuisance. Bluesnarfing, stealing data over Bluetooth, is more serious.'),
q(SEC, 2, 'Stealing contacts, messages or files from a phone through Bluetooth is called:', 'Bluesnarfing', ['Bluejacking', 'Phishing', 'Cookie theft'], 'Keep Bluetooth off or hidden when not needed and do not accept unknown pairing requests.'),
q(SEC, 2, 'Driving around with a laptop to find Wi-Fi networks that are open or weakly protected is called:', 'War driving', ['Tailgating', 'Port forwarding', 'Bluejacking'], 'War drivers map networks they could break into. Strong WPA2 or WPA3 passwords defeat them.'),
q(SEC, 2, 'A fake Wi-Fi hotspot with the same name as a genuine one, set up to steal data, is called an:', 'Evil twin', ['Honeypot', 'Access point mirror', 'Open relay'], 'Users connect thinking it is the café or airport Wi-Fi, and the attacker sees their traffic.'),
q(SEC, 2, 'Which step best reduces the risk of office data leaking out through pen drives?', 'Blocking or encrypting USB storage on office computers', ['Using a brighter monitor', 'Installing more RAM', 'Turning off the printer'], 'Data Loss Prevention (DLP) policies control what can be copied to removable media.'),
q(ACT, 2, 'Which section of the IT Act gives legal recognition to electronic records?', 'Section 4', ['Section 66', 'Section 79', 'Section 43'], 'Section 4 says that where a law needs information in writing, an electronic record is enough.'),
q(ACT, 3, 'In 2017 the Cyber Appellate Tribunal under the IT Act was merged with:', 'TDSAT', ['CERT-In', 'The Supreme Court', 'NCLT'], 'Appeals against orders of adjudicating officers now go to the Telecom Disputes Settlement and Appellate Tribunal.'),
q(ACT, 3, 'Under Section 46 of the IT Act, compensation claims up to Rs 5 crore are decided by the:', 'Adjudicating Officer', ['Supreme Court', 'Lok Adalat', 'Police station'], 'Claims above Rs 5 crore go to a competent civil court.'),
q(ACT, 2, 'The Information Technology (Amendment) Act, 2008 came into force in:', '2009', ['2008', '2000', '2015'], 'It came into force on 27 October 2009 and added sections such as 66A to 66F, including cyber terrorism.'),
q(OSI, 2, 'Which organisation developed the OSI reference model?', 'ISO', ['IEEE', 'IETF', 'W3C'], 'The International Organization for Standardization published the OSI model in 1984.'),
q(OSI, 2, 'Which of these is not a transport layer protocol?', 'IP', ['TCP', 'UDP', 'SCTP'], 'IP works at the network layer. TCP, UDP and SCTP are transport layer protocols.'),
q(DEV, 2, 'A server that fetches web pages for users and can store copies to speed up later requests is a:', 'Proxy server', ['DNS server', 'Mail server', 'DHCP server'], 'Proxy servers also filter sites and hide users\' IP addresses from the outside world.'),
q(DEV, 2, 'A storage device connected directly to the network, so that every computer can share its files, is called:', 'NAS (Network Attached Storage)', ['SAN switch', 'USB hub', 'RAID card'], 'A NAS box has its own small operating system and shares folders over the LAN.'),
q(DEV, 2, 'A simple computer that depends on a central server for most of its processing and storage is a:', 'Thin client', ['Workstation', 'Mainframe', 'Supercomputer'], 'Thin clients are cheap and easy to manage, and are used in call centres and labs.'),
q(NET, 2, 'Which body maintains the official list of well-known port numbers and top-level domains?', 'IANA', ['ISOC', 'IEEE', 'ITU'], 'The Internet Assigned Numbers Authority now works under ICANN.'),
q(NET, 2, 'A search engine that sends your query to several other search engines and combines their results is a:', 'Metasearch engine', ['Web crawler', 'Web directory', 'Proxy'], 'Dogpile is an example. Ordinary search engines build their own index with crawlers.'),
q(NET, 2, 'What does RSS stand for, the format used to follow new posts on websites?', 'Really Simple Syndication', ['Rich Site Search', 'Remote Server Service', 'Real-time Social Sharing'], 'An RSS reader collects new articles from many sites in one place.'),
q(NHW, 2, 'A walkie-talkie, where only one person can speak at a time, uses which communication mode?', 'Half-duplex', ['Simplex', 'Full-duplex', 'Multiplex'], 'You press to talk and release to listen. Both directions are possible, but not at the same time.'),
q(CLD, 2, 'Using a public cloud for extra capacity only when a private cloud runs out during peak demand is called:', 'Cloud bursting', ['Cloud migration', 'Multi-tenancy', 'Virtualisation'], 'An exam results website can burst into the public cloud on result day and come back afterwards.'),
q(SEC, 2, 'Pegasus, the phone spyware reported in many countries, was made by which company?', 'NSO Group', ['Kaspersky Lab', 'Quick Heal', 'Symantec'], 'NSO Group is an Israeli firm. Pegasus could infect phones through zero-day flaws without a click.'),
q(SEC, 3, 'The Stuxnet worm, found in 2010, was designed to damage:', 'Industrial control systems at Iran\'s nuclear plants', ['Bank ATMs in Europe', 'Mobile phones in India', 'Online games'], 'Stuxnet changed the speed of uranium centrifuges through Siemens controllers while hiding the change.'),
q(SEC, 2, 'The ILOVEYOU worm of 2000 spread mainly through:', 'E-mail attachments', ['Floppy disks', 'Bluetooth', 'Fake apps'], 'It came as "LOVE-LETTER-FOR-YOU.txt.vbs" and mailed itself to everyone in the victim\'s address book.'),
q(SEC, 2, 'Brain, one of the first viruses for IBM PCs (1986), was written in which country?', 'Pakistan', ['USA', 'Russia', 'Philippines'], 'The Alvi brothers of Lahore wrote Brain, a boot sector virus spread on floppy disks.'),
q(SEC, 3, 'The Mirai botnet of 2016 was built mainly from infected:', 'IoT devices such as cameras and routers', ['Mainframe computers', 'Smartphones only', 'Printers in banks'], 'Mirai logged in with factory default passwords and used the devices for huge DDoS attacks.'),
q(SEC, 1, 'Software that keeps all your passwords in one encrypted vault, opened with one master password, is a:', 'Password manager', ['Keylogger', 'Firewall', 'Browser cache'], 'A password manager lets you use a long, different password for every site without remembering them.'),
q(SEC, 2, 'Checking what an already logged-in user is allowed to do is called:', 'Authorisation', ['Authentication', 'Encryption', 'Identification'], 'Authentication proves who you are; authorisation decides what you may access.'),
q(ACT, 3, 'Which section of the IT Act punishes tampering with computer source code that must be kept by law?', 'Section 65', ['Section 66C', 'Section 67', 'Section 79'], 'Concealing, destroying or altering such source code is punishable with up to 3 years\' jail or a fine up to Rs 2 lakh.'),
q(CLD, 2, 'In cloud computing, many customers sharing the same physical servers while their data stays separate is called:', 'Multi-tenancy', ['Cloud bursting', 'Clustering', 'Dual booting'], 'Multi-tenancy keeps costs low; each tenant sees only its own data and settings.'),
]

build('exam-pattern-security', 'Exam Pattern - Security, Networking and Internet (100 Questions)', Q, seed=6103, expected=100)
