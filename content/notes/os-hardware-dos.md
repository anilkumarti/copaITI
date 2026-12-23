> **Exam focus:** DOS gives **under 1 of the 100 questions**, but the same commands appear in Windows Command Prompt questions. The papers asked **DOS = Disk Operating System**, **.BAT = batch file** and **MORE shows a long file one screen at a time**. Learn **internal vs external commands**, **wildcards** and **the start-up files**.

## 1. Understand the topic
**DOS** = **Disk Operating System**. **MS-DOS** (Microsoft, **1981**, for the IBM PC) is a **single-user, single-tasking** OS with a **CLI** (command line interface): you type commands at a prompt such as **`C:\\>`**.

- Microsoft bought **86-DOS (QDOS)** from Seattle Computer Products and sold it as **MS-DOS**; IBM's version was **PC-DOS**.
- Last stand-alone version: **MS-DOS 6.22** (1994). Windows **Command Prompt (cmd.exe)** keeps most DOS commands.
- DOS commands are **not case sensitive** (`DIR` = `dir`).
- File names in DOS followed the **8.3 rule**: up to 8 characters, a dot, and a 3-character extension (`REPORT.TXT`).

## 2. Internal and external commands
| Internal commands | External commands |
| --- | --- |
| Built into **COMMAND.COM** (loaded in memory) | Separate program files on disk (.COM or .EXE) |
| Work without any other file | Need their file to be present |
| `DIR`, `CD`, `MD`, `RD`, `COPY`, `DEL`, `REN`, `TYPE`, `CLS`, `DATE`, `TIME`, `VER`, `VOL`, `PATH`, `PROMPT`, `ECHO` | `FORMAT`, `CHKDSK`, `XCOPY`, `DISKCOPY`, `TREE`, `ATTRIB`, `MORE`, `SORT`, `FIND`, `EDIT`, `DELTREE`, `LABEL`, `SYS` |

## 3. Commands to know
| Command | Job |
| --- | --- |
| **`DIR`** | List files and folders; `DIR /P` page by page; `DIR /W` wide; `DIR /S` include subfolders |
| **`CD` (`CHDIR`)** | Change folder; `CD ..` up one level; `CD \\` to the root |
| **`MD` (`MKDIR`)** | Make a folder |
| **`RD` (`RMDIR`)** | Remove an **empty** folder |
| **`COPY`** | Copy files; `COPY CON file.txt` creates a file from the keyboard (end with **Ctrl + Z** or F6) |
| **`XCOPY`** | Copy folders with subfolders |
| **`DEL` / `ERASE`** | Delete files |
| **`REN`** | Rename |
| **`TYPE`** | Show the contents of a text file |
| **`MORE`** | Show text **one screen at a time** (`TYPE file.txt` piped into `MORE`, or `MORE < file.txt`) |
| **`CLS`** | Clear the screen |
| `DATE`, `TIME`, `VER`, `VOL` | Show or set date and time; DOS version; disk label and serial |
| **`FORMAT`** | Prepare a disk (erases it); `FORMAT A: /S` also makes it bootable |
| **`CHKDSK`** | Check a disk for errors |
| **`ATTRIB`** | Show or change attributes: **R** read-only, **H** hidden, **S** system, **A** archive (`ATTRIB +H file`) |
| `TREE` | Show the folder structure as a tree |
| `DISKCOPY` | Copy a whole floppy disk |
| `EDIT` | Text editor |
| `HELP` or `command /?` | Help |

## 4. Wildcards and redirection
| Symbol | Meaning | Example |
| --- | --- | --- |
| `*` | Any number of characters | `DEL *.TMP` |
| **`?`** | **One** character | `DIR FILE?.TXT` |
| `>` | Send output to a file (overwrite) | `DIR > LIST.TXT` |
| `>>` | Append output | |
| `<` | Take input from a file | `SORT < NAMES.TXT` |
| Pipe | Send one command's output into another (the vertical bar) | DIR piped into MORE |

- `*.*` means **all files**.

## 5. Files and start-up
| File | Job |
| --- | --- |
| **IO.SYS** and **MSDOS.SYS** | Hidden system files loaded at boot |
| **COMMAND.COM** | The **command interpreter**; holds the internal commands |
| **CONFIG.SYS** | Settings: device drivers and memory, read at start-up |
| **AUTOEXEC.BAT** | **Batch file that runs automatically** at start-up |

**Extensions**
| Extension | Type |
| --- | --- |
| **.BAT** | **Batch file**: a list of DOS commands run one after another |
| **.COM** / **.EXE** | Executable programs |
| .SYS | System files |
| .TXT | Text |

- Boot order of loading: **IO.SYS → MSDOS.SYS → CONFIG.SYS → COMMAND.COM → AUTOEXEC.BAT**.
- **Drive letters**: A: and B: were floppy drives; **C:** is the first hard disk partition.
- **Path**: `C:\COPA\NOTES\A.TXT`; `\\` separates folders (backslash); `..` = parent folder.

## 6. Asked in past papers
- DOS = **Disk Operating System**.
- A **.BAT** file is a **batch file**.
- **MORE** shows a long text file one screen at a time.

## 7. Easily confused
| These | The deciding difference |
| --- | --- |
| **Internal vs external** | In COMMAND.COM vs a separate file on disk |
| **COPY vs XCOPY** | Files vs folders with subfolders |
| **DEL vs RD** | Files vs empty folders |
| **TYPE vs MORE** | Shows the whole file vs one screen at a time |
| `*` vs `?` | Many characters vs one character |
| **CONFIG.SYS vs AUTOEXEC.BAT** | Settings and drivers vs commands run at start-up |
| **FORMAT vs CHKDSK** | Erases and prepares vs checks for errors |
| **MS-DOS vs Command Prompt** | Old OS vs a window inside Windows |

> **Trap:** `RD` removes only an **empty** folder. To remove a folder with files, old DOS used **DELTREE**; Windows uses `RD /S`.

## 8. Memory aids
- **"MD makes, CD changes, RD removes."**
- **"MORE = more pages, one screen at a time."**
- **"AUTOEXEC = AUTOmatically EXECuted."**
- **"Star for many, question mark for one."**
- **"BAT = a Batch of commands."**

## 9. One-minute revision
1. DOS = Disk Operating System; MS-DOS 1981; single-user, single-task, CLI.
2. Prompt C:\\>; commands not case sensitive.
3. 8.3 file names.
4. Internal (in COMMAND.COM): DIR, CD, MD, RD, COPY, DEL, REN, TYPE, CLS.
5. External (separate files): FORMAT, CHKDSK, XCOPY, ATTRIB, MORE, TREE.
6. MORE shows one screen at a time.
7. ATTRIB: R, H, S, A.
8. Wildcards: * many, ? one.
9. .BAT = batch file; AUTOEXEC.BAT runs at start-up.
10. CONFIG.SYS holds drivers and settings.

## 10. Practice questions
**Q1 (Easy).** What does DOS stand for?
- A) Data Operating System  B) Disk Operating System  C) Digital Output System  D) Direct Operating Software
- **Answer: B.**

**Q2 (Easy).** Which command clears the screen?
- A) CLR  B) CLS  C) CLEAR  D) DEL
- **Answer: B.**

**Q3 (Easy).** What kind of file has the extension .BAT?
- A) Backup file  B) Batch file  C) Binary file  D) Battery file
- **Answer: B.**

**Q4 (Medium).** Which command shows a long text file one screen at a time?
- A) TYPE  B) MORE  C) DIR  D) EDIT
- **Answer: B.**

**Q5 (Medium).** Which is an external DOS command?
- A) DIR  B) COPY  C) FORMAT  D) CLS
- **Answer: C.**

**Q6 (Medium).** Which file holds the internal commands?
- A) CONFIG.SYS  B) AUTOEXEC.BAT  C) COMMAND.COM  D) IO.SYS
- **Answer: C.**

**Q7 (Medium).** Which wildcard stands for exactly one character?
- A) *  B) ?  C) #  D) %
- **Answer: B.**

**Q8 (Medium).** Which batch file runs automatically when DOS starts?
- A) CONFIG.SYS  B) AUTOEXEC.BAT  C) START.BAT  D) BOOT.INI
- **Answer: B.**

**Q9 (Hard).** Which command makes a file hidden?
- A) ATTRIB +H  B) HIDE  C) REN /H  D) DIR /H
- **Answer: A.**

**Q10 (Hard).** `COPY CON note.txt` is used to:
- A) Copy a file to the console  B) Create a file by typing at the keyboard  C) Connect a printer  D) Copy a folder
- **Answer: B.** Finish with Ctrl + Z.

## Sources
- Microsoft, Windows commands reference: https://learn.microsoft.com/windows-server/administration/windows-commands/windows-commands
- DGT COPA CTS 3.0 (operating system module): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Facts asked in the MPESB COPA papers of 2022 and 2024.
