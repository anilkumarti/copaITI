> **Exam focus:** About **6 of the 100 questions** come from Windows and operating-system basics. Most asked: **Windows key shortcuts**, **which tool does a job** (Task Manager, Disk Management, Control Panel), **file systems**, **Recycle Bin**, **boot and power options** and **Windows history**.

## 1. Understand the topic
An **operating system (OS)** is system software that manages the hardware and lets programs run. It sits between the user and the hardware:

```
 User → Application software → Operating system (kernel) → Hardware
```

**Jobs of an OS:** process (task) management, memory management, file management, device management (through **drivers**), security and user accounts, and the **user interface**.

- **Kernel**: the core of the OS that controls the CPU, memory and devices.
- **Shell**: the part the user talks to: a **GUI** (graphical user interface: windows, icons, menus, pointer) or a **CLI** (command line interface: typed commands such as Command Prompt).
- **Driver**: a small program that lets the OS use a device such as a printer.
- **System software** (OS, drivers, utilities) runs the computer; **application software** (Word, browser, games) does a task for the user. **Utility software** maintains the computer (antivirus, disk cleanup, compression).

**Types of OS:** single-user/single-task (MS-DOS), multi-user (Linux, Unix, Windows Server), **multitasking** (Windows), **real-time** (machines and medical devices that must respond within a fixed time), **distributed**, **network OS** (Windows Server), **mobile OS** (Android, iOS), **batch** (jobs run in groups without the user).

**Windows** is Microsoft's GUI operating system; it is **proprietary** (closed source). Linux is **open source**.

## 2. Windows versions
| Year | Version | Remember it for |
| --- | --- | --- |
| 1985 | Windows 1.0 | First Windows, ran on top of MS-DOS |
| 1990 | Windows 3.0 | First big success |
| 1993 | Windows NT 3.1 | NT kernel, NTFS |
| **1995** | **Windows 95** | **First Start button and taskbar**, Plug and Play |
| 1998 | Windows 98 | USB support, Internet Explorer built in |
| 2001 | Windows XP | Very popular; NT kernel for home users |
| 2007 | Windows Vista | Aero look, User Account Control (UAC) |
| 2009 | Windows 7 | Taskbar pinning, Libraries |
| 2012 | Windows 8 | Start screen with tiles; no Start button at first |
| 2015 | Windows 10 | Start menu back, **Cortana**, **Edge**, **virtual desktops**, Action Center |
| 2021 | Windows 11 | Centred taskbar, Widgets, Snap layouts; needs **TPM 2.0** |

## 3. The Windows screen
- **Desktop**: the main screen with icons and the wallpaper.
- **Taskbar**: the bar at the bottom with the **Start button**, pinned and open programs, and the **notification area (system tray)** with the clock, volume and network icons.
- **Start menu**: opens programs, settings and power options.
- **Icons** and **shortcuts**: a shortcut (with a small arrow) only points to the real file; deleting it does not delete the file.
- **Window parts**: title bar, minimise, maximise/restore and close buttons, menu bar or ribbon, scroll bars, status bar.
- **Dialog box**: a small window that asks for options (Print, Save As). It has buttons, check boxes, radio buttons, drop-down lists and text boxes.
- **Progress bar**: shows how much of a task, such as an installation, is finished.
- **Context menu**: opens with a **right-click**; shows options for the clicked item, such as **Send to** (copies a file straight to a pen drive or desktop), Rename, Properties.

## 4. Files, folders and the Recycle Bin
- A **file** holds data; a **folder** (directory) holds files and other folders. A **path** shows where a file is: `C:\Users\Asha\Documents\notes.docx`.
- File names cannot contain `\ / : * ? " < > |`.
- **File Explorer** (Windows + E; called Windows Explorer before Windows 8) browses drives and folders. **This PC** shows drives.
- **Copy** (Ctrl + C) keeps the original; **Cut** (Ctrl + X) moves it; Paste is Ctrl + V. Dragging a file to another **drive copies** it; dragging to a folder on the **same drive moves** it.
- **Delete** sends a hard-disk file to the **Recycle Bin**, from where it can be **Restored**. **Shift + Delete** deletes permanently, skipping the bin. Files deleted from a **pen drive or network drive** usually do not go to the Recycle Bin.
- **Empty Recycle Bin** removes files permanently.
- **Properties** (Alt + Enter) show size, type, location and **attributes**: Read-only, Hidden, Archive.
- **Compressed (zipped) folder** makes files smaller; right-click, Send to, Compressed folder.

## 5. File systems
| File system | Key facts |
| --- | --- |
| **NTFS**<small>New Technology File System</small> | Default for Windows system drives; file permissions, encryption, compression, very large files |
| **FAT32**<small>File Allocation Table, 32-bit</small> | Works on almost every device; **a single file must be under 4 GB**; volume up to 2 TB in theory (Windows formats up to 32 GB) |
| **exFAT** | For pen drives and SD cards; no 4 GB file limit |
| FAT16<small>File Allocation Table, 16-bit</small> | Old; small partitions |
| ext4 | Linux |
| APFS / HFS+<small>Apple File System / Hierarchical File System Plus</small> | macOS |

## 6. Windows tools and where they are
| Tool | Job | Open with |
| --- | --- | --- |
| **Task Manager** | See running programs, end a frozen program, CPU and memory use, startup apps | **Ctrl + Shift + Esc** |
| **Control Panel** | Classic settings: programs, devices, user accounts | `control` |
| **Settings** | Modern settings app | **Windows + I** |
| **Disk Management** | **Create, delete, shrink, extend and format partitions** | `diskmgmt.msc` or right-click Start |
| **Device Manager** | See devices, update or roll back **drivers** | `devmgmt.msc` |
| **Disk Cleanup** | Delete temporary and unneeded files | `cleanmgr` |
| **Defragment and Optimize Drives** | Puts file pieces together on a hard disk (SSDs get TRIM instead) | `dfrgui` |
| **System Restore** | Returns system files and settings to an earlier restore point; personal files stay | `rstrui` |
| **Registry Editor** | Edits the Windows registry (settings database) | **regedit** |
| **System Configuration** | Boot options and services | **msconfig** |
| **Event Viewer** | Logs of errors and events | `eventvwr` |
| **Command Prompt** | Text commands | `cmd` |
| **Windows Security / Defender** | Built-in antivirus and firewall | Settings |
| **BitLocker** | Encrypts a whole drive | Control Panel |
| Snipping Tool | Screenshots (Windows + Shift + S) | |
| Notepad, WordPad, Paint, Calculator | Accessories | |

## 7. Shortcut keys
| Keys | Action |
| --- | --- |
| Windows key (or Ctrl + Esc) | Open Start |
| **Windows + E** | File Explorer |
| **Windows + D** | Show or hide the desktop |
| **Windows + M** | **Minimise all windows** (Windows + Shift + M restores) |
| **Windows + L** | Lock the computer |
| **Windows + R** | Run box |
| **Windows + I** | Settings |
| Windows + S | Search |
| Windows + X | Quick link (power user) menu |
| Windows + A | Action Center / quick settings |
| Windows + P | Project to a second screen |
| Windows + Tab | Task View |
| **Windows + Ctrl + D** | **Add a virtual desktop** |
| Windows + Ctrl + ← / → | Switch virtual desktop |
| Windows + Ctrl + F4 | Close the virtual desktop |
| Windows + ← / → / ↑ | Snap window left / right / maximise |
| Windows + V | Clipboard history |
| Windows + . | Emoji panel |
| Windows + Print Screen | Save a screenshot to Pictures |
| **Alt + Tab** | Switch between open windows |
| **Alt + F4** | Close the active window (on the desktop: shut-down box) |
| Ctrl + Shift + Esc | Task Manager |
| Ctrl + Alt + Delete | Security screen (lock, switch user, Task Manager) |
| **F2** | Rename |
| F5 | Refresh |
| Ctrl + Shift + N | New folder |
| Alt + Enter | Properties |
| Shift + Delete | Delete permanently |

## 8. Booting and power
- **Booting** loads the OS into RAM. **Cold boot**: starting from power off. **Warm boot**: restarting a running computer (Restart, Ctrl + Alt + Delete).
- Boot order: **Power on → POST → BIOS/UEFI → boot loader (Windows Boot Manager) → kernel → sign-in screen**.
- **Safe Mode** starts Windows with only basic drivers, to fix problems.

| Option | What happens |
| --- | --- |
| **Shut down** | Closes everything and powers off |
| **Restart** | Shuts down and starts again (warm boot) |
| **Sleep** | Work kept in **RAM**; low power; wakes in seconds |
| **Hibernate** | Work saved to the **hard disk** (hiberfil.sys); power fully off |
| Lock | Screen locked; programs keep running |
| Sign out (Log off) | Closes your programs; computer stays on for another user |

## 9. Installing Windows and user accounts
- Before installing a new OS on a used computer, first **back up the data**, because installing may erase the disk.
- A **clean install** formats the drive; an **upgrade** keeps files and programs.
- **Administrator** account can install software and change settings; **Standard** account cannot change system settings. **UAC** asks before a change needs admin rights.
- **Windows Update** installs security patches; **Product key / activation** proves a licensed copy.

## 10. Asked in past papers
- A **progress bar** shows how much of an installation is finished.
- **Windows + E** opens File Explorer; **Windows + I** opens Settings (Windows 10).
- **Alt + Tab** switches between open windows.
- **Send to** in the right-click menu copies a file straight to a pen drive.
- **Windows + M** minimises all windows.
- Before installing a new OS on a used computer, **back up the data** first.
- **Disk Management** creates, shrinks and formats partitions.
- The **Start button** first came with **Windows 95**.
- **Windows + Ctrl + D** adds a virtual desktop in Windows 10.

## 11. Easily confused
| These | The deciding difference |
| --- | --- |
| **Sleep vs hibernate** | Work kept in RAM vs saved to disk and power off |
| **Cold vs warm boot** | From power off vs restart |
| **Copy vs cut** | Keeps the original vs moves it |
| **Delete vs Shift + Delete** | To the Recycle Bin vs permanently |
| **Shortcut vs file** | Deleting a shortcut does not delete the file |
| **Windows + D vs Windows + M** | Toggles the desktop (press again to restore) vs minimises all |
| **Device Manager vs Disk Management** | Drivers and devices vs partitions |
| **Disk Cleanup vs Defragment** | Deletes junk files vs rearranges file pieces |
| **System Restore vs backup** | Rolls back system settings vs copies your own files |
| **NTFS vs FAT32** | Permissions and big files vs under-4 GB files but works everywhere |
| **GUI vs CLI** | Point and click vs typed commands |

> **Trap:** A file deleted from a **pen drive** does **not** go to the Recycle Bin. A **6 GB** file will not copy to a **FAT32** pen drive even with free space.

## 12. Memory aids
- **E for Explorer, L for Lock, D for Desktop, R for Run, I for "I want settings", M for Minimise.**
- **Sleep = short nap in RAM; Hibernate = bear sleeping on the disk.**
- **95 brought the Start button**; **11 needs TPM 2.0**.

## 13. One-minute revision
1. OS manages hardware; kernel is its core.
2. Windows is a GUI, proprietary, multitasking OS.
3. NTFS is the Windows default; FAT32 cannot hold a 4 GB file.
4. Shift + Delete skips the Recycle Bin.
5. Ctrl + Shift + Esc opens Task Manager to end a frozen program.
6. Disk Management handles partitions; Device Manager handles drivers.
7. Windows + E Explorer, + L lock, + R Run, + I Settings, + M minimise all.
8. Sleep keeps work in RAM; Hibernate saves it to disk.
9. Boot: POST → BIOS/UEFI → boot loader → kernel.
10. The Start button came in Windows 95.

## 14. Practice questions
**Q1 (Easy).** Which keys lock a Windows computer?
- A) Windows + D  B) Windows + L  C) Windows + E  D) Alt + F4
- **Answer: B.** Windows + D shows the desktop.

**Q2 (Easy).** Which key renames a selected file?
- A) F1  B) F2  C) F5  D) F12
- **Answer: B.** F5 refreshes.

**Q3 (Easy).** Which version of Windows introduced the Start button?
- A) Windows 3.1  B) Windows 95  C) Windows XP  D) Windows 7
- **Answer: B.**

**Q4 (Medium).** Which tool shrinks a partition to make space for a new one?
- A) Device Manager  B) Disk Cleanup  C) Disk Management  D) Task Manager
- **Answer: C.**

**Q5 (Medium).** A 6 GB video will not copy to a pen drive that has 20 GB free. The pen drive is most likely formatted as:
- A) NTFS  B) exFAT  C) FAT32  D) ext4
- **Answer: C.** FAT32 cannot store a single file of 4 GB or more.

**Q6 (Medium).** Which power option saves open work to the hard disk and switches the computer fully off?
- A) Sleep  B) Hibernate  C) Lock  D) Restart
- **Answer: B.** Sleep keeps work in RAM.

**Q7 (Medium).** Which keys open Task Manager directly?
- A) Ctrl + Alt + Tab  B) Ctrl + Shift + Esc  C) Windows + T  D) Alt + Esc
- **Answer: B.** Ctrl + Alt + Delete shows a menu that includes it.

**Q8 (Medium).** Restarting a computer that is already on is called:
- A) Cold boot  B) Warm boot  C) Safe boot  D) POST
- **Answer: B.**

**Q9 (Hard).** Which command opens the Registry Editor?
- A) msconfig  B) regedit  C) devmgmt.msc  D) cleanmgr
- **Answer: B.** msconfig opens System Configuration.

**Q10 (Hard).** Which statement about deleting a desktop shortcut is true?
- A) The program is uninstalled  B) The original file goes to the Recycle Bin  C) Only the shortcut is removed; the original stays  D) The file is deleted permanently
- **Answer: C.** A shortcut only points to the real file.

## Sources
- DGT COPA CTS 3.0, pages 13-15 (operating system scope): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Windows keyboard shortcuts: https://support.microsoft.com/windows/keyboard-shortcuts-in-windows-dcc61a57-8ff0-cffe-9796-cb9706c75eec
- Facts asked in the MPESB COPA papers of 2022 and 2024.
