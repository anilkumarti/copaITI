> **Exam focus:** About **1 to 2 of the 100 questions** (estimate from the 2024 papers) come from IP addressing. Most asked: **IPv4 is 32 bits, IPv6 is 128 bits**, **address classes and their ranges**, **default subnet masks**, **private addresses**, **IPv6 format** (8 groups of 4 hex digits, colons), **MAC address** (48 bits), and simple **subnetting** (hosts in a /24, /26, /28).

## 1. Understand the topic

Every device on a network needs an address so data can find it.

- **IP address**: a **logical** address, set by software or DHCP; it **can change** when the device moves. Used by **routers** (Network layer).
- **MAC address**: a **physical (hardware)** address **burned into the network card**; **48 bits**, written as 12 hex digits such as `00-1A-2B-3C-4D-5E`. Used by **switches** (Data Link layer).

**Static IP** = typed in by hand, stays the same (servers, printers). **Dynamic IP** = given by **DHCP** for a lease period.

## 2. IPv4

- **32 bits**, written as **4 numbers (octets) separated by dots**: **dotted decimal**, for example `192.168.1.10`.
- Each octet is **8 bits**, so each number is **0 to 255**.
- About **4.3 billion** (2³²) addresses in all, which is why they ran out.

**Binary place values for one octet:** 128 64 32 16 8 4 2 1. Example: `11000000` = 128 + 64 = **192**.

## 3. Address classes

| Class | First octet | Default mask | Prefix | Use |
| --- | --- | --- | --- | --- |
| **A** | **1–126** | 255.0.0.0 | /8 | Very large networks |
| **B** | **128–191** | 255.255.0.0 | /16 | Medium networks |
| **C** | **192–223** | **255.255.255.0** | **/24** | Small networks |
| **D** | 224–239 | none | | **Multicast** |
| **E** | 240–255 | none | | **Experimental / reserved** |

**127.x.x.x** is the **loopback** range (127.0.0.1 = this computer, "localhost"), so Class A stops at 126.

## 4. Special addresses

| Address | Meaning |
| --- | --- |
| **Private ranges** (not used on the internet) | **10.0.0.0–10.255.255.255**, **172.16.0.0–172.31.255.255**, **192.168.0.0–192.168.255.255** |
| **127.0.0.1** | Loopback (test your own network software) |
| **169.254.x.x** | **APIPA / link-local**: the PC **could not reach a DHCP server** and gave itself an address |
| **0.0.0.0** | "This network"; **0.0.0.0/0** in a routing table is the **default route** |
| **255.255.255.255** | Limited broadcast to every host on the local network |

**Public IP** = unique on the whole internet, given by the ISP. **NAT** (Network Address Translation) on the router lets **many private addresses share one public address**. **PAT** (NAT overload) tells them apart by **port numbers**. **Port forwarding** lets outside users reach one inside server.

## 5. Subnet mask, network and gateway

The **subnet mask** (also 32 bits) shows which part of the address is the **network** and which is the **host**. The 1-bits mark the network part.

- `255.255.255.0` = 24 ones = **/24** (CIDR or slash notation).
- **Network address**: all host bits 0 (for 192.168.1.25/24 → **192.168.1.0**). It cannot be given to a PC.
- **Broadcast address**: all host bits 1 (→ **192.168.1.255**).
- **Default gateway**: the address of the **router on your own network**; a PC sends all traffic for **other networks** to it.

**CIDR** (Classless Inter-Domain Routing) writes the mask as a slash number and ignores the old classes.

## 6. Subnetting quick rules

- **Usable hosts = 2^(host bits) − 2** (minus the network and broadcast addresses).
- Host bits = 32 − prefix.

| Prefix | Mask | Host bits | Usable hosts | Block size |
| --- | --- | --- | --- | --- |
| /24 | 255.255.255.0 | 8 | **254** | 256 |
| /25 | 255.255.255.128 | 7 | 126 | 128 |
| /26 | 255.255.255.192 | 6 | **62** | 64 |
| /27 | 255.255.255.224 | 5 | 30 | 32 |
| /28 | 255.255.255.240 | 4 | **14** | 16 |
| /29 | 255.255.255.248 | 3 | 6 | 8 |
| /30 | 255.255.255.252 | 2 | **2** (router-to-router link) | 4 |

**Example:** which network is 192.168.5.70/26 in? Block size 64: networks start at 0, 64, 128, 192. 70 is between 64 and 127, so the network is **192.168.5.64** and the broadcast is 192.168.5.127.

**Valid masks** only use the octet values **0, 128, 192, 224, 240, 248, 252, 254, 255**, with all 255s first.

Try it: type any address with a prefix, such as `192.168.5.70/26`, and check your own working.

{{tool:subnet}}

See it as pictures: flip the 8 bit switches of an octet, find a class on the first-octet strip, watch the mask split network bits from host bits, pick the subnet block an address falls in, read what an address means, and squeeze an IPv6 address.

{{tool:iplab}}

## 7. IPv6

- **128 bits**, written as **8 groups of 4 hexadecimal digits separated by colons**: `2001:0db8:0000:0000:0000:0000:0000:0001`.
- Short form: drop leading zeros in a group, and replace **one** run of all-zero groups with **`::`** → `2001:db8::1`.
- **::1** = IPv6 loopback. **FE80::/10** = **link-local**. Addresses starting **2000::/3** are global (public).
- IPv6 has **no broadcast**; it uses **multicast** and **anycast** instead.
- **SLAAC** lets a device make its own address from the router's advertised prefix, without DHCP.
- **Dual stack** = running IPv4 and IPv6 together.
- Introduced because **IPv4 addresses were running out**; it also has built-in IPsec and simpler headers.

## 8. Exam insights
**How subnetting questions are solved in four steps** (no binary needed):
1. Host bits = 32 − prefix. Usable hosts = 2^(host bits) − 2.
2. **Block size** = 256 − the last mask octet that is not 0 or 255 (for /26: 256 − 192 = **64**).
3. Networks start at multiples of the block size: 0, 64, 128, 192.
4. The address falls in one block: its start is the **network**, the next block's start − 1 is the **broadcast**, everything between is usable.

**Worked example:** 172.16.45.200/27 → mask 255.255.255.224, block 32 → blocks 192–223 → network **172.16.45.192**, broadcast **172.16.45.223**, usable **.193 to .222** (30 hosts).

**Reverse question:** "Smallest subnet for 50 hosts?" Find the smallest 2ⁿ − 2 that is 50 or more: 2⁶ − 2 = 62, so 6 host bits → **/26**.

| Question wording | What it really asks |
| --- | --- |
| "How many hosts / usable addresses" | 2ⁿ − 2 |
| "How many addresses / IPs in the block" | 2ⁿ (no −2) |
| "How many subnets from a /24 using /27" | 2^(27 − 24) = **8** |
| "Which is a valid host address" | Not the network, not the broadcast, inside the range |

Practise it in a workshop: decide if two PCs are on the same network by ANDing with the mask, find the wrong setting on a PC that cannot connect, pick the smallest subnet for a number of hosts, watch NAT share one public address, and race a 60-second subnet sprint.

{{tool:ipplay}}

> **Trap:** Class is decided **only by the first octet**. 172.32.1.1 is Class B but **public**; only 172.16–172.31 is private.

> **Remember:** A PC with 169.254.x.x is not "on the internet with a strange IP": it **failed to get an address from DHCP**. Check the cable or the DHCP server first.

## 9. Asked in past papers

- Hex digits in each IPv6 group → **4**; how the 8 groups are separated → **colons**.
- Bits in an IPv4 subnet mask → **32**.
- Default subnet mask for Class C → **255.255.255.0**.

## 10. Easily confused

- **IP vs MAC**: IP = logical, 32/128 bits, can change; MAC = physical, **48 bits**, fixed in the NIC.
- **IPv4 vs IPv6**: 32 vs **128** bits; dots vs **colons**; decimal vs **hex**; has broadcast vs **no broadcast**.
- **127 vs 169.254**: 127.0.0.1 = loopback; 169.254 = **DHCP failed**.
- **Network vs broadcast address**: host bits all 0 vs all 1; neither can be given to a PC.
- **Class C range**: starts at **192**, not 191 (191 is still Class B).

## 11. Memory aids

- Class first octets: **A 1, B 128, C 192, D 224, E 240**: from 128, add 64, then 32, then 16.
- Private ranges: "**10**, **172.16 to 31**, **192.168**".
- **Hosts = 2ⁿ − 2.** "Two are always reserved: the network's name and its loudspeaker (broadcast)."
- IPv6: **8 × 16 = 128**. IPv4: **4 × 8 = 32**.

## 12. One-minute revision

- IPv4 = 32 bits, 4 octets, 0–255, dotted decimal. IPv6 = 128 bits, 8 groups of 4 hex, colons, `::` once.
- A 1–126 /8; B 128–191 /16; C 192–223 /24; D multicast; E experimental.
- Private: 10/8, 172.16–31, 192.168. Loopback 127.0.0.1. APIPA 169.254.
- Default gateway = your router. NAT shares one public IP.
- /24 = 254 hosts; /26 = 62; /28 = 14; /30 = 2.

## 13. Practice questions

**Q1 (Easy).** How many bits are in an IPv4 address?
- A) 16  B) 32  C) 64  D) 128
- **Answer: B.**

**Q2 (Easy).** Which of these is a private IP address?
- A) 8.8.8.8  B) 192.168.10.5  C) 172.32.0.1  D) 100.1.1.1
- **Answer: B.** 172.32 is outside 172.16–172.31.

**Q3 (Easy).** The address 10.0.0.1 belongs to which class?
- A) Class A  B) Class B  C) Class C  D) Class D
- **Answer: A.**

**Q4 (Medium).** A computer shows the address 169.254.20.7. What does this mean?
- A) It has a public address  B) It could not get an address from DHCP  C) It is the loopback address  D) It is a multicast address
- **Answer: B.**

**Q5 (Medium).** How many usable host addresses are in a /27 network?
- A) 32  B) 30  C) 62  D) 14
- **Answer: B.** 2⁵ − 2 = 30.

**Q6 (Medium).** What is the short form of 2001:0db8:0000:0000:0000:0000:0000:0005?
- A) 2001:db8::5  B) 2001::db8::5  C) 2001:db8:5  D) 21:db8::5
- **Answer: A.** `::` may appear only once.

**Q7 (Medium).** How long is a MAC address?
- A) 32 bits  B) 48 bits  C) 64 bits  D) 128 bits
- **Answer: B.**

**Q8 (Hard).** The host 10.1.1.130/25 is in which network?
- A) 10.1.1.0  B) 10.1.1.64  C) 10.1.1.128  D) 10.1.1.192
- **Answer: C.** Block size 128: networks start at 0 and 128.

**Q9 (Medium).** How many usable host addresses does a /27 subnet have?
- A) 32  B) 30  C) 62  D) 14
- **Answer: B.** 5 host bits: 2⁵ − 2 = 30.

**Q10 (Hard).** What is the broadcast address of 192.168.10.100/28?
- A) 192.168.10.111  B) 192.168.10.127  C) 192.168.10.96  D) 192.168.10.255
- **Answer: A.** Block 16: the block is 96–111, so 96 is the network and 111 the broadcast.

## Sources

- RFC 791 (IPv4), RFC 1918 (private addresses), RFC 4632 (CIDR), RFC 8200 (IPv6), RFC 5952 (IPv6 text format).
- IANA IPv4 special-purpose address registry: https://www.iana.org/assignments/iana-ipv4-special-registry
- DGT COPA CTS 3.0 (networking scope): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Facts asked in the MPESB COPA papers of 2022 and 2024.
