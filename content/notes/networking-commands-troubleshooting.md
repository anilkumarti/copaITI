> **Exam focus:** Usually **0 to 1 of the 100 questions** (estimate from the 2024 papers) come from network commands and sharing, and the practical exam uses them every day. Most asked: **what ipconfig, ping, tracert, netstat, nslookup, arp, hostname and getmac show**, **Linux equivalents** (ifconfig, ip addr, traceroute), **what 169.254.x.x and "Request timed out" mean**, and **sharing files and printers** in Windows (workgroup, domain, SMB, Samba).

## 1. Understand the topic

When a network does not work, a technician checks it **layer by layer**: cable and link light → IP address → gateway → DNS → the website. Windows commands are typed in **Command Prompt (cmd)**; Linux commands in the **terminal**.

## 2. Windows network commands

| Command | What it does |
| --- | --- |
| **ipconfig** | Shows the **IP address, subnet mask and default gateway** |
| **ipconfig /all** | Adds the **MAC (physical) address**, DHCP server, DNS servers and lease times |
| **ipconfig /release** then **/renew** | **Gives up** the DHCP address, then **asks for a new one** |
| **ipconfig /flushdns** | **Clears the saved DNS answers** (DNS cache) |
| **ping** host | Tests if another computer **answers**, using **ICMP echo**; shows reply time and TTL |
| **ping -t** | Keeps pinging **until stopped with Ctrl + C** |
| **ping -n 10** | Sends 10 pings (Windows sends 4 by default) |
| **tracert** host | Lists **every router (hop) on the way** to a host |
| **pathping** host | Traces the route, then **measures packet loss at each router** |
| **netstat -a / -an** | Lists **active TCP connections and listening ports** |
| **nslookup** name | **Asks a DNS server** for a name's IP address |
| **arp -a** | Shows the **ARP cache**: IP addresses and their MAC addresses |
| **getmac** | Shows the MAC address of each network card |
| **hostname** | Shows the **computer's name** |
| **route print** | Shows the routing table |
| **nbtstat** | Shows NetBIOS name information |
| `net use Z: \\PC\Share` | Maps a shared folder to drive Z: |
| **net share** | Lists the folders this PC is sharing |

## 3. Linux equivalents

| Windows | Linux |
| --- | --- |
| ipconfig | **ifconfig** (old) or **ip addr** (modern) |
| tracert | **traceroute** |
| ping (4 times) | ping (**keeps going until Ctrl + C**; use `-c 4` for 4) |
| nslookup | nslookup or **dig** |
| netstat | netstat or **ss** |
| route print | **ip route** |

## 4. Reading the results

| What you see | What it means | What to do |
| --- | --- | --- |
| Address **169.254.x.x** | **APIPA**: the PC **did not get an address from DHCP** | Check the cable, switch and DHCP server; ipconfig /renew |
| **"Request timed out"** | **No reply came back within the time limit** (host off, firewall, broken link) | Check the host and firewall |
| **"Destination host unreachable"** | A router (or your PC) has **no route** to that network | Check the gateway and addresses |
| Can ping **8.8.8.8** but **cannot open sites by name** | **DNS problem** | Check DNS settings; ipconfig /flushdns; nslookup |
| **"Connected, no internet"** | Wi-Fi/LAN link is fine, but **the router has no internet** | Check the ISP line or router |
| Two PCs show an **IP address conflict** | Both were given the **same IP address** | Use DHCP or change one static address |
| Link light **off** on the NIC or switch port | **No physical connection** | Check the cable and port |
| **ping 127.0.0.1** fails | The **TCP/IP software** on the PC itself is faulty | Reset or reinstall the network stack |

**Troubleshooting order (bottom-up):** ping 127.0.0.1 (own stack) → ping own IP → ping default gateway → ping an outside IP → ping a name (DNS).

Try it: run the commands in a practice prompt and tap a line to see what it means. Then pick the next command for each problem.

{{tool:terminal}}

## 5. Sharing files and printers in Windows

- **Workgroup**: a **peer-to-peer** group; each PC keeps its own user accounts; no central server.
- **Domain**: user accounts and logins are controlled centrally by a **domain controller** running **Active Directory**.
- **Network discovery**: the setting that lets this PC **see other computers and be seen**.
- **Network profile**: choose **Public** (hidden, safer) on station or café Wi-Fi; **Private** at home or in the lab.
- **Share a folder:** right-click → Properties → **Sharing** tab → Advanced Sharing.
- **Share permissions** (Read, Change, Full Control) and **NTFS permissions** both apply; the user gets the **more restrictive** of the two.
- A share name ending in **$** (for example Data$) is a **hidden share**: it does not show when browsing.
- Open a share with a **UNC path**: `\\Computer\Share` (for example `\\LAB1\Reports` in the Run box).
- **Mapping a network drive** = giving a shared folder a drive letter such as Z:.
- Windows file and printer sharing uses **SMB** (Server Message Block), port 445.
- **Samba** lets **Linux or UNIX share files and printers with Windows** using SMB.
- **Printer sharing**: the PC the printer is attached to must be **switched on** and sharing it; or use a **network printer** with its own IP.

## 6. Exam insights
**Troubleshoot from the bottom up** (the order examiners expect):
1. **Cable and lights**: is the link LED on? (Physical)
2. **`ipconfig`**: is there an IP? **169.254.x.x = no DHCP**; 0.0.0.0 = no link.
3. **`ping 127.0.0.1`**: the computer's own TCP/IP stack works.
4. **`ping` the default gateway**: the local network works.
5. **`ping 8.8.8.8`**: the internet works (by IP).
6. **`ping google.com` / `nslookup google.com`**: **DNS** works. If step 5 works but this fails, the problem is DNS.
7. **`tracert`**: where along the path the packets stop.

| Symptom | Command that proves it | Fix |
| --- | --- | --- |
| New IP needed from DHCP | `ipconfig /release` then `/renew` | |
| Website opens by IP but not by name | `nslookup`, `ipconfig /flushdns` | Fix DNS server setting |
| "Request timed out" | `ping`, `tracert` | Firewall, cable or route |
| Which programs use which ports | `netstat -ano` | |
| MAC of the gateway | `arp -a` | |

> **Trap:** `ping` uses **ICMP**, not TCP or UDP, so it has **no port number**. A firewall can block ping while the website still works.

## 7. Asked in past papers

- Software that lets Linux or UNIX share files and printers with Windows → **Samba**.

## 8. Easily confused

- **ping vs tracert**: ping = "are you there?"; tracert = "**which routers** are on the way?"
- **tracert vs pathping**: pathping adds **packet loss at each hop**.
- **ipconfig vs ifconfig**: Windows vs Linux.
- **arp -a vs getmac**: arp -a shows **other** devices' MACs it has learned; getmac shows **your own**.
- **Workgroup vs domain**: no central control vs central domain controller.
- **169.254 vs 127.0.0.1**: DHCP failed vs loopback.

## 9. Memory aids

- "**I** **P**ing **T**he **N**et **N**ow": **I**pconfig, **P**ing, **T**racert, **N**etstat, **N**slookup, the five most asked.
- **nslookup** = **n**ame **s**erver **lookup**.
- **UNC** starts with **two backslashes**: "two doors to another PC".

## 10. One-minute revision

- ipconfig (/all, /release, /renew, /flushdns); ping (ICMP, -t); tracert; pathping; netstat; nslookup; arp -a; getmac; hostname.
- Linux: ifconfig / ip addr, traceroute, dig.
- 169.254 = no DHCP; timed out = no reply; IP OK but no names = DNS.
- Workgroup = P2P; domain = domain controller (Active Directory).
- `\\PC\Share`; map drive; $ = hidden share; SMB; Samba for Linux.

## 11. Practice questions

**Q1 (Easy).** Which Windows command shows the IP address, subnet mask and default gateway?
- A) ping  B) ipconfig  C) tracert  D) hostname
- **Answer: B.**

**Q2 (Easy).** Which command tests whether another computer answers on the network?
- A) ping  B) netstat  C) getmac  D) nslookup
- **Answer: A.**

**Q3 (Easy).** Which command shows the computer's name?
- A) ipconfig  B) hostname  C) arp -a  D) route print
- **Answer: B.**

**Q4 (Medium).** A PC can ping 8.8.8.8 but cannot open any website by name. What is most likely wrong?
- A) The cable  B) The network card  C) DNS  D) The monitor
- **Answer: C.**

**Q5 (Medium).** Which command lists every router a packet passes through?
- A) ping  B) tracert  C) ipconfig  D) arp
- **Answer: B.**

**Q6 (Medium).** Which pair of commands gives up the DHCP address and asks for a new one?
- A) ipconfig /all and /flushdns  B) ipconfig /release and /renew  C) ping -t and -n  D) netstat -a and -n
- **Answer: B.**

**Q7 (Medium).** What does a $ at the end of a Windows share name do?
- A) Makes it read-only  B) Hides it from network browsing  C) Encrypts it  D) Charges for access
- **Answer: B.**

**Q8 (Hard).** In a Windows domain, logins are checked centrally by the:
- A) DHCP server  B) Domain controller  C) DNS cache  D) Workgroup leader
- **Answer: B.**

**Q9 (Medium).** `ping 8.8.8.8` works but `ping google.com` fails. What is the most likely problem?
- A) Network cable  B) DNS  C) Network card  D) Default gateway
- **Answer: B.** Reaching an IP shows the network and internet work; only name lookup fails.

**Q10 (Hard).** Which command shows open connections and the process IDs using them in Windows?
- A) `ipconfig /all`  B) `netstat -ano`  C) `arp -a`  D) `tracert`
- **Answer: B.**

## Sources

- Microsoft Learn, Windows commands reference (ipconfig, ping, tracert, netstat, nslookup): https://learn.microsoft.com/windows-server/administration/windows-commands/windows-commands
- Samba project: https://www.samba.org
- DGT COPA CTS 3.0 (networking scope): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Facts asked in the MPESB COPA papers of 2022 and 2024.
