> **Exam focus:** About **1 of the 100 questions** (estimate from the 2024 papers) comes from email and online communication. Most asked: **parts of an email address** (the @ sign, user name, domain), **To, CC and BCC**, **attachments, drafts, forward and Reply All**, **SMTP, POP3 and IMAP**, **spam and netiquette**, and online tools such as **VoIP, video conferencing, DigiLocker and UMANG**.

## 1. Understand the topic

**Email (electronic mail)** sends messages and files from one person to another over the internet. It is **asynchronous**: the receiver reads it later. **Chat** and **video calls** are **real-time (synchronous)**.

**Email address:** `ravi.kumar@example.com`

- `ravi.kumar` = **user name** (mailbox);
- **@** = "at"; **every email address must have exactly one @**;
- `example.com` = **domain name of the mail server**.

**Ray Tomlinson** sent the first network email in **1971** on ARPANET and **chose the @ sign**.

## 2. Parts of an email

| Field or part | Meaning |
| --- | --- |
| **From** | Sender's address |
| **To** | Main receivers |
| **CC** (**Carbon Copy**) | Extra receivers; **everyone can see these addresses** |
| **BCC** (**Blind Carbon Copy**) | Hidden receivers: **others cannot see BCC addresses**; only the sender knows. Use it to mail 50 parents without showing their addresses to each other |
| **Subject** | A **short line telling what the message is about** |
| **Body** | The message itself |
| **Attachment** | A **file sent along with the email** (paper-clip icon). Gmail allows **25 MB** directly; bigger files go as a Drive link |
| **Signature** | Text **added automatically at the end** (name, post, phone) |

## 3. Email folders and actions

| Term | Meaning |
| --- | --- |
| **Inbox** | Received mail |
| **Outbox** | Mail waiting to be sent |
| **Sent** | Copies of mail you sent |
| **Drafts** | **Written and saved but not yet sent** |
| **Spam / Junk** | **Unwanted bulk mail**, filtered automatically |
| **Trash / Bin** | Deleted mail (kept for a while) |
| **Reply** | Answer only the sender |
| **Reply All** | Answer **the sender and everyone in To and CC** |
| **Forward** | Send a received email, **with its attachments**, to **a new person** |
| **Archive** | Remove from the inbox without deleting |

**"Delivery failed" / bounced mail** usually means the **receiver's address is wrong** or the mailbox is full.

## 4. Email protocols

| Protocol | Job | Port |
| --- | --- | --- |
| **SMTP**<small>Simple Mail Transfer Protocol</small> | **Sends** mail from the client to the server and between servers | 25 (587 for clients) |
| **POP3**<small>Post Office Protocol version 3</small> | **Downloads** mail to one device; usually **deletes it from the server** | 110 (995 secure) |
| **IMAP**<small>Internet Message Access Protocol</small> | **Keeps mail on the server** and **syncs folders and read status on every device** | 143 (993 secure) |
| **MIME**<small>Multipurpose Internet Mail Extensions</small> | Lets email carry **attachments, pictures and non-English text** (such as Hindi) | n/a |

A **DNS MX record** names the **mail server** for a domain.

Try it: follow one email from sender to receiver. Compare IMAP, POP3 and webmail.

{{tool:email}}

## 5. Ways to use email

- **Webmail**: read and send mail **inside a web browser** without installing anything: **Gmail, Outlook.com, Yahoo Mail, Rediffmail**.
- **Email client**: a program installed on the computer: **Microsoft Outlook, Mozilla Thunderbird**, Apple Mail.

## 6. Netiquette (email and online manners)

- Writing **IN CAPITAL LETTERS** is taken as **shouting**.
- Always fill in a clear **subject**; keep messages short; check before **Reply All**.
- Don't forward chain mails or open attachments from unknown senders (**phishing, viruses**).
- Use **BCC** for large groups to protect privacy.

## 7. Online communication tools

| Tool | What it is | Examples |
| --- | --- | --- |
| **Instant messaging / chat** | Real-time text | WhatsApp, Telegram, Google Chat |
| **VoIP** (**Voice over Internet Protocol**) | **Phone calls over the internet** | WhatsApp call, Skype |
| **Video conferencing** | Live meeting with video | **Zoom**, **Google Meet**, Microsoft Teams, Jitsi |
| **Social networking** | Sharing posts and contacts | Facebook, Instagram, X (microblogging) |
| **Professional networking** | **Work contacts and job search** | **LinkedIn** |
| **Blog / wiki** | Online journal / pages many users edit | Blogger, Wikipedia |
| **Forum** | Topic-wise discussion board | Online help forums |

**Government of India online services** (Digital India):

- **DigiLocker**: a government service to **store and share official documents** (Aadhaar, marksheets, licence) digitally.
- **UMANG** (Unified Mobile Application for New-age Governance): **one app giving many government services**.
- **e-Hospital, e-Sign, BHIM UPI, MyGov** are other Digital India services.

## 8. Exam insights
**How one email travels:** your app sends it with **SMTP** to your mail server → that server looks up the **MX record** of the receiver's domain → delivers with SMTP to the receiver's server → the receiver reads it with **IMAP** (synced on all devices) or **POP3** (downloaded, usually removed from the server).

| Task | Protocol | Port |
| --- | --- | --- |
| Send / relay mail | SMTP | 25 (587 for apps, with login) |
| Read, keep on server, sync | IMAP | 143 (993 secure) |
| Download to one device | POP3 | 110 (995 secure) |
| Attachments, Hindi text | MIME | (a format, not a protocol with a port) |

**Spotting a fake (phishing) email:** sender address does not match the company, urgent threats ("account blocked in 24 hours"), links whose real address differs from the text, requests for **OTP, PIN or password**, unexpected attachments (.exe, .zip, macro-enabled .docm). Anti-spoofing checks that mail servers use: **SPF, DKIM and DMARC**.

> **Trap:** **Reply All** goes to everyone in To and CC, but **not to BCC** recipients. **Forward** sends the message, with attachments, to new people.

## 9. Asked in past papers

- Protocol that lets an email program **download** messages from the server → **POP3**.
- Character that must be in every email address → **@**.

## 10. Easily confused

- **CC vs BCC**: CC addresses are **visible to all**; BCC addresses are **hidden**.
- **Reply All vs Forward**: Reply All goes to the **same people**; Forward goes to a **new person** with attachments.
- **POP3 vs IMAP**: POP3 **downloads** to one device; IMAP **stays on the server**, synced.
- **SMTP vs POP3**: **S**MTP **S**ends; POP3 receives.
- **Drafts vs Outbox**: Drafts = not sent yet by choice; Outbox = waiting to go.
- **Webmail vs email client**: browser vs installed program.

## 11. Memory aids

- "**BCC = Be Careful, Concealed**": hidden addresses.
- "**SMTP = Send Mail To People**".
- **POP** = pick up your post and take it home; **IMAP** = I **M**anage **A**ll **P**laces (every device in sync).
- CAPITALS = shouting.

## 12. One-minute revision

- user@domain; one @; Ray Tomlinson chose @ (1971).
- To, CC (visible), BCC (hidden), Subject, Attachment (Gmail 25 MB), Signature.
- Drafts = saved not sent; Forward = to new person with attachments; Reply All = sender + all.
- SMTP sends (25); POP3 downloads (110); IMAP syncs (143); MIME = attachments and Hindi text; MX record = mail server.
- VoIP = calls over internet; Zoom/Meet = video; LinkedIn = jobs; DigiLocker = documents; UMANG = many govt services.

## 13. Practice questions

**Q1 (Easy).** Which character must be in every email address?
- A) #  B) &  C) @  D) %
- **Answer: C.**

**Q2 (Easy).** A file sent along with an email is called a/an:
- A) Signature  B) Attachment  C) Draft  D) Subject
- **Answer: B.**

**Q3 (Easy).** In email, what does CC stand for?
- A) Central Copy  B) Carbon Copy  C) Common Contact  D) Copy Control
- **Answer: B.**

**Q4 (Medium).** A teacher mails 40 parents and does not want them to see each other's addresses. Which field should hold the addresses?
- A) To  B) CC  C) BCC  D) Subject
- **Answer: C.**

**Q5 (Medium).** Which protocol keeps mail on the server so a phone and a laptop show the same inbox?
- A) POP3  B) SMTP  C) IMAP  D) FTP
- **Answer: C.**

**Q6 (Medium).** An email written and saved but not yet sent is kept in:
- A) Inbox  B) Sent  C) Drafts  D) Spam
- **Answer: C.**

**Q7 (Medium).** What does VoIP stand for?
- A) Video over Internet Protocol  B) Voice over Internet Protocol  C) Voice of Indian Post  D) Virtual Office IP
- **Answer: B.**

**Q8 (Hard).** Which standard lets an email carry pictures, attachments and Hindi text?
- A) SMTP  B) MIME  C) POP3  D) HTML
- **Answer: B.**

**Q9 (Medium).** Which DNS record tells servers where to deliver email for a domain?
- A) A  B) CNAME  C) MX  D) PTR
- **Answer: C.**

**Q10 (Hard).** Which three checks help mail servers detect spoofed senders?
- A) SPF, DKIM, DMARC  B) SMTP, POP3, IMAP  C) MIME, HTML, CSS  D) TCP, UDP, IP
- **Answer: A.**

## Sources

- RFC 5321 (SMTP), RFC 1939 (POP3), RFC 9051 (IMAP), RFC 2045 (MIME).
- DigiLocker: https://www.digilocker.gov.in ; UMANG: https://web.umang.gov.in
- Gmail Help, attachment size limits: https://support.google.com/mail/answer/6584
- DGT COPA CTS 3.0 (networking scope): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Facts asked in the MPESB COPA papers of 2022 and 2024.
