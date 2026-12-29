// "In simple words": a short, everyday explanation for each main section of a note, in English and Hindi.
// Keyed by "subject-slug/topic-slug", then by the section heading without its number ("5. Addresses" → "Addresses").
// Written by hand and checked against the note, so they are free, instant and never contradict it.
// Networking and Computer Hardware so far. Sections that are already a summary (exam insights, revision, practice questions…) have no tip.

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

  'computer-hardware/fundamentals': {
    Characteristics: {
      en: 'A computer is very fast, very accurate, never gets tired and can store a huge amount of data. But it has no brain of its own (no IQ): it only does exactly what its program tells it. Most "computer mistakes" are really wrong data or a wrong program.',
      hi: 'कंप्यूटर बहुत तेज़, बहुत सटीक है, कभी थकता नहीं और बहुत सारा डेटा रख सकता है। पर उसका अपना दिमाग़ नहीं है (No IQ): वह वही करता है जो प्रोग्राम कहता है। ज़्यादातर "कंप्यूटर की गलती" असल में गलत डेटा या गलत प्रोग्राम की होती है।',
    },
    'Types by working': {
      en: 'An analog computer measures things that change smoothly, like a speedometer needle. A digital computer counts in steps using only 0 and 1, like your PC. A hybrid uses both, like a hospital patient monitor or a petrol pump.',
      hi: 'Analog कंप्यूटर लगातार बदलने वाली चीज़ें नापता है, जैसे स्पीडोमीटर की सुई। Digital कंप्यूटर सिर्फ़ 0 और 1 से गिनकर काम करता है, जैसे आपका PC। Hybrid दोनों का इस्तेमाल करता है, जैसे अस्पताल का मरीज़ मॉनिटर या पेट्रोल पंप।',
    },
    'Types by size and power': {
      en: 'Computers are grouped by power, from smallest to biggest: micro (your PC or phone), mini (a department), mainframe (a bank with thousands of users) and supercomputer (weather and space research). India’s first supercomputer was PARAM 8000 by C-DAC in 1991.',
      hi: 'कंप्यूटर ताक़त के हिसाब से छोटे से बड़े बाँटे जाते हैं: micro (आपका PC या फ़ोन), mini (एक विभाग), mainframe (हज़ारों यूज़र वाला बैंक) और supercomputer (मौसम और अंतरिक्ष शोध)। भारत का पहला supercomputer PARAM 8000 था, जिसे C-DAC ने 1991 में बनाया।',
    },
    Generations: {
      en: 'Each generation is named by the main part inside: 1st vacuum tubes (huge and hot), 2nd transistors, 3rd ICs (many transistors on one chip), 4th microprocessors (a whole CPU on one chip, today’s PCs), 5th artificial intelligence.',
      hi: 'हर पीढ़ी का नाम अंदर के मुख्य हिस्से से है: पहली vacuum tube (बहुत बड़े और गर्म), दूसरी transistor, तीसरी IC (एक chip पर कई transistor), चौथी microprocessor (पूरा CPU एक chip पर, आज के PC), पाँचवीं artificial intelligence।',
    },
    'Hardware, software and firmware': {
      en: 'Hardware is what you can touch (keyboard, RAM). Software is the programs (Windows, Word). Firmware is software built permanently into a chip, like the BIOS. A peripheral is an extra device outside the main box, like a printer.',
      hi: 'Hardware वह है जिसे छू सकते हैं (कीबोर्ड, RAM)। Software प्रोग्राम हैं (Windows, Word)। Firmware वह software है जो chip में हमेशा के लिए रखा होता है, जैसे BIOS। Peripheral मुख्य डिब्बे के बाहर जुड़ा अतिरिक्त डिवाइस है, जैसे प्रिंटर।',
    },
  },

  'computer-hardware/data-representation-logic-gates': {
    'Data units': {
      en: 'A bit is one 0 or 1, the smallest piece. 4 bits make a nibble and 8 bits make a byte, which holds one letter. After that each unit is 1024 times the last: KB, MB, GB, TB. Network speed is counted in bits; file size in bytes.',
      hi: 'Bit एक 0 या 1 है, सबसे छोटा हिस्सा। 4 bit से nibble और 8 bit से byte बनता है, जिसमें एक अक्षर आता है। उसके बाद हर इकाई पिछली से 1024 गुना है: KB, MB, GB, TB। नेटवर्क की स्पीड bit में और फ़ाइल का आकार byte में गिना जाता है।',
    },
    Conversions: {
      en: 'To change a decimal number to binary, keep dividing by 2 and read the remainders from bottom to top. To go back, add the place values (128, 64, 32, 16, 8, 4, 2, 1) where there is a 1. For octal group binary in 3s; for hex group it in 4s.',
      hi: 'Decimal संख्या को binary में बदलने के लिए 2 से भाग देते रहें और शेषफल नीचे से ऊपर पढ़ें। वापस बदलने के लिए जहाँ 1 है वहाँ की place value (128, 64, 32, 16, 8, 4, 2, 1) जोड़ें। Octal के लिए binary को 3-3 के समूह में, hex के लिए 4-4 के समूह में बाँटें।',
    },
    'Binary arithmetic': {
      en: 'Binary adding is like normal adding, but 1 + 1 makes 10 (write 0, carry 1). For negative numbers, computers use 2’s complement: flip every bit, then add 1.',
      hi: 'Binary में जोड़ना सामान्य जोड़ जैसा है, बस 1 + 1 = 10 (0 लिखो, 1 हासिल)। ऋणात्मक संख्याओं के लिए कंप्यूटर 2’s complement इस्तेमाल करता है: हर bit उलट दो, फिर 1 जोड़ दो।',
    },
    'Character codes': {
      en: 'A computer only knows numbers, so every letter gets a number code. ASCII gives 128 English characters (A = 65). EBCDIC is IBM’s old code. Unicode covers almost every language, including Hindi and emoji.',
      hi: 'कंप्यूटर सिर्फ़ संख्याएँ समझता है, इसलिए हर अक्षर को एक संख्या कोड मिलता है। ASCII में 128 अंग्रेज़ी अक्षर हैं (A = 65)। EBCDIC IBM का पुराना कोड है। Unicode में लगभग हर भाषा आती है, हिंदी और emoji भी।',
    },
    'Logic gates': {
      en: 'A logic gate is a tiny switch circuit that gives 1 or 0. AND gives 1 only if all inputs are 1; OR gives 1 if any input is 1; NOT flips the input. NAND and NOR are "universal": any circuit can be built from just one of them.',
      hi: 'Logic gate एक छोटा switch सर्किट है जो 1 या 0 देता है। AND तभी 1 देता है जब सभी input 1 हों; OR तब 1 देता है जब कोई भी input 1 हो; NOT input को उलट देता है। NAND और NOR "universal" हैं: इनमें से किसी एक से ही कोई भी सर्किट बन सकता है।',
    },
  },

  'computer-hardware/cpu': {
    'Parts of the CPU': {
      en: 'The CPU is the brain. The ALU is the calculator inside it (adding, comparing). The Control Unit is the manager: it reads each instruction and tells every part what to do, but does no maths itself. Registers are tiny, super-fast pockets that hold what the CPU is working on right now.',
      hi: 'CPU कंप्यूटर का दिमाग़ है। ALU उसके अंदर का कैलकुलेटर है (जोड़ना, तुलना करना)। Control Unit मैनेजर है: हर instruction पढ़कर हर हिस्से को बताता है क्या करना है, पर खुद हिसाब नहीं करता। Register छोटी, बहुत तेज़ जेबें हैं जिनमें CPU का अभी वाला काम रहता है।',
    },
    'Machine cycle': {
      en: 'The CPU repeats four steps for every instruction, like following a recipe: fetch (get the next step), decode (understand it), execute (do it), store (save the result). Then it starts again with the next instruction.',
      hi: 'CPU हर instruction के लिए चार कदम दोहराता है, जैसे रेसिपी पढ़कर खाना बनाना: fetch (अगला कदम लाना), decode (समझना), execute (करना), store (नतीजा रखना)। फिर अगले instruction के साथ यही दोबारा।',
    },
    'Performance terms': {
      en: 'Clock speed (GHz) is how many steps the CPU takes each second. Cores are separate workers inside one CPU; a quad-core has 4. Cache is the CPU’s small, very fast memory. A 64-bit CPU handles bigger chunks at once and can use more RAM.',
      hi: 'Clock speed (GHz) बताता है कि CPU हर सेकंड कितने कदम चलता है। Core एक CPU के अंदर अलग-अलग कामगार हैं; quad-core में 4। Cache CPU की छोटी, बहुत तेज़ memory है। 64-bit CPU एक बार में बड़े हिस्से संभालता है और ज़्यादा RAM इस्तेमाल कर सकता है।',
    },
    'CISC and RISC; makers': {
      en: 'CISC chips (Intel, AMD in PCs) know many complex instructions. RISC chips (ARM in phones) use a few simple instructions that run very fast and use less power. That is why almost every phone uses ARM.',
      hi: 'CISC chip (PC में Intel, AMD) कई जटिल instruction जानते हैं। RISC chip (फ़ोन में ARM) कुछ सरल instruction इस्तेमाल करते हैं जो बहुत तेज़ चलते हैं और कम बिजली लेते हैं। इसीलिए लगभग हर फ़ोन में ARM होता है।',
    },
  },

  'computer-hardware/memory': {
    RAM: {
      en: 'RAM is the computer’s work table: whatever you are using right now sits on it. It is fast but forgets everything when power goes off (volatile). DRAM is the main RAM and must be refreshed again and again; SRAM is faster, costlier and used for cache.',
      hi: 'RAM कंप्यूटर की काम करने वाली मेज़ है: जो अभी इस्तेमाल हो रहा है, वह इस पर रहता है। यह तेज़ है पर बिजली जाते ही सब भूल जाती है (volatile)। DRAM मुख्य RAM है और इसे बार-बार refresh करना पड़ता है; SRAM ज़्यादा तेज़, महँगी है और cache में लगती है।',
    },
    ROM: {
      en: 'ROM is memory that keeps its data even without power. It holds the start-up program (BIOS). Its types differ in how they can be rewritten: PROM once, EPROM after erasing with UV light, EEPROM and flash electrically.',
      hi: 'ROM वह memory है जो बिना बिजली के भी अपना डेटा रखती है। इसमें शुरू होने वाला प्रोग्राम (BIOS) रहता है। इसके प्रकार इस बात में अलग हैं कि दोबारा कैसे लिखे जाते हैं: PROM एक बार, EPROM UV रोशनी से मिटाकर, EEPROM और flash बिजली से।',
    },
    'Cache and other memory terms': {
      en: 'Cache is a small, very fast store right next to the CPU that keeps what it used recently, so it does not wait for RAM. Virtual memory borrows part of the disk as extra RAM when RAM is full, but it is much slower.',
      hi: 'Cache CPU के ठीक पास एक छोटा, बहुत तेज़ भंडार है जो हाल में इस्तेमाल की गई चीज़ें रखता है, ताकि CPU को RAM का इंतज़ार न करना पड़े। RAM भर जाने पर virtual memory डिस्क के एक हिस्से को अतिरिक्त RAM की तरह इस्तेमाल करती है, पर यह बहुत धीमी है।',
    },
  },

  'computer-hardware/storage-devices': {
    'Hard disk drive (HDD)': {
      en: 'An HDD stores data magnetically on spinning metal disks, read by a head on a moving arm, a bit like a record player. The disk is divided into circles (tracks) and slices (sectors). Faster spinning (7200 rpm) means faster reading.',
      hi: 'HDD घूमती हुई धातु की डिस्क पर चुंबकीय रूप से डेटा रखता है, जिसे चलती बाँह पर लगा head पढ़ता है, कुछ-कुछ रिकॉर्ड प्लेयर जैसा। डिस्क गोल घेरों (track) और टुकड़ों (sector) में बँटी होती है। जितना तेज़ घूमे (7200 rpm), उतना तेज़ पढ़ना।',
    },
    'Solid state drive (SSD) and flash': {
      en: 'An SSD has no moving parts: it stores data on flash chips, like a big pen drive. So it is much faster, silent and safe from shocks. NVMe SSDs in an M.2 slot are the fastest. They cost more per GB than hard disks.',
      hi: 'SSD में कोई चलने वाला हिस्सा नहीं: यह flash chip पर डेटा रखता है, जैसे बड़ा पेन ड्राइव। इसलिए यह बहुत तेज़, बिना आवाज़ और झटकों से सुरक्षित है। M.2 slot वाले NVMe SSD सबसे तेज़ हैं। प्रति GB ये hard disk से महँगे हैं।',
    },
    'Optical discs': {
      en: 'CDs, DVDs and Blu-ray discs are read by a laser. A shorter (bluer) laser makes smaller marks, so more data fits: CD 700 MB, DVD 4.7 GB, Blu-ray 25 GB. "R" means write once; "RW" means rewritable.',
      hi: 'CD, DVD और Blu-ray डिस्क laser से पढ़ी जाती हैं। छोटी (नीली) laser छोटे निशान बनाती है, इसलिए ज़्यादा डेटा आता है: CD 700 MB, DVD 4.7 GB, Blu-ray 25 GB। "R" मतलब एक बार लिखो; "RW" मतलब बार-बार लिखो।',
    },
    'Other storage terms': {
      en: 'RAID joins several disks so they act as one, for speed or safety. A partition splits one disk into parts like C: and D:. A file system is how files are arranged on a disk: FAT32 cannot hold a file over 4 GB; NTFS is Windows’ normal one.',
      hi: 'RAID कई डिस्क को जोड़कर एक की तरह चलाता है, स्पीड या सुरक्षा के लिए। Partition एक डिस्क को C: और D: जैसे हिस्सों में बाँटता है। File system बताता है कि डिस्क पर फ़ाइलें कैसे रखी जाती हैं: FAT32 में 4 GB से बड़ी फ़ाइल नहीं आती; NTFS Windows का सामान्य file system है।',
    },
  },

  'computer-hardware/motherboard': {
    'Main parts': {
      en: 'The motherboard is the main board everything plugs into, like the road network of a city. The CPU sits in its socket, RAM in its slots, the graphics card in a PCIe slot and drives on SATA or M.2. The chipset is the traffic police that moves data between them.',
      hi: 'Motherboard वह मुख्य बोर्ड है जिसमें सब कुछ लगता है, जैसे शहर का सड़क नेटवर्क। CPU अपने socket में, RAM अपने slot में, graphics card PCIe slot में और ड्राइव SATA या M.2 पर लगती हैं। Chipset ट्रैफ़िक पुलिस है जो इनके बीच डेटा पहुँचाता है।',
    },
    'Form factors': {
      en: 'Form factor is the size and shape of the board, so it fits the cabinet. ATX is the standard size, Micro-ATX is smaller with fewer slots, and Mini-ITX is the smallest. ATX also lets Windows switch the PC off by itself.',
      hi: 'Form factor बोर्ड का आकार है, ताकि वह कैबिनेट में फ़िट हो। ATX सामान्य आकार है, Micro-ATX छोटा है और उसमें कम slot हैं, और Mini-ITX सबसे छोटा। ATX से Windows खुद PC बंद कर सकता है।',
    },
    'Makers and choosing a board': {
      en: 'The CPU, its socket and the board’s chipset must match, like a plug and its socket. The board also decides which RAM you can use (DDR4 or DDR5) and how much. Common makers are ASUS, Gigabyte, MSI and ASRock.',
      hi: 'CPU, उसका socket और बोर्ड का chipset मेल खाने चाहिए, जैसे प्लग और उसका सॉकेट। बोर्ड यह भी तय करता है कि कौन सी RAM (DDR4 या DDR5) और कितनी लग सकती है। आम कंपनियाँ ASUS, Gigabyte, MSI और ASRock हैं।',
    },
  },

  'computer-hardware/bios-uefi-cmos-post': {
    BIOS: {
      en: 'The BIOS is the small program on a chip that wakes the computer up. It checks the parts, finds the disk with Windows and hands over control. You open its settings with a key like Del or F2 while the PC starts.',
      hi: 'BIOS chip पर रखा छोटा प्रोग्राम है जो कंप्यूटर को जगाता है। यह हिस्सों को जाँचता है, Windows वाली डिस्क ढूँढता है और नियंत्रण उसे सौंप देता है। PC शुरू होते समय Del या F2 जैसी key दबाकर इसकी settings खुलती हैं।',
    },
    POST: {
      en: 'POST is the computer’s self-check every time it starts, like a quick health check-up. If all is fine you hear one short beep. A different beep pattern tells you which part is faulty, for example long repeated beeps usually mean RAM.',
      hi: 'POST हर बार शुरू होते समय कंप्यूटर की खुद की जाँच है, जैसे छोटा हेल्थ चेकअप। सब ठीक हो तो एक छोटी beep सुनाई देती है। अलग beep का पैटर्न बताता है कि कौन सा हिस्सा ख़राब है, जैसे बार-बार लंबी beep का मतलब आमतौर पर RAM।',
    },
    'CMOS and the battery': {
      en: 'CMOS is a tiny memory that remembers the BIOS settings and the clock. A small coin battery (CR2032) keeps it alive when the PC is unplugged. If the date and time reset every time you start, the battery is dying.',
      hi: 'CMOS एक छोटी memory है जो BIOS की settings और घड़ी याद रखती है। PC का प्लग निकलने पर एक छोटी सिक्का बैटरी (CR2032) इसे चालू रखती है। अगर हर बार शुरू करने पर तारीख़ और समय बदल जाए, तो बैटरी ख़त्म हो रही है।',
    },
    UEFI: {
      en: 'UEFI is the modern replacement for the old BIOS. It starts faster, works with the mouse, supports very large disks (GPT) and has Secure Boot, which lets only trusted start-up programs run. Windows 11 needs it.',
      hi: 'UEFI पुराने BIOS की आधुनिक जगह है। यह तेज़ शुरू होता है, mouse से चलता है, बहुत बड़ी डिस्क (GPT) संभालता है और इसमें Secure Boot है, जो सिर्फ़ भरोसेमंद start-up प्रोग्राम चलने देता है। Windows 11 को इसकी ज़रूरत है।',
    },
    'Boot order and flashing': {
      en: 'Boot order is the list of places the PC looks for an operating system, in order. To install Windows from a pen drive, put USB first. Flashing means updating the BIOS; if power goes off during it, the board can stop working, so use a UPS.',
      hi: 'Boot order वह सूची है जिसमें PC क्रम से operating system ढूँढता है। पेन ड्राइव से Windows डालना हो तो USB को सबसे पहले रखें। Flashing मतलब BIOS अपडेट करना; बीच में बिजली जाए तो बोर्ड बंद पड़ सकता है, इसलिए UPS इस्तेमाल करें।',
    },
  },

  'computer-hardware/power-smps-ups': {
    SMPS: {
      en: 'The SMPS is the PC’s power box. It turns the wall’s AC into the low DC voltages the parts need: 12 V (yellow wire), 5 V (red), 3.3 V (orange). Never open it: its capacitors keep a dangerous charge even after unplugging.',
      hi: 'SMPS PC का पावर बॉक्स है। यह दीवार की AC बिजली को हिस्सों के लिए कम DC वोल्टेज में बदलता है: 12 V (पीला तार), 5 V (लाल), 3.3 V (नारंगी)। इसे कभी न खोलें: प्लग निकालने के बाद भी इसके capacitor में ख़तरनाक बिजली रहती है।',
    },
    UPS: {
      en: 'A UPS is a battery backup that keeps the PC running for a few minutes when the power goes, so you can save and shut down. An offline UPS switches to battery only when power fails; an online UPS always runs from the battery, so there is no break at all.',
      hi: 'UPS एक बैटरी बैकअप है जो बिजली जाने पर PC को कुछ मिनट चलाता है, ताकि आप काम सेव करके बंद कर सकें। Offline UPS बिजली जाने पर ही बैटरी पर जाता है; online UPS हमेशा बैटरी से चलता है, इसलिए बिल्कुल रुकावट नहीं होती।',
    },
    'Other power devices and problems': {
      en: 'A blackout is no power, a brownout is low voltage for a while, and a spike is a sudden jump. A spike buster stops spikes, a stabiliser keeps voltage steady, and earthing sends leaking current safely into the ground.',
      hi: 'Blackout मतलब बिजली बिल्कुल नहीं, brownout मतलब कुछ समय कम वोल्टेज, और spike मतलब अचानक तेज़ उछाल। Spike buster उछाल रोकता है, stabiliser वोल्टेज स्थिर रखता है, और earthing रिसने वाली बिजली को सुरक्षित ज़मीन में भेजती है।',
    },
  },

  'computer-hardware/input-devices': {
    Keyboard: {
      en: 'The normal keyboard is called QWERTY after the first six letters on the top letter row. It has about 104 keys: letters, F1–F12, a number pad, arrows and special keys like Ctrl and Alt. F and J have small bumps so you can find them without looking.',
      hi: 'सामान्य कीबोर्ड को ऊपर वाली अक्षर पंक्ति के पहले छह अक्षरों के कारण QWERTY कहते हैं। इसमें लगभग 104 key होती हैं: अक्षर, F1–F12, नंबर पैड, तीर और Ctrl, Alt जैसी ख़ास key। F और J पर छोटे उभार होते हैं ताकि बिना देखे उन्हें पहचान सकें।',
    },
    'Pointing devices': {
      en: 'These move the pointer on the screen. A mouse slides on the table, a touchpad is for laptops, a trackball is rolled by the thumb, and a joystick is for games. A touch screen is both input and output.',
      hi: 'ये स्क्रीन पर pointer चलाते हैं। Mouse मेज़ पर सरकता है, touchpad लैपटॉप के लिए है, trackball अंगूठे से घुमाया जाता है, और joystick गेम के लिए है। Touch screen input और output दोनों है।',
    },
    'Reading machines': {
      en: 'These machines read information straight from paper or tags. MICR reads the magnetic-ink numbers on bank cheques, OMR reads filled bubbles on exam sheets, OCR turns printed text into editable text, and barcode or QR readers read codes in shops.',
      hi: 'ये मशीनें काग़ज़ या टैग से सीधे जानकारी पढ़ती हैं। MICR बैंक चेक पर चुंबकीय स्याही के नंबर पढ़ता है, OMR परीक्षा की शीट पर भरे गोले पढ़ता है, OCR छपे टेक्स्ट को बदलने लायक टेक्स्ट बनाता है, और barcode या QR reader दुकानों में कोड पढ़ते हैं।',
    },
    'Scanners, biometrics and others': {
      en: 'A scanner turns a paper page into a picture on the computer. Biometric devices recognise you by your body, like a fingerprint or iris for Aadhaar. A webcam and a microphone bring in video and sound.',
      hi: 'Scanner काग़ज़ के पेज को कंप्यूटर पर तस्वीर बना देता है। Biometric डिवाइस आपको शरीर से पहचानते हैं, जैसे Aadhaar के लिए उँगली का निशान या आँख की पुतली। Webcam और microphone वीडियो और आवाज़ अंदर लाते हैं।',
    },
  },

  'computer-hardware/output-devices': {
    'Monitors and displays': {
      en: 'A screen is made of tiny dots called pixels. Resolution is how many pixels it has (Full HD is 1920×1080): more pixels means a sharper picture. Old CRT screens were big boxes; LCD and LED are thin; OLED pixels make their own light.',
      hi: 'स्क्रीन pixel नाम के छोटे बिंदुओं से बनी होती है। Resolution बताता है कि उसमें कितने pixel हैं (Full HD में 1920×1080): ज़्यादा pixel मतलब साफ़ तस्वीर। पुरानी CRT स्क्रीन बड़े डिब्बे थीं; LCD और LED पतली हैं; OLED के pixel खुद रोशनी देते हैं।',
    },
    Printers: {
      en: 'Impact printers hit the paper through a ribbon, like a typewriter: noisy, but can make carbon copies (dot matrix). Non-impact printers do not hit: inkjet sprays ink, laser uses toner powder and heat, thermal uses heat on special paper for bills.',
      hi: 'Impact printer टाइपराइटर की तरह रिबन के ज़रिए काग़ज़ पर चोट करते हैं: आवाज़ करते हैं, पर carbon copy बना सकते हैं (dot matrix)। Non-impact printer चोट नहीं करते: inkjet स्याही छिड़कता है, laser toner पाउडर और गर्मी इस्तेमाल करता है, thermal बिल के लिए ख़ास काग़ज़ पर गर्मी।',
    },
    'Other output devices': {
      en: 'A projector shows the screen big on a wall, and its brightness is measured in lumens. Speakers and headphones give sound through the green jack. A Braille embosser prints raised dots for blind readers.',
      hi: 'Projector स्क्रीन को दीवार पर बड़ा दिखाता है, और उसकी चमक lumens में नापी जाती है। Speaker और headphone हरे jack से आवाज़ देते हैं। Braille embosser दृष्टिहीन पाठकों के लिए उभरे हुए बिंदु छापता है।',
    },
  },

  'computer-hardware/ports-connectors': {
    USB: {
      en: 'USB is the one common plug for almost everything: pen drives, mice, phones, printers. Each new version is faster (USB 2.0 = 480 Mbps, USB 3.0 = 5 Gbps, blue inside). Type-C is the small plug that fits either way up and can also charge laptops.',
      hi: 'USB लगभग हर चीज़ के लिए एक आम प्लग है: पेन ड्राइव, mouse, फ़ोन, प्रिंटर। हर नया संस्करण तेज़ है (USB 2.0 = 480 Mbps, USB 3.0 = 5 Gbps, अंदर से नीला)। Type-C छोटा प्लग है जो किसी भी तरफ़ से लगता है और लैपटॉप चार्ज भी कर सकता है।',
    },
    'Video and audio ports': {
      en: 'VGA (blue, 15 pins) is the old port that carries only analog video. HDMI and DisplayPort carry digital picture and sound together in one cable. For sound jacks remember the colours: green for speakers, pink for the microphone.',
      hi: 'VGA (नीला, 15 pin) पुराना port है जो सिर्फ़ analog वीडियो ले जाता है। HDMI और DisplayPort एक ही केबल में डिजिटल तस्वीर और आवाज़ दोनों ले जाते हैं। आवाज़ के jack के रंग याद रखें: हरा speaker के लिए, गुलाबी microphone के लिए।',
    },
    'Network, storage and old ports': {
      en: 'RJ-45 is the network cable plug; RJ-11 is the smaller telephone plug. SATA connects disks inside the PC. Old PCs had PS/2 round ports (purple keyboard, green mouse), a 9-pin serial port and a 25-pin parallel port for printers.',
      hi: 'RJ-45 नेटवर्क केबल का प्लग है; RJ-11 छोटा टेलीफ़ोन प्लग है। SATA PC के अंदर डिस्क जोड़ता है। पुराने PC में PS/2 गोल port (बैंगनी कीबोर्ड, हरा mouse), 9-pin serial port और प्रिंटर के लिए 25-pin parallel port होते थे।',
    },
    'Wireless connections': {
      en: 'These connect without a cable. Bluetooth works up to about 10 metres (earphones), Wi-Fi joins a wireless network, NFC works only when devices almost touch (tap-to-pay), and infrared needs a clear straight line.',
      hi: 'ये बिना केबल के जोड़ते हैं। Bluetooth लगभग 10 मीटर तक चलता है (ईयरफ़ोन), Wi-Fi वायरलेस नेटवर्क से जोड़ता है, NFC तभी चलता है जब डिवाइस लगभग छू रहे हों (tap-to-pay), और infrared को सीधी साफ़ लाइन चाहिए।',
    },
  },

  'computer-hardware/network-hardware': {
    'NIC and MAC address': {
      en: 'The NIC (network card) is the part that joins a computer to a network. Each one has a MAC address fixed by the maker, like a serial number, written as 12 hex digits. The IP address can change; the MAC address does not.',
      hi: 'NIC (network card) वह हिस्सा है जो कंप्यूटर को नेटवर्क से जोड़ता है। हर एक का MAC address कंपनी तय करती है, जैसे serial number, जो 12 hex अंकों में लिखा जाता है। IP address बदल सकता है; MAC address नहीं बदलता।',
    },
    Cables: {
      en: 'The normal LAN cable has 8 copper wires twisted in pairs to stop interference, and should be at most 100 metres long. Coax is the round TV-type cable. Fibre carries light through glass: the fastest and longest-reaching cable.',
      hi: 'आम LAN केबल में 8 तांबे के तार जोड़ों में मुड़े होते हैं ताकि interference न हो, और यह ज़्यादा से ज़्यादा 100 मीटर लंबी होनी चाहिए। Coax गोल TV जैसी केबल है। Fibre काँच में रोशनी ले जाता है: सबसे तेज़ और सबसे दूर तक जाने वाली केबल।',
    },
    'Crimping an RJ-45 cable': {
      en: 'Crimping means fixing the RJ-45 plug on the cable with a crimping tool, after arranging the 8 wires in a fixed colour order (T568B or T568A). Same order at both ends makes a straight cable (PC to switch); different orders make a crossover (PC to PC).',
      hi: 'Crimping मतलब 8 तारों को तय रंग-क्रम (T568B या T568A) में लगाकर crimping tool से केबल पर RJ-45 प्लग कसना। दोनों सिरों पर एक ही क्रम हो तो straight केबल (PC से switch); अलग क्रम हो तो crossover (PC से PC)।',
    },
    'Network devices (quick table)': {
      en: 'A hub sends data to every port; a switch sends it only to the right computer; a router connects different networks, like your home to the internet. A modem changes digital signals for the phone or cable line, and an access point gives Wi-Fi.',
      hi: 'Hub डेटा हर port पर भेजता है; switch सिर्फ़ सही कंप्यूटर को; router अलग-अलग नेटवर्क जोड़ता है, जैसे आपका घर और इंटरनेट। Modem डिजिटल सिग्नल को फ़ोन या केबल लाइन के लिए बदलता है, और access point Wi-Fi देता है।',
    },
  },

  'computer-hardware/pc-assembly': {
    'Assembly steps (usual order)': {
      en: 'Build from the inside out: fit the CPU, cooler and RAM on the board first, then screw the board into the case on its spacers, add the drives and graphics card, connect the power cables and front-panel wires, and check everything in the BIOS before installing Windows.',
      hi: 'अंदर से बाहर की ओर बनाएँ: पहले बोर्ड पर CPU, cooler और RAM लगाएँ, फिर बोर्ड को spacer पर कैबिनेट में कसें, ड्राइव और graphics card लगाएँ, पावर केबल और front-panel के तार जोड़ें, और Windows डालने से पहले BIOS में सब जाँच लें।',
    },
    'Key points': {
      en: 'Thermal paste helps heat move from the CPU into its cooler. Standoffs keep the board from touching the metal case and shorting. An anti-static strap protects chips from the static in your body. Parts fit only one way, so never force them.',
      hi: 'Thermal paste CPU की गर्मी को cooler तक पहुँचाने में मदद करता है। Standoff बोर्ड को धातु के कैबिनेट से छूने और short होने से बचाते हैं। Anti-static strap आपके शरीर की static बिजली से chip बचाता है। हिस्से सिर्फ़ एक ही तरफ़ से लगते हैं, इसलिए कभी ज़ोर न लगाएँ।',
    },
    'First-start problems': {
      en: 'If nothing happens, check power and the front-panel switch wires. If fans spin but there is no picture, check the RAM, the monitor cable and the CPU power plug. Long repeated beeps usually mean the RAM is not seated properly.',
      hi: 'कुछ भी न हो तो बिजली और front-panel switch के तार जाँचें। पंखे चलें पर तस्वीर न आए तो RAM, monitor केबल और CPU का पावर प्लग जाँचें। बार-बार लंबी beep का मतलब आमतौर पर RAM ठीक से नहीं लगी है।',
    },
  },

  'computer-hardware/troubleshooting': {
    'Start-up problems': {
      en: 'Match the sign to the part. No lights at all means a power problem. Beeps mean POST found a faulty part. "No boot device" means the PC cannot find the disk with Windows. The clock resetting means the CMOS battery is weak. Sudden shutdowns often mean overheating.',
      hi: 'लक्षण को हिस्से से मिलाएँ। कोई लाइट नहीं मतलब बिजली की समस्या। Beep मतलब POST को कोई ख़राब हिस्सा मिला। "No boot device" मतलब PC को Windows वाली डिस्क नहीं मिल रही। घड़ी बदल जाना मतलब CMOS बैटरी कमज़ोर। अचानक बंद होना अक्सर ज़्यादा गर्मी है।',
    },
    'Performance and device problems': {
      en: 'A slow PC usually has too many programs starting with it, too little RAM, a full disk or a virus. A clicking hard disk is about to fail, so back up at once. A yellow ! in Device Manager means a driver problem.',
      hi: 'धीमे PC में आमतौर पर साथ में शुरू होने वाले प्रोग्राम ज़्यादा होते हैं, RAM कम, डिस्क भरी या वायरस। क्लिक की आवाज़ करने वाली hard disk ख़राब होने वाली है, इसलिए तुरंत बैकअप लें। Device Manager में पीला ! मतलब driver की समस्या।',
    },
    'Network problems': {
      en: 'Check from your own PC outwards. An address starting 169.254 means the PC got no address from the router. If sites open by number but not by name, DNS is the problem. Restarting the modem or router fixes many problems.',
      hi: 'अपने PC से बाहर की ओर जाँचें। 169.254 से शुरू होने वाला address मतलब PC को router से address नहीं मिला। अगर साइट नंबर से खुलें पर नाम से नहीं, तो समस्या DNS में है। Modem या router को दोबारा चालू करने से कई समस्याएँ ठीक हो जाती हैं।',
    },
    'Windows tools': {
      en: 'Windows has built-in repair tools. Task Manager closes frozen programs, Device Manager fixes drivers, Safe Mode starts with the bare minimum, System Restore takes settings back to an earlier day, and chkdsk fixes disk errors.',
      hi: 'Windows में मरम्मत के अपने औज़ार हैं। Task Manager अटके प्रोग्राम बंद करता है, Device Manager driver ठीक करता है, Safe Mode सिर्फ़ ज़रूरी चीज़ों के साथ शुरू होता है, System Restore settings को पहले के दिन पर ले जाता है, और chkdsk डिस्क की गलतियाँ ठीक करता है।',
    },
  },

  'computer-hardware/preventive-maintenance': {
    'Hardware care': {
      en: 'Keep the PC clean and cool. Unplug it, then blow dust out with compressed air. Wipe the screen with a soft, slightly damp microfibre cloth and never spray liquid on it. Use isopropyl alcohol, not water, on electronic parts.',
      hi: 'PC को साफ़ और ठंडा रखें। प्लग निकालें, फिर compressed air से धूल उड़ाएँ। स्क्रीन को मुलायम, हल्के गीले microfibre कपड़े से पोंछें और उस पर कभी तरल न छिड़कें। इलेक्ट्रॉनिक हिस्सों पर पानी नहीं, isopropyl alcohol इस्तेमाल करें।',
    },
    'Software care': {
      en: 'Software needs care too: keep Windows and the antivirus updated, clear junk files with Disk Cleanup, remove programs you do not use, and defragment a hard disk (never an SSD). Create restore points and keep backups.',
      hi: 'Software की भी देखभाल चाहिए: Windows और antivirus अपडेट रखें, Disk Cleanup से फ़ालतू फ़ाइलें हटाएँ, न इस्तेमाल होने वाले प्रोग्राम हटाएँ, और hard disk को defragment करें (SSD को कभी नहीं)। Restore point बनाएँ और बैकअप रखें।',
    },
    Backups: {
      en: 'A backup is a spare copy of your data. A full backup copies everything; incremental copies only what changed since the last backup; differential copies what changed since the last full one. The 3-2-1 rule: 3 copies, on 2 kinds of media, 1 kept away from the office.',
      hi: 'Backup आपके डेटा की अतिरिक्त कॉपी है। Full backup सब कुछ कॉपी करता है; incremental सिर्फ़ पिछले बैकअप के बाद बदला हुआ; differential पिछले full बैकअप के बाद बदला हुआ। 3-2-1 नियम: 3 कॉपी, 2 तरह के माध्यम पर, 1 ऑफ़िस से दूर।',
    },
    'A simple maintenance schedule': {
      en: 'Small jobs often, big jobs rarely: shut down properly every day, scan and back up every week, update and clean up every month, clean the dust inside every few months, and check the thermal paste and UPS battery every year.',
      hi: 'छोटे काम अक्सर, बड़े काम कभी-कभी: हर दिन ठीक से बंद करें, हर हफ़्ते स्कैन और बैकअप, हर महीने अपडेट और सफ़ाई, हर कुछ महीनों में अंदर की धूल साफ़ करें, और हर साल thermal paste और UPS बैटरी जाँचें।',
    },
  },

  'computer-hardware/tools-lab-equipment': {
    'Hand tools': {
      en: 'A technician’s basic kit: a Phillips (+) screwdriver for most PC screws, tweezers and a part retriever for small or dropped screws, pliers, a wire stripper and a plastic pry tool to open laptops without scratches.',
      hi: 'तकनीशियन की बुनियादी किट: ज़्यादातर PC पेंच के लिए Phillips (+) पेचकस, छोटे या गिरे पेंच के लिए tweezers और part retriever, प्लायर, wire stripper और लैपटॉप बिना खरोंच खोलने के लिए प्लास्टिक pry tool।',
    },
    'Testing equipment': {
      en: 'A multimeter measures voltage, current and resistance and beeps when a wire is unbroken. A PSU tester checks the SMPS, a POST card shows why a PC will not start, and a LAN tester checks the 8 wires of a network cable.',
      hi: 'Multimeter वोल्टेज, करंट और resistance नापता है और तार टूटा न हो तो beep करता है। PSU tester SMPS जाँचता है, POST card बताता है कि PC क्यों शुरू नहीं हो रहा, और LAN tester नेटवर्क केबल के 8 तार जाँचता है।',
    },
    'Network tools': {
      en: 'A crimping tool fixes RJ-45 plugs on cables, a punch-down tool presses wires into wall jacks and patch panels, a stripper removes the outer cover, and a cable tester checks the wiring.',
      hi: 'Crimping tool केबल पर RJ-45 प्लग कसता है, punch-down tool तारों को wall jack और patch panel में दबाता है, stripper बाहरी कवर हटाता है, और cable tester वायरिंग जाँचता है।',
    },
    'Soldering and safety equipment': {
      en: 'A soldering iron melts solder to join parts; a desoldering pump removes it. An anti-static strap and mat protect chips from static. For an electrical fire use a CO₂ extinguisher, never water.',
      hi: 'Soldering iron solder पिघलाकर हिस्से जोड़ता है; desoldering pump उसे हटाता है। Anti-static strap और mat chip को static से बचाते हैं। बिजली की आग पर CO₂ extinguisher इस्तेमाल करें, पानी कभी नहीं।',
    },
    'Software tools': {
      en: 'Some tools are programs, not hand tools: Windows Memory Diagnostic tests RAM, chkdsk checks the disk, Device Manager shows driver problems, and HWMonitor shows temperatures. A bootable USB lets you repair or reinstall Windows.',
      hi: 'कुछ औज़ार हाथ के नहीं, प्रोग्राम हैं: Windows Memory Diagnostic RAM जाँचता है, chkdsk डिस्क जाँचता है, Device Manager driver की समस्याएँ दिखाता है, और HWMonitor तापमान दिखाता है। Bootable USB से Windows की मरम्मत या दोबारा इंस्टॉल कर सकते हैं।',
    },
  },

  'computer-hardware/safety-first-aid-ewaste': {
    'Electrical safety and ESD': {
      en: 'Always switch off and unplug before opening a PC, and never open an SMPS or CRT. Static from your body can kill chips without you feeling it (ESD), so wear an anti-static wrist strap and hold boards by their edges.',
      hi: 'PC खोलने से पहले हमेशा बंद करें और प्लग निकालें, और SMPS या CRT कभी न खोलें। आपके शरीर की static बिजली बिना महसूस हुए chip ख़राब कर सकती है (ESD), इसलिए anti-static wrist strap पहनें और बोर्ड को किनारों से पकड़ें।',
    },
    'Fire safety': {
      en: 'Use the right extinguisher for the fire. Never use water or foam on an electrical fire; use CO₂ or dry powder. Remember PASS: Pull the pin, Aim at the base, Squeeze the handle, Sweep side to side. Fire service in India is 101.',
      hi: 'आग के हिसाब से सही extinguisher इस्तेमाल करें। बिजली की आग पर कभी पानी या foam नहीं; CO₂ या dry powder। PASS याद रखें: Pin खींचो, आग की जड़ पर Aim करो, हैंडल Squeeze करो, दाएँ-बाएँ Sweep करो। भारत में फ़ायर सेवा 101 है।',
    },
    'First aid': {
      en: 'For an electric shock, do not touch the person while they touch the current: switch off the supply first, or push them away with dry wood. Cool a burn under running water for 10–20 minutes; never put ice or toothpaste on it.',
      hi: 'बिजली का झटका लगे तो व्यक्ति को तब तक न छुएँ जब तक वह करंट से जुड़ा है: पहले बिजली बंद करें, या सूखी लकड़ी से हटाएँ। जले हिस्से को 10–20 मिनट बहते पानी के नीचे ठंडा करें; उस पर कभी बर्फ़ या टूथपेस्ट न लगाएँ।',
    },
    'Ergonomics (healthy computer use)': {
      en: 'Sit so your body stays relaxed: screen at eye level about an arm’s length away, feet flat, elbows and knees at about 90°. Follow 20-20-20: every 20 minutes, look 20 feet away for 20 seconds, to rest your eyes.',
      hi: 'ऐसे बैठें कि शरीर आराम में रहे: स्क्रीन आँखों की ऊँचाई पर, लगभग एक हाथ की दूरी पर, पैर ज़मीन पर, कोहनी और घुटने लगभग 90° पर। 20-20-20 नियम: हर 20 मिनट में 20 सेकंड के लिए 20 फ़ुट दूर देखें, ताकि आँखों को आराम मिले।',
    },
    'E-waste': {
      en: 'E-waste is old electronics like PCs, phones and batteries. They contain poisons such as lead and mercury, so never burn them or throw them in normal rubbish; give them to an authorised recycler. Makers must take back and recycle their products (EPR).',
      hi: 'E-waste पुराने इलेक्ट्रॉनिक सामान हैं, जैसे PC, फ़ोन और बैटरी। इनमें सीसा (lead) और पारा (mercury) जैसे ज़हर होते हैं, इसलिए इन्हें कभी न जलाएँ और न सामान्य कचरे में फेंकें; अधिकृत recycler को दें। कंपनियों को अपने उत्पाद वापस लेकर recycle करने होते हैं (EPR)।',
    },
  },

  'computer-hardware/laptops-mobile': {
    'Laptop parts': {
      en: 'A laptop packs a whole PC into one fold-up body: screen, keyboard, touchpad, battery, webcam and a small fan. Its battery is lithium-ion; avoid heat and do not keep it at 100% on the charger all day, and replace a swollen battery at once.',
      hi: 'लैपटॉप पूरे PC को एक मुड़ने वाले डिब्बे में रखता है: स्क्रीन, कीबोर्ड, touchpad, बैटरी, webcam और छोटा पंखा। इसकी बैटरी lithium-ion है; गर्मी से बचाएँ, पूरे दिन 100% पर चार्जर पर न रखें, और फूली हुई बैटरी तुरंत बदलें।',
    },
    'Mobile devices': {
      en: 'A phone puts the CPU, graphics and modem together on one chip, called a SoC. Phones run Android or iOS. The IMEI is the phone’s own 15-digit ID (dial *#06# to see it), and sensors such as the accelerometer sense tilt and movement.',
      hi: 'फ़ोन CPU, graphics और modem को एक ही chip पर रखता है, जिसे SoC कहते हैं। फ़ोन Android या iOS पर चलते हैं। IMEI फ़ोन की अपनी 15 अंकों की पहचान है (*#06# डायल करके देखें), और accelerometer जैसे sensor झुकाव और हलचल पहचानते हैं।',
    },
    'Wireless terms': {
      en: 'Bluetooth links nearby things like earphones, Wi-Fi joins a wireless network, NFC works at a touch for payments, and a hotspot shares your phone’s data. GPS finds your location from satellites; India’s own system is NavIC.',
      hi: 'Bluetooth पास की चीज़ें जैसे ईयरफ़ोन जोड़ता है, Wi-Fi वायरलेस नेटवर्क से जोड़ता है, NFC भुगतान के लिए छूने पर काम करता है, और hotspot आपके फ़ोन का डेटा बाँटता है। GPS उपग्रहों से आपकी जगह बताता है; भारत का अपना सिस्टम NavIC है।',
    },
  },
};

export function tipsFor(subject: string, topic: string): Record<string, SimpleTip> | undefined {
  return TIPS[`${subject}/${topic}`];
}

export const TIP_KEYS = Object.keys(TIPS);
