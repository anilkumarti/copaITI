> **Exam focus:** About **6 to 7 of the 100 questions** come from cyber security, and the number **doubled in 2024**. Most asked: **types of malware**, **names of attacks** (phishing, pharming, DDoS, man-in-the-middle), **types of hackers**, **encryption keys**, **firewall and antivirus**, and **cybercrime terms**.

## 1. Understand the topic
**Cyber security** is the protection of computers, networks, programs and data from attack, damage and unauthorised access. Every security measure aims at one or more goals of the **CIA triad**:

```
          Confidentiality
            /          \
     Integrity ------ Availability
```

- **Confidentiality**: only allowed people can see the information (passwords, encryption, access control).
- **Integrity**: data is not changed wrongly; you can trust it is complete and correct (hashing, digital signatures, checksums).
- **Availability**: data and services work when needed (backups, UPS, redundancy, DDoS protection).

Three more words describe risk:
- **Vulnerability**: a weakness in software, hardware or practice, such as an unpatched bug or a weak password.
- **Threat**: anything that could use the weakness to do harm (a hacker, malware, a flood).
- **Exploit**: the piece of code or method that actually uses a vulnerability. A **patch** (software update) repairs the weakness. A **zero-day** is a weakness attacked before any patch exists.

## 2. Malware (malicious software)
| Malware | How it behaves |
| --- | --- |
| **Virus** | Attaches itself to a host file or program; spreads when that file is run or shared |
| **Worm** | Copies itself across a network **by itself**, without a host file |
| **Trojan horse** | Pretends to be a useful program but does harm in the background |
| **Ransomware** | **Locks or encrypts files** and demands money (ransom) to unlock them. Examples: WannaCry (2017), Petya |
| **Spyware** | Secretly watches what the user does and sends it out |
| **Keylogger** | **Records every key pressed**, stealing passwords and card numbers |
| **Adware** | Shows unwanted adverts |
| **Rootkit** | Hides deep in the system and gives the attacker hidden control |
| **Backdoor** | A secret way in that skips normal login |
| **Logic bomb** | Malicious code that runs when a condition is met (a date, an event) |
| **Bot / zombie** | An infected computer controlled from far away; many together form a **botnet** |
| **Scareware** | Fake warnings ("Your PC is infected!") that push you to buy or install something |

Signs of infection: a slow computer, pop-ups, programs that open by themselves, missing or renamed files, a changed browser home page.

> **Trap:** A **virus needs a host file**; a **worm does not**. A **Trojan** does not copy itself at all, it tricks the user into installing it.

## 3. Attacks on people (social engineering)
**Social engineering** gets secret information by **tricking people**, not by breaking software.
| Attack | What happens |
| --- | --- |
| **Phishing** | Fake emails or websites that look real (your bank, a courier) to steal passwords or card details |
| **Spear phishing** | Phishing aimed at one chosen person or company |
| **Whaling** | Phishing aimed at senior officials ("big fish") |
| **Vishing** | Voice phishing, by phone call |
| **Smishing** | SMS phishing, by text message |
| **Pharming** | DNS or the hosts file is changed so that even a **correctly typed address** opens a fake site |
| **Pretexting** | The attacker invents a story ("I am from your bank's KYC team") |
| **Baiting** | A free gift or an infected pen drive left for someone to use |
| **Shoulder surfing** | Watching someone type a PIN or password |
| **Dumpster diving** | Searching thrown-away papers for information |
| **Tailgating** | Following an authorised person through a secure door |

## 4. Attacks on networks and systems
| Attack | What happens |
| --- | --- |
| **DoS** (Denial of Service) | One source floods a server so real users cannot reach it |
| **DDoS** (Distributed Denial of Service) | **Many computers (a botnet) flood one target together** |
| **Man-in-the-middle (MITM)** | The attacker secretly sits between two users and reads or changes their messages; also called eavesdropping |
| **Session hijacking** | The attacker steals a session cookie and takes over a logged-in session |
| **Spoofing** | Faking an identity: IP spoofing, email spoofing, caller-ID spoofing |
| **Sniffing** | Capturing data packets on a network to read them |
| **Brute force** | Trying every possible password |
| **Dictionary attack** | Trying common words as passwords |
| **SQL injection**<small>Structured Query Language injection</small> | Typing database commands into a website form to read or change its data |
| **Cross-site scripting (XSS)** | Injecting a harmful script into a web page that other users open |
| **Teardrop attack** | Sending **overlapping or broken IP fragments** so the target cannot rebuild them and crashes |
| **Ping of death** | Sending an oversized ping packet to crash a system |
| **Smurf attack** | Flooding a target with ping replies using its spoofed address |
| **Cryptojacking** | Secretly using someone's computer to mine cryptocurrency |

## 5. Hackers and cyber criminals
| Type | Who they are |
| --- | --- |
| **White hat (ethical hacker)** | Tests systems **with permission** to find and fix weaknesses |
| **Black hat** | Breaks in illegally to steal money or data or cause damage |
| **Grey hat** | Breaks in without permission but without bad intent, then often reports the weakness |
| **Script kiddie** | Unskilled; uses ready-made tools written by others |
| **Hacktivist** | Attacks for a **political or social cause** |
| **State-sponsored hacker** | Works for a government to spy, attack other countries or defend its own |
| **Insider** | An employee or trusted person who misuses access |
| **Cyber terrorist** | Attacks systems to cause fear or damage to a nation |

## 6. Cybercrime terms
- **Hacking**: entering a computer or data without permission (IT Act Section 66).
- **Identity theft**: using someone's password, Aadhaar or other identity data (Section 66C).
- **Cyber stalking**: using the internet to follow, threaten or frighten a person repeatedly.
- **Cyber bullying**: harassing, insulting or humiliating someone online.
- **Cyber defamation**: publishing false, harmful content about a person online.
- **Spamming**: sending the same unwanted message to a very large number of people.
- **Piracy**: copying or sharing paid software, films or music without permission; it breaks copyright law.
- **Plagiarism**: presenting someone else's work as your own.
- **Salami attack**: stealing tiny amounts from many accounts so no one notices.
- **Data diddling**: changing data just before or while it is entered.
- **Email bombing**: sending a huge number of emails to crash an inbox.
- **Cyber squatting**: registering a domain name similar to a famous brand to profit from it.

## 7. Protection
- **Antivirus**: finds and removes malware. It needs **regular updates** (virus definitions) to know new threats. Examples: Quick Heal (Indian), Norton, McAfee, Kaspersky, Windows Defender (Microsoft Defender).
- **Firewall**: guards a network by **allowing or blocking traffic according to rules**. It can be software (Windows Firewall) or a hardware device.
- **Encryption**: changing readable data (**plaintext**) into a secret form (**ciphertext**) with a key; **decryption** changes it back.
- **Backup**: copies of important files kept elsewhere so they can be restored, especially after ransomware. Keep at least one copy away from the computer.
- **Patching and updates**: close known weaknesses.
- **Strong passwords**: at least 8 to 12 characters mixing capitals, small letters, numbers and symbols; a different password for every account.
- **Two-factor / multi-factor authentication (2FA/MFA)**: two of the three factors: something you **know** (password, PIN), something you **have** (phone, OTP, card), something you **are** (fingerprint, face, iris).
- **OTP**: One Time Password, valid once and for a short time. Never share an OTP, PIN or CVV.
- **CAPTCHA**: a test that tells humans and bots apart.
- **VPN** (Virtual Private Network): an encrypted tunnel over the internet, useful on public Wi-Fi.
- **HTTPS** and the **padlock** in the address bar show an encrypted (SSL/TLS) connection.
- **IDS / IPS**: Intrusion Detection System warns about attacks; Intrusion Prevention System also blocks them.
- **Honeypot**: a decoy system set up to attract and study attackers.
- **Sandbox**: an isolated space where a suspicious program can run safely.

## 8. Encryption and keys
| Symmetric encryption | Asymmetric (public key) encryption |
| --- | --- |
| **One shared secret key** locks and unlocks | A **key pair**: a **public key** (shared with all) and a **private key** (kept secret) |
| Fast; used for bulk data | Slower; used for key exchange and signatures |
| Examples: **AES**, DES, 3DES | Examples: **RSA**, ECC, Diffie–Hellman |

- A message locked with your **public key** can be opened **only with your private key**.
- A **digital signature** is made with the sender's **private key** and checked with the sender's **public key**. It proves who sent the data and that it was not changed (authentication and integrity, plus non-repudiation).
- A **hash** (MD5, SHA-1, SHA-256) is a fixed-length fingerprint of data; any change gives a different hash. It cannot be reversed.
- A **digital certificate** links a public key to its owner and is issued by a **Certifying Authority (CA)**.

## 9. Indian bodies to know
- **CERT-In** (Indian Computer Emergency Response Team, under MeitY, set up 2004): national agency for responding to cyber incidents.
- **I4C** (Indian Cyber Crime Coordination Centre, under the Ministry of Home Affairs).
- **National cybercrime helpline: 1930**; reporting portal **cybercrime.gov.in**.
- **NCIIPC** protects critical information infrastructure (power, banking, telecom).
- **Cyber Swachhta Kendra**: free botnet cleaning and malware analysis centre run by CERT-In.

## 10. Asked in past papers
- A fake website that looks like your bank is a **phishing site**.
- Hackers who steal money are **black hat**; ethical testers with permission are **white hat**.
- **OTP** = One Time Password.
- A **firewall** allows or blocks traffic by rules.
- Changing data into a secret form is **encryption**; turning it back is decryption.
- Copying files elsewhere to restore them later is a **backup**.
- Sending the same unwanted message to very many people is **spamming**.
- **Ransomware** locks files and asks for money; a **keylogger** records key presses.
- **Antivirus** finds and removes harmful software.
- False, hurtful posts about a person are **cyber defamation**; repeated online threats are **cyberstalking**.
- Tricking people for secrets is **social engineering**.
- A message locked with your public key opens with **your private key**.
- A group of infected computers controlled remotely is a **botnet**; DDoS = **Distributed Denial of Service**.
- Entering a system without permission is **hacking**; copying paid software or films is **piracy**.
- A hacker with a political or social cause is a **hacktivist**; one working for a government is **state-sponsored**.
- A **worm** spreads by itself without a host file.
- **Confidentiality** = only allowed people can see information.
- Someone secretly reading and changing messages between two users is a **man-in-the-middle** attack.
- A correctly typed address opening a fake site is **pharming**.
- Code that uses a software weakness is an **exploit**.
- Overlapping IP fragments that crash a computer are a **teardrop** attack.

## 11. Easily confused
| These | The deciding difference |
| --- | --- |
| **Virus vs worm** | Needs a host file vs spreads by itself |
| **Worm vs Trojan** | Self-copying vs disguised as a useful program, no self-copying |
| **Phishing vs pharming** | Tricks you into clicking a fake link vs redirects even a correct address (DNS poisoning) |
| **Vishing vs smishing** | Phone call vs SMS |
| **DoS vs DDoS** | One attacking source vs many (a botnet) |
| **Spyware vs keylogger** | Watches activity in general vs records key presses |
| **Authentication vs authorisation** | Who you are vs what you are allowed to do |
| **Symmetric vs asymmetric** | One shared key vs public–private key pair |
| **Encryption vs hashing** | Reversible with a key vs one-way fingerprint |
| **IDS vs IPS** | Detects and alerts vs detects and blocks |
| **Firewall vs antivirus** | Filters network traffic vs finds malware in files |
| **Black vs white vs grey hat** | Illegal for gain vs with permission vs without permission but not malicious |

> **Trap:** In a **digital signature** the sender signs with **their own private key**. In **encryption for privacy** the sender locks with the **receiver's public key**.

## 12. Memory aids
- **CIA** = **C**an only see (confidential), **I**s not changed (integrity), **A**lways there (availability).
- **V-S-P**: **V**ishing = **V**oice, **S**mishing = **S**MS, **Ph**ishing = email/web ("fishing" for passwords).
- **Worm walks alone**; **virus needs a vehicle (host)**.
- **Ransom = money**: ransomware wants payment.
- **Know – Have – Are** are the three authentication factors.

## 13. One-minute revision
1. CIA triad: Confidentiality, Integrity, Availability.
2. Virus needs a host; worm spreads alone; Trojan disguises itself.
3. Ransomware encrypts files for money; keylogger records keys.
4. Phishing = fake email/site; vishing = call; smishing = SMS; pharming = DNS redirect.
5. DDoS uses a botnet to flood a target.
6. Firewall filters traffic; antivirus removes malware and needs updates.
7. Public key locks, private key unlocks; signatures use the sender's private key.
8. AES symmetric; RSA asymmetric; SHA/MD5 are hashes.
9. White hat = ethical with permission; hacktivist = political cause.
10. CERT-In handles cyber incidents; helpline 1930; cybercrime.gov.in.

## 14. Practice questions
**Q1 (Easy).** Which malware spreads across a network by itself without a host file?
- A) Virus  B) Worm  C) Trojan  D) Adware
- **Answer: B.** A virus needs a host file.

**Q2 (Easy).** Fraud by SMS asking for an OTP is called:
- A) Vishing  B) Phishing  C) Smishing  D) Pharming
- **Answer: C.** Vishing is by phone call.

**Q3 (Easy).** Which device or program allows or blocks network traffic by rules?
- A) Antivirus  B) Firewall  C) Router table  D) Proxy cache
- **Answer: B.** Antivirus scans files for malware.

**Q4 (Medium).** Which part of the CIA triad is broken when a hacker changes marks stored in a database?
- A) Confidentiality  B) Integrity  C) Availability  D) Authentication
- **Answer: B.** Integrity means data is not changed wrongly.

**Q5 (Medium).** A message is encrypted with Ravi's public key. Which key can decrypt it?
- A) Ravi's public key  B) The sender's private key  C) Ravi's private key  D) Any public key
- **Answer: C.** Only the matching private key opens it.

**Q6 (Medium).** Thousands of infected computers flood a website at the same moment. This is:
- A) DoS  B) DDoS  C) Phishing  D) Spoofing
- **Answer: B.** Many sources together make it distributed.

**Q7 (Medium).** Which is an example of asymmetric encryption?
- A) AES  B) DES  C) RSA  D) 3DES
- **Answer: C.** AES, DES and 3DES use one shared key.

**Q8 (Medium).** A hacker who attacks government sites to protest a law is a:
- A) Script kiddie  B) Hacktivist  C) White hat  D) Insider
- **Answer: B.** Hacktivists attack for a political or social cause.

**Q9 (Hard).** A user types the correct bank address but reaches a fake site because DNS was poisoned. This is:
- A) Phishing  B) Pharming  C) Sniffing  D) Spear phishing
- **Answer: B.** Phishing needs the user to click a fake link.

**Q10 (Hard).** Which statement about a digital signature is correct?
- A) It is made with the receiver's public key  B) It hides the message from everyone  C) It is made with the sender's private key and checked with the sender's public key  D) It needs no keys
- **Answer: C.** It proves the sender and that the data was not changed.

## Sources
- DGT COPA CTS 3.0 (cyber security scope): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- CERT-In: https://www.cert-in.org.in
- National Cyber Crime Reporting Portal: https://cybercrime.gov.in
- Facts asked in the MPESB COPA papers of 2022 and 2024.
