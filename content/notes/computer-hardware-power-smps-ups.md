## Concept explanation
The **SMPS** converts mains AC (230 V, 50 Hz in India) into low DC voltages. A **UPS** gives battery power when the mains fails.

```
 AC mains -> SMPS -> +3.3 V, +5 V, +12 V DC -> parts
```

## Important definitions
- **AC**: alternating current. **DC**: direct current.
- **Wattage**: power capacity of a supply.
- **Inverter**: converts DC to AC.
- **Surge**: sudden rise in voltage.

## Important facts for the exam
| Wire colour | Output |
| --- | --- |
| Orange | +3.3 V |
| Red | +5 V |
| Yellow | +12 V |
| Black | Ground |
| Purple | +5 V standby |
| Green | Power-on signal |

- The main ATX connector has **24 pins** (older boards 20).

## Comparisons and differences
| UPS type | Change to battery |
| --- | --- |
| Offline (standby) | Short delay |
| Line-interactive | Short delay, regulates voltage |
| Online (double conversion) | No delay |

| UPS | Stabiliser |
| --- | --- |
| Backup and protection | Voltage regulation only |

## Practical example
Lights flicker and the PC restarts. A UPS keeps it running long enough to save work and shut down properly.

## Important exam points
- An SMPS holds charge in capacitors even after unplugging: **do not open it**.
- UPS capacity is rated in **VA**.
- Earthing protects people and equipment.

## Commonly confused
- **Watt vs VA**: real power versus apparent power.
- **UPS vs inverter for home**: instant computer backup versus longer household backup.

## Quick revision
1. SMPS: AC to DC.
2. Yellow is 12 V, red is 5 V.
3. Online UPS has no switching delay.
4. 24-pin main connector.
5. Never open an SMPS casually.

## More exam facts
| ATX wire | Voltage / signal |
| --- | --- |
| Yellow | +12 V |
| Red | +5 V |
| Orange | +3.3 V |
| Black | Ground |
| Green | PS_ON (turns the SMPS on) |
| Purple | +5 V standby |
| Grey | Power Good |

| UPS type | Transfer time |
| --- | --- |
| Offline (standby) | a few ms; switches on a cut |
| Line-interactive | short; has AVR |
| Online (double conversion) | zero; always on the inverter |

- UPS capacity is in **VA / kVA**. Power: **P = V x I**.
- A **surge protector** stops spikes but gives no backup.

## Practice questions
**Q1 (Easy).** The yellow wire of a PC power supply carries:
- A) ground  B) +5 V  C) +3.3 V  D) +12 V
- **Answer: D.**

**Q2 (Easy).** Which gives battery backup during a power cut?
- A) UPS  B) SMPS  C) Stabiliser  D) Modem
- **Answer: A.**

**Q3 (Medium).** Which UPS type has no transfer delay?
- A) Standby  B) Online  C) Offline  D) Surge strip
- **Answer: B.**

**Q4 (Medium).** An SMPS mainly converts:
- A) voice to data  B) DC to AC  C) AC to low-voltage DC  D) digital to analog
- **Answer: C.**

**Q5 (Medium).** The main ATX power connector on current boards has:
- A) 24 pins  B) 15 pins  C) 4 pins  D) 40 pins
- **Answer: A.**

**Q6 (Hard).** UPS capacity is normally stated in:
- A) dpi  B) GHz  C) rpm  D) VA
- **Answer: D.**

## Sources
- DGT COPA CTS 3.0, pages 14-15 (topic scope): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
