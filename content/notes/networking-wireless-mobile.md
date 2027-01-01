> **Exam focus:** Usually **0 to 1 of the 100 questions** (estimate from the 2024 papers) come from wireless and mobile networks, but the facts are short and easy marks. Most asked: **Wi-Fi is IEEE 802.11**, **SSID**, **Wi-Fi security (WEP, WPA, WPA2, WPA3)**, **2.4 GHz vs 5 GHz**, **Bluetooth** (piconet, 802.15), **hotspot and tethering**, and **mobile generations (1G to 5G)**.

## 1. Understand the topic

A **wireless network** sends data by **radio waves** instead of cables.

- **WLAN** (Wireless LAN), called **Wi-Fi**, follows the **IEEE 802.11** family.
- An **access point (AP)** or **Wi-Fi router** joins wireless devices to the wired LAN.
- The **SSID** (Service Set Identifier) is the **name of the wireless network** you see in the list.

**Modes:** **Infrastructure mode** = devices talk through an access point (normal). **Ad hoc mode** = devices talk **directly to each other without an access point**.

## 2. Wi-Fi standards

| Standard | Wi-Fi name | Band | Top speed (theory) | Year |
| --- | --- | --- | --- | --- |
| 802.11b | (Wi-Fi 1) | 2.4 GHz | 11 Mbps | 1999 |
| 802.11a | (Wi-Fi 2) | 5 GHz | 54 Mbps | 1999 |
| 802.11g | (Wi-Fi 3) | 2.4 GHz | 54 Mbps | 2003 |
| **802.11n** | **Wi-Fi 4** | 2.4 and 5 GHz | 600 Mbps; brought **MIMO** | 2009 |
| **802.11ac** | **Wi-Fi 5** | 5 GHz | about 3.5–6.9 Gbps | 2013 |
| **802.11ax** | **Wi-Fi 6 / 6E** | 2.4 and 5 GHz (**6E adds 6 GHz**) | about 9.6 Gbps | 2019–2021 |
| 802.11be | Wi-Fi 7 | 2.4, 5 and 6 GHz | about 46 Gbps | 2024 |

**MIMO** (Multiple Input, Multiple Output) = **several antennas send and receive at the same time** for more speed.

**2.4 GHz vs 5 GHz:** 2.4 GHz has **longer range and passes walls better** but is slower and crowded (only **channels 1, 6 and 11 do not overlap**). 5 GHz is **faster with shorter range**.

**Access method:** Wi-Fi uses **CSMA/CA** (collision avoidance); wired Ethernet used CSMA/CD.

## 3. Wi-Fi security

| Method | Full form | Status |
| --- | --- | --- |
| Open | No password | Unsafe |
| **WEP** | Wired Equivalent Privacy | **Broken; can be cracked in minutes; never use** |
| WPA | Wi-Fi Protected Access (TKIP) | Old, weak |
| **WPA2** | WPA2 with **AES** encryption | Still common and acceptable |
| **WPA3** | Latest (2018), SAE handshake | **Strongest** |

Other router settings:

- **WPS** (Wi-Fi Protected Setup): join a device by **pressing a button** or typing a PIN; convenient but risky, so often turned off.
- **MAC filtering**: allows **only listed MAC addresses** to join.
- **Hiding the SSID** (turning off SSID broadcast): the name **does not show in the list**; users must type it. It is weak protection.
- **Guest network**: separate Wi-Fi for visitors.

**Better coverage:** place the access point **high and central**, away from metal and microwaves. A **range extender (repeater)** receives the signal and re-sends it to reach far rooms. A **mesh Wi-Fi** system uses several units working as one network.

## 4. Bluetooth and other short-range wireless

| Technology | Standard and range | Use |
| --- | --- | --- |
| **Bluetooth** | **IEEE 802.15.1**, **2.4 GHz**, about 10 m (class 2) | Earphones, mouse, file sharing; forms a **PAN** |
| **Infrared (IrDA)** | Line of sight, under 1 m | TV remote, old phones |
| **NFC** | Near Field Communication, about 4 cm | Tap-to-pay, phone pairing |
| **Zigbee** | IEEE 802.15.4, low power | Smart home sensors |
| **Li-Fi** | Uses **visible light from LED lamps** | Fast, cannot pass walls |
| **RFID**<small>Radio Frequency Identification</small> | Radio tags | Library books, FASTag toll |

A **piconet** is a Bluetooth network of **one master and up to 7 active slaves**. Several piconets joined form a **scatternet**. Bluetooth was named after the Danish king **Harald Bluetooth**.

## 5. Hotspot and tethering

- **Hotspot**: a place or device that gives internet over Wi-Fi.
- **Mobile hotspot / tethering**: a phone **shares its mobile data** with a laptop over **Wi-Fi**, **USB** or **Bluetooth**.

## 6. Mobile network generations

| Generation | Key technology | Main feature |
| --- | --- | --- |
| **1G** (1980s) | AMPS | **Analog voice** only |
| **2G** (1991) | **GSM**, CDMA | **Digital voice, SMS**; GPRS and EDGE gave slow data |
| **3G** (2001) | UMTS, HSPA | **Mobile internet**, video calls |
| **4G** (2009) | **LTE** (Long Term Evolution), WiMAX | **All-IP high-speed data**, HD video, VoLTE |
| **5G** (2019; India from Oct 2022) | NR (New Radio) | **Very high speed, very low latency**, IoT, smart cities |

- **GSM** = **Global System for Mobile communications**; uses a **SIM** (Subscriber Identity Module).
- **CDMA** = Code Division Multiple Access.
- **VoLTE** = Voice over LTE (calls over the 4G data network).
- **IMEI** = the 15-digit number that identifies the phone handset.

Try it: sort Wi-Fi standards, short-range wireless and 1G to 5G, then put Wi-Fi security in order.

{{tool:wireless}}

See wireless as pictures: how far each technology reaches, the Wi-Fi timeline, the three 2.4 GHz channels that do not overlap, a router's settings page, 1G to 5G as steps, and a Bluetooth piconet of 1 + 7.

{{tool:wirelesslab}}

## 7. Exam insights
**Wi-Fi generations to remember:**

| Name | Standard | Band | Year |
| --- | --- | --- | --- |
| Wi-Fi 4 | 802.11n | 2.4 and 5 GHz | 2009 |
| Wi-Fi 5 | **802.11ac** | 5 GHz | 2013 |
| Wi-Fi 6 / 6E | **802.11ax** | 2.4, 5 (6E adds 6 GHz) | 2019 / 2020 |
| Wi-Fi 7 | 802.11be | 2.4, 5 and 6 GHz | 2024 |

**2.4 GHz vs 5 GHz:** 2.4 GHz goes **further and through walls** but is slower and crowded (only 3 non-overlapping channels: **1, 6 and 11**); 5 GHz is **faster** with more channels but shorter range.

**Security, best to worst:** **WPA3** (SAE) > **WPA2** (AES) > WPA (TKIP) > **WEP** (broken). An **open network** has no encryption at all.

**Mobile generations, one line each:** 1G analog voice; **2G GSM** digital voice and SMS; 3G mobile internet; **4G LTE** all-IP, VoLTE calls; **5G** very high speed and low latency (launched in India in **October 2022**).

> **Trap:** Bluetooth is a **PAN** technology (about 10 m), on **2.4 GHz** like most Wi-Fi; it is not a kind of Wi-Fi.

## 8. Asked in past papers

- IEEE standard family for wireless LAN (Wi-Fi) → **802.11**.

## 9. Easily confused

- **802.11 vs 802.3 vs 802.15**: Wi-Fi vs **Ethernet** vs **Bluetooth/PAN**.
- **SSID vs password**: SSID is only the **network name**.
- **WEP vs WPA3**: WEP is the **weakest**, WPA3 the **strongest**.
- **Hotspot vs access point**: an access point extends a LAN; a phone hotspot shares mobile data.
- **Ad hoc vs infrastructure**: no AP vs through an AP.

## 10. Memory aids

- "**11 is in the air**" (802.11 = wireless); "**3 is on the wire**" (802.3 = Ethernet).
- Security, worst to best: **W-E-P is "Weak, Easy, Pickable"**, then WPA, WPA2, **WPA3**.
- Bluetooth piconet: **1 + 7 = 8** devices.
- "Wi-Fi **6E** = **6** GHz Extended".

## 11. One-minute revision

- Wi-Fi = IEEE 802.11; SSID = network name; AP joins wireless to wired.
- Wi-Fi 4 = 802.11n, Wi-Fi 5 = 802.11ac, Wi-Fi 6 = 802.11ax; 6E adds 6 GHz.
- 2.4 GHz: longer range, channels 1/6/11; 5 GHz: faster, shorter range.
- WEP broken; WPA2-AES fine; WPA3 strongest. WPS = push button.
- Bluetooth 802.15.1, 2.4 GHz, piconet 1 + 7. 4G = LTE; GSM uses SIM.

## 12. Practice questions

**Q1 (Easy).** What is an SSID?
- A) The Wi-Fi password  B) The name of a wireless network  C) The router's IP address  D) A type of antenna
- **Answer: B.**

**Q2 (Easy).** Which IEEE standard family covers Wi-Fi?
- A) 802.3  B) 802.5  C) 802.11  D) 802.15
- **Answer: C.**

**Q3 (Easy).** Which Wi-Fi security option is the strongest?
- A) WEP  B) WPA  C) WPA2  D) WPA3
- **Answer: D.**

**Q4 (Medium).** Compared with 2.4 GHz, the 5 GHz Wi-Fi band generally gives:
- A) Longer range and lower speed  B) Higher speed and shorter range  C) The same speed and range  D) No support for laptops
- **Answer: B.**

**Q5 (Medium).** A Bluetooth piconet has one master and how many active slaves at most?
- A) 3  B) 5  C) 7  D) 15
- **Answer: C.**

**Q6 (Medium).** A phone shares its mobile data with a laptop over USB. This is called:
- A) Roaming  B) Tethering  C) Bridging  D) Pairing
- **Answer: B.**

**Q7 (Medium).** Which mobile generation brought all-IP high-speed data through LTE?
- A) 2G  B) 3G  C) 4G  D) 1G
- **Answer: C.**

**Q8 (Hard).** Which access method do Wi-Fi networks use?
- A) CSMA/CD  B) CSMA/CA  C) Token passing  D) Polling
- **Answer: B.** A radio cannot detect collisions while sending, so it avoids them.

**Q9 (Medium).** Which Wi-Fi band reaches furthest through walls?
- A) 2.4 GHz  B) 5 GHz  C) 6 GHz  D) 60 GHz
- **Answer: A.** Lower frequencies travel further and pass obstacles better.

**Q10 (Hard).** Which Wi-Fi security uses SAE to protect the password exchange?
- A) WEP  B) WPA (TKIP)  C) WPA2  D) WPA3
- **Answer: D.**

## Sources

- IEEE 802.11 working group: https://www.ieee802.org/11/
- Wi-Fi Alliance, Wi-Fi generations and WPA3: https://www.wi-fi.org
- Bluetooth SIG, technology overview: https://www.bluetooth.com
- DGT COPA CTS 3.0 (networking scope): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Facts asked in the MPESB COPA papers of 2022 and 2024.
