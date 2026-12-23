> **Exam focus:** About **2 of the 100 questions** are on Linux. The papers asked **folder jobs** (`/etc` settings, `/var` logs, `/usr/include` C headers), **wildcards** (`[a-c]`), **Linus Torvalds and Finland**, **Red Hat**, **open source** and **interprocess communication**. Commands and file permissions are the other favourites.

## 1. Understand the topic
**Linux** is a free, **open-source**, Unix-like operating system.

- **Linus Torvalds** released the first Linux **kernel** in **1991** while a student at the **University of Helsinki, Finland**.
- It is released under the **GNU General Public License (GPL)**, so anyone may read, change and share the source code. Most tools come from Richard Stallman's **GNU** project.
- The mascot is a penguin named **Tux**.
- A **distribution (distro)** packages the kernel with tools and a desktop: **Ubuntu**, Debian, Fedora, Linux Mint, Kali, CentOS, **Red Hat Enterprise Linux (RHEL)**.
- **Red Hat** sells enterprise Linux with paid support and became part of **IBM in 2019**.
- **Android** is built on the Linux kernel.

```
 User → Shell (bash) → Kernel → Hardware
```

- **Kernel**: the core that controls the CPU, memory and devices.
- **Shell**: the command interpreter; **bash** is the usual one. The prompt ends with **`$`** for a normal user and **`#`** for root.
- **Root** is the administrator (superuser). **`sudo`** runs one command with root rights.

## 2. The folder tree
Linux has **one tree starting at `/`** (root); there are no drive letters.

| Folder | Holds |
| --- | --- |
| `/` | The top of the whole tree |
| `/bin` | Essential commands (`ls`, `cp`) |
| `/sbin` | System commands for the administrator |
| **`/etc`** | **Configuration (settings) files** (`/etc/passwd` lists users) |
| `/home` | Users' own folders (`/home/asha`) |
| `/root` | The **root user's** home folder |
| **`/var`** | **Changing data: logs** (`/var/log`), mail and print queues |
| `/tmp` | Temporary files |
| `/usr` | Installed programs and libraries |
| **`/usr/include`** | **Header files for C programs** (`stdio.h`) |
| `/dev` | Device files (`/dev/sda` is the first disk) |
| `/boot` | Kernel and boot loader (GRUB) files |
| `/proc` | Live information about processes and the kernel |
| `/mnt`, `/media` | Mounted drives, USB sticks |
| `/lib` | Shared libraries |

- `.` = current folder, `..` = parent folder, `~` = your home folder.
- **Absolute path** starts from `/` (`/home/asha/a.txt`); a **relative path** starts from where you are.
- Hidden files start with a **dot** (`.bashrc`).

## 3. Commands to know
| Command | Job |
| --- | --- |
| `pwd` | Print the current folder |
| `ls`, `ls -l`, `ls -a` | List files; long details; include hidden files |
| `cd folder`, `cd ..`, `cd` | Change folder; go up; go home |
| `mkdir`, `rmdir` | Make / remove an empty folder |
| `touch a.txt` | Create an empty file (or update its time) |
| `cp`, `mv`, `rm` | Copy; move **or rename**; delete |
| `rm -r folder` | Delete a folder with its contents (no Recycle Bin) |
| `cat`, `more`, `less` | Show a file |
| `head`, `tail` | First / last 10 lines |
| `grep word file` | Search for text inside files |
| `find / -name a.txt` | Search for files by name |
| `wc` | Count lines, words, characters |
| `sort`, `uniq` | Sort lines; remove repeated lines |
| `chmod`, `chown` | Change permissions; change owner |
| `ps`, `top`, `kill PID` | List processes; live view; stop a process |
| `df`, `du` | Free disk space; space used by files |
| `whoami`, `who` | Your user name; who is logged in |
| `passwd` | Change your password |
| `man ls` | Manual (help) page for ls |
| `clear`, `history`, `echo` | Clear screen; past commands; print text |
| `tar`, `gzip` | Archive; compress |
| `sudo apt install pkg` | Install software (Debian, Ubuntu); `yum`/`dnf` on Red Hat |

## 4. Wildcards, redirection and pipes
| Symbol | Meaning | Example |
| --- | --- | --- |
| `*` | Any text (zero or more characters) | `*.txt` |
| `?` | Exactly one character | `file?.txt` matches file1.txt |
| **`[a-c]`** | **Any one of a, b or c** | `[a-c]*` files starting with a, b or c |
| `>` | Send output to a file, **overwriting** it | `ls > list.txt` |
| `>>` | **Append** output to a file | `date >> log.txt` |
| `<` | Take input from a file | `sort < names.txt` |
| `\|` (pipe) | Send one command's output into another | `ls \| wc -l` counts files |
| `&` | Run in the background | `firefox &` |

## 5. File permissions
```
 -rwxr-xr--
 │└┬┘└┬┘└┬┘
 │ │  │  └─ others: r--  = 4
 │ │  └──── group:  r-x  = 4+1 = 5
 │ └─────── owner:  rwx  = 4+2+1 = 7
 └───────── type: - file, d directory, l link
```

| Letter | Right | Number |
| --- | --- | --- |
| r | Read | 4 |
| w | Write | 2 |
| x | Execute | 1 |

- `chmod 754 file` gives the permissions above. `chmod 777` gives everyone everything; `chmod 644` is usual for files (rw-r--r--).
- `chmod u+x script.sh` adds execute for the owner (u = user/owner, g = group, o = others, a = all).

## 6. Processes and interprocess communication
- A **process** is a running program, identified by a **PID**. The first process is **init** (now **systemd**), PID 1.
- **Interprocess communication (IPC)** lets running processes share data and work together. Methods: **pipes**, **message queues**, **semaphores**, **shared memory**, sockets and signals.
- `kill -9 PID` forces a process to stop.
- A **daemon** is a background service (names often end in d: `sshd`, `httpd`).
- **Swap** is disk space used as extra memory.

## 7. Linux vs Windows
| Linux | Windows |
| --- | --- |
| Open source, free | Proprietary, paid licence |
| One tree from `/` | Drive letters (C:, D:) |
| Paths use `/` | Paths use `\` |
| File names are **case sensitive** (A.txt and a.txt differ) | Not case sensitive |
| File systems ext4, XFS | NTFS, FAT32 |
| Administrator = root | Administrator account |

## 8. Asked in past papers
- **`/etc`** holds configuration files; **`/var`** holds logs and other changing files; **`/usr/include`** holds C header files.
- **`[a-c]`** matches any one of a, b or c.
- Linus Torvalds released Linux in 1991 at a university in **Finland**.
- **Red Hat** sells enterprise Linux with paid support.
- **Linux** has source code anyone may read and change (open source, GPL).
- **Interprocess communication** lets processes share data.

## 9. Easily confused
| These | The deciding difference |
| --- | --- |
| **`/` vs `/root`** | Top of the tree vs the root user's home |
| **`/etc` vs `/var`** | Settings vs logs and changing data |
| **`/bin` vs `/usr/bin`** | Essential commands vs other installed programs |
| **`>` vs `>>`** | Overwrite vs append |
| **`*` vs `?`** | Any text vs one character |
| **`chmod` vs `chown`** | Permissions vs owner |
| **`cp` vs `mv`** | Copy (original stays) vs move or rename |
| **`$` vs `#` prompt** | Normal user vs root |
| **Kernel vs shell** | Controls hardware vs reads your commands |
| **`grep` vs `find`** | Text inside files vs file names |

> **Trap:** `/root` is **not** the top of the file system. The top is `/`; `/root` is only the administrator's home folder.

## 10. Memory aids
- **"Etc = Every setting"**, **"Var = Varies (logs)"**, **"Tmp = temporary"**.
- **"Read 4, Write 2, eXecute 1"**: add them; 7 = everything.
- **"Linus from Finland, 1991, Tux the penguin."**
- **"One arrow > overwrites, two arrows >> add on."**
- **"mv moves and renames; there is no rename command needed."**

## 11. One-minute revision
1. Linux: Linus Torvalds, 1991, Helsinki (Finland); GPL; open source.
2. Distros: Ubuntu, Debian, Fedora, Red Hat (IBM, paid support).
3. Kernel controls hardware; bash is the shell; root is the superuser.
4. `/etc` settings, `/var` logs, `/home` users, `/tmp` temporary, `/usr/include` C headers.
5. pwd, ls, cd, mkdir, cp, mv, rm, cat, grep, find.
6. `*` any text, `?` one character, `[a-c]` one of a, b, c.
7. `>` overwrite, `>>` append, pipe sends output on.
8. r = 4, w = 2, x = 1; 754 = rwxr-xr--.
9. IPC: pipes, message queues, semaphores, shared memory.
10. Case sensitive names; paths use /.

## 12. Practice questions
**Q1 (Easy).** Who released the first Linux kernel?
- A) Bill Gates  B) Linus Torvalds  C) Dennis Ritchie  D) Richard Stallman
- **Answer: B.**

**Q2 (Easy).** Which command shows the current folder?
- A) cd  B) ls  C) pwd  D) dir
- **Answer: C.**

**Q3 (Easy).** Which Linux folder holds the system's configuration files?
- A) /bin  B) /etc  C) /tmp  D) /home
- **Answer: B.**

**Q4 (Medium).** What does the /var folder mainly hold?
- A) User documents  B) Logs and other changing files  C) Boot files  D) C header files
- **Answer: B.**

**Q5 (Medium).** In a file name pattern, what does `[a-c]` match?
- A) The text "a-c"  B) Any one of a, b or c  C) Any three letters  D) Anything except a to c
- **Answer: B.**

**Q6 (Medium).** What number gives the permissions rwxr-xr-x?
- A) 777  B) 755  C) 644  D) 700
- **Answer: B.** rwx = 7, r-x = 5, r-x = 5.

**Q7 (Medium).** Which symbol adds output to the end of a file without erasing it?
- A) >  B) >>  C) <  D) &
- **Answer: B.**

**Q8 (Medium).** Where are the header files for C programs kept?
- A) /etc/include  B) /usr/include  C) /var/include  D) /bin/include
- **Answer: B.**

**Q9 (Hard).** Linus Torvalds was studying in which country when he released Linux?
- A) USA  B) Sweden  C) Finland  D) Germany
- **Answer: C.** At the University of Helsinki.

**Q10 (Hard).** Which feature lets running processes share data and work together?
- A) Paging  B) Interprocess communication  C) Spooling  D) Defragmentation
- **Answer: B.** It uses pipes, message queues, semaphores and shared memory.

## Sources
- The Linux Kernel documentation: https://www.kernel.org/doc/html/latest/
- Filesystem Hierarchy Standard 3.0: https://refspecs.linuxfoundation.org/FHS_3.0/fhs/index.html
- DGT COPA CTS 3.0 (operating system module): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Facts asked in the MPESB COPA papers of 2022 and 2024.
