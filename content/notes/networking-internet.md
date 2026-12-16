## Concept explanation
The **Internet** is a worldwide network of networks using TCP/IP. The **World Wide Web** is one service on it: linked pages viewed in a browser. Email, file transfer and video calls are other services.

```
 You type a URL
   → DNS finds the IP address
   → Browser connects to the web server
   → Server sends the page (HTTP/HTTPS)
   → Browser displays it
```

## Important definitions
- **URL**: full address of a resource, for example `https://example.com/about`.
- **Domain name**: human-readable name such as example.com.
- **IP address**: number identifying a host.
- **ISP**: Internet service provider.
- **Web browser**: Chrome, Firefox, Edge, Safari.
- **Web server**: computer and software that send web pages, for example Apache or IIS.
- **Search engine**: finds pages, for example Google or Bing. It is not a browser.

## Important facts for the exam
| Protocol | Use | Port |
| --- | --- | --- |
| HTTP | Web pages | 80 |
| HTTPS | Encrypted web pages | 443 |
| FTP | File transfer | 21 (control), 20 (data) |
| SMTP | Sending email | 25 |
| POP3 | Downloading email | 110 |
| IMAP | Reading email kept on the server | 143 |
| DNS | Name to IP address | 53 |
| DHCP | Automatic IP configuration | 67 and 68 |

- **WWW** was proposed by **Tim Berners-Lee** at CERN in 1989.
- **ARPANET** was the forerunner of the Internet.
- Top-level domains: `.com` commercial, `.org` organisation, `.edu` education, `.gov` government, `.in` India.
- A **cookie** is a small piece of data a site stores in your browser.

## Comparisons and differences
| POP3 | IMAP |
| --- | --- |
| Usually downloads mail to one device | Keeps mail on the server |
| Poor for many devices | Syncs across devices |

| HTTP | HTTPS |
| --- | --- |
| Plain text | Encrypted with TLS |
| Port 80 | Port 443 |

## Practical example
Email from ravi@example.com to sita@example.org: Ravi's program sends it with **SMTP**; Sita reads it with **IMAP** or **POP3**.

```
ravi ──SMTP──> mail server ──SMTP──> mail server ──IMAP/POP3──> sita
```

## Important exam points
- In an email address, the part after `@` is the domain.
- **CC** recipients are visible to all. **BCC** recipients are hidden.
- Spam is unwanted bulk email. Phishing is a fake message that steals details.
- `ping` tests reachability. `ipconfig` shows the Windows IP configuration. `nslookup` queries DNS.
- A padlock in the browser means the connection is encrypted. It does not prove the site is honest.

## Commonly confused
- **Internet vs WWW**: the network versus one service on it.
- **Browser vs search engine**: software versus website service.
- **Download vs upload**: to your device versus from your device.
- **DNS vs DHCP**: DNS looks up names; DHCP hands out addresses.

## Quick revision
1. Internet is the network; WWW is a service.
2. HTTP 80, HTTPS 443, DNS 53.
3. SMTP sends; POP3 and IMAP receive.
4. Tim Berners-Lee created the WWW.
5. URL contains protocol, domain and path.
6. BCC is hidden from other recipients.
7. A search engine is not a browser.

## Asked in past papers
- **ICANN**, through IANA, coordinates domain names and IP address blocks.
- **ISOC** (Internet Society, 1992) supports open internet standards.
- **ARPANET** (1969) was the network that led to the internet.
- **FTP** was first described by Abhay Bhushan in RFC 114 (1971).
- A browser opens web pages; a search engine such as Google is a website that finds them.

## Practice questions
**Q1 (Easy).** Which is a web browser?
- A) Google Search  B) Firefox  C) Gmail  D) Apache
- **Answer: B.**

**Q2 (Easy).** Which protocol is used to send email between servers?
- A) POP3  B) IMAP  C) SMTP  D) FTP
- **Answer: C.**

**Q3 (Medium).** In `https://shop.example.in/cart`, which part is the path?
- A) https  B) shop.example.in  C) .in  D) /cart
- **Answer: D.**

**Q4 (Medium).** Which service gives a new laptop its IP address automatically?
- A) DHCP  B) DNS  C) SMTP  D) HTTP
- **Answer: A.**

**Q5 (Medium).** You read the same mailbox on a phone and a PC and want read status to match. Use:
- A) POP3  B) IMAP  C) Telnet  D) FTP
- **Answer: B.**

**Q6 (Hard).** Which statement about a padlock on a website is correct?
- A) The site cannot be a scam  B) The site is government approved  C) The data in transit is encrypted  D) The site has no cookies
- **Answer: C.**

## Sources
- DGT COPA CTS 3.0, page 30: https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- HTTP, RFC 9110: https://www.rfc-editor.org/rfc/rfc9110
- SMTP, RFC 5321: https://www.rfc-editor.org/rfc/rfc5321
- IMAP, RFC 9051: https://www.rfc-editor.org/rfc/rfc9051
- Port numbers: https://www.iana.org/assignments/service-names-port-numbers
