> **Exam focus:** About **4 of the 100 questions** come from the Internet, the web and email. Most asked: **protocols and their ports** (HTTP, FTP, SMTP, POP3, IMAP, Telnet), **email fields** (CC, BCC), **browser vs search engine**, **internet history** (ARPANET, WWW) and **who runs the internet** (ICANN, ISOC, IETF).

## 1. Understand the topic
The **Internet** is a worldwide **network of networks** that all use the **TCP/IP** protocols. Nobody owns it; organisations coordinate its addresses and standards.

The **World Wide Web (WWW)** is **one service on the Internet**: linked documents (web pages) that you open in a **web browser** using **HTTP/HTTPS**. Email, file transfer, video calls, online games and chat are other services.

```
 You type a URL in the browser
   → DNS turns the domain name into an IP address
   → the browser connects to the web server (port 80 or 443)
   → the server sends the page (HTML, CSS, JavaScript, pictures)
   → the browser displays it
```

**Ways to connect:** dial-up (modem on a phone line, up to 56 Kbps), **DSL/ADSL** (broadband on a phone line), cable broadband, **fibre (FTTH)**, **mobile data** (3G, 4G, 5G), **Wi-Fi hotspot**, satellite, leased line. An **ISP** (Internet Service Provider, such as BSNL, Jio, Airtel) gives the connection. A **modem** (modulator–demodulator) changes digital signals to analog for a telephone line and back.

## 2. Web terms
| Term | Meaning |
| --- | --- |
| **Web page** | One document on the web, written in **HTML** |
| **Website** | A set of linked pages under one domain |
| **Home page** | The **first page** of a website; links to the others. Also the page a browser opens at start |
| **URL** | Uniform Resource Locator: the full address of a resource |
| **Hyperlink** | Clickable text or picture that opens another page |
| **Web browser** | Software that **opens and shows web pages**: Chrome, Firefox, Edge, Safari, Opera. **Mosaic** (1993) was the first popular graphical browser; **Netscape Navigator** followed |
| **Search engine** | A **website that finds pages**: **Google**, Bing, Yahoo, DuckDuckGo. It is **not** a browser |
| **Web server** | Computer and software that send pages: **Apache**, Nginx, Microsoft **IIS** |
| **Web hosting** | Renting space on a server to keep a website online |
| **Cookie** | Small piece of data a site stores in your browser (login, preferences) |
| **Cache** | Saved copies of pages and pictures so they load faster next time |
| **Bookmark / Favourite** | A saved link to a page |
| **History** | List of pages visited; **Incognito / Private** mode does not keep it |
| **Plug-in / extension** | Adds features to a browser |
| **Blog, vlog, wiki, forum, podcast** | Web logs, video logs, pages anyone can edit (Wikipedia), discussion boards, audio shows |
| **Intranet / Extranet** | Private network inside an organisation / part of it opened to partners |

**Parts of a URL:** `https://www.example.co.in:443/courses/copa.html?id=7#fees`
- `https` = **protocol**; `www.example.co.in` = **domain name** (host); `.in` = **top-level domain (TLD)**; `443` = port; `/courses/copa.html` = **path** and file; `?id=7` = query; `#fees` = fragment.

**Top-level domains:** .com (commercial), .org (organisation), .net (network), **.edu** (education), **.gov** (government), .mil (US military), .int (international bodies), **.in** (India), .uk, .us (country codes), .info, .biz, .ac.in (academic India), .nic.in (Indian government sites hosted by NIC), .gov.in.

## 3. Protocols and ports
| Protocol | Full form | Job | Port |
| --- | --- | --- | --- |
| **HTTP** | HyperText Transfer Protocol | Web pages | **80** |
| **HTTPS** | HTTP Secure | Encrypted web pages (TLS); padlock icon | **443** |
| **FTP** | **File Transfer Protocol** | **Uploading and downloading files** | **20** data, **21** control |
| SFTP / FTPS | Secure FTP | Encrypted file transfer | 22 / 990 |
| **SMTP** | Simple Mail Transfer Protocol | **Sending** email | **25** (587 for submission) |
| **POP3** | Post Office Protocol 3 | **Downloads** mail from the server to one computer | **110** |
| **IMAP** | Internet Message Access Protocol | **Keeps mail on the server**, so phone and laptop show the same inbox | **143** |
| **Telnet** | Teletype Network | Remote login, **not encrypted** | **23** |
| **SSH** | Secure Shell | Secure remote login (safe replacement for Telnet) | **22** |
| **DNS** | Domain Name System | Domain name → IP address | **53** |
| **DHCP** | Dynamic Host Configuration Protocol | Gives IP addresses automatically | 67/68 |
| SNMP | Simple Network Management Protocol | Monitors network devices | 161 |
| NTP | Network Time Protocol | Keeps clocks correct | 123 |
| **VoIP** | Voice over IP | Phone calls over the internet | — |

**History of FTP:** the first FTP specification was **RFC 114** by **Abhay Bhushan** (1971); the current standard is **RFC 959** (1985).

Try it: step through what happens when you open a website.

{{tool:journey}}

## 4. Email
- An email address is **username@domain** (name@example.com). The **@** sign separates the user name from the domain and must be in every address.
- **Fields:** **To** (main receivers), **CC** (carbon copy: others who should see it; **everyone sees CC addresses**), **BCC** (**blind** carbon copy: hidden; **only the sender** sees BCC addresses), **Subject**, **Body**, **Attachment** (paperclip icon).
- **Reply** answers the sender; **Reply All** answers everyone in To and CC; **Forward** sends the mail to someone new.
- Folders: Inbox, **Outbox** (waiting to be sent), **Sent**, **Drafts** (unfinished), **Spam/Junk**, **Trash/Bin**, Archive.
- **Signature**: text added automatically at the end. **Spam**: bulk unwanted email.
- **Email clients:** Outlook, Thunderbird, Apple Mail. **Webmail:** Gmail, Outlook.com, Yahoo Mail, Rediffmail.
- **Ray Tomlinson** sent the first network email in **1971** and chose the @ sign.
- **MIME** lets email carry attachments, pictures and non-English text.

## 5. Internet history
| Year | Event |
| --- | --- |
| **1969** | **ARPANET**, funded by the US Department of Defense (ARPA), connects 4 computers; **forerunner of the internet** |
| 1971 | First email (Ray Tomlinson); FTP (RFC 114) |
| 1974 | **Vint Cerf and Bob Kahn** design TCP/IP ("fathers of the internet") |
| 1983 | ARPANET switches to TCP/IP (1 January); DNS invented (Paul Mockapetris) |
| **1989** | **Tim Berners-Lee** proposes the **World Wide Web** at **CERN**; first website online in 1991 |
| 1993 | Mosaic browser |
| **15 August 1995** | **VSNL** starts public internet in India |
| 1998 | Google founded |

## 6. Who runs the internet
| Body | Role |
| --- | --- |
| **ICANN** (Internet Corporation for Assigned Names and Numbers, 1998) | **Coordinates IP address blocks and domain names worldwide**; through **IANA** it gives address blocks to regional registries (APNIC for Asia-Pacific), which pass them to ISPs |
| **ISOC** (Internet Society, **1992**) | **Non-profit that supports open internet standards** and is the home of the IETF |
| **IETF** (Internet Engineering Task Force) | Writes internet standards as **RFCs** (Request for Comments) |
| **W3C** (World Wide Web Consortium, 1994, led by Tim Berners-Lee) | Web standards: HTML, CSS, XML |
| IAB | Internet Architecture Board, oversees IETF |
| **NIXI** | National Internet Exchange of India; manages the **.in** registry |

## 7. Other internet services
- **Search operators**: "exact phrase" in quotes, minus sign to exclude (copa -syllabus), site:gov.in to search one site.
- **E-commerce, net banking, UPI**, e-governance (DigiLocker, UMANG), e-learning (SWAYAM, NPTEL).
- **Video conferencing**: Zoom, Google Meet, Microsoft Teams. **Instant messaging**: WhatsApp, Telegram.
- **Social media**: Facebook, X (Twitter), Instagram, LinkedIn, YouTube.
- **Cloud storage**: Google Drive, OneDrive, Dropbox.
- **IoT** (Internet of Things): everyday devices connected to the internet.
- **Saving a Word document as a web page** uses **HTML** (.htm/.html), so it opens directly in a browser.

## 8. Exam insights
**What a URL is made of** (`https://www.example.co.in:443/notes/page.html?id=7#top`):

| Part | Name |
| --- | --- |
| `https` | **Scheme / protocol** |
| `www` | Subdomain (host name) |
| `example` | Second-level domain |
| `.co.in` | **TLD** (country code .in with second level .co) |
| `:443` | Port (usually hidden) |
| `/notes/page.html` | Path |
| `?id=7` | Query string |
| `#top` | Fragment (a place in the page) |

**How DNS finds an address:** your PC asks its **resolver** (often the ISP's or 8.8.8.8) → the resolver asks a **root server** → the **TLD server** (.in) → the domain's **authoritative server**, which gives the IP. The answer is **cached** for its TTL, so the next lookup is quick.

**Common DNS records:** **A** (name → IPv4), **AAAA** (name → IPv6), **CNAME** (alias), **MX** (mail server), **NS** (name server), **PTR** (IP → name, reverse), **TXT** (text, used for SPF and verification).

> **Trap:** The **internet** is the network of networks; the **web (WWW)** is one service on it. Email, FTP and video calls use the internet without being "the web".

## 9. Asked in past papers
- The first page of a website is the **home page**.
- Every email address must contain **@**.
- A **modem** changes digital signals to analog and back for a telephone line.
- **Google** is a search engine, not a web browser.
- **FTP** uploads and downloads files (ports 20 and 21).
- **POP3** downloads mail to the computer; SMTP sends mail.
- Addresses in **BCC** are seen **only by the sender**.
- A document saved as **HTML** opens directly in a browser.
- **ARPANET** (1969, US defence funding) led to the internet.
- **Telnet** uses port **23**; SSH 22, FTP 21, DNS 53, POP3 110.
- **IMAP** keeps mail on the server so all devices show the same inbox (port 143).
- **ICANN** coordinates IP address blocks and domain names.
- **ISOC** (1992) supports open standards and the IETF.
- The first FTP specification was **RFC 114** (1971).

## 10. Easily confused
| These | The deciding difference |
| --- | --- |
| **Internet vs WWW** | The worldwide network vs one service on it (linked web pages) |
| **Browser vs search engine** | Software that opens pages vs a website that finds pages |
| **Website vs web page** | Collection of pages vs one page |
| **HTTP vs HTTPS** | Plain text, port 80 vs encrypted with TLS, port 443 |
| **SMTP vs POP3 vs IMAP** | Sends vs downloads to one device vs keeps mail on the server in sync |
| **CC vs BCC** | Visible to all vs hidden from other receivers |
| **Reply All vs Forward** | Answers everyone already in the mail vs sends to someone new |
| **Telnet vs SSH** | Unencrypted, port 23 vs encrypted, port 22 |
| **Domain name vs IP address** | Human name vs number that DNS finds for it |
| **Intranet vs Internet** | Private to one organisation vs public |
| **ICANN vs IETF vs W3C** | Names and numbers vs internet standards (RFCs) vs web standards |
| **Upload vs download** | From your computer to a server vs from a server to your computer |

> **Trap:** Google Chrome is a **browser**; Google Search is a **search engine**. Questions often list "Google" alone: it means the search engine.

## 11. Memory aids
- **"Send Mail To People" = SMTP sends**; **"POP it down" = POP3 downloads**; **"IMAP In Many Apps Parallel"** keeps mail synced.
- **BCC = Blind**: receivers are blind to each other.
- **Ports ladder**: 20-21 FTP, 22 SSH, 23 Telnet, 25 SMTP, 53 DNS, 80 HTTP, 110 POP3, 143 IMAP, 443 HTTPS.
- **69 ARPANET, 89 Web, 95 India.**

## 12. One-minute revision
1. Internet = network of networks on TCP/IP; WWW = web pages over HTTP.
2. Browser opens pages; search engine finds them.
3. URL = protocol + domain + path; .in is India's TLD.
4. HTTP 80, HTTPS 443, FTP 20/21, SSH 22, Telnet 23, SMTP 25, DNS 53, POP3 110, IMAP 143.
5. SMTP sends; POP3 downloads; IMAP keeps mail on the server.
6. BCC addresses are seen only by the sender.
7. ARPANET 1969; TCP/IP by Cerf and Kahn; WWW by Tim Berners-Lee at CERN, 1989.
8. VSNL started public internet in India on 15 August 1995.
9. ICANN manages names and numbers; ISOC supports IETF; W3C makes web standards.
10. A modem converts digital to analog and back.

## 13. Practice questions
**Q1 (Easy).** Which of these is a web browser?
- A) Google Search  B) Mozilla Firefox  C) Bing  D) Yahoo Search
- **Answer: B.** The others are search engines.

**Q2 (Easy).** Which protocol sends email from a mail client to the server?
- A) POP3  B) IMAP  C) SMTP  D) FTP
- **Answer: C.**

**Q3 (Easy).** Which symbol separates the user name from the domain in an email address?
- A) #  B) @  C) &  D) %
- **Answer: B.**

**Q4 (Medium).** Who can see the addresses in the BCC field?
- A) All receivers  B) Only CC receivers  C) Only the sender  D) Nobody
- **Answer: C.**

**Q5 (Medium).** Which protocol keeps email on the server so a phone and a laptop show the same inbox?
- A) POP3  B) IMAP  C) SMTP  D) HTTP
- **Answer: B.**

**Q6 (Medium).** What is the default port of HTTPS?
- A) 21  B) 80  C) 110  D) 443
- **Answer: D.**

**Q7 (Medium).** The World Wide Web was proposed by:
- A) Vint Cerf  B) Tim Berners-Lee  C) Ray Tomlinson  D) Bill Gates
- **Answer: B.** Vint Cerf co-designed TCP/IP; Ray Tomlinson sent the first email.

**Q8 (Medium).** Which early network, started in 1969, led to the internet?
- A) NSFNET  B) ARPANET  C) ERNET  D) Ethernet
- **Answer: B.**

**Q9 (Hard).** Which body coordinates domain names and IP address blocks worldwide?
- A) W3C  B) IETF  C) ICANN  D) ISOC
- **Answer: C.**

**Q10 (Hard).** In https://www.example.co.in/about, what is ".in"?
- A) Protocol  B) Path  C) Top-level domain  D) Port
- **Answer: C.**

**Q11 (Medium).** Which DNS record maps a name to an IPv6 address?
- A) A  B) AAAA  C) MX  D) CNAME
- **Answer: B.**

**Q12 (Hard).** In `https://shop.example.com/cart?id=5`, what is `?id=5`?
- A) The port  B) The path  C) The query string  D) The fragment
- **Answer: C.**

## Sources
- DGT COPA CTS 3.0 (internet and email scope): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- IANA port numbers: https://www.iana.org/assignments/service-names-port-numbers
- ICANN: https://www.icann.org · Internet Society: https://www.internetsociety.org
- Facts asked in the MPESB COPA papers of 2022 and 2024.
