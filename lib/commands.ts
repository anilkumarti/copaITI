// Command cards: tapping a command (ipconfig, ping, chkdsk…) in a note opens what it does, its main options and exam points.
// `where` is where it is typed. Options are the ones the exam and the notes use, not every switch.

export type Command = {
  name: string; what: string; where: string;
  syntax?: string; options?: [opt: string, meaning: string][];
  exam: string[]; confuse?: string;
};

const CMD = 'Windows Command Prompt (cmd)';
const RUN = 'Windows Run box (Win + R) or Command Prompt';
const LNX = 'Linux terminal';

export const COMMANDS: Command[] = [
  {
    name: 'ipconfig', where: CMD, what: 'Shows this PC\'s IP address, subnet mask and default gateway, and can ask DHCP for a new address.',
    syntax: 'ipconfig [/all | /release | /renew | /flushdns]',
    options: [['/all', 'Full details: MAC (physical) address, DHCP server, DNS servers, lease time'], ['/release', 'Gives up the IP address from DHCP'], ['/renew', 'Asks DHCP for an address again'], ['/flushdns', 'Clears the saved DNS answers'], ['/displaydns', 'Shows the saved DNS answers']],
    exam: ['The first command to check a PC\'s network settings.', 'ipconfig /all shows the MAC address.', 'A 169.254.x.x address means DHCP did not answer.'],
    confuse: 'ifconfig is the old Linux and Mac version; Linux now uses ip addr.',
  },
  {
    name: 'ping', where: `${CMD}, or a Linux terminal`, what: 'Checks whether another device can be reached, and how long the reply takes.',
    syntax: 'ping host-or-IP [-t] [-n count]',
    options: [['-t', 'Keeps pinging until you press Ctrl + C'], ['-n 10', 'Sends 10 requests (Windows sends 4 by default)'], ['-l 1000', 'Sends bigger packets, 1000 bytes']],
    exam: ['Uses ICMP Echo Request and Echo Reply.', 'ping 127.0.0.1 (loopback) tests the PC\'s own TCP/IP.', '"Request timed out": no reply came back. "Destination host unreachable": no route to it.', 'On Linux it keeps going until Ctrl + C.'],
    confuse: 'tracert shows every router on the way; ping only says whether the end answers.',
  },
  {
    name: 'tracert', where: CMD, what: 'Lists every router (hop) a packet passes through on its way to a site, with the time to each.',
    syntax: 'tracert host-or-IP',
    exam: ['Finds where on the path a connection breaks or slows.', 'Works by raising the TTL one step at a time; uses ICMP.', 'Linux and Mac call it traceroute.', 'Goes up to 30 hops by default.'],
    confuse: 'ping only tests the end point. pathping joins ping and tracert.',
  },
  {
    name: 'traceroute', where: LNX, what: 'The Linux and Mac name for tracert: shows each router on the path to a host.',
    syntax: 'traceroute host',
    exam: ['Same job as Windows tracert.'],
  },
  {
    name: 'pathping', where: CMD, what: 'Traces the route like tracert, then tests each hop for a while to show where packets are lost.',
    syntax: 'pathping host-or-IP',
    exam: ['ping + tracert in one, with loss per router.', 'Takes a few minutes to finish.'],
  },
  {
    name: 'nslookup', where: CMD, what: 'Asks a DNS server for the IP address of a name (or the name of an IP).',
    syntax: 'nslookup name [dns-server]',
    exam: ['Tests DNS. If a site opens by IP but not by name, check DNS with nslookup.', 'Shows which DNS server answered.'],
    confuse: 'ping also shows the IP of a name, but nslookup talks to DNS directly.',
  },
  {
    name: 'netstat', where: CMD, what: 'Lists the network connections open on this PC and the ports in use.',
    syntax: 'netstat [-a] [-n] [-o]',
    options: [['-a', 'All connections and listening ports'], ['-n', 'Numbers, not names (faster)'], ['-o', 'The process ID owning each connection'], ['-r', 'The routing table, like route print']],
    exam: ['Shows which programs use which ports.', 'States like LISTENING and ESTABLISHED.'],
  },
  {
    name: 'arp', where: CMD, what: 'Shows the ARP cache: the MAC address this PC has learned for each local IP address.',
    syntax: 'arp -a',
    options: [['-a', 'Shows the cache'], ['-d', 'Deletes entries']],
    exam: ['arp -a shows, for example, the gateway\'s MAC address.', 'ARP maps IP → MAC on the local network.'],
  },
  {
    name: 'getmac', where: CMD, what: 'Shows the MAC (physical) address of each network adapter.',
    syntax: 'getmac [/v]',
    exam: ['A quick way to read the MAC address; ipconfig /all also shows it.'],
  },
  {
    name: 'hostname', where: `${CMD}, or a Linux terminal`, what: 'Prints this computer\'s name on the network.',
    syntax: 'hostname',
    exam: ['Shows the PC name only; no options needed.'],
  },
  {
    name: 'route', where: CMD, what: 'Shows or changes the routing table: which gateway each network is reached through.',
    syntax: 'route print | route add … | route delete …',
    options: [['print', 'Shows the routing table'], ['add', 'Adds a route'], ['delete', 'Removes a route']],
    exam: ['route print shows the default route (0.0.0.0) and gateway.'],
  },
  {
    name: 'nbtstat', where: CMD, what: 'Shows NetBIOS over TCP/IP names and connections on older Windows networks.',
    syntax: 'nbtstat -n | -a name | -c',
    exam: ['Used to troubleshoot Windows computer names on a LAN.'],
  },
  {
    name: 'net use', where: CMD, what: 'Connects a shared folder on another PC as a drive letter (maps a network drive).',
    syntax: 'net use Z: \\\\PC\\Share',
    exam: ['Maps a network drive; \\\\PC\\Share is a UNC path.', 'net use with nothing after it lists the mapped drives.'],
    confuse: 'net share makes a folder shared; net use connects to one.',
  },
  {
    name: 'net share', where: CMD, what: 'Lists the folders this PC shares, or shares a new one.',
    syntax: 'net share [Name=C:\\Folder]',
    exam: ['Shares ending in $ (C$, ADMIN$) are hidden shares.'],
    confuse: 'net use connects to a share on another PC.',
  },
  {
    name: 'ifconfig', where: LNX, what: 'The older Linux and Mac command to show network settings (IP and MAC addresses).',
    syntax: 'ifconfig',
    exam: ['Linux/Mac version of ipconfig.', 'Newer Linux uses ip addr.'],
  },
  {
    name: 'ip addr', where: LNX, what: 'Shows the IP addresses of each network interface on Linux.',
    syntax: 'ip addr (short: ip a)',
    exam: ['Modern replacement for ifconfig.'],
  },
  {
    name: 'chkdsk', where: `${CMD} (as administrator)`, what: 'Checks a disk for file system errors and bad sectors, and can repair them.',
    syntax: 'chkdsk C: [/f] [/r]',
    options: [['/f', 'Fixes file system errors'], ['/r', 'Finds bad sectors and recovers readable data (includes /f)']],
    exam: ['Check Disk. Use it when files are corrupt or the disk has bad sectors.', 'On the drive Windows runs from, it runs at the next restart.'],
    confuse: 'sfc repairs Windows system files; chkdsk repairs the disk and file system.',
  },
  {
    name: 'sfc', where: `${CMD} (as administrator)`, what: 'System File Checker: finds and replaces damaged Windows system files.',
    syntax: 'sfc /scannow',
    exam: ['sfc /scannow is the form to remember.', 'Needs an administrator Command Prompt.'],
    confuse: 'chkdsk checks the disk itself, not Windows files.',
  },
  {
    name: 'format', where: `${CMD}, or right-click a drive › Format`, what: 'Prepares a drive with a new file system. It erases everything on it.',
    syntax: 'format D: /fs:NTFS [/q]',
    options: [['/fs:', 'The file system: NTFS, FAT32 or exFAT'], ['/q', 'Quick format: skips the bad-sector scan']],
    exam: ['Quick format only clears the file table; a full format also checks for bad sectors.', 'FAT32 cannot hold one file over 4 GB.'],
  },
  {
    name: 'defrag', where: `${CMD}, or "Defragment and Optimize Drives"`, what: 'Puts the scattered pieces of files on a hard disk back together so it reads faster.',
    syntax: 'defrag C:',
    exam: ['For hard disks (HDD). SSDs are not defragmented; Windows "trims" them instead.'],
  },
  {
    name: 'msconfig', where: RUN, what: 'System Configuration: choose how Windows starts, including Safe Mode boot and which services load.',
    exam: ['Boot tab → Safe boot.', 'Used to find a program or service that causes start-up problems.', 'Start-up programs are now in Task Manager.'],
  },
  {
    name: 'regedit', where: RUN, what: 'Registry Editor: views and edits the Windows Registry, the database of settings.',
    exam: ['Keys like HKEY_LOCAL_MACHINE (HKLM) and HKEY_CURRENT_USER (HKCU).', 'Back up before changing anything; a wrong edit can stop Windows from starting.'],
  },
  {
    name: 'msinfo32', where: RUN, what: 'System Information: a full report of the PC\'s hardware, drivers and Windows version.',
    exam: ['Shows the BIOS version, RAM and processor without opening the case.'],
  },
  {
    name: 'dxdiag', where: RUN, what: 'DirectX Diagnostic Tool: shows display, sound and DirectX details.',
    exam: ['Used for graphics and sound problems.'],
  },
  {
    name: 'cleanmgr', where: RUN, what: 'Disk Cleanup: removes temporary files, the Recycle Bin and other unneeded files to free space.',
    exam: ['Frees disk space; it does not fix errors (that is chkdsk).'],
  },
  {
    name: 'devmgmt.msc', where: RUN, what: 'Device Manager: lists every hardware device and its driver.',
    exam: ['A yellow ! means a driver problem; a down arrow means the device is disabled.', 'Update, roll back or uninstall drivers here.'],
  },
  {
    name: 'diskmgmt.msc', where: RUN, what: 'Disk Management: create, delete, format and resize partitions, and set drive letters.',
    exam: ['Where a new disk is initialised (MBR or GPT) and partitioned.'],
  },
  {
    name: 'eventvwr', where: RUN, what: 'Event Viewer: Windows logs of errors, warnings and events.',
    exam: ['Look here to find why a program or Windows crashed.', 'Logs: Application, Security, System.'],
  },
];

const BY_NAME = new Map(COMMANDS.map((c) => [c.name.toLowerCase(), c]));
// Two-word commands first, so "net use" is not read as a bare "net".
// Lower case as typed, and followed by a space or the end, so "Format Painter" or `format(x)` in code stay plain.
const FIRST = /^(net use|net share|ip addr|[a-z0-9]+(?:\.msc)?)(?=\s|$)/;

// A code span or table cell that starts with a command ("ipconfig /all", "ping -t", "net use Z: …").
export function commandFor(text: string): Command | undefined {
  const main = text.replace(/<small>[^<]*<\/small>/g, '').replace(/\*\*|`/g, '').replace(/\s+\(.*\)\s*$/, '').trim();
  const m = main.match(FIRST);
  return m ? BY_NAME.get(m[1]) : undefined;
}

// In plain text only names that cannot be ordinary words are matched, in lower case as typed.
// ("route", "format", "hostname" and "net use" count only inside code or a table cell.)
const TEXT_NAMES = ['ipconfig', 'ping', 'tracert', 'traceroute', 'pathping', 'nslookup', 'netstat', 'getmac', 'nbtstat', 'ifconfig', 'chkdsk', 'sfc', 'msconfig', 'regedit', 'msinfo32', 'dxdiag', 'cleanmgr', 'devmgmt.msc', 'diskmgmt.msc', 'eventvwr', 'arp'];
const TEXT_RE = new RegExp(`(?<![\\w.-])(${TEXT_NAMES.map((n) => n.replace('.', '\\.')).sort((a, b) => b.length - a.length).join('|')})(?![\\w-])`, 'g');

export type CommandPart = string | { text: string; c: Command };
export function commandSplit(text: string, seen: Set<string>): CommandPart[] {
  const out: CommandPart[] = [];
  let last = 0;
  for (const m of text.matchAll(TEXT_RE)) {
    const c = BY_NAME.get(m[0]);
    if (!c || seen.has(`cmd:${c.name}`)) continue;
    seen.add(`cmd:${c.name}`);
    if (m.index > last) out.push(text.slice(last, m.index));
    out.push({ text: m[0], c });
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

// A table cell that is just a command and its options ("ipconfig /all", "ping -t"): the whole cell opens the card.
// Longer cells and comparisons ("chkdsk vs sfc") are left to the in-text matching instead.
export function commandCell(cell: string): Command | undefined {
  const main = cell.replace(/<small>[^<]*<\/small>/g, '').replace(/\*\*|`/g, '').trim();
  if (main.length > 32 || /\bvs\b|\bor\b|→|;/.test(main)) return undefined;
  return commandFor(cell);
}
