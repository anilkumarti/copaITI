import type { PhotoLabels } from './types';

// Numbered labels drawn over a photo. Each mark is [x, y, text] or [x, y, text, key]: x and y are percentages of the picture's
// width and height (0 = left/top), and key replaces the number (the SMPS photo already prints letters A to E).
// ratio is the picture file's width / height; the tests check it against the file so the marks stay on target.
export const LABELS: Record<string, PhotoLabels> = {
  motherboard: {
    ratio: 1000 / 923,
    marks: [
      [77, 46, 'CPU sitting in its ZIF socket'],
      [79, 25, '20-pin ATX main power connector (from the SMPS)'],
      [74, 19, '4-pin ATX12V connector: extra power for the CPU'],
      [62, 74, 'RAM (DIMM) slots'],
      [20, 42, 'PCI expansion slots (white)'],
      [35, 47, 'AGP slot (brown): for a graphics card on older boards'],
      [11, 68, 'CMOS battery (CR2032 coin cell)'],
      [19, 78, 'Southbridge chip (VIA VT8233): handles USB, audio and drives'],
      [46, 86, 'IDE (PATA) connectors for hard disks and CD drives'],
      [60, 9, 'Back-panel ports (the I/O panel)'],
    ],
  },
  'cabinet-back': {
    ratio: 900 / 1200,
    marks: [
      [32, 18, 'USB 2.0 ports (black)'],
      [30, 23, 'HDMI from the motherboard graphics'],
      [35.5, 23, 'DisplayPort from the motherboard graphics'],
      [36, 27.5, 'USB 3.x ports (blue)'],
      [31, 38, 'USB-C port'],
      [37.5, 38, 'RJ45 network (LAN) port'],
      [34, 45, 'Audio jacks and S/PDIF optical out'],
      [42, 53, 'Graphics card outputs: connect the monitor here when a card is fitted'],
      [41, 70, 'Wi-Fi antenna connectors'],
      [60, 25, 'Rear exhaust fan grille'],
      [56, 87, 'SMPS on/off switch'],
      [63, 87, 'SMPS power inlet (IEC C14): the mains cable goes here'],
    ],
  },
  'psu-back': {
    ratio: 750 / 430,
    marks: [
      [20, 74, 'Power inlet (C14): the cable from the wall socket'],
      [20, 18, 'Power outlet (C13): once used to power the monitor'],
      [66, 47, 'Exhaust fan: blows hot air out of the cabinet'],
    ],
  },
  'smps-inside': {
    ratio: 1100 / 1080,
    marks: [
      [14.5, 49, 'Bridge rectifier: turns mains AC into DC', 'A'],
      [15, 35, 'Input filter capacitors: smooth the high-voltage DC', 'B'],
      [45.5, 39, 'Transformer: steps the voltage down', 'C'],
      [66, 32, 'Output filter coil', 'D'],
      [78.6, 37.5, 'Output filter capacitors: give steady low-voltage DC', 'E'],
      [26, 22, 'Heat sink for the high-voltage switching transistors', 'F'],
      [55, 30, 'Heat sink for the low-voltage rectifiers', 'G'],
      [35, 83, 'Cooling fan', 'H'],
      [87, 20, 'DC output cables to the motherboard and drives', 'I'],
    ],
  },
  'gpu-ports': {
    ratio: 1100 / 706,
    marks: [
      [79, 39, 'DVI port'],
      [79, 57, 'Second DVI port'],
      [56, 67, 'HDMI port'],
      [45, 73, 'DisplayPort'],
      [26, 14, 'Cooler fan'],
      [55, 50, 'Vent: hot air leaves through the bracket'],
      [27, 70, 'PCIe edge connector: goes into the x16 slot'],
    ],
  },
  'front-panel': {
    ratio: 1100 / 825,
    marks: [
      [6, 54, 'Hard-disk activity LED'],
      [14, 54, 'Reset button'],
      [50, 54, 'Power button'],
      [70, 55, 'USB 3.0 ports'],
      [85, 55, 'Microphone jack'],
      [94, 55, 'Headphone jack'],
      [50, 92, 'Optical drive (Blu-ray) bay'],
    ],
  },
  hdd: {
    ratio: 1024 / 717,
    marks: [
      [54, 60, 'Read/write head, at the tip of the arm'],
      [40, 42, 'Actuator arm'],
      [28, 39, 'Arm pivot: the arm swings around this'],
      [24, 17, 'Voice-coil actuator magnet: moves the arm'],
      [62, 50, 'Spindle motor: the platters sit here (removed in this photo)'],
      [80, 72, 'Space where the platter spins'],
    ],
  },
  'inkjet-open': {
    ratio: 1100 / 808,
    marks: [
      [31, 58, 'Black ink cartridge'],
      [47, 58, 'Colour cartridges: cyan, magenta and yellow'],
      [43, 84, 'Print head, under the cartridges'],
      [43, 42, 'Carriage: carries the cartridges left and right'],
      [86, 48, 'Guide rail the carriage slides along'],
    ],
  },
  'usb-header': {
    ratio: 1100 / 730,
    marks: [
      [27, 57, 'USB 2.0 header: 9 pins in two rows (F_USB1)'],
      [5, 57, 'A second USB 2.0 header (F_USB2)'],
      [72, 56, 'USB 3.0 header: 19 pins, wider and boxed (F_USB30)'],
    ],
  },
};
