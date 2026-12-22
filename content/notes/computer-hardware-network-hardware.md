## Concept explanation
**Network hardware** lets computers share data and the Internet.

```
 PC (NIC) - switch - router - modem/ONT - ISP
              |
         access point ~~ phone
```

## Important definitions
- **NIC**: network interface card with a MAC address.
- **Modem**: modulator-demodulator.
- **Access point**: gives Wi-Fi access to a wired LAN.
- **Patch panel**: fixed termination point for cables.

## Important facts for the exam
| Device | Job |
| --- | --- |
| Hub | Repeats to all ports |
| Switch | Forwards by MAC address |
| Router | Forwards by IP address |
| Repeater | Regenerates signals |
| Modem | Converts signals for the line |

- A MAC address is **48 bits**, written as 12 hex digits.
- UTP segments: up to **100 m**.

## Comparisons and differences
| Managed switch | Unmanaged switch |
| --- | --- |
| Can be configured | Plug and play |

| 2.4 GHz Wi-Fi | 5 GHz Wi-Fi |
| --- | --- |
| Longer range | Faster, shorter range |

## Practical example
A far room has weak Wi-Fi. Add an access point there, connected to the switch by cable.

## Important exam points
- Link lights on a port show a physical connection.
- **PoE** powers devices such as cameras through the network cable.
- A home 'Wi-Fi router' often combines router, switch and access point.

## Commonly confused
- **Access point vs router**: wireless bridge versus network-to-network forwarding.
- **MAC vs IP**: hardware address versus logical address.

## Quick revision
1. Switch uses MAC, router uses IP.
2. MAC is 48 bits.
3. UTP limit 100 m.
4. PoE sends power on the cable.
5. 5 GHz is faster, 2.4 GHz reaches farther.

## More exam facts
| Device | OSI layer | Sends data by |
| --- | --- | --- |
| Hub / repeater | 1 Physical | to all ports |
| Switch / bridge | 2 Data link | MAC address |
| Router | 3 Network | IP address |
| Gateway | many layers | translating protocols |

- **UTP** cable: up to **100 m** per run. Cat5e: 1 Gbps; Cat6: 1 Gbps (10 Gbps short runs).
- **Straight-through** (same standard both ends): PC to switch. **Crossover** (T568A one end, T568B other): PC to PC (older devices).
- Fibre: **single-mode** for long distance, **multimode** for short. Connectors SC, LC, ST.
- **BNC** for coaxial. **Access point** joins Wi-Fi devices to a wired LAN.
- MAC address: 48 bits, 12 hex digits.

## Practice questions
**Q1 (Easy).** A MAC address is how many bits long?
- A) 48  B) 128  C) 32  D) 64
- **Answer: A.**

**Q2 (Easy).** Which device forwards data using IP addresses?
- A) Repeater  B) Router  C) Patch panel  D) Hub
- **Answer: B.**

**Q3 (Medium).** PoE stands for:
- A) Packet on Error  B) Port of Entry  C) Protocol of Exchange  D) Power over Ethernet
- **Answer: D.**

**Q4 (Medium).** Which Wi-Fi band usually reaches farther through walls?
- A) 6 GHz  B) 2.4 GHz  C) 60 GHz  D) 5 GHz
- **Answer: B.**

**Q5 (Medium).** Which device is used to add wireless access to a wired LAN?
- A) Crimper  B) Repeater for UTP  C) Access point  D) UPS
- **Answer: C.**

**Q6 (Hard).** The first 24 bits of a MAC address usually identify the:
- A) manufacturer  B) port number  C) network number  D) user account
- **Answer: A.**

## Sources
- DGT COPA CTS 3.0, pages 14-15 (topic scope): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- IEEE standards: https://standards.ieee.org/
