// Hardware Visulator: every hardware concept in the COPA syllabus that is easier to learn by seeing it.
import { CABLES, COMPONENTS, PORTS } from './hardware-a';
import { IO, PRINTERS, SYMBOLS } from './hardware-b';
import { DISPLAYS, OTHER, STORAGE } from './hardware-c';
import type { VisualSubject } from './types';

export const HARDWARE: VisualSubject = {
  slug: 'hardware',
  title: 'Hardware',
  blurb: 'Real photos of computer parts, ports, cables, printers and devices, with how to recognise each one.',
  cover: 'motherboard',
  sections: [
    { slug: 'components', title: 'Computer components', icon: 'cpu', blurb: 'What is inside the cabinet' },
    { slug: 'ports', title: 'Ports and connectors', icon: 'plug', blurb: 'USB, HDMI, VGA, RJ45 and more' },
    { slug: 'cables', title: 'Cables and wiring', icon: 'link', blurb: 'Data, power and network cables' },
    { slug: 'symbols', title: 'Electrical symbols', icon: 'bolt', blurb: 'Circuit symbols and wire colours' },
    { slug: 'printers', title: 'Printers and colours', icon: 'printer', blurb: 'Impact, inkjet, laser and CMYK' },
    { slug: 'io', title: 'Input and output devices', icon: 'mouse', blurb: 'Keyboard to OMR and MICR' },
    { slug: 'storage', title: 'Storage devices', icon: 'disk', blurb: 'Tape, floppy, discs and flash' },
    { slug: 'display', title: 'Display technology', icon: 'monitor', blurb: 'CRT, LCD, LED and OLED' },
    { slug: 'other', title: 'Other hardware', icon: 'tools', blurb: 'Slots, cooling, UPS, network devices, tools' },
  ],
  items: [...COMPONENTS, ...PORTS, ...CABLES, ...SYMBOLS, ...PRINTERS, ...IO, ...STORAGE, ...DISPLAYS, ...OTHER],
  compare: [
    { slug: 'look-alike-ports', title: 'USB-A, USB-C, HDMI and VGA', items: ['usb-a', 'usb-c', 'hdmi', 'vga'], note: 'The four ports students confuse most often.' },
    { slug: 'usb', title: 'The USB family', items: ['usb-a', 'usb-b', 'usb-c', 'micro-usb', 'mini-usb'], note: 'Same standard, five shapes.' },
    { slug: 'video-ports', title: 'Video ports', items: ['vga', 'dvi', 'hdmi', 'displayport'], note: 'Analogue VGA to digital HDMI and DisplayPort.' },
    { slug: 'd-shaped', title: 'D-shaped ports: VGA, serial, parallel', items: ['vga', 'serial', 'parallel'], note: 'Count the pins and the rows.' },
    { slug: 'rj45-rj11', title: 'RJ45 or RJ11?', items: ['rj45', 'rj11'], note: 'Network or telephone.' },
    { slug: 'round-ports', title: 'Round ports: PS/2 and audio', items: ['ps2', 'audio-jack'], note: 'Purple and green PS/2; green, pink and blue audio.' },
    { slug: 'drive-cables', title: 'Drive cables: SATA, IDE and Molex', items: ['sata-cable', 'sata-power', 'ide-cable', 'molex'], note: 'New SATA against old IDE.' },
    { slug: 'memory', title: 'RAM, SO-DIMM and ROM', items: ['ram', 'ram-sodimm', 'rom-chip'], note: 'Volatile against non-volatile.' },
    { slug: 'drives', title: 'HDD, SATA SSD and NVMe SSD', items: ['hdd', 'ssd-sata', 'ssd-nvme'], note: 'Spinning disk to flash stick.' },
    { slug: 'discs', title: 'CD, DVD and Blu-ray', items: ['cd', 'dvd', 'bluray'], note: 'Same size, different laser and capacity.' },
    { slug: 'printers', title: 'Dot matrix, inkjet, laser and thermal', items: ['dot-matrix', 'inkjet', 'laser', 'thermal-printer'], note: 'Impact against non-impact.' },
    { slug: 'ink-toner', title: 'Ink cartridge or toner?', items: ['ink-cartridge', 'toner'], note: 'Liquid ink against dry powder.' },
    { slug: 'readers', title: 'OCR, OMR, MICR and barcode', items: ['ocr', 'omr', 'micr', 'barcode'], note: 'Four kinds of automatic reading.' },
    { slug: 'displays', title: 'CRT, LCD, LED and OLED', items: ['crt', 'lcd', 'led-display', 'oled'], note: 'How each screen makes its picture.' },
    { slug: 'network-devices', title: 'Hub, switch, router and access point', items: ['hub', 'switch', 'router', 'access-point'], note: 'Layer 1, 2 and 3 devices.' },
    { slug: 'generations', title: 'Four generations of computers', items: ['gen-vacuum', 'gen-transistor', 'gen-ic', 'gen-micro'], note: 'Tubes, transistors, ICs, microprocessors.' },
    { slug: 'slots', title: 'Expansion slots', items: ['pcie-slots', 'agp', 'ram-slots'], note: 'Which card goes where.' },
    { slug: 'ac-dc', title: 'AC and DC symbols', items: ['sym-ac', 'sym-dc', 'sym-battery'], note: 'Wavy line, straight line.' },
    { slug: 'semiconductors', title: 'Diode, LED and transistor', items: ['sym-diode', 'sym-led', 'sym-transistor'], note: 'Arrows tell the story.' },
  ],
};
