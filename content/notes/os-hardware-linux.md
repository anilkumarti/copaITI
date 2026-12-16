## Concept explanation
**Linux** is a free, open-source, Unix-like operating system kernel, first released by **Linus Torvalds in 1991**. A **distribution** packages the kernel with tools, for example Ubuntu, Debian and Fedora. You work through a desktop or a **shell** such as bash.

```
 /                 root of the file system
 ├── home          users' folders
 ├── etc           configuration files
 ├── bin           essential programs
 ├── var           logs and changing data
 ├── tmp           temporary files
 └── root          home of the administrator
```

## Important definitions
- **Open source**: source code may be read, changed and shared under its licence.
- **Root**: the administrator account. `sudo` runs one command with higher rights.
- **Process**: a running program, identified by a **PID**.
- **Permissions**: read (r = 4), write (w = 2), execute (x = 1) for **owner, group, others**.

## Important facts for the exam
| Command | Purpose |
| --- | --- |
| `ls -la` | List all files in detail |
| `pwd` | Current folder |
| `cd`, `mkdir`, `rmdir` | Change, create, remove folder |
| `cp`, `mv`, `rm` | Copy, move or rename, delete |
| `cat`, `less`, `head`, `tail` | View files |
| `grep` | Search text |
| `find` | Search for files |
| `chmod`, `chown` | Change permissions, owner |
| `ps`, `top`, `kill` | Processes |
| `passwd` | Change password |
| `man` | Manual page |
| `sudo apt install` | Install software (Debian, Ubuntu) |

## Comparisons and differences
| Linux | Windows |
| --- | --- |
| Open source | Proprietary |
| Paths use `/` | Paths use `\` |
| File names are case-sensitive | Usually not case-sensitive |
| One tree from `/` | Drive letters such as C: |

## Practical example
Reading `-rwxr-xr--`:
```
 -     rwx      r-x      r--
 file  owner    group    others
       4+2+1=7  4+1=5    4
```
This is `chmod 754 file`.

## Important exam points
- Hidden files start with a dot, for example `.bashrc`.
- `.` is the current folder, `..` the parent, `~` your home.
- `rm -r` removes a folder and its contents. There is no Recycle Bin on the command line.
- `>` overwrites, `>>` appends, `|` pipes.
- `d` at the start of a permission string means directory.

## Commonly confused
- **`/` vs `/root`**: top of the tree versus the administrator's home.
- **`cd` alone**: goes to your home folder.
- **`mv`**: also renames.
- **`chmod` vs `chown`**: permissions versus owner.
- **Kernel vs shell**: controls hardware versus reads your commands.

## Quick revision
1. Linus Torvalds, 1991.
2. `/` is the root directory.
3. r = 4, w = 2, x = 1.
4. Names are case-sensitive.
5. `man` for help, `grep` to search text.
6. `ps` and `top` show processes.
7. `sudo` gives higher rights for a command.

## Asked in past papers
- **Folders**: `/etc` settings, `/bin` commands, `/home` users' files, `/root` root user's folder, `/tmp` temporary files.
- `/var` holds changing files such as logs. `/usr/include` holds header files for C programs.
- **Wildcards**: `*` any text, `?` one character, `[a-c]` any one of a, b or c.
- Linus Torvalds released Linux in 1991 while at the University of Helsinki, Finland.
- **Red Hat** sells an enterprise Linux with paid support.

## Practice questions
**Q1 (Easy).** Which command prints the current folder?
- A) cd  B) pwd  C) ls  D) man
- **Answer: B.**

**Q2 (Medium).** `chmod 640 notes.txt` gives the group:
- A) read and write  B) no access  C) read only  D) execute only
- **Answer: C.** The middle digit 4 is read.

**Q3 (Medium).** Which shows lines containing "error" in log.txt?
- A) `grep error log.txt`  B) `find error log.txt`  C) `cat -error log.txt`  D) `ps error log.txt`
- **Answer: A.**

**Q4 (Medium).** `Data.txt` and `data.txt` in one Linux folder are:
- A) the same file  B) not allowed  C) both hidden  D) two different files
- **Answer: D.**

**Q5 (Easy).** To read the built-in help for the `ls` command, type:
- A) ls man  B) man ls  C) help-ls  D) cat ls
- **Answer: B.**

**Q6 (Hard).** The numeric form of `rwxr-x---` is:
- A) 754  B) 640  C) 750  D) 705
- **Answer: C.**

## Sources
- DGT COPA CTS 3.0, page 15: https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Linux manual pages: https://man7.org/linux/man-pages/
- Filesystem Hierarchy Standard: https://refspecs.linuxfoundation.org/fhs.shtml
