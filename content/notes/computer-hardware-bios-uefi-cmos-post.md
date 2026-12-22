## Concept explanation
**Firmware** on the motherboard starts the computer before the operating system.

```
 Power on -> POST -> find boot device -> boot loader -> OS
```

## Important definitions
- **BIOS**: basic input output system.
- **UEFI**: modern firmware that replaces legacy BIOS.
- **CMOS**: small memory holding settings and clock, kept by a battery.
- **POST**: power on self test.
- **Flashing**: updating firmware.

## Important facts for the exam
- The usual CMOS battery is a **CR2032, 3 V** coin cell.
- Setup keys vary: **Del, F2, F10, Esc**.
- **Boot order** decides which device is tried first.
- Beep codes differ between BIOS makers.

## Comparisons and differences
| Legacy BIOS | UEFI |
| --- | --- |
| Text screens, keyboard | Graphical, mouse possible |
| MBR disks | GPT disks |
| No Secure Boot | Secure Boot |

| Cold boot | Warm boot |
| --- | --- |
| From power off | Restart |

## Practical example
To install Windows from a pen drive: enter setup, set **USB** first in boot order, save with F10 and restart.

## Important exam points
- **Secure Boot** allows only signed boot software.
- Removing the CMOS battery usually resets settings.
- A supervisor password can lock BIOS setup.
- Do not switch off during a firmware update.

## Commonly confused
- **BIOS vs CMOS**: the program versus the memory for its settings.
- **POST vs boot**: testing versus loading the OS.

## Quick revision
1. POST runs first.
2. CR2032 keeps the clock.
3. UEFI supports GPT and Secure Boot.
4. Del or F2 opens setup.
5. Change boot order to install an OS.

## More exam facts
| BIOS + MBR | UEFI + GPT |
| --- | --- |
| Disks up to 2 TB | Disks far larger than 2 TB |
| 4 primary partitions | 128 partitions in Windows |
| Text setup screen | Graphical setup, mouse support |
| No Secure Boot | Secure Boot |

- **Cold boot**: start from power off. **Warm boot**: restart with power on (Ctrl + Alt + Del / Restart).
- Boot sequence: power on > POST > BIOS/UEFI finds the boot device (boot order) > boot loader > operating system.
- Common setup keys: **Del**, **F2**, F10 or Esc (varies by maker).
- **Flashing** the BIOS means updating its firmware. Do not switch off during it.
- Beep codes vary by maker; repeated long beeps often mean a RAM fault.

## Practice questions
**Q1 (Easy).** What keeps the system clock running when the PC is off?
- A) RAM  B) CMOS battery  C) SMPS fan  D) Hard disk
- **Answer: B.**

**Q2 (Easy).** Which runs first when a PC is switched on?
- A) POST  B) Web browser  C) Desktop  D) Antivirus
- **Answer: A.**

**Q3 (Medium).** Secure Boot is a feature of:
- A) the RAM  B) legacy BIOS only  C) UEFI  D) the SMPS
- **Answer: C.**

**Q4 (Medium).** The voltage of a CR2032 cell is:
- A) 9 V  B) 3 V  C) 12 V  D) 1.5 V
- **Answer: B.**

**Q5 (Medium).** To boot from a pen drive you change the:
- A) screen resolution  B) mouse speed  C) file system of C:  D) boot order
- **Answer: D.**

**Q6 (Hard).** Updating the firmware on the BIOS chip is called:
- A) flashing  B) defragmenting  C) formatting  D) partitioning
- **Answer: A.**

## Sources
- DGT COPA CTS 3.0, pages 14-15 (topic scope): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
