// Data behind the Wireless lab ({{tool:wirelesslab}}): range rings, the Wi-Fi timeline, 2.4 GHz channels,
// a router settings screen, the 1G to 5G staircase and a Bluetooth piconet. No imports, so tests run it directly.
// Facts follow content/notes/networking-wireless-mobile.md.

// ---------- 1. Range rings ----------
export type RangeTech = { name: string; range: string; standard: string; use: string };
// From the smallest ring to the largest.
export const RANGES: RangeTech[] = [
  { name: 'NFC', range: 'About 4 cm', standard: 'Near Field Communication', use: 'Tap-to-pay, pairing by touching phones.' },
  { name: 'Infrared', range: 'Under 1 m, line of sight', standard: 'IrDA', use: 'TV remote: it must point at the TV.' },
  { name: 'Bluetooth', range: 'About 10 m (class 2)', standard: 'IEEE 802.15.1, 2.4 GHz', use: 'Earphones, mouse, file sharing: a PAN.' },
  { name: 'Zigbee', range: 'About 10 to 100 m, low power', standard: 'IEEE 802.15.4', use: 'Smart-home sensors and switches.' },
  { name: 'Wi-Fi', range: 'About 50 m indoors', standard: 'IEEE 802.11', use: 'A wireless LAN for the whole house or office.' },
  { name: 'Mobile (4G/5G)', range: 'Kilometres from a tower', standard: 'LTE, 5G NR', use: 'Phones anywhere there is coverage: a WAN.' },
];
export const RANGE_QS: { q: string; answer: string }[] = [
  { q: 'Which reaches only a few centimetres, so suits payments?', answer: 'NFC' },
  { q: 'Which needs a clear line of sight?', answer: 'Infrared' },
  { q: 'Earphones about 10 m away.', answer: 'Bluetooth' },
  { q: 'Covers a whole house from one access point.', answer: 'Wi-Fi' },
  { q: 'Works kilometres from the nearest tower.', answer: 'Mobile (4G/5G)' },
  { q: 'Low-power smart-home sensors on IEEE 802.15.4.', answer: 'Zigbee' },
];

// ---------- 2. Wi-Fi timeline ----------
export type Band = '2.4' | '5' | '6';
export type WifiStd = { std: string; wifi: string; year: number; bands: Band[]; speed: string; note: string };
export const WIFI_STDS: WifiStd[] = [
  { std: '802.11b', wifi: 'Wi-Fi 1', year: 1999, bands: ['2.4'], speed: '11 Mbps', note: 'The first popular Wi-Fi.' },
  { std: '802.11a', wifi: 'Wi-Fi 2', year: 1999, bands: ['5'], speed: '54 Mbps', note: 'Same year as b, but on 5 GHz.' },
  { std: '802.11g', wifi: 'Wi-Fi 3', year: 2003, bands: ['2.4'], speed: '54 Mbps', note: 'The speed of a, on the 2.4 GHz band of b.' },
  { std: '802.11n', wifi: 'Wi-Fi 4', year: 2009, bands: ['2.4', '5'], speed: '600 Mbps', note: 'Brought MIMO: several antennas at once.' },
  { std: '802.11ac', wifi: 'Wi-Fi 5', year: 2013, bands: ['5'], speed: 'About 3.5 to 6.9 Gbps', note: '5 GHz only.' },
  { std: '802.11ax', wifi: 'Wi-Fi 6 / 6E', year: 2019, bands: ['2.4', '5', '6'], speed: 'About 9.6 Gbps', note: 'Wi-Fi 6 uses 2.4 and 5 GHz; 6E adds 6 GHz.' },
  { std: '802.11be', wifi: 'Wi-Fi 7', year: 2024, bands: ['2.4', '5', '6'], speed: 'About 46 Gbps', note: 'The newest: all three bands.' },
];
export const WIFI_QS: { q: string; answer: string }[] = [
  { q: 'Wi-Fi 6 is which standard?', answer: '802.11ax' },
  { q: 'Wi-Fi 5, on 5 GHz only?', answer: '802.11ac' },
  { q: 'Wi-Fi 4, which brought MIMO?', answer: '802.11n' },
  { q: 'The first popular Wi-Fi: 11 Mbps on 2.4 GHz.', answer: '802.11b' },
  { q: 'Wi-Fi 7, the newest?', answer: '802.11be' },
  { q: '54 Mbps on 2.4 GHz (2003).', answer: '802.11g' },
  { q: '54 Mbps on 5 GHz (1999).', answer: '802.11a' },
];

// ---------- 3. 2.4 GHz channels ----------
// Channels 1 to 13 are 5 MHz apart, but each signal is about 22 MHz wide, so channels less than 5 apart overlap.
export const CHANNELS = Array.from({ length: 13 }, (_, i) => i + 1);
export const channelMHz = (ch: number) => 2407 + 5 * ch;
export const overlaps = (a: number, b: number) => a !== b && Math.abs(a - b) < 5;
export function clashes(picked: number[]): [number, number][] {
  const out: [number, number][] = [];
  for (let i = 0; i < picked.length; i++) for (let j = i + 1; j < picked.length; j++) if (overlaps(picked[i], picked[j]) || picked[i] === picked[j]) out.push([picked[i], picked[j]]);
  return out;
}

// ---------- 4. Router settings screen ----------
export type RPart = { id: string; label?: string; value: string; kind?: 'text' | 'radio' | 'on' | 'button'; on?: boolean };
export const ROUTER_SCREENS: { id: string; title: string; rows: RPart[][]; asks: { q: string; answer: string; why: string }[] }[] = [
  { id: 'router', title: 'Wi-Fi router · Wireless settings', rows: [
    [{ id: 'ssid', label: 'Network name (SSID)', value: 'Sharma_Home' }, { id: 'pass', label: 'Password', value: '••••••••••' }],
    [{ id: 'wpa3', value: 'WPA3', kind: 'radio', on: true }, { id: 'wpa2', value: 'WPA2 (AES)', kind: 'radio' }, { id: 'wep', value: 'WEP', kind: 'radio' }, { id: 'open', value: 'None (open)', kind: 'radio' }],
    [{ id: 'band24', value: '2.4 GHz', kind: 'radio', on: true }, { id: 'band5', value: '5 GHz', kind: 'radio' }, { id: 'chan', label: 'Channel', value: '6' }],
    [{ id: 'bcast', value: 'Broadcast SSID', kind: 'on', on: true }, { id: 'mac', value: 'MAC filter', kind: 'on', on: false }, { id: 'guest', value: 'Guest network', kind: 'on', on: false }],
    [{ id: 'wps', value: 'WPS', kind: 'button' }]],
    asks: [
      { q: 'Tap the name that phones will see in their list of networks.', answer: 'ssid', why: 'The SSID (Service Set Identifier) is only the network name. The password is separate.' },
      { q: 'Tap the strongest security choice.', answer: 'wpa3', why: 'WPA3 (2018, SAE handshake) is the strongest. WPA2 with AES is still acceptable.' },
      { q: 'Tap the security choice that is broken and must never be used.', answer: 'wep', why: 'WEP (Wired Equivalent Privacy) can be cracked in minutes.' },
      { q: 'The laptop is in a far room, behind three walls. Which band reaches it better?', answer: 'band24', why: '2.4 GHz goes further and through walls better; 5 GHz is faster but has a shorter range.' },
      { q: 'Tap the setting that lets a device join by pressing a button.', answer: 'wps', why: 'WPS (Wi-Fi Protected Setup) joins by push button or PIN: handy, but risky, so often turned off.' },
      { q: 'Tap the setting that lets only listed devices join.', answer: 'mac', why: 'MAC filtering allows only the MAC addresses you list.' },
      { q: 'Turn this off and the network name no longer shows in the list.', answer: 'bcast', why: 'Hiding the SSID stops it being broadcast; users must type the name. It is weak protection.' },
      { q: 'Visitors should get internet without reaching your own PCs. Tap the setting.', answer: 'guest', why: 'A guest network is a separate Wi-Fi for visitors.' },
      { q: 'Tap the setting you change when the neighbours\' Wi-Fi interferes on 2.4 GHz.', answer: 'chan', why: 'Change the channel. On 2.4 GHz only 1, 6 and 11 do not overlap.' },
    ] },
];

// ---------- 5. 1G to 5G ----------
export type Gen = { gen: string; year: string; tech: string; feature: string; picture: 'voice' | 'sms' | 'web' | 'video' | 'iot' };
export const GENERATIONS: Gen[] = [
  { gen: '1G', year: '1980s', tech: 'AMPS', feature: 'Analog voice only.', picture: 'voice' },
  { gen: '2G', year: '1991', tech: 'GSM (SIM card), CDMA; GPRS and EDGE for slow data', feature: 'Digital voice and SMS.', picture: 'sms' },
  { gen: '3G', year: '2001', tech: 'UMTS, HSPA', feature: 'Mobile internet and video calls.', picture: 'web' },
  { gen: '4G', year: '2009', tech: 'LTE, WiMAX; VoLTE for calls', feature: 'All-IP high-speed data and HD video.', picture: 'video' },
  { gen: '5G', year: '2019 (India: October 2022)', tech: 'NR (New Radio)', feature: 'Very high speed and very low latency: IoT, smart cities.', picture: 'iot' },
];
export const GEN_QS: { q: string; answer: string }[] = [
  { q: 'Analog voice calls only.', answer: '1G' },
  { q: 'GSM, the SIM card and SMS arrived.', answer: '2G' },
  { q: 'GPRS and EDGE added slow data to it.', answer: '2G' },
  { q: 'The first real mobile internet and video calls.', answer: '3G' },
  { q: 'LTE: all-IP, calls by VoLTE.', answer: '4G' },
  { q: 'Very low latency for IoT; in India from October 2022.', answer: '5G' },
];

// ---------- 6. Bluetooth piconet ----------
export const PICONET_ACTIVE = 7; // one master + up to 7 active slaves = 8 devices
export const PICONET_DEVICES = ['Earphones', 'Mouse', 'Keyboard', 'Watch', 'Speaker', 'Game pad', 'Fitness band', 'Printer', 'Car stereo'];
