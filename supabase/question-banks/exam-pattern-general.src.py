# Source for exam-pattern-general.json / .sql. Run: python3 supabase/question-banks/exam-pattern-general.src.py
# The 25-mark general section, written in the style of the official MPESB COPA papers (2016, 2022, 2024): age, work
# and ratio sums, letter and number series, analogies, ranking and coding, everyday science, static India GK and MP
# GK. Topics follow how often each appears in the past papers. Checked against every published question so no fact
# is asked again with the same answer. No past-paper text is copied.
from _bank import build

AR = ('maths-science', 'arithmetic')
SC = ('maths-science', 'science')
SE = ('reasoning', 'series')
LO = ('reasoning', 'logic')
IN = ('general-knowledge', 'india')
MP = ('general-knowledge', 'mp-history')


def q(t, d, stem, right, wrong, why):
    return (t[0], t[1], d, stem, right, wrong, why)


Q = [
# ======================================================================== arithmetic: ages, work, ratio, equations
q(AR, 2, 'The present ages of A and B are in the ratio 3 : 5. After 6 years the ratio will be 3 : 4. What is B\'s present age?', '10 years', ['12 years', '15 years', '8 years'], 'Let the ages be 3x and 5x. (3x + 6)/(5x + 6) = 3/4 gives 12x + 24 = 15x + 18, so x = 2. B is 5 × 2 = 10 years.'),
q(AR, 2, 'The sum of the ages of a mother and her daughter is 50 years. Five years ago the mother was 7 times as old as the daughter. What is the mother\'s present age?', '40 years', ['35 years', '42 years', '45 years'], 'Daughter = d, mother = 50 − d. 45 − d = 7(d − 5) gives 80 = 8d, so d = 10 and the mother is 40.'),
q(AR, 1, 'The ages of P and Q are in the ratio 4 : 7, and Q is 15 years older than P. What is P\'s age?', '20 years', ['15 years', '25 years', '28 years'], 'The difference 7x − 4x = 3x = 15, so x = 5. P = 4 × 5 = 20 years and Q = 35 years.'),
q(AR, 3, 'Ten years ago A was half as old as B. Their present ages are in the ratio 3 : 4. What is the total of their present ages?', '35 years', ['28 years', '42 years', '49 years'], 'Ages 3x and 4x. 3x − 10 = (4x − 10)/2 gives 6x − 20 = 4x − 10, so x = 5: A = 15, B = 20, total 35.'),
q(AR, 2, 'A man is 24 years older than his son. In two years his age will be twice the son\'s age. What is the son\'s present age?', '22 years', ['20 years', '24 years', '26 years'], 'Son = s, man = s + 24. s + 26 = 2(s + 2) gives s = 22. The man is 46.'),
q(AR, 2, 'A can finish a job in 12 days and B in 18 days. Working together, how long will they take?', '7.2 days', ['15 days', '6 days', '8 days'], 'Together they do 1/12 + 1/18 = 5/36 of the job a day, so they need 36/5 = 7.2 days.'),
q(AR, 2, 'A and B together finish a work in 10 days. A alone can do it in 15 days. How long will B alone take?', '30 days', ['25 days', '20 days', '5 days'], 'B\'s daily work = 1/10 − 1/15 = 1/30, so B alone needs 30 days.'),
q(AR, 2, 'A, B and C can finish a work in 10, 15 and 30 days respectively. In how many days will they finish it together?', '5 days', ['6 days', '55 days', '18 days'], '1/10 + 1/15 + 1/30 = (3 + 2 + 1)/30 = 1/5 of the work per day, so 5 days.'),
q(AR, 3, 'A and B together finish a job in 6 days and are paid Rs 1,800. A alone would take 10 days. What is A\'s share?', 'Rs 1,080', ['Rs 900', 'Rs 720', 'Rs 1,200'], 'In 6 days A does 6/10 of the work, so A gets 6/10 of Rs 1,800 = Rs 1,080. B gets the rest, Rs 720.'),
q(AR, 1, '12 men can finish a work in 15 days. In how many days can 18 men finish the same work?', '10 days', ['12 days', '22.5 days', '9 days'], 'Men × days stays the same: 12 × 15 = 180 man-days, and 180 ÷ 18 = 10 days.'),
q(AR, 2, 'Pipe A fills a tank in 4 hours and pipe B empties it in 6 hours. If both are opened together, the empty tank fills in:', '12 hours', ['10 hours', '2 hours', '24 hours'], 'Net filling per hour = 1/4 − 1/6 = 1/12 of the tank, so 12 hours.'),
q(AR, 1, 'If 3x + 7 = 25, what is x?', '6', ['5', '7', '8'], 'Take 7 to the other side: 3x = 25 − 7 = 18, so x = 18 ÷ 3 = 6.'),
q(AR, 1, 'The sum of two numbers is 40 and their difference is 8. What is the larger number?', '24', ['16', '28', '32'], 'Larger = (40 + 8)/2 = 24 and smaller = (40 − 8)/2 = 16.'),
q(AR, 3, '2 pens and 3 pencils cost Rs 31, and 3 pens and 2 pencils cost Rs 39. What is the cost of one pen?', 'Rs 11', ['Rs 9', 'Rs 3', 'Rs 13'], 'Adding: 5(pen + pencil) = 70, so pen + pencil = 14. Subtracting: pen − pencil = 8. So a pen costs Rs 11 and a pencil Rs 3.'),
q(AR, 2, 'The average of 6 numbers is 15. When a seventh number is added, the average becomes 16. What is the seventh number?', '22', ['16', '21', '31'], 'New total 7 × 16 = 112, old total 6 × 15 = 90, so the new number is 112 − 90 = 22.'),
q(AR, 2, 'The average age of 30 students is 15 years. When the teacher\'s age is included, the average becomes 16. What is the teacher\'s age?', '46 years', ['31 years', '45 years', '40 years'], 'Total with teacher = 31 × 16 = 496; students alone = 30 × 15 = 450; teacher = 496 − 450 = 46.'),
q(AR, 2, 'What is the binary sum 1011 + 0110?', '10001', ['1101', '10101', '11001'], '1011 is 11 and 0110 is 6; 11 + 6 = 17, which is 10001 in binary.'),
q(AR, 1, 'What is the binary sum 1111 + 1?', '10000', ['1112', '11110', '1110'], '1111 is 15, and 15 + 1 = 16 = 10000. Every 1 carries over to the next place.'),
q(AR, 2, 'A price is raised by 20% and then the new price is reduced by 20%. What is the net change?', '4% decrease', ['No change', '4% increase', '2% decrease'], 'Rs 100 becomes 120, then 120 − 24 = 96: a net fall of 4%.'),
q(AR, 1, 'What is the simple interest on Rs 2,000 at 5% per year for 4 years?', 'Rs 400', ['Rs 100', 'Rs 500', 'Rs 2,400'], 'SI = P × R × T / 100 = 2000 × 5 × 4 / 100 = Rs 400. The amount would be Rs 2,400.'),
q(AR, 2, 'A train 180 metres long runs at 54 km/h. How long does it take to pass a pole?', '12 seconds', ['18 seconds', '10 seconds', '3.3 seconds'], '54 km/h = 54 × 5/18 = 15 m/s. To pass a pole the train covers its own length: 180 ÷ 15 = 12 s.'),
q(AR, 1, 'Rs 1,200 is divided among A, B and C in the ratio 2 : 3 : 5. What is C\'s share?', 'Rs 600', ['Rs 500', 'Rs 360', 'Rs 240'], 'Total parts = 10, so one part = Rs 120. C gets 5 × 120 = Rs 600.'),
q(AR, 2, 'A number is 12 more than one-third of itself. What is the number?', '18', ['36', '24', '12'], 'x = x/3 + 12 gives 2x/3 = 12, so x = 18.'),
q(AR, 3, 'Ram is 4 years younger than Shyam. Their ages are in the ratio 7 : 9. How old is Ram?', '14 years', ['18 years', '12 years', '16 years'], 'Difference 9x − 7x = 2x = 4, so x = 2: Ram = 14 and Shyam = 18.'),
q(AR, 2, 'A worker is paid Rs 500 for each day he works and fined Rs 100 for each day he is absent. In 30 days he gets Rs 12,000. How many days was he absent?', '5 days', ['6 days', '4 days', '10 days'], 'If absent a days: 500(30 − a) − 100a = 12000, so 15000 − 600a = 12000 and a = 5.'),

# ======================================================================== reasoning: series
q(SE, 2, 'Find the next letter: A, C, F, J, O, ?', 'U', ['T', 'V', 'S'], 'Positions 1, 3, 6, 10, 15 grow by 2, 3, 4, 5, so add 6: 21 = U.'),
q(SE, 1, 'Find the next pair: AZ, BY, CX, DW, ?', 'EV', ['EU', 'FV', 'EW'], 'The first letter moves forward one place and the second moves back one place.'),
q(SE, 1, 'Complete the analogy: 8 : 512 :: 6 : ?', '216', ['36', '196', '256'], '512 is 8 cubed, so the answer is 6 cubed = 216.'),
q(SE, 1, 'Complete the analogy: 9 : 81 :: 13 : ?', '169', ['139', '156', '196'], '81 is 9 squared, so the answer is 13 squared = 169.'),
q(SE, 2, 'Find the next number: 7, 10, 8, 11, 9, 12, ?', '10', ['13', '14', '11'], 'The pattern alternates +3, −2: 12 − 2 = 10.'),
q(SE, 1, 'Find the next pair: AB, DE, GH, JK, ?', 'MN', ['LM', 'NO', 'KL'], 'Each pair skips one letter after the last pair: C, F, I, L are skipped, so after JK comes MN.'),
q(SE, 1, 'Find the next term: A1, C3, E5, G7, ?', 'I9', ['H8', 'I8', 'J9'], 'The letters skip one each time (A, C, E, G, I) and the number is the letter\'s position (I = 9).'),
q(SE, 2, 'Find the next number: 4, 6, 9, 13.5, ?', '20.25', ['18', '19.5', '27'], 'Each term is 1.5 times the one before: 13.5 × 1.5 = 20.25.'),
q(SE, 2, 'Find the missing term: B, E, H, ?, N', 'K', ['J', 'L', 'M'], 'Each letter is 3 places after the one before: H (8) + 3 = K (11), and K + 3 = N.'),
q(SE, 2, 'Find the next number: 100, 96, 87, 71, ?', '46', ['55', '50', '40'], 'The numbers fall by 4, 9 and 16, which are the squares 2², 3², 4². Next fall is 5² = 25: 71 − 25 = 46.'),

# ======================================================================== reasoning: logic, analogy, ranking, coding
q(LO, 1, 'Which number is the odd one out? 17, 23, 29, 35, 41', '35', ['23', '29', '41'], 'All the others are prime numbers. 35 = 5 × 7 is not prime.'),
q(LO, 1, 'Which number is the odd one out? 64, 125, 216, 343, 400', '400', ['125', '216', '343'], 'The others are cubes (4³, 5³, 6³, 7³). 400 is a square (20²) but not a cube.'),
q(LO, 1, 'Choose the word opposite in meaning to "Ancient".', 'Modern', ['Old', 'Historic', 'Antique'], 'Ancient means very old. The others mean nearly the same; Modern is the opposite.'),
q(LO, 1, 'Complete the analogy: Japan : Tokyo :: Australia : ?', 'Canberra', ['Sydney', 'Melbourne', 'Perth'], 'The pair is country : capital. Sydney is the biggest city of Australia, but its capital is Canberra.'),
q(LO, 1, 'Complete the analogy: Bollywood : Hindi :: Kollywood : ?', 'Tamil', ['Telugu', 'Kannada', 'Malayalam'], 'Kollywood is the name for the Tamil film industry based in Chennai, as Bollywood is for Hindi films.'),
q(LO, 2, 'Complete the analogy: Agra : Yamuna :: Varanasi : ?', 'Ganga', ['Gomti', 'Narmada', 'Saryu'], 'The pair is city : river on which it stands. Varanasi lies on the Ganga.'),
q(LO, 1, 'In a row of 40 students, Ravi is 12th from the left. What is his position from the right?', '29th', ['28th', '30th', '27th'], 'Position from right = total − position from left + 1 = 40 − 12 + 1 = 29.'),
q(LO, 1, 'Rohan is 8th from the top and 20th from the bottom in his class ranking. How many students are in the class?', '27', ['28', '26', '29'], 'Total = 8 + 20 − 1 = 27, because Rohan is counted in both positions.'),
q(LO, 1, 'In a queue, A is 10th from the front and B is 25th from the front. How many people stand between them?', '14', ['15', '13', '16'], 'People between = 25 − 10 − 1 = 14.'),
q(LO, 1, 'If BOOK is coded as 2-15-15-11, how is PEN coded?', '16-5-14', ['15-5-14', '16-4-14', '16-5-13'], 'Each letter is written as its position in the alphabet: P = 16, E = 5, N = 14.'),
q(LO, 2, 'In a code, MANGO is written as OCPIQ. How is APPLE written?', 'CRRNG', ['BQQMF', 'CRRMG', 'CQQNG'], 'Each letter moves two places forward: A→C, P→R, P→R, L→N, E→G.'),
q(LO, 1, 'Complete the analogy: Kathak : Uttar Pradesh :: Kathakali : ?', 'Kerala', ['Karnataka', 'Tamil Nadu', 'Odisha'], 'Kathakali is the classical dance-drama of Kerala, as Kathak is linked with Uttar Pradesh.'),
q(LO, 1, 'Complete the analogy: Bharatanatyam : Tamil Nadu :: Kuchipudi : ?', 'Andhra Pradesh', ['Kerala', 'Odisha', 'Manipur'], 'Kuchipudi is named after a village in the Krishna district of Andhra Pradesh.'),
q(LO, 2, 'A man walks 5 km north, turns right and walks 3 km, then turns right and walks 5 km. How far is he from the start, and in which direction?', '3 km east', ['3 km west', '5 km north', '13 km east'], 'He goes north 5, east 3, then south 5. The north and south parts cancel, leaving him 3 km east.'),
q(LO, 2, 'A is the brother of B, and B is the mother of C. How is A related to C?', 'Maternal uncle', ['Father', 'Paternal uncle', 'Grandfather'], 'A is the brother of C\'s mother, so A is C\'s maternal uncle (mama).'),
q(LO, 2, 'Pointing to a girl, Amit says, "She is the daughter of my father\'s only son." How is the girl related to Amit?', 'Daughter', ['Sister', 'Niece', 'Cousin'], 'The only son of Amit\'s father is Amit himself, so the girl is Amit\'s daughter.'),
q(LO, 2, 'If 2 + 3 = 10 and 4 + 5 = 36 in a puzzle, what is 6 + 7?', '78', ['13', '84', '42'], 'The rule is a × (a + b): 2 × 5 = 10 and 4 × 9 = 36, so 6 × 13 = 78.'),

# ======================================================================== science
q(SC, 1, 'What is the chemical name of vitamin A?', 'Retinol', ['Ascorbic acid', 'Calciferol', 'Thiamine'], 'Vitamin A is retinol and its lack causes night blindness. Ascorbic acid is vitamin C, calciferol D and thiamine B1.'),
q(SC, 1, 'Which of these is a chemical property of a substance?', 'Flammability', ['Melting point', 'Colour', 'Density'], 'Flammability can only be seen when the substance changes into new substances by burning. The others are physical properties.'),
q(SC, 1, 'A mixture in which solid particles are spread in a liquid but settle down on standing is a:', 'Suspension', ['Solution', 'Colloid', 'Compound'], 'Muddy water is a suspension. In a solution such as salt water, nothing settles.'),
q(SC, 2, 'Which element–symbol pair is wrong?', 'Ag – Gold', ['Na – Sodium', 'K – Potassium', 'Fe – Iron'], 'Ag (argentum) is silver. The symbol of gold is Au, from the Latin aurum.'),
q(SC, 1, 'Which blood cells fight infection in the body?', 'White blood cells', ['Red blood cells', 'Platelets', 'Plasma'], 'White blood cells (leucocytes) attack germs. Red cells carry oxygen and platelets help clotting.'),
q(SC, 1, 'Biogas is mainly made up of:', 'Methane', ['Oxygen', 'Hydrogen', 'Nitrogen'], 'Biogas from cow dung and waste is about 55–75% methane, with carbon dioxide making up most of the rest.'),
q(SC, 1, 'Which of these is non-biodegradable waste?', 'Polythene bag', ['Vegetable peels', 'Paper', 'Cotton cloth'], 'Polythene is not broken down by microbes and stays for hundreds of years. The others rot naturally.'),
q(SC, 2, 'Rock salt sometimes looks brown or pink. This is mainly because of:', 'Impurities such as iron compounds', ['Extra sodium', 'Water inside the crystals', 'Its high melting point'], 'Pure sodium chloride is colourless. Traces of iron oxide and other minerals give rock salt its colour.'),
q(SC, 1, 'Which part of the plant makes food by photosynthesis?', 'Leaf', ['Root', 'Flower', 'Seed'], 'Leaves hold chlorophyll, which uses sunlight to make glucose from carbon dioxide and water.'),

# ======================================================================== India GK (static)
q(IN, 1, 'Hindi Diwas is celebrated every year on:', '14 September', ['10 January', '2 October', '5 September'], 'On 14 September 1949 the Constituent Assembly adopted Hindi in Devanagari as an official language of the Union.'),
q(IN, 3, 'Which Act created the post of Governor-General of Bengal?', 'Regulating Act, 1773', ['Pitt\'s India Act, 1784', 'Charter Act, 1833', 'Government of India Act, 1858'], 'Under the Regulating Act, Warren Hastings became the first Governor-General of Bengal. The Charter Act of 1833 made the post Governor-General of India.'),
q(IN, 2, 'Ganesh Chaturthi falls in which month of the Hindu calendar?', 'Bhadrapada', ['Shravana', 'Kartika', 'Chaitra'], 'It is celebrated on the fourth day (chaturthi) of the bright half of Bhadrapada, usually in August or September.'),
q(IN, 2, 'What does APAAR stand for in the student ID "APAAR ID"?', 'Automated Permanent Academic Account Registry', ['All-India Permanent Admission and Assessment Record', 'Aadhaar-based Personal Academic Account Record', 'Automated Primary Academic Assessment Register'], 'APAAR is the "One Nation, One Student ID" under the National Education Policy 2020, linked to DigiLocker.'),
q(IN, 1, 'National Sports Day in India is celebrated on 29 August, the birthday of:', 'Major Dhyan Chand', ['Milkha Singh', 'P. T. Usha', 'Sachin Tendulkar'], 'Hockey wizard Dhyan Chand was born on 29 August 1905. The Khel Ratna award is also named after him.'),
q(IN, 1, 'National Youth Day is celebrated on 12 January, the birthday of:', 'Swami Vivekananda', ['Subhas Chandra Bose', 'Bhagat Singh', 'Rabindranath Tagore'], 'Swami Vivekananda was born on 12 January 1863.'),
q(IN, 1, 'National Science Day is celebrated on 28 February to mark the discovery of:', 'The Raman effect', ['Penicillin', 'The electron', 'Radioactivity'], 'C. V. Raman announced the Raman effect on 28 February 1928 and won the Nobel Prize for Physics in 1930.'),
q(IN, 1, 'Constitution Day (Samvidhan Diwas) is observed on:', '26 November', ['26 January', '15 August', '2 October'], 'The Constitution was adopted on 26 November 1949 and came into force on 26 January 1950.'),
q(IN, 1, 'Who is known as the "Iron Man of India"?', 'Sardar Vallabhbhai Patel', ['Lal Bahadur Shastri', 'Bal Gangadhar Tilak', 'Lala Lajpat Rai'], 'Patel united over 560 princely states into India. The Statue of Unity in Gujarat honours him.'),
q(IN, 1, 'Which is the largest state of India by area?', 'Rajasthan', ['Madhya Pradesh', 'Maharashtra', 'Uttar Pradesh'], 'Rajasthan is the largest, then Madhya Pradesh and Maharashtra. Uttar Pradesh has the most people.'),
q(IN, 2, 'The Chipko movement to save trees is most closely linked with:', 'Sunderlal Bahuguna', ['Medha Patkar', 'Baba Amte', 'Anna Hazare'], 'In the 1970s villagers in the Garhwal Himalaya hugged trees to stop felling. Sunderlal Bahuguna spread the movement.'),
q(IN, 2, 'At the Paris 2024 Olympics, Manu Bhaker won India\'s first medal, a bronze, in which event?', 'Women\'s 10 m air pistol', ['Women\'s 25 m pistol', 'Women\'s 10 m air rifle', 'Women\'s trap'], 'She later won a second bronze in the 10 m air pistol mixed team with Sarabjot Singh.'),
q(IN, 1, 'Which medal did Neeraj Chopra win in javelin at the Paris 2024 Olympics?', 'Silver', ['Gold', 'Bronze', 'No medal'], 'Neeraj won gold at Tokyo 2020 and silver at Paris 2024. Pakistan\'s Arshad Nadeem won the 2024 gold.'),
q(IN, 2, 'Avani Lekhara won gold at the Paris 2024 Paralympics in which sport?', 'Shooting (10 m air rifle)', ['Archery', 'Javelin throw', 'Badminton'], 'She won the women\'s 10 m air rifle standing SH1 gold, after also winning it at Tokyo 2020.'),
q(IN, 1, 'The Dandi March (Salt Satyagraha) began on:', '12 March 1930', ['26 January 1930', '8 August 1942', '13 April 1919'], 'Gandhi walked from Sabarmati Ashram to Dandi and made salt there on 6 April 1930.'),
q(IN, 2, 'The Jal Jeevan Mission (Har Ghar Jal), to give tap water to every rural home, was launched in:', '2019', ['2014', '2015', '2022'], 'It was announced on 15 August 2019 with the aim of a functional household tap connection for every rural home.'),

# ======================================================================== Madhya Pradesh GK
q(MP, 2, 'The Bhimbetka rock shelters are in which district of MP?', 'Raisen', ['Sehore', 'Vidisha', 'Hoshangabad'], 'Bhimbetka, with prehistoric cave paintings, is in Raisen district near Bhopal and is a UNESCO site.'),
q(MP, 2, 'Kanha National Park lies in which districts?', 'Mandla and Balaghat', ['Seoni and Chhindwara', 'Umaria and Katni', 'Panna and Chhatarpur'], 'Kanha, famous for the barasingha and tigers, spreads over Mandla and Balaghat districts.'),
q(MP, 1, 'Lata Mangeshkar was born in which city of MP?', 'Indore', ['Gwalior', 'Bhopal', 'Ujjain'], 'She was born in Indore on 28 September 1929. MP gives the Lata Mangeshkar Award for light music.'),
q(MP, 1, 'The river Narmada rises at:', 'Amarkantak', ['Mhow', 'Pachmarhi', 'Jabalpur'], 'Amarkantak in Anuppur district is the source of the Narmada and the Son.'),
q(MP, 2, 'Raja Bhoj, after whom Bhopal\'s Bhojtal is named, belonged to which dynasty?', 'Paramara', ['Chandela', 'Kalachuri', 'Tomar'], 'Raja Bhoj ruled Malwa from Dhar in the 11th century and was a great patron of learning.'),
# ---------------------------------------------------------------- more series, science, India and MP GK
q(SE, 2, 'Find the next number: 120, 99, 80, 63, 48, ?', '35', ['33', '36', '38'], 'The falls are 21, 19, 17, 15, so the next fall is 13: 48 − 13 = 35.'),
q(SE, 2, 'Find the next pair: CE, GI, KM, OQ, ?', 'SU', ['RT', 'TV', 'SV'], 'Letters go up in steps of two without stopping: C E, G I, K M, O Q, then S U.'),
q(SE, 3, 'Find the next letter: Z, W, S, P, L, ?', 'I', ['H', 'J', 'K'], 'The steps back are 3, 4, 3, 4, so the next is 3: L (12) − 3 = I (9).'),
q(SE, 1, 'Find the next group: KLM, NOP, QRS, ?', 'TUV', ['STU', 'UVW', 'TVW'], 'Each group is the next three letters of the alphabet after the previous group.'),
q(SE, 2, 'Find the next number: 3, 7, 15, 31, 63, ?', '127', ['126', '95', '128'], 'Each term is double the last plus 1: 63 × 2 + 1 = 127. (They are 2ⁿ − 1.)'),
q(SC, 2, 'What is the chemical name of Plaster of Paris?', 'Calcium sulphate hemihydrate', ['Calcium carbonate', 'Calcium oxide', 'Calcium chloride'], 'Plaster of Paris is CaSO₄·½H₂O, made by heating gypsum. It sets hard when mixed with water.'),
q(SC, 2, 'A fuse wire is made of an alloy with:', 'A low melting point', ['A very high melting point', 'Very low resistance and high strength', 'Magnetic properties'], 'When too much current flows, the fuse wire (often tin and lead) melts quickly and breaks the circuit.'),
q(SC, 2, 'Which colour of visible light has the longest wavelength?', 'Red', ['Violet', 'Blue', 'Green'], 'Red is about 700 nm and violet about 400 nm. Red scatters least, which is why danger signals are red.'),
q(SC, 2, 'What is the chemical name of bleaching powder?', 'Calcium oxychloride', ['Sodium hypochlorite', 'Calcium carbonate', 'Sodium chloride'], 'Bleaching powder (CaOCl₂) is made by passing chlorine over slaked lime. It is used to disinfect water.'),
q(SC, 1, 'Brass is an alloy of:', 'Copper and zinc', ['Copper and tin', 'Iron and carbon', 'Aluminium and copper'], 'Brass is copper with zinc. Bronze is copper with tin, and steel is iron with carbon.'),
q(IN, 1, 'National Mathematics Day is celebrated on 22 December, the birthday of:', 'Srinivasa Ramanujan', ['Aryabhata', 'C. R. Rao', 'Shakuntala Devi'], 'Ramanujan was born on 22 December 1887 in Erode, Tamil Nadu.'),
q(IN, 2, 'Engineers\' Day in India is celebrated on 15 September in honour of:', 'M. Visvesvaraya', ['A. P. J. Abdul Kalam', 'Homi Bhabha', 'Vikram Sarabhai'], 'Sir M. Visvesvaraya, born 15 September 1861, built the Krishna Raja Sagara dam and received the Bharat Ratna.'),
q(IN, 2, 'National Statistics Day is observed on 29 June, the birthday of:', 'P. C. Mahalanobis', ['C. V. Raman', 'S. N. Bose', 'Meghnad Saha'], 'Prasanta Chandra Mahalanobis founded the Indian Statistical Institute and helped plan the Second Five-Year Plan.'),
q(IN, 1, 'The Statue of Unity, the tallest statue in the world, stands in which state?', 'Gujarat', ['Maharashtra', 'Madhya Pradesh', 'Rajasthan'], 'The 182 m statue of Sardar Patel faces the Sardar Sarovar Dam at Ekta Nagar (Kevadia) in Narmada district.'),
q(MP, 2, 'The Bagh Caves, known for Buddhist wall paintings, are in which district of MP?', 'Dhar', ['Raisen', 'Mandsaur', 'Vidisha'], 'The nine rock-cut caves near the Bagh river date from about the 5th–6th century CE.'),
q(MP, 1, 'The historic town of Orchha stands on the banks of which river?', 'Betwa', ['Chambal', 'Ken', 'Sindh'], 'Orchha, the old Bundela capital with the Ram Raja temple, is on the Betwa in Niwari district.'),
q(MP, 2, 'The Jahaz Mahal (Ship Palace) is at:', 'Mandu', ['Gwalior', 'Orchha', 'Bhopal'], 'Built between two lakes at Mandu in Dhar district, it looks like a ship floating on water.'),
q(MP, 1, 'The Dhuandhar Falls on the Narmada are near which city?', 'Jabalpur', ['Hoshangabad', 'Mandla', 'Khandwa'], 'At Bhedaghat near Jabalpur the Narmada falls through marble rocks, throwing up a mist like smoke (dhuan).'),
]

build('exam-pattern-general', 'Exam Pattern - General Section (100 Questions)', Q, seed=6101, expected=100)
