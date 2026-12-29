// "In simple words": a short, everyday explanation for each main section of a note, in English and Hindi.
// Keyed by "subject-slug/topic-slug", then by the section heading without its number ("5. Addresses" → "Addresses").
// Written by hand and checked against the note, so they are free, instant and never contradict it.
// Sections that are already a summary (exam insights, revision, practice questions…) have no tip.

export type SimpleTip = { en: string; hi: string };
type TipBook = Record<string, Record<string, SimpleTip>>;

export const tipHeading = (heading: string) => heading.replace(/\*\*|`/g, '').replace(/^\s*\d+[.)]\s*/, '').trim();

const TIPS: TipBook = {
  'networking/osi-tcpip': {
    'The seven OSI layers': {
      en: 'Sending a message is like sending a parcel: someone writes it, someone packs it, someone writes the address, someone drives the truck. The OSI model splits the job into 7 such workers, from the cable at the bottom (Physical, layer 1) to the app you use at the top (Application, layer 7).',
      hi: 'मैसेज भेजना पार्सल भेजने जैसा है: कोई लिखता है, कोई पैक करता है, कोई पता लिखता है, कोई ट्रक चलाता है। OSI मॉडल इस काम को ऐसे 7 हिस्सों (layers) में बाँटता है: सबसे नीचे केबल (Physical, layer 1) से सबसे ऊपर आपके ऐप (Application, layer 7) तक।',
    },
    'TCP/IP model and OSI side by side': {
      en: 'OSI is the 7-step textbook model; TCP/IP is the 4-step model the internet really uses. TCP/IP simply joins some OSI steps together: the top three become one Application layer, and the bottom two become one Network Access layer.',
      hi: 'OSI किताब वाला 7 layer का मॉडल है; TCP/IP वह 4 layer का मॉडल है जिस पर इंटरनेट सच में चलता है। TCP/IP ने OSI की कुछ layers को जोड़ दिया: ऊपर की तीन मिलकर एक Application layer, और नीचे की दो मिलकर एक Network Access layer।',
    },
    'TCP and UDP': {
      en: 'TCP is like a registered post: it first makes sure the other side is ready, and checks every piece arrived in order. UDP is like shouting an announcement: fast, but nobody checks if everyone heard. That is why video calls and games use UDP, and web pages and email use TCP.',
      hi: 'TCP रजिस्टर्ड डाक जैसा है: पहले पक्का करता है कि सामने वाला तैयार है, और हर हिस्सा सही क्रम में पहुँचा या नहीं, यह जाँचता है। UDP घोषणा करने जैसा है: तेज़ है, पर कोई नहीं देखता कि सबने सुना या नहीं। इसलिए वीडियो कॉल और गेम UDP, और वेब पेज व ईमेल TCP इस्तेमाल करते हैं।',
    },
    Addresses: {
      en: 'Every device needs an address, like a house needs one for the postman. The MAC address is fixed by the maker (like your name), the IP address depends on which network you join (like your home address), and the port number picks the program inside the device (like a flat number in a building).',
      hi: 'हर डिवाइस को पता चाहिए, जैसे डाकिये के लिए घर का पता। MAC address कंपनी तय करती है और बदलता नहीं (जैसे आपका नाम), IP address इस पर निर्भर है कि आप किस नेटवर्क में हैं (जैसे घर का पता), और port number डिवाइस के अंदर सही प्रोग्राम चुनता है (जैसे बिल्डिंग में फ़्लैट नंबर)।',
    },
    'Important protocols and port numbers': {
      en: 'A protocol is a fixed set of rules for one job: HTTP for web pages, SMTP for sending mail, DNS for turning names into IP addresses. Each job also has a fixed door number on the computer, called a port, so the data reaches the right program: web is 80, secure web is 443.',
      hi: 'Protocol किसी एक काम के तय नियम हैं: वेब पेज के लिए HTTP, ईमेल भेजने के लिए SMTP, नाम को IP address में बदलने के लिए DNS। हर काम का कंप्यूटर पर एक तय दरवाज़ा नंबर (port) भी होता है, ताकि डेटा सही प्रोग्राम तक पहुँचे: वेब 80, सुरक्षित वेब 443।',
    },
    Topologies: {
      en: 'Topology is simply the shape in which computers are wired. All on one long cable is a bus, all to one centre box is a star, joined in a circle is a ring, and everyone joined to everyone is a mesh.',
      hi: 'Topology बस यह है कि कंप्यूटर किस आकार में जुड़े हैं। सब एक लंबी केबल पर हों तो bus, सब एक बीच वाले बॉक्स से जुड़ें तो star, गोल घेरे में जुड़ें तो ring, और हर कोई हर किसी से जुड़ा हो तो mesh।',
    },
    'Transmission modes and network types': {
      en: 'Transmission mode is who can talk and when: one way only like a TV (simplex), one at a time like a walkie-talkie (half duplex), or both together like a phone call (full duplex). Network types are just sizes: PAN around you, LAN in a building, MAN across a city, WAN across the world.',
      hi: 'Transmission mode बताता है कि कौन और कब बोल सकता है: केवल एक तरफ़ जैसे TV (simplex), बारी-बारी जैसे वॉकी-टॉकी (half duplex), या दोनों एक साथ जैसे फ़ोन कॉल (full duplex)। नेटवर्क के प्रकार बस आकार हैं: PAN आपके आसपास, LAN एक बिल्डिंग में, MAN पूरे शहर में, WAN पूरी दुनिया में।',
    },
  },

  'networking/ip-addressing': {
    IPv4: {
      en: 'An IPv4 address is four numbers with dots, like 192.168.1.10. Each number can only go from 0 to 255, because each one is stored in 8 bits. There are about 4.3 billion such addresses, which is not enough for today’s world.',
      hi: 'IPv4 address डॉट से अलग चार नंबर होते हैं, जैसे 192.168.1.10। हर नंबर 0 से 255 तक ही हो सकता है, क्योंकि हर एक 8 bits में रखा जाता है। ऐसे कुल लगभग 4.3 अरब address हैं, जो आज की दुनिया के लिए कम हैं।',
    },
    'Address classes': {
      en: 'Look only at the first number of an IPv4 address to know its class. 1–126 is Class A (huge networks), 128–191 is Class B (medium), 192–223 is Class C (small). 127 is missing because it is kept for the computer to talk to itself.',
      hi: 'IPv4 address की class जानने के लिए सिर्फ़ पहला नंबर देखें। 1–126 Class A (बहुत बड़े नेटवर्क), 128–191 Class B (मध्यम), 192–223 Class C (छोटे)। 127 इसमें नहीं है, क्योंकि वह कंप्यूटर के खुद से बात करने (loopback) के लिए रखा गया है।',
    },
    'Special addresses': {
      en: 'Some addresses have a fixed meaning. 127.0.0.1 means "this computer itself". 192.168.x.x and 10.x.x.x are private, used only inside homes and offices, like room numbers inside a hostel. 169.254.x.x means the PC asked for an address, got no answer, and made one up for itself.',
      hi: 'कुछ address का मतलब पहले से तय है। 127.0.0.1 मतलब "यही कंप्यूटर"। 192.168.x.x और 10.x.x.x private हैं, सिर्फ़ घर और ऑफ़िस के अंदर चलते हैं, जैसे हॉस्टल के अंदर कमरा नंबर। 169.254.x.x मतलब PC ने address माँगा, जवाब नहीं मिला, तो उसने खुद एक बना लिया।',
    },
    'Subnet mask, network and gateway': {
      en: 'An IP address has two parts, like "colony name + house number". The subnet mask tells which part is the colony (network) and which is the house (host). The default gateway is the colony’s main gate: the router your PC uses to reach any other network.',
      hi: 'IP address के दो हिस्से होते हैं, जैसे "कॉलोनी का नाम + मकान नंबर"। Subnet mask बताता है कि कौन सा हिस्सा कॉलोनी (network) है और कौन सा मकान (host)। Default gateway कॉलोनी का मेन गेट है: वह router जिससे आपका PC किसी दूसरे नेटवर्क तक पहुँचता है।',
    },
    'Subnetting quick rules': {
      en: 'Subnetting is cutting one big network into smaller ones, like dividing a big plot into smaller plots. In every piece, the first address (network) and the last address (broadcast) cannot be given to a PC, so usable hosts = 2^(host bits) − 2.',
      hi: 'Subnetting एक बड़े नेटवर्क को छोटे-छोटे हिस्सों में काटना है, जैसे बड़े प्लॉट को छोटे प्लॉट में बाँटना। हर हिस्से का पहला address (network) और आख़िरी address (broadcast) किसी PC को नहीं दिया जाता, इसलिए इस्तेमाल लायक host = 2^(host bits) − 2।',
    },
    IPv6: {
      en: 'IPv6 is the new, much longer address made because IPv4 addresses ran out. It has 128 bits, written as 8 groups of hex digits with colons. Long runs of zeros can be shortened to "::", but only once in an address.',
      hi: 'IPv6 नया और बहुत लंबा address है, जो IPv4 address ख़त्म होने के कारण बनाया गया। इसमें 128 bits होते हैं, जो colon से अलग 8 hex समूहों में लिखे जाते हैं। लगातार शून्य वाले समूहों को "::" से छोटा कर सकते हैं, पर एक address में सिर्फ़ एक बार।',
    },
  },

  'networking/protocols-ports': {
    'TCP and UDP (Transport layer)': {
      en: 'TCP is careful: it shakes hands first (SYN, SYN-ACK, ACK), checks every piece and resends what is lost. UDP is quick: it just sends and does not check. Use TCP when every byte matters (web, email, files); UDP when speed matters more (video, games, DNS).',
      hi: 'TCP सावधान है: पहले हाथ मिलाता है (SYN, SYN-ACK, ACK), हर हिस्सा जाँचता है और खोया हुआ दोबारा भेजता है। UDP तेज़ है: बस भेज देता है, जाँचता नहीं। जब हर byte ज़रूरी हो (वेब, ईमेल, फ़ाइल) तब TCP; जब स्पीड ज़्यादा ज़रूरी हो (वीडियो, गेम, DNS) तब UDP।',
    },
    'Important protocols and port numbers': {
      en: 'Think of a computer as a building with many doors. The IP address finds the building; the port number is the door for one service: 80 for web, 443 for secure web, 25 for sending mail, 53 for DNS. Each protocol is the set of rules spoken at that door.',
      hi: 'कंप्यूटर को कई दरवाज़ों वाली बिल्डिंग समझें। IP address बिल्डिंग ढूँढता है; port number एक सेवा का दरवाज़ा है: वेब 80, सुरक्षित वेब 443, ईमेल भेजना 25, DNS 53। हर protocol उस दरवाज़े पर बोले जाने वाले नियम हैं।',
    },
    'Older and other protocols asked': {
      en: 'These are older or behind-the-scenes rules that still come in exams. PPP replaced SLIP for dial-up and added error checks and passwords. RPC lets a program run a task on another computer as if it were its own. Routing protocols like RIP, OSPF and BGP help routers choose the best road.',
      hi: 'ये पुराने या पीछे काम करने वाले नियम हैं जो परीक्षा में आते हैं। Dial-up के लिए PPP ने SLIP की जगह ली और error जाँच व पासवर्ड जोड़े। RPC से एक प्रोग्राम दूसरे कंप्यूटर पर काम ऐसे चलाता है जैसे अपने पर। RIP, OSPF और BGP जैसे routing protocol router को सबसे अच्छा रास्ता चुनने में मदद करते हैं।',
    },
  },

  'networking/network-basics': {
    'Network types by size': {
      en: 'Networks are named by how far they spread. PAN is around one person (phone and earphones), LAN is one room or building (the ITI lab), MAN is a whole city, and WAN covers countries. The internet is the biggest WAN.',
      hi: 'नेटवर्क का नाम इस पर है कि वह कितनी दूर तक फैला है। PAN एक व्यक्ति के आसपास (फ़ोन और ईयरफ़ोन), LAN एक कमरा या बिल्डिंग (ITI लैब), MAN पूरा शहर, और WAN कई देश। इंटरनेट सबसे बड़ा WAN है।',
    },
    'Network models': {
      en: 'In peer-to-peer, every PC is equal, like friends sharing notes with each other. In client–server, one main computer (the server) keeps everything and others ask it, like students asking the library. Small offices use peer-to-peer; big offices use client–server.',
      hi: 'Peer-to-peer में हर PC बराबर है, जैसे दोस्त आपस में नोट्स बाँटते हैं। Client–server में एक मुख्य कंप्यूटर (server) सब कुछ रखता है और बाकी उससे माँगते हैं, जैसे छात्र लाइब्रेरी से। छोटे ऑफ़िस peer-to-peer और बड़े ऑफ़िस client–server इस्तेमाल करते हैं।',
    },
    Topologies: {
      en: 'Topology is the shape of the network. Bus: everyone on one long cable. Star: everyone to one central switch. Ring: joined in a circle. Mesh: everyone joined to everyone. Ask "what breaks if one part fails?" and you can answer most topology questions.',
      hi: 'Topology नेटवर्क का आकार है। Bus: सब एक लंबी केबल पर। Star: सब एक बीच वाले switch से। Ring: गोल घेरे में जुड़े। Mesh: हर कोई हर किसी से जुड़ा। खुद से पूछें "एक हिस्सा ख़राब हो तो क्या रुकेगा?" तो topology के ज़्यादातर सवाल हल हो जाएँगे।',
    },
    'Ethernet in brief': {
      en: 'Ethernet is the normal wired network you plug a LAN cable into (IEEE 802.3). Old Ethernet worked like a class where everyone talks on one line: listen first, speak, and if two speak together, stop and try again (CSMA/CD).',
      hi: 'Ethernet वह आम वायर्ड नेटवर्क है जिसमें LAN केबल लगाते हैं (IEEE 802.3)। पुराना Ethernet ऐसी क्लास जैसा था जहाँ सब एक लाइन पर बोलते हैं: पहले सुनो, फिर बोलो, और अगर दो एक साथ बोलें तो रुककर फिर कोशिश करो (CSMA/CD)।',
    },
    'Intranet, extranet, internet and VPN': {
      en: 'Internet is open to everyone. An intranet is a private website only for an organisation’s own staff. An extranet opens part of it to chosen outsiders like suppliers. A VPN is a safe, locked tunnel through the internet so you can work as if you were inside the office.',
      hi: 'इंटरनेट सबके लिए खुला है। Intranet किसी संस्था की निजी वेबसाइट है, सिर्फ़ अपने कर्मचारियों के लिए। Extranet उसका कुछ हिस्सा चुने हुए बाहरी लोगों (जैसे सप्लायर) के लिए खोलता है। VPN इंटरनेट के बीच एक सुरक्षित, बंद सुरंग है, जिससे आप ऐसे काम कर सकें जैसे ऑफ़िस के अंदर हों।',
    },
    'Other basic terms': {
      en: 'A node is any device on the network; a server gives a service and a client uses it. Bandwidth is how much data a link can carry per second, like how wide a road is. The backbone is the main highway that joins smaller networks.',
      hi: 'Node नेटवर्क पर कोई भी डिवाइस है; server सेवा देता है और client उसे इस्तेमाल करता है। Bandwidth बताता है कि लिंक हर सेकंड कितना डेटा ले जा सकता है, जैसे सड़क कितनी चौड़ी है। Backbone वह मुख्य हाईवे है जो छोटे नेटवर्क को जोड़ता है।',
    },
  },

  'networking/devices': {
    'Network devices': {
      en: 'Ask what address a device reads. A hub reads nothing and shouts to everyone. A switch reads MAC addresses and sends only to the right PC. A router reads IP addresses and moves data between different networks. A modem turns computer signals into line signals and back.',
      hi: 'पूछें कि डिवाइस कौन सा address पढ़ता है। Hub कुछ नहीं पढ़ता और सबको चिल्लाकर भेजता है। Switch MAC address पढ़कर सिर्फ़ सही PC को भेजता है। Router IP address पढ़कर अलग-अलग नेटवर्क के बीच डेटा ले जाता है। Modem कंप्यूटर के सिग्नल को लाइन के सिग्नल में और वापस बदलता है।',
    },
    'Twisted-pair cables': {
      en: 'This is the normal LAN cable: 8 thin copper wires twisted in 4 pairs, ending in an RJ-45 plug. Twisting stops the wires from disturbing each other. A higher "Cat" number means a faster cable, and one run should be at most 100 metres.',
      hi: 'यह आम LAN केबल है: 8 पतले तांबे के तार, 4 जोड़ों में मुड़े हुए, आख़िर में RJ-45 प्लग। मोड़ने से तार एक-दूसरे को परेशान नहीं करते। "Cat" नंबर जितना बड़ा, केबल उतनी तेज़; और एक केबल ज़्यादा से ज़्यादा 100 मीटर की होनी चाहिए।',
    },
    'Coaxial cable': {
      en: 'Coax is the round, thick cable used for cable TV: one copper wire in the middle, wrapped in a metal mesh that blocks noise. Old networks also used it with BNC connectors. Remember 50 ohm for old networks and 75 ohm for TV.',
      hi: 'Coax वह गोल, मोटी केबल है जो केबल TV में लगती है: बीच में एक तांबे का तार, जिसके चारों ओर धातु की जाली शोर रोकती है। पुराने नेटवर्क में भी BNC connector के साथ लगती थी। याद रखें: पुराने नेटवर्क 50 ohm, TV 75 ohm।',
    },
    'Optical fibre': {
      en: 'Fibre sends data as flashes of light through thin glass, so it is very fast, goes very far, and is not disturbed by electrical noise. Single-mode (thin, laser) goes many kilometres; multimode (thicker, LED) is for inside buildings.',
      hi: 'Fibre पतले काँच में रोशनी की चमक के रूप में डेटा भेजता है, इसलिए यह बहुत तेज़ है, बहुत दूर जाता है और बिजली के शोर से प्रभावित नहीं होता। Single-mode (पतला, laser) कई किलोमीटर जाता है; multimode (मोटा, LED) बिल्डिंग के अंदर के लिए है।',
    },
    'Ethernet naming': {
      en: 'Read the name in three parts: speed + BASE + cable. 100BASE-TX means 100 Mbps, baseband, twisted pair. 1000BASE-T is 1 Gbps on twisted pair. A letter like T means twisted pair; S or L at the end means fibre.',
      hi: 'नाम को तीन हिस्सों में पढ़ें: स्पीड + BASE + केबल। 100BASE-TX मतलब 100 Mbps, baseband, twisted pair। 1000BASE-T मतलब twisted pair पर 1 Gbps। T का मतलब twisted pair; आख़िर में S या L का मतलब fibre।',
    },
    'Wireless standards': {
      en: 'Wi-Fi versions are named 802.11 plus a letter; newer letters are faster (n = Wi-Fi 4, ac = Wi-Fi 5, ax = Wi-Fi 6). Remember the family: 802.3 is wired Ethernet, 802.11 is Wi-Fi, 802.15 is Bluetooth.',
      hi: 'Wi-Fi के संस्करण 802.11 और एक अक्षर से पहचाने जाते हैं; नए अक्षर ज़्यादा तेज़ हैं (n = Wi-Fi 4, ac = Wi-Fi 5, ax = Wi-Fi 6)। परिवार याद रखें: 802.3 वायर्ड Ethernet, 802.11 Wi-Fi, 802.15 Bluetooth।',
    },
    'Network size and terms': {
      en: 'Networks are named by size, from PAN (around you) to WAN (the world). A switch splits collision domains, so fewer signals bump into each other; a router splits broadcast domains, so a "message to all" stays inside one network.',
      hi: 'नेटवर्क का नाम आकार से है, PAN (आपके आसपास) से WAN (पूरी दुनिया) तक। Switch collision domain बाँटता है, ताकि सिग्नल कम टकराएँ; router broadcast domain बाँटता है, ताकि "सबके लिए संदेश" एक ही नेटवर्क के अंदर रहे।',
    },
  },

  'networking/transmission-media': {
    'Twisted pair cable': {
      en: 'The common LAN cable: 4 pairs of copper wires twisted together so they do not disturb each other. UTP has no shield and is cheap; STP has a foil shield for noisy places. Keep one run under 100 metres.',
      hi: 'आम LAN केबल: तांबे के तारों के 4 जोड़े, आपस में मुड़े ताकि एक-दूसरे को परेशान न करें। UTP में शील्ड नहीं, सस्ती है; STP में शोर वाली जगहों के लिए foil शील्ड होती है। एक केबल 100 मीटर से कम रखें।',
    },
    'Coaxial cable': {
      en: 'The cable TV wire: a copper core, then plastic, then a metal mesh, then the outer cover, all in rings around the centre. The mesh blocks noise. It uses BNC or F-type connectors.',
      hi: 'केबल TV वाला तार: बीच में तांबा, फिर प्लास्टिक, फिर धातु की जाली, फिर बाहरी कवर, सब बीच के चारों ओर परतों में। जाली शोर रोकती है। इसमें BNC या F-type connector लगते हैं।',
    },
    'Optical fibre': {
      en: 'Light travels inside a glass thread, bouncing off its walls so it cannot escape. That makes fibre the fastest and longest-reaching cable, safe from electrical noise. It costs more and needs special tools to join.',
      hi: 'रोशनी काँच के धागे के अंदर दीवारों से टकराती हुई चलती है, बाहर नहीं निकल पाती। इसलिए fibre सबसे तेज़ और सबसे दूर तक जाने वाली केबल है, बिजली के शोर से सुरक्षित। यह महँगी है और जोड़ने के लिए ख़ास औज़ार चाहिए।',
    },
    'Ethernet naming': {
      en: 'Break the name into speed + BASE + medium. 10BASE-T = 10 Mbps on twisted pair; 10BASE2 = about 200 m of thin coax; 10GBASE-LR = 10 Gbps on long-reach single-mode fibre.',
      hi: 'नाम को तीन हिस्सों में तोड़ें: पहले स्पीड, फिर BASE, फिर केबल का प्रकार। 10BASE-T मतलब twisted pair पर 10 Mbps; 10BASE2 मतलब लगभग 200 मीटर तक पतली coax केबल; 10GBASE-LR मतलब लंबी दूरी वाले single-mode fibre पर 10 Gbps।',
    },
    'Making LAN cables (T568A and T568B)': {
      en: 'T568A and T568B are two colour orders for the 8 wires in an RJ-45 plug. Same order at both ends makes a straight cable, for different devices (PC to switch). Different orders make a crossover, for same devices (PC to PC).',
      hi: 'T568A और T568B, RJ-45 प्लग में 8 तारों के दो रंग-क्रम हैं। दोनों सिरों पर एक ही क्रम हो तो straight केबल, अलग डिवाइस के लिए (PC से switch)। अलग-अलग क्रम हो तो crossover, एक जैसे डिवाइस के लिए (PC से PC)।',
    },
    'Unguided (wireless) media': {
      en: 'No cable at all: the signal flies through the air. Radio waves go in all directions and through walls (Wi-Fi, mobile). Microwaves need a clear straight line between dishes. Infrared is very short and cannot pass walls, like a TV remote.',
      hi: 'कोई केबल नहीं: सिग्नल हवा में चलता है। Radio waves हर दिशा में और दीवारों के पार जाती हैं (Wi-Fi, मोबाइल)। Microwaves को दो डिश के बीच सीधी साफ़ लाइन चाहिए। Infrared बहुत छोटी दूरी का है और दीवार पार नहीं करता, जैसे TV रिमोट।',
    },
    'Signal problems': {
      en: 'Signals get weaker with distance (attenuation), so a repeater boosts them. Wires can leak into each other (crosstalk), so they are twisted. Motors and power lines add noise (EMI), so cables are shielded or replaced by fibre.',
      hi: 'दूरी के साथ सिग्नल कमज़ोर होता है (attenuation), इसलिए repeater उसे बढ़ाता है। तार एक-दूसरे में सिग्नल छोड़ सकते हैं (crosstalk), इसलिए उन्हें मोड़ा जाता है। मोटर और बिजली की लाइन शोर (EMI) लाती हैं, इसलिए केबल में शील्ड लगती है या fibre इस्तेमाल होता है।',
    },
  },

  'networking/internet': {
    'Web terms': {
      en: 'A web page is one page; a website is a set of pages; a browser (Chrome) opens them; a search engine (Google) finds them. A URL is a page’s full address. Cookies and cache are small things the browser saves so sites remember you and load faster.',
      hi: 'Web page एक पेज है; website कई पेजों का समूह; browser (Chrome) उन्हें खोलता है; search engine (Google) उन्हें ढूँढता है। URL किसी पेज का पूरा पता है। Cookie और cache छोटी चीज़ें हैं जो browser सेव करता है, ताकि साइट आपको याद रखे और जल्दी खुले।',
    },
    'Protocols and ports': {
      en: 'Each internet job has its own rulebook and door number. Web pages use HTTP (80) or the locked version HTTPS (443). Email is sent with SMTP and received with POP3 or IMAP. DNS (53) turns a name like google.com into an IP address.',
      hi: 'इंटरनेट के हर काम की अपनी नियम-पुस्तिका और दरवाज़ा नंबर है। वेब पेज HTTP (80) या उसका ताले वाला रूप HTTPS (443) इस्तेमाल करते हैं। ईमेल SMTP से भेजा और POP3 या IMAP से लिया जाता है। DNS (53) google.com जैसे नाम को IP address में बदलता है।',
    },
    Email: {
      en: 'An email address is name@place. "To" is the main person, "CC" sends a visible copy to others, and "BCC" sends a hidden copy. Reply answers one person, Reply All answers everyone, Forward sends it to someone new.',
      hi: 'ईमेल address नाम@जगह होता है। "To" मुख्य व्यक्ति है, "CC" दूसरों को दिखने वाली कॉपी भेजता है, और "BCC" छिपी कॉपी। Reply एक व्यक्ति को जवाब देता है, Reply All सबको, और Forward किसी नए व्यक्ति को भेजता है।',
    },
    'Internet history': {
      en: 'The internet began as ARPANET in 1969, a US defence network of 4 computers. TCP/IP came from Vint Cerf and Bob Kahn. The World Wide Web (web pages) came later, from Tim Berners-Lee at CERN in 1989. India got public internet from VSNL on 15 August 1995.',
      hi: 'इंटरनेट 1969 में ARPANET के रूप में शुरू हुआ, 4 कंप्यूटरों का अमेरिकी रक्षा नेटवर्क। TCP/IP, Vint Cerf और Bob Kahn ने बनाया। World Wide Web (वेब पेज) बाद में आया, 1989 में CERN में Tim Berners-Lee से। भारत में सार्वजनिक इंटरनेट VSNL ने 15 अगस्त 1995 को शुरू किया।',
    },
    'Who runs the internet': {
      en: 'Nobody owns the internet, but some groups keep it in order. ICANN hands out domain names and IP address blocks, IETF writes the technical rules (RFCs), and W3C writes web rules like HTML and CSS. NIXI manages India’s .in names.',
      hi: 'इंटरनेट का कोई मालिक नहीं, पर कुछ संस्थाएँ इसे व्यवस्थित रखती हैं। ICANN domain name और IP address के ब्लॉक बाँटता है, IETF तकनीकी नियम (RFC) लिखता है, और W3C वेब के नियम जैसे HTML और CSS। NIXI भारत के .in नाम संभालता है।',
    },
    'Other internet services': {
      en: 'Beyond web pages, the internet carries video meetings (Zoom, Meet), chat (WhatsApp), online payments (UPI), government services (DigiLocker, UMANG), cloud storage (Google Drive) and smart devices (IoT).',
      hi: 'वेब पेजों के अलावा इंटरनेट पर वीडियो मीटिंग (Zoom, Meet), चैट (WhatsApp), ऑनलाइन भुगतान (UPI), सरकारी सेवाएँ (DigiLocker, UMANG), क्लाउड स्टोरेज (Google Drive) और स्मार्ट डिवाइस (IoT) भी चलते हैं।',
    },
  },

  'networking/email-communication': {
    'Parts of an email': {
      en: 'An email is like a letter: From is the sender, To is the receiver, Subject is the line on top, Body is the letter. CC is a copy everyone can see; BCC is a secret copy nobody else can see. An attachment is a file clipped to it.',
      hi: 'ईमेल चिट्ठी जैसा है: From भेजने वाला, To पाने वाला, Subject ऊपर की लाइन, Body असली चिट्ठी। CC ऐसी कॉपी है जो सब देख सकते हैं; BCC गुप्त कॉपी है जिसे कोई और नहीं देख सकता। Attachment साथ में लगी फ़ाइल है।',
    },
    'Email folders and actions': {
      en: 'Inbox is what came in, Sent is what went out, Outbox is waiting to go, Drafts is half-written, Spam is junk and Trash is deleted. Reply goes back to one person, Reply All to everyone, Forward to someone new.',
      hi: 'Inbox में आई हुई मेल, Sent में भेजी हुई, Outbox में भेजे जाने का इंतज़ार, Drafts में आधी लिखी, Spam में फ़ालतू और Trash में डिलीट की हुई। Reply एक व्यक्ति को, Reply All सबको, Forward किसी नए को जाता है।',
    },
    'Email protocols': {
      en: 'SMTP is the postman that sends mail. POP3 takes the mail home to one device and usually removes it from the server. IMAP keeps the mail on the server, so phone and laptop show the same inbox. MIME lets mail carry files, pictures and Hindi text.',
      hi: 'SMTP डाकिया है जो मेल भेजता है। POP3 मेल को एक डिवाइस पर घर ले आता है और आमतौर पर server से हटा देता है। IMAP मेल को server पर रखता है, इसलिए फ़ोन और लैपटॉप पर एक ही inbox दिखता है। MIME से मेल में फ़ाइल, फ़ोटो और हिंदी टेक्स्ट जा सकते हैं।',
    },
    'Ways to use email': {
      en: 'Webmail opens in a browser with nothing to install, like Gmail. An email client is a program you install on the computer, like Outlook or Thunderbird.',
      hi: 'Webmail browser में खुलता है, कुछ इंस्टॉल नहीं करना पड़ता, जैसे Gmail। Email client कंप्यूटर पर इंस्टॉल किया गया प्रोग्राम है, जैसे Outlook या Thunderbird।',
    },
    'Netiquette (email and online manners)': {
      en: 'Netiquette is good manners online. Writing IN CAPITALS feels like shouting, always add a clear subject, think before Reply All, and use BCC when mailing many people so their addresses stay private.',
      hi: 'Netiquette ऑनलाइन अच्छा व्यवहार है। CAPITAL अक्षरों में लिखना चिल्लाने जैसा लगता है, हमेशा साफ़ subject लिखें, Reply All से पहले सोचें, और कई लोगों को मेल भेजते समय BCC इस्तेमाल करें ताकि उनके address निजी रहें।',
    },
    'Online communication tools': {
      en: 'Chat is typing in real time (WhatsApp), VoIP is a phone call over the internet, and video conferencing is a live meeting with cameras (Zoom, Meet). LinkedIn is for work contacts. DigiLocker stores your official documents online.',
      hi: 'Chat मतलब तुरंत टाइप करके बात (WhatsApp), VoIP मतलब इंटरनेट से फ़ोन कॉल, और video conferencing मतलब कैमरे के साथ लाइव मीटिंग (Zoom, Meet)। LinkedIn काम के संपर्कों के लिए है। DigiLocker आपके सरकारी दस्तावेज़ ऑनलाइन रखता है।',
    },
  },

  'networking/wireless-mobile': {
    'Wi-Fi standards': {
      en: 'Each new Wi-Fi version is faster: Wi-Fi 4 (802.11n), Wi-Fi 5 (802.11ac), Wi-Fi 6 (802.11ax). 2.4 GHz reaches further and passes walls better; 5 GHz is faster but covers less distance.',
      hi: 'हर नया Wi-Fi संस्करण ज़्यादा तेज़ है: Wi-Fi 4 (802.11n), Wi-Fi 5 (802.11ac), Wi-Fi 6 (802.11ax)। 2.4 GHz दूर तक जाता है और दीवारें बेहतर पार करता है; 5 GHz तेज़ है पर कम दूरी तक जाता है।',
    },
    'Wi-Fi security': {
      en: 'This is the lock on your Wi-Fi. WEP is an old, broken lock; WPA2 is good; WPA3 is the newest and strongest. Hiding the network name or MAC filtering adds only a little safety.',
      hi: 'यह आपके Wi-Fi का ताला है। WEP पुराना, टूटा हुआ ताला है; WPA2 अच्छा है; WPA3 सबसे नया और सबसे मज़बूत है। नेटवर्क का नाम छिपाना या MAC filtering बस थोड़ी-सी सुरक्षा देते हैं।',
    },
    'Bluetooth and other short-range wireless': {
      en: 'These connect things that are close. Bluetooth joins earphones or a mouse within about 10 metres. NFC works only when two things almost touch, like tap-to-pay. Infrared needs a clear line, like a TV remote. RFID tags are read by radio, like FASTag.',
      hi: 'ये पास की चीज़ों को जोड़ते हैं। Bluetooth लगभग 10 मीटर में ईयरफ़ोन या माउस जोड़ता है। NFC तभी काम करता है जब दो चीज़ें लगभग छू रही हों, जैसे tap-to-pay। Infrared को सीधी लाइन चाहिए, जैसे TV रिमोट। RFID टैग रेडियो से पढ़े जाते हैं, जैसे FASTag।',
    },
    'Hotspot and tethering': {
      en: 'Tethering means your phone shares its mobile data with a laptop, through Wi-Fi, a USB cable or Bluetooth. The phone then works like a small Wi-Fi router, called a hotspot.',
      hi: 'Tethering मतलब आपका फ़ोन अपना मोबाइल डेटा लैपटॉप के साथ Wi-Fi, USB केबल या Bluetooth से बाँटता है। तब फ़ोन एक छोटे Wi-Fi router की तरह काम करता है, जिसे hotspot कहते हैं।',
    },
    'Mobile network generations': {
      en: 'Each "G" is a new generation of mobile network. 1G was voice only, 2G added SMS, 3G brought mobile internet, 4G (LTE) made it fast, and 5G is very fast with almost no delay.',
      hi: 'हर "G" मोबाइल नेटवर्क की एक नई पीढ़ी है। 1G में सिर्फ़ आवाज़, 2G में SMS जुड़ा, 3G से मोबाइल इंटरनेट आया, 4G (LTE) ने उसे तेज़ किया, और 5G बहुत तेज़ है, लगभग बिना देरी के।',
    },
  },

  'networking/commands-troubleshooting': {
    'Windows network commands': {
      en: 'These are typed in the Command Prompt to check the network. ipconfig shows your own address, ping checks if another computer answers, tracert shows the road the data takes, and nslookup asks DNS for a name’s address.',
      hi: 'ये Command Prompt में नेटवर्क जाँचने के लिए टाइप किए जाते हैं। ipconfig आपका अपना address दिखाता है, ping जाँचता है कि दूसरा कंप्यूटर जवाब देता है या नहीं, tracert डेटा का रास्ता दिखाता है, और nslookup DNS से किसी नाम का address पूछता है।',
    },
    'Linux equivalents': {
      en: 'Linux has its own names for the same checks: ifconfig or ip addr instead of ipconfig, and traceroute instead of tracert. On Linux, ping keeps going until you press Ctrl + C.',
      hi: 'Linux में इन्हीं जाँचों के अपने नाम हैं: ipconfig की जगह ifconfig या ip addr, और tracert की जगह traceroute। Linux में ping तब तक चलता रहता है जब तक आप Ctrl + C न दबाएँ।',
    },
    'Reading the results': {
      en: 'The answer tells you where the problem is. 169.254.x.x means no address came from DHCP. "Request timed out" means no reply came back. If an IP like 8.8.8.8 works but names do not, the problem is DNS. Check from the bottom up: your own PC first, then the router, then the internet.',
      hi: 'जवाब बताता है कि समस्या कहाँ है। 169.254.x.x मतलब DHCP से address नहीं मिला। "Request timed out" मतलब जवाब नहीं लौटा। अगर 8.8.8.8 जैसा IP चलता है पर नाम नहीं, तो समस्या DNS में है। नीचे से ऊपर जाँचें: पहले अपना PC, फिर router, फिर इंटरनेट।',
    },
    'Sharing files and printers in Windows': {
      en: 'A workgroup is a few equal PCs sharing with each other; a domain has one main server that controls all logins. You share a folder from its Properties, open it with \\\\PC\\Share, and can give it a drive letter like Z:.',
      hi: 'Workgroup कुछ बराबर PC हैं जो आपस में शेयर करते हैं; domain में एक मुख्य server सभी लॉगिन नियंत्रित करता है। फ़ोल्डर उसकी Properties से शेयर होता है, \\\\PC\\Share से खुलता है, और उसे Z: जैसा drive letter दिया जा सकता है।',
    },
  },
};

export function tipsFor(subject: string, topic: string): Record<string, SimpleTip> | undefined {
  return TIPS[`${subject}/${topic}`];
}

export const TIP_KEYS = Object.keys(TIPS);
