// Networking Visulator: the networking syllabus as pictures. Things you can hold (devices, cables, connectors) are real
// photos; ideas (topologies, layers, addresses, commands) are diagrams drawn in the app. Sections follow the ten
// Networking syllabus topics, so a topic page can open exactly its own section.
import { BASICS, DEVICES, MEDIA } from './networking-a';
import { ADDRESSING, MODELS, PROTOCOLS } from './networking-b';
import { COMMANDS, EMAIL, WEB, WIRELESS } from './networking-c';
import type { VisualSubject } from './types';

export const NETWORKING: VisualSubject = {
  slug: 'networking',
  title: 'Networking',
  blurb: 'Topologies, cables, devices, layers, addresses, commands, web and e-mail, as photos and clear diagrams.',
  cover: 'star',
  sections: [
    { slug: 'network-basics', title: 'Network basics and topologies', icon: 'globe', blurb: 'Bus, star, ring, mesh; LAN to WAN' },
    { slug: 'transmission-media', title: 'Transmission media and cables', icon: 'link', blurb: 'UTP, coax, fibre, RJ45, colour codes' },
    { slug: 'devices', title: 'Network devices', icon: 'cpu', blurb: 'Hub, switch, router, modem, firewall' },
    { slug: 'osi-tcpip', title: 'OSI and TCP/IP models', icon: 'columns', blurb: '7 layers, 4 layers, encapsulation' },
    { slug: 'protocols-ports', title: 'Protocols and port numbers', icon: 'plug', blurb: 'Ports, TCP and UDP, DHCP, DNS' },
    { slug: 'ip-addressing', title: 'IP addressing and subnetting', icon: 'code', blurb: 'IPv4, classes, masks, IPv6, MAC' },
    { slug: 'wireless-mobile', title: 'Wireless and mobile networks', icon: 'cloud', blurb: 'Wi-Fi, Bluetooth, 2G to 5G' },
    { slug: 'commands-troubleshooting', title: 'Network commands and sharing', icon: 'laptop', blurb: 'ipconfig, ping, tracert, netstat' },
    { slug: 'internet', title: 'Internet, WWW and browsers', icon: 'compass', blurb: 'URLs, domains, browsers, HTTPS' },
    { slug: 'email-communication', title: 'E-mail', icon: 'megaphone', blurb: 'Addresses, SMTP, POP3, IMAP, CC, BCC' },
  ],
  items: [...BASICS, ...MEDIA, ...DEVICES, ...MODELS, ...PROTOCOLS, ...ADDRESSING, ...WIRELESS, ...COMMANDS, ...WEB, ...EMAIL],
  compare: [
    { slug: 'topologies', title: 'Bus, star, ring and mesh', items: ['bus', 'star', 'ring', 'mesh'], note: 'The four topologies asked most often.' },
    { slug: 'twisted-pair', title: 'UTP, STP and coaxial', items: ['utp', 'stp', 'coax'], note: 'Copper cables: shield or no shield.' },
    { slug: 'copper-fibre', title: 'Copper or fibre?', items: ['utp', 'coax', 'fibre'], note: 'Electric signal against light.' },
    { slug: 'rj45-rj11', title: 'RJ45 or RJ11?', items: ['rj45', 'rj11'], note: 'Network or telephone.' },
    { slug: 'hub-switch-router', title: 'Hub, switch and router', items: ['hub', 'switch', 'router'], note: 'Layer 1, 2 and 3.' },
    { slug: 'router-modem', title: 'Router, modem and access point', items: ['router', 'modem', 'access-point'], note: 'Three boxes, three different jobs.' },
    { slug: 'bridge-gateway', title: 'Repeater, bridge and gateway', items: ['repeater', 'bridge', 'gateway'], note: 'Boost, filter, translate.' },
    { slug: 'osi-tcpip', title: 'OSI against TCP/IP', items: ['osi', 'tcpip'], note: '7 layers against 4.' },
    { slug: 'ip-mac', title: 'IPv4, IPv6 and MAC addresses', items: ['ipv4', 'ipv6', 'mac-address'], note: 'Dots, colons and hyphens.' },
    { slug: 'commands', title: 'ping, tracert and nslookup', items: ['ping', 'tracert', 'nslookup'], note: 'Reach it, trace it, name it.' },
    { slug: 'mail-protocols', title: 'E-mail: address, protocols, CC/BCC', items: ['email-address', 'email-flow', 'cc-bcc'], note: 'Send, collect, copy.' },
    { slug: 'short-range', title: 'Bluetooth, hotspot and Wi-Fi', items: ['bluetooth', 'hotspot', 'wifi'], note: 'Short-range wireless.' },
  ],
};
