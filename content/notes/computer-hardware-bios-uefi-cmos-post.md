> **Exam focus:** This topic gives **under 1 of the 100 questions**. The papers asked **where the BIOS is stored (flash ROM)** and **which program checks the hardware at start-up (BIOS, through POST)**. Also learn **CMOS and its battery**, **beep codes**, **UEFI vs legacy BIOS** and **the boot order**.

## 1. Understand the topic
When you press the power button, a small program in a chip on the motherboard starts the computer before the operating system loads.

```
 Power on → SMPS sends "Power Good" → CPU runs BIOS/UEFI from flash ROM
   → POST checks hardware → settings read from CMOS
   → boot device found (boot order) → boot loader → operating system
```

- **Cold boot**: starting from power off (power button). **Warm boot**: restart without switching off (**Ctrl + Alt + Del**, Restart).

## 2. BIOS
**BIOS** = **Basic Input Output System**.
- It is **firmware** stored in a **flash ROM (EEPROM) chip** on the motherboard, so it stays without power and can be **updated (flashed)**.
- Jobs: run **POST**, set up basic devices, read settings, find a boot device and hand over to the **boot loader**.
- Makers: **AMI**, **Award**, **Phoenix**, Insyde.
- **BIOS setup** is opened by a key at start-up: usually **Del**, **F2**, F10 or Esc (it depends on the maker).
- Settings: date and time, **boot order**, passwords, enabling devices, virtualisation, fan speeds.

## 3. POST
**POST** = **Power On Self Test**: the BIOS checks the CPU, RAM, graphics and keyboard before loading the OS.

- **One short beep** usually means POST passed.
- Other **beep codes** report a fault (they differ by maker). Common: repeated long beeps = **RAM problem**; one long and two or three short = **graphics card problem**.
- Newer boards show **POST codes** on a small display or debug LEDs.
- Errors such as "Keyboard error, press F1 to continue" or "CMOS checksum error" appear on screen.

## 4. CMOS and the battery
**CMOS** = **Complementary Metal Oxide Semiconductor**.
- A small memory that **stores the BIOS settings** (date, time, boot order).
- It is kept alive by a **coin cell battery**, usually **CR2032 (3 volts, lithium)**.
- **Signs of a dead CMOS battery**: the **date and time reset** every start, "CMOS checksum error" or "CMOS battery low" messages, settings lost.
- **Clearing CMOS** (a jumper or removing the battery for a minute) resets settings to default and removes a forgotten BIOS password.
- The **RTC** (real-time clock) keeps time with the same battery.

## 5. UEFI
**UEFI** = **Unified Extensible Firmware Interface**: the modern replacement for BIOS.

| Legacy BIOS | UEFI |
| --- | --- |
| 16-bit, text screens, keyboard only | 32/64-bit, graphical, mouse works |
| **MBR** disks: up to **2 TB**, 4 primary partitions | **GPT** disks: very large drives, up to 128 partitions |
| Slower boot | **Faster boot** |
| No Secure Boot | **Secure Boot**: only signed boot loaders run (stops boot malware) |

- **Windows 11 needs UEFI with Secure Boot and TPM 2.0** (Trusted Platform Module).
- **CSM** (Compatibility Support Module) lets UEFI boot old BIOS-style systems.

## 6. Boot order and flashing
- **Boot order (boot sequence)** is the list of devices checked for an OS: for example, USB, then SSD, then network (PXE). To install Windows from a pen drive, put USB first, or use the **one-time boot menu** (F12, F11 or Esc).
- **Flashing the BIOS** updates it from the maker's file. A power cut during flashing can **brick** the board; use a UPS. Some boards have **dual BIOS**.
- The **MBR** (Master Boot Record) is the first sector of a disk and holds the boot loader and partition table.

Try it: follow the computer from the power button to the login screen. Compare UEFI with legacy BIOS.

{{tool:boot}}

Spot it on screen: tap the right setting or message on drawn BIOS, POST and Windows screens.

{{tool:hwscreens}}

## 7. Asked in past papers
- The BIOS is stored in **flash ROM** on a modern motherboard.
- The **BIOS** checks the hardware (through **POST**) before the operating system starts.

## 8. Easily confused
| These | The deciding difference |
| --- | --- |
| **BIOS vs CMOS** | The program (in flash ROM) vs the memory that keeps its settings |
| **BIOS vs POST** | The firmware vs the self-test it runs |
| **BIOS vs UEFI** | Old, MBR, 2 TB vs new, GPT, Secure Boot |
| **MBR vs GPT** | 2 TB, 4 partitions vs huge disks, 128 partitions |
| **Cold vs warm boot** | From power off vs restart |
| **Clear CMOS vs flash BIOS** | Resets settings vs updates the firmware |

> **Trap:** The CMOS battery does **not** power the computer or store the BIOS program. It only keeps the **settings and clock** alive.

## 9. Memory aids
- **"BIOS Boots, POST Checks, CMOS Remembers."**
- **"Time keeps resetting? Change the coin cell (CR2032)."**
- **"UEFI: Unified, Extensible, Fast, Secure."**
- **"Del or F2 to enter setup; F12 for the boot menu."**

## 10. One-minute revision
1. BIOS = Basic Input Output System; firmware in flash ROM.
2. POST = Power On Self Test; one short beep = OK.
3. Beep codes show RAM or graphics faults.
4. CMOS stores settings; CR2032 3 V coin battery.
5. Dead battery: date and time reset, CMOS errors.
6. Clearing CMOS resets settings and BIOS passwords.
7. UEFI: GPT, Secure Boot, faster, mouse support.
8. Windows 11 needs UEFI, Secure Boot, TPM 2.0.
9. Boot order decides which drive starts first.
10. Cold boot from off; warm boot = restart.

## 11. Practice questions
**Q1 (Easy).** What does BIOS stand for?
- A) Basic Input Output System  B) Binary Integrated Operating System  C) Basic Internal Operating Software  D) Boot Input Output Setup
- **Answer: A.**

**Q2 (Easy).** Which program checks the hardware when the computer is switched on, before the OS starts?
- A) Device Manager  B) BIOS  C) Task Manager  D) Antivirus
- **Answer: B.** It runs POST.

**Q3 (Easy).** In which chip is the BIOS stored on a modern motherboard?
- A) RAM  B) Flash ROM  C) Cache  D) Hard disk
- **Answer: B.**

**Q4 (Medium).** What does POST stand for?
- A) Power On Self Test  B) Program Operating System Test  C) Power Output System Test  D) Primary Online Start Test
- **Answer: A.**

**Q5 (Medium).** The date and time reset every time a PC starts. What should be replaced?
- A) SMPS  B) CMOS battery  C) RAM  D) Hard disk
- **Answer: B.**

**Q6 (Medium).** Which battery is usually used for CMOS?
- A) AA 1.5 V  B) CR2032 3 V  C) 9 V  D) 12 V lead-acid
- **Answer: B.**

**Q7 (Medium).** Which firmware supports Secure Boot and GPT disks?
- A) Legacy BIOS  B) UEFI  C) CMOS  D) POST
- **Answer: B.**

**Q8 (Medium).** What is a restart without switching off called?
- A) Cold boot  B) Warm boot  C) Hard boot  D) Safe boot
- **Answer: B.**

**Q9 (Hard).** An MBR disk can be used up to about:
- A) 32 GB  B) 2 TB  C) 16 TB  D) No limit
- **Answer: B.**

**Q10 (Hard).** A user forgot the BIOS setup password. What is the usual fix?
- A) Format the hard disk  B) Clear the CMOS  C) Reinstall Windows  D) Replace the SMPS
- **Answer: B.**

## Sources
- UEFI Forum specifications: https://uefi.org/specifications
- Microsoft, Windows 11 system requirements: https://www.microsoft.com/windows/windows-11-specifications
- DGT COPA CTS 3.0 (computer hardware module): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Facts asked in the MPESB COPA papers of 2022 and 2024.
