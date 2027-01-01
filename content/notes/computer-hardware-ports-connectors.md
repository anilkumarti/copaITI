> **Exam focus:** Ports give **under 1 of the 100 questions**. The papers asked **which port takes a pen drive (USB)**. Learn **what each port connects**, **USB versions and speeds**, **video ports** and **the network jack (RJ-45)**.

## 1. Understand the topic
A **port** is a socket on the computer where a device's cable plugs in. A **connector** is the plug on the cable.

- **Serial** ports send bits one after another; **parallel** ports send several bits at once. Modern fast ports (USB, SATA, PCIe) are all serial.
- **Male** connectors have pins; **female** connectors have holes.
- **Hot-swappable** (hot-pluggable) ports can be plugged in while the computer is on: USB, HDMI, SATA (with support).

## 2. USB
**USB** = **Universal Serial Bus** (1996). One port type for pen drives, keyboards, mice, printers, phones and more; it also gives power.

| Version | Speed | Common name |
| --- | --- | --- |
| USB 1.1 | 12 Mbps | Full speed |
| **USB 2.0** | **480 Mbps** | High speed (black inside) |
| **USB 3.0** (3.2 Gen 1) | **5 Gbps** | SuperSpeed (**blue** inside) |
| USB 3.2 Gen 2 | 10 Gbps | |
| USB4 | 40 Gbps (USB4 v2: 80) | Uses the Type-C connector |

| Connector | Fact |
| --- | --- |
| **Type-A** | Flat rectangle on computers |
| Type-B | Square-ish; printers |
| Micro-USB | Older phones |
| **Type-C** | Small, **reversible**; phones and laptops; carries data, video and power (USB Power Delivery) |

- One USB host controller can support up to **127 devices** (with hubs).
- **Thunderbolt** (Intel and Apple) uses the Type-C shape at 40 Gbps or more.

## 3. Video and audio ports
| Port | Carries | Note |
| --- | --- | --- |
| **VGA**<small>Video Graphics Array</small> | **Analog video** | Blue, **15-pin** D-sub (3 rows); older monitors and projectors |
| **DVI**<small>Digital Visual Interface</small> | Digital (and sometimes analog) video | White; no audio |
| **HDMI**<small>High-Definition Multimedia Interface</small> | **Digital video + audio** | TVs, monitors, projectors |
| **DisplayPort** | Digital video + audio | Monitors; high refresh rates |
| **Audio 3.5 mm jacks** | Sound | **Green = speakers/headphones out**, **pink = microphone**, **blue = line in** |
| S/PDIF<small>Sony/Philips Digital Interface</small> | Digital audio | Optical (Toslink) or coaxial |

## 4. Network, storage and old ports
| Port | Connects | Note |
| --- | --- | --- |
| **RJ-45**<small>Registered Jack 45</small> | **Ethernet network cable** | 8 pins; LAN |
| **RJ-11**<small>Registered Jack 11</small> | **Telephone line**, DSL modem | 4 or 6 pins; smaller than RJ-45 |
| **SATA**<small>Serial Advanced Technology Attachment</small> | Hard disks, SSDs, DVD drives | 7-pin data; 15-pin power |
| eSATA | External SATA drives | |
| **PS/2**<small>Personal System/2</small> | Old keyboard (**purple**) and mouse (**green**) | 6-pin round |
| **Serial (COM)** | Old modems, devices | 9-pin male **DB-9** |
| **Parallel (LPT)** | Old printers | 25-pin female **DB-25** |
| Firewire (IEEE 1394) | Old video cameras | Apple |
| Card reader slot | SD cards | |

**Inside the PC (expansion slots)**
- **PCIe** (PCI Express) slots: x1, x4, **x16 (graphics cards)**.
- **M.2** slot for NVMe SSDs and Wi-Fi cards.
- Older: PCI, **AGP** (old graphics), ISA.

## 5. Wireless connections
| Type | Range and use |
| --- | --- |
| **Bluetooth** | About 10 m; earphones, mice; a **PAN** |
| **Wi-Fi** | Wireless LAN (IEEE 802.11) |
| **NFC**<small>Near Field Communication</small> | A few cm; tap-to-pay |
| **IrDA** (infrared) | Line of sight; old remotes and phones |

Try it: read the description and tap the port.

{{tool:portid}}

Plug it in: tap the socket on the back of a PC where each device goes. The colours are asked in the exam.

{{tool:backpanel}}

## 6. Asked in past papers
- A pen drive goes into the **USB** port. (VGA is for a monitor; RJ-45 is for a network cable.)

## 7. Easily confused
| These | The deciding difference |
| --- | --- |
| **VGA vs HDMI** | Analog video only vs digital video and audio |
| **RJ-45 vs RJ-11** | Network (8 pins) vs telephone (4 or 6 pins) |
| **USB 2.0 vs 3.0** | 480 Mbps, black vs 5 Gbps, blue |
| **Type-A vs Type-C** | Flat, one way vs small, reversible |
| **Serial vs parallel port** | DB-9 male vs DB-25 female |
| **PS/2 purple vs green** | Keyboard vs mouse |
| **Green vs pink audio jack** | Speakers out vs microphone in |

> **Trap:** In USB, the **S** stands for **Serial**, not "System" or "Speed": Universal **Serial** Bus.

## 8. Memory aids
- **"VGA: old, blue, analog."**
- **"RJ-45 for the LAN, RJ-11 for the phone (11 is smaller)."**
- **"Pink for the mic (lips), green for the ears."**
- **"Purple keyboard, green mouse."**
- **"USB 3 is blue, USB 2 is black."**

## 9. One-minute revision
1. USB = Universal Serial Bus; hot-swappable; up to 127 devices.
2. USB 2.0 480 Mbps; 3.0 5 Gbps (blue); USB4 40 Gbps.
3. Type-C is reversible and carries power and video.
4. VGA analog 15-pin; HDMI digital video + audio.
5. RJ-45 Ethernet; RJ-11 telephone.
6. SATA for drives; PCIe x16 for graphics cards.
7. PS/2 purple keyboard, green mouse.
8. Serial DB-9; parallel DB-25 (old printers).
9. Audio: green out, pink mic, blue line in.
10. Bluetooth about 10 m; NFC a few cm.

## 10. Practice questions
**Q1 (Easy).** Into which port is a pen drive inserted?
- A) VGA  B) USB  C) RJ-45  D) PS/2
- **Answer: B.**

**Q2 (Easy).** What does USB stand for?
- A) Universal System Bus  B) Universal Serial Bus  C) Unified Storage Bus  D) Ultra Speed Bus
- **Answer: B.**

**Q3 (Easy).** Which port carries both digital video and audio to a TV?
- A) VGA  B) HDMI  C) PS/2  D) RJ-11
- **Answer: B.**

**Q4 (Medium).** An Ethernet LAN cable uses which connector?
- A) RJ-11  B) RJ-45  C) DB-9  D) BNC only
- **Answer: B.**

**Q5 (Medium).** What is the speed of USB 2.0?
- A) 12 Mbps  B) 480 Mbps  C) 5 Gbps  D) 10 Gbps
- **Answer: B.**

**Q6 (Medium).** Which USB connector can be plugged in either way up?
- A) Type-A  B) Type-B  C) Type-C  D) Micro-B
- **Answer: C.**

**Q7 (Medium).** A pink 3.5 mm jack is for:
- A) Speakers  B) Microphone  C) Line in  D) Network
- **Answer: B.**

**Q8 (Medium).** Which port carries only analog video?
- A) HDMI  B) DisplayPort  C) VGA  D) USB-C
- **Answer: C.**

**Q9 (Hard).** Old parallel printer ports used which connector?
- A) DB-9  B) DB-25  C) RJ-45  D) DIN-6
- **Answer: B.**

**Q10 (Hard).** Which slot is used for a modern graphics card?
- A) PCIe x16  B) PCIe x1  C) ISA  D) SATA
- **Answer: A.**

## Sources
- USB Implementers Forum: https://www.usb.org/
- HDMI Licensing Administrator: https://www.hdmi.org/
- DGT COPA CTS 3.0 (computer hardware module): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Facts asked in the MPESB COPA papers of 2022 and 2024.
