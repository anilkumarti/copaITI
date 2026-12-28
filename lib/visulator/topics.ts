// Which Visulator photos belong to a syllabus topic, so a topic anywhere in the app (a mistakes list, a lesson, a result)
// can open just those photos. No concept data is imported here, so client pages can use it; the tests check every id exists.

// subject: the Visulator subject the pack opens (Hardware when not given).
export type TopicPack = { slug: string; title: string; names: string[]; subject?: string; sections?: string[]; items?: string[] };

const IO_IN = ['keyboard', 'mouse', 'trackball', 'touchpad', 'pointing-stick', 'joystick', 'light-pen', 'scanner', 'ocr', 'omr', 'micr', 'barcode', 'webcam', 'microphone', 'touchscreen', 'graphics-tablet', 'biometric'];
const NETWORK = ['hub', 'switch', 'router', 'access-point', 'patch-panel', 'nic', 'rj45', 'ethernet-cable', 'fibre', 'coax', 'crimper', 'cable-tester', 'punch-down'];

export const TOPIC_PACKS: TopicPack[] = [
  { slug: 'input-devices', title: 'Input devices', names: ['input devices'], items: IO_IN },
  { slug: 'output-devices', title: 'Output devices', names: ['output devices'], items: ['monitor', 'projector', 'speakers'], sections: ['printers', 'display'] },
  { slug: 'ports-connectors', title: 'Ports and connectors', names: ['ports and connectors'], sections: ['ports', 'cables'] },
  { slug: 'memory', title: 'Memory', names: ['memory'], items: ['ram', 'ram-sodimm', 'rom-chip', 'ram-slots', 'cmos-battery', 'bios-chip'] },
  { slug: 'cpu', title: 'CPU', names: ['cpu'], items: ['cpu', 'cpu-socket', 'heat-sink', 'cpu-fan', 'liquid-cooling', 'motherboard', 'gen-micro'] },
  { slug: 'motherboard', title: 'Motherboard and buses', names: ['motherboard and buses', 'motherboard'], items: ['motherboard', 'form-factors', 'cpu-socket', 'ram-slots', 'pcie-slots', 'agp', 'ide-header', 'sata-ports', 'm2-slot', 'expansion-card', 'cmos-battery', 'bios-chip'] },
  { slug: 'bios-uefi-cmos-post', title: 'BIOS, UEFI, CMOS and POST', names: ['bios, uefi, cmos and post'], items: ['bios-chip', 'cmos-battery', 'rom-chip', 'post-card', 'motherboard'] },
  { slug: 'storage-devices', title: 'Storage devices', names: ['storage devices'], items: ['hdd', 'ssd-sata', 'ssd-nvme', 'optical-drive'], sections: ['storage'] },
  { slug: 'network-hardware', title: 'Network hardware', names: ['network hardware'], items: NETWORK },
  { slug: 'power-smps-ups', title: 'Power: SMPS and UPS', names: ['power: smps and ups'], items: ['smps', 'ups', 'atx24', 'eps8', 'pcie-power', 'molex', 'sata-power', 'power-cord', 'power-inlet', 'psu-tester', 'wire-mains'] },
  { slug: 'tools-lab-equipment', title: 'Tools and lab equipment', names: ['tools and lab equipment'], items: ['multimeter', 'crimper', 'cable-tester', 'punch-down', 'wrist-strap', 'psu-tester', 'post-card'] },
  { slug: 'troubleshooting', title: 'Troubleshooting', names: ['troubleshooting', 'preventive maintenance'], items: ['post-card', 'multimeter', 'psu-tester', 'cable-tester', 'cmos-battery', 'smps', 'wrist-strap'] },
  { slug: 'pc-assembly', title: 'PC assembly', names: ['pc assembly', 'hardware'], sections: ['components'] },
  { slug: 'laptops-mobile', title: 'Laptops and mobile devices', names: ['laptops and mobile devices'], items: ['ram-sodimm', 'ssd-nvme', 'touchpad', 'pointing-stick', 'usb-c', 'micro-usb', 'thunderbolt', 'sd-card', 'touchscreen'] },
  { slug: 'fundamentals', title: 'Generations of computers', names: ['fundamentals'], items: ['gen-vacuum', 'gen-transistor', 'gen-ic', 'gen-micro'] },
  { slug: 'safety', title: 'Safety', names: ['safety, first aid and e-waste'], items: ['wrist-strap', 'wire-mains', 'ups', 'power-cord'] },
  // Networking: one pack per syllabus topic, each opening its own section. Older topic names are kept as well.
  { slug: 'net-basics', subject: 'networking', title: 'Network basics and topologies', names: ['network basics and topologies'], sections: ['network-basics'] },
  { slug: 'net-media', subject: 'networking', title: 'Transmission media and cables', names: ['transmission media and cables'], sections: ['transmission-media'] },
  { slug: 'net-devices', subject: 'networking', title: 'Network devices', names: ['network devices'], sections: ['devices'] },
  { slug: 'net-osi', subject: 'networking', title: 'OSI and TCP/IP models', names: ['osi and tcp/ip models', 'osi and tcp/ip'], sections: ['osi-tcpip'], items: ['device-layers', 'tcp-udp', 'ports'] },
  { slug: 'net-protocols', subject: 'networking', title: 'Protocols and port numbers', names: ['protocols and port numbers'], sections: ['protocols-ports'], items: ['https', 'email-flow'] },
  { slug: 'net-ip', subject: 'networking', title: 'IP addressing and subnetting', names: ['ip addressing and subnetting'], sections: ['ip-addressing'] },
  { slug: 'net-wireless', subject: 'networking', title: 'Wireless and mobile networks', names: ['wireless and mobile networks'], sections: ['wireless-mobile'], items: ['access-point', 'router'] },
  { slug: 'net-commands', subject: 'networking', title: 'Network commands and sharing', names: ['network commands, sharing and troubleshooting'], sections: ['commands-troubleshooting'] },
  { slug: 'net-internet', subject: 'networking', title: 'Internet, WWW and browsers', names: ['internet, www and browsers', 'internet services'], sections: ['internet'], items: ['dns'] },
  { slug: 'net-email', subject: 'networking', title: 'E-mail', names: ['email and online communication'], sections: ['email-communication'] },
];

export const topicPack = (slug: string | undefined) => TOPIC_PACKS.find((p) => p.slug === slug);

// The Visulator link for a topic name as the app shows it ("Output devices"), or null when it has no photos.
export function visualFor(topicName: string | null | undefined): { href: string; title: string; photos: boolean } | null {
  const n = (topicName ?? '').trim().toLowerCase();
  const p = n ? TOPIC_PACKS.find((x) => x.names.includes(n)) : undefined;
  return p ? { href: `/revise/visulator/${p.subject ?? 'hardware'}?topic=${p.slug}`, title: p.title, photos: (p.subject ?? 'hardware') === 'hardware' } : null;
}
