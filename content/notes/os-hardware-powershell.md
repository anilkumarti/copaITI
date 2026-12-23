> **Exam focus:** PowerShell gives **under 1 of the 100 questions**. Learn **what PowerShell is**, **the Verb-Noun cmdlet pattern**, **common cmdlets and their aliases**, **variables with $**, **.ps1 scripts and execution policy**, and how it differs from Command Prompt.

## 1. Understand the topic
**PowerShell** is Microsoft's **command-line shell and scripting language** for automating Windows (and now Linux and macOS).

- First released in **2006** (Windows PowerShell 1.0), led by **Jeffrey Snover** (project name **Monad**).
- **Windows PowerShell 5.1** comes with Windows; **PowerShell 7** (open source, cross-platform, `pwsh`) is the newer edition.
- Built on **.NET**: commands pass **objects**, not just text. This is the big difference from Command Prompt and Linux shells.
- Scripts are saved as **.ps1** files.
- Open it from Start, **Win + X** menu, or **Windows Terminal**. The prompt looks like `PS C:\Users\Asha>`.
- **Not case sensitive**: `get-process` = `Get-Process`.

## 2. Cmdlets: Verb-Noun
PowerShell commands are called **cmdlets** ("command-lets") and are named **Verb-Noun**.

| Cmdlet | Alias (short name) | Job |
| --- | --- | --- |
| **`Get-Help`** | `help` | Help on a command (`Get-Help Get-Process -Examples`) |
| **`Get-Command`** | `gcm` | List available commands |
| **`Get-ChildItem`** | **`dir`, `ls`**, `gci` | List files and folders |
| **`Set-Location`** | **`cd`** | Change folder |
| `Get-Location` | `pwd` | Show current folder |
| `New-Item` | `ni` | Create a file or folder (`New-Item notes -ItemType Directory`) |
| **`Copy-Item`** | `copy`, `cp` | Copy |
| `Move-Item` | `move`, `mv` | Move |
| `Rename-Item` | `ren` | Rename |
| **`Remove-Item`** | `del`, `rm` | Delete |
| **`Get-Content`** | `type`, `cat` | Show a file's contents |
| `Set-Content` / `Add-Content` | | Write / append text to a file |
| `Clear-Host` | **`cls`**, `clear` | Clear the screen |
| **`Get-Process`** | `ps` | List running programs |
| `Stop-Process` | `kill` | End a program (`Stop-Process -Name notepad`) |
| **`Get-Service`** | | List Windows services; `Start-Service`, `Stop-Service`, `Restart-Service` |
| `Write-Output` / `Write-Host` | `echo` | Print text |
| `Get-Date` | | Date and time |
| `Test-Connection` | | Like ping |
| `Get-NetIPAddress` | | IP addresses (like ipconfig) |

- **Common verbs**: Get, Set, New, Remove, Start, Stop, Add, Clear, Test.
- **Parameters** start with a hyphen: `-Name`, `-Path`, `-Recurse`, `-Force`.
- **`Get-Alias`** lists the short names.
- **Tab** completes command and file names.

## 3. Pipeline, variables and scripts
- The **pipeline** (a vertical bar) passes **objects** from one cmdlet to the next. Example: `Get-Process`, piped into `Sort-Object CPU -Descending`, piped into `Select-Object -First 5` shows the five busiest programs.
- Useful pipeline cmdlets: **`Where-Object`** (filter), **`Sort-Object`**, **`Select-Object`**, `Measure-Object`, `Format-Table`, `Export-Csv`.
- **Variables start with `$`**: `$name = "Asha"`. Special: `$true`, `$false`, `$null`, `$_` (the current object in the pipeline).
- Comparison operators are words: **`-eq`, `-ne`, `-gt`, `-lt`, `-ge`, `-le`, `-like`** (not `==` or `>`).
- Comments start with **`#`**.
- Loops and decisions: `if`, `elseif`, `else`, `foreach`, `for`, `while`, `switch`.

**Running scripts**
- **Execution policy** controls whether scripts may run: **Restricted** (default on Windows client: no scripts), **RemoteSigned** (local scripts run; downloaded ones must be signed), AllSigned, Unrestricted, Bypass.
- Check it with **`Get-ExecutionPolicy`**; change it with `Set-ExecutionPolicy RemoteSigned` (as administrator).
- Run a script in the current folder with **`.\script.ps1`**.
- **PowerShell ISE** was the old script editor; **VS Code** is used now.

## 4. PowerShell vs Command Prompt
| Command Prompt (cmd.exe) | PowerShell |
| --- | --- |
| From MS-DOS days | 2006, built on .NET |
| Commands pass **text** | Cmdlets pass **objects** |
| `.bat` / `.cmd` batch files | **`.ps1`** scripts |
| `dir`, `cd`, `copy` | Same words work as **aliases** for Verb-Noun cmdlets |
| Limited scripting | Full scripting language, remote management |

## 5. Asked in past papers
- No PowerShell question has been asked yet; it is in the CTS 3.0 syllabus as part of operating systems.

## 6. Easily confused
| These | The deciding difference |
| --- | --- |
| **Cmdlet vs alias** | Full Verb-Noun name vs short name (`Get-ChildItem` vs `dir`) |
| **.ps1 vs .bat** | PowerShell script vs Command Prompt batch file |
| **`-eq` vs `=`** | Compares vs assigns |
| **Restricted vs RemoteSigned** | No scripts vs local scripts run |
| **Get-Content vs Set-Content** | Reads vs writes |
| **Windows PowerShell 5.1 vs PowerShell 7** | Built into Windows vs open source, cross-platform |
| **Write-Host vs Write-Output** | Only shows on screen vs sends to the pipeline |

> **Trap:** In PowerShell, `>` is **redirection to a file**, not "greater than". For comparison write **`-gt`**.

## 7. Memory aids
- **"Verb-Noun, like Get-Process: do what, to what."**
- **"Dollar for variables."**
- **"Words for comparing: -eq, -gt, -lt."**
- **"Restricted at first: scripts stay off."**
- **"Dot-slash to run a script here: .\script.ps1."**

## 8. One-minute revision
1. PowerShell: Microsoft shell and scripting language, 2006, Jeffrey Snover.
2. Built on .NET; passes objects.
3. Cmdlets named Verb-Noun.
4. Get-Help, Get-Command, Get-ChildItem (dir, ls), Set-Location (cd).
5. Copy-Item, Move-Item, Remove-Item, Get-Content.
6. Get-Process, Stop-Process, Get-Service.
7. Variables start with $; comments with #.
8. Comparisons: -eq, -ne, -gt, -lt.
9. Scripts are .ps1; default policy Restricted; Get-ExecutionPolicy.
10. PowerShell 7 is open source and cross-platform.

## 9. Practice questions
**Q1 (Easy).** PowerShell commands are called:
- A) Applets  B) Cmdlets  C) Macros  D) Batches
- **Answer: B.**

**Q2 (Easy).** What is the file extension of a PowerShell script?
- A) .bat  B) .ps1  C) .sh  D) .exe
- **Answer: B.**

**Q3 (Easy).** Which cmdlet shows help?
- A) Get-Help  B) Show-Help  C) Help-Me  D) Find-Command
- **Answer: A.**

**Q4 (Medium).** PowerShell cmdlet names follow which pattern?
- A) Noun-Verb  B) Verb-Noun  C) Verb only  D) Noun only
- **Answer: B.**

**Q5 (Medium).** Which cmdlet lists files and folders?
- A) Get-Process  B) Get-ChildItem  C) Get-Service  D) Set-Location
- **Answer: B.**

**Q6 (Medium).** PowerShell variables start with:
- A) #  B) @  C) $  D) %
- **Answer: C.**

**Q7 (Medium).** Which operator checks "greater than" in PowerShell?
- A) >  B) -gt  C) gt  D) =>
- **Answer: B.**

**Q8 (Medium).** Which cmdlet ends a running program?
- A) Remove-Item  B) Stop-Process  C) Clear-Host  D) Get-Process
- **Answer: B.**

**Q9 (Hard).** What is the default execution policy on Windows client PCs?
- A) Unrestricted  B) Restricted  C) Bypass  D) AllSigned
- **Answer: B.**

**Q10 (Hard).** What do PowerShell commands pass to each other through the pipeline?
- A) Plain text only  B) Objects  C) Files  D) Images
- **Answer: B.**

## Sources
- Microsoft Learn, What is PowerShell?: https://learn.microsoft.com/powershell/scripting/overview
- Microsoft Learn, about Execution Policies: https://learn.microsoft.com/powershell/module/microsoft.powershell.core/about/about_execution_policies
- DGT COPA CTS 3.0 (operating system module): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
