// Everything shown on destinations.html. Add a trip here and the page works out the rest.

// Airports: city, country, latitude, longitude, and a note where the airport is a guess.
var AIRPORTS = { HAN: ['Hanoi', 'Vietnam', 21.221, 105.807], SVO: ['Moscow', 'Russia', 55.973, 37.415], LED: ['St Petersburg', 'Russia', 59.8, 30.262], SIN: ['Singapore', 'Singapore', 1.364, 103.991],
  HKG: ['Hong Kong', 'Hong Kong', 22.308, 113.918], LAX: ['California', 'United States', 33.942, -118.408, 'LAX assumed'], PHX: ['Phoenix, AZ', 'United States', 33.434, -112.012], NRT: ['Tokyo', 'Japan', 35.772, 140.393, 'Narita assumed'],
  ICN: ['Seoul', 'South Korea', 37.46, 126.441], DFW: ['Texas', 'United States', 32.897, -97.038, 'DFW assumed'], CMH: ['Columbus, OH', 'United States', 39.998, -82.892], PVG: ['Shanghai', 'China', 31.144, 121.808], KUL: ['Kuala Lumpur', 'Malaysia', 2.746, 101.71, 'KUL assumed'] };

// Flights: [month, label, T travel / S school, airports in order, return, note, 1 if the transit stop is unknown]
// return: 0 one way, 1 round trip, 2 round trip where the return is assumed.
var TRIPS = [
  ['2014-06', 'Jun 2014', 'T', 'HAN SVO', 2], ['2015-06', 'Jun 2015', 'T', 'HAN LED', 2, 'No transit listed', 1], ['2016-07', 'Jul 2016', 'T', 'HAN SIN', 2],
  ['2017-01', 'Jan 2017', 'S', 'HAN HKG LAX PHX', 0, 'Start of high school in Phoenix'], ['2017-05', 'May 2017', 'S', 'PHX LAX NRT HAN', 0, 'Summer break'], ['2017-08', 'Aug 2017', 'S', 'HAN NRT LAX PHX', 0, 'Back to school'],
  ['2017-12', 'Dec 2017', 'S', 'PHX SVO', 0, 'Winter break · no transit listed', 1], ['2018-01', 'Jan 2018', 'S', 'SVO PHX', 0, 'No transit listed', 1], ['2018-05', 'May 2018', 'S', 'PHX LAX ICN HAN', 0, 'Summer break'],
  ['2018-08', 'Aug 2018', 'S', 'HAN NRT LAX PHX', 0, 'Back to school'], ['2019-05', 'May 2019', 'S', 'PHX DFW NRT HAN', 0, 'Summer break · last term in Phoenix'], ['2019-08', 'Aug 2019', 'S', 'HAN NRT LAX CMH', 0, 'School in Columbus'],
  ['2019-12', 'Dec 2019', 'S', 'CMH LAX NRT HAN', 0, 'Last flight home from the US'], ['2025-07', 'Jul 2025', 'T', 'HAN PVG', 1], ['2025-09', 'Sep 2025', 'T', 'HAN NRT', 1], ['2026-07', 'Jul 2026', 'T', 'HAN KUL', 1]
];

// Time on the ground. kind: T trip (d = days), L lived there (mo = months). at = latitude, longitude.
var STAYS = [
  { y: 2014, when: 'Jun 2014', place: 'Moscow', short: 'Moscow', co: 'Russia', d: 7, len: '1 week', kind: 'T', note: 'Summer trip', at: [55.75, 37.62] },
  { y: 2015, when: 'Jun 2015', place: 'St Petersburg', short: 'St Petersburg', co: 'Russia', d: 7, len: '1 week', kind: 'T', note: 'Summer trip', at: [59.94, 30.31] },
  { y: 2016, when: 'Jul 2016', place: 'Singapore', short: 'Singapore', co: 'Singapore', d: 4, len: '4 days', kind: 'T', note: 'Summer trip', at: [1.35, 103.82] },
  { y: 2017, y2: 2019, m1: 'Jan', m2: 'May', when: 'Jan 2017 – May 2019', place: 'Mayer, Arizona', short: 'Mayer, AZ', co: 'United States', mo: 29, len: '~29 months', kind: 'L', note: 'High school · breaks included', at: [34.4, -112.24] },
  { y: 2017, when: 'Dec 2017 – Jan 2018', place: 'Moscow', short: 'Moscow', co: 'Russia', d: 7, len: '1 week', kind: 'T', note: 'New Year', at: [55.75, 37.62] },
  { y: 2019, when: 'Spring 2019', place: 'Los Angeles', short: 'Los Angeles', co: 'United States', d: 14, len: '2 weeks', kind: 'T', note: 'Spring break', at: [34.05, -118.24] },
  { y: 2019, when: '2019', place: 'Las Vegas', short: 'Las Vegas', co: 'United States', d: 4, len: '4 days', kind: 'T', note: 'Caravan trip', at: [36.17, -115.14] },
  { y: 2019, y2: 2019, span: 'Aug–Dec', when: 'Aug – Dec 2019', place: 'Miami University, Ohio', short: 'Miami U, OH', co: 'United States', mo: 5, len: '~5 months', kind: 'L', note: 'Oxford, Ohio', at: [39.51, -84.73] },
  { y: 2019, when: 'Fall 2019', place: 'Chicago', short: 'Chicago', co: 'United States', d: 7, len: '1 week', kind: 'T', note: 'Fall break', at: [41.88, -87.63] },
  { y: 2025, when: '15–19 Jul 2025', place: 'Shanghai · Hangzhou · Wuzhen', short: 'Shanghai +2', cities: ['Shanghai', 'Hangzhou', 'Wuzhen'], co: 'China', d: 5, len: '5 days', kind: 'T', note: '3 cities', at: [31.23, 121.47] },
  { y: 2025, when: '31 Aug – 4 Sep 2025', place: 'Tokyo · Yokohama', short: 'Tokyo', cities: ['Tokyo', 'Yokohama'], co: 'Japan', d: 5, len: '5 days', kind: 'T', note: '', at: [35.68, 139.69] },
  { y: 2026, when: '16–19 Jul 2026', place: 'Kuala Lumpur', short: 'Kuala Lumpur', co: 'Malaysia', d: 4, len: '4 days', kind: 'T', note: '', at: [3.14, 101.69],
    photo: 'malaysia', title: 'Under the Petronas Towers', text: 'The twin towers are 452 m tall with 88 floors each, and a skybridge joins them at floors 41 and 42. They were the tallest buildings in the world from 1998 to 2004.' }
];

// Trips in Vietnam: name, province, region, latitude, longitude, one [stay, type, note] per visit.
// type: R resort, A Airbnb, F friend's home, empty = not recorded.
var HANOI = [21.028, 105.854];

var VIETNAM = [
  ['Hải Phòng', 'Hải Phòng', 'Red River Delta', 20.845, 106.688, [['Airbnb', 'A', 'by train']]],
  ['Cát Bà', 'Hải Phòng', 'Red River Delta', 20.727, 107.048, [['Flamingo Cát Bà', 'R']]],
  ['Sầm Sơn', 'Thanh Hóa', 'North Central Coast', 19.736, 105.903, [[]]],
  ['Cửa Lò', 'Nghệ An', 'North Central Coast', 18.817, 105.718, [[], []]],
  ['Huế', 'Huế', 'North Central Coast', 16.463, 107.59, [[]]],
  ['Đà Nẵng', 'Đà Nẵng', 'South Central Coast', 16.054, 108.202, [['Furama Resort', 'R'], ['Friend’s home', 'F']]],
  ['Nha Trang', 'Khánh Hòa', 'South Central Coast', 12.238, 109.197, [['Vinpearl', 'R'], ['Vinpearl', 'R']]],
  ['Cam Ranh', 'Khánh Hòa', 'South Central Coast', 11.921, 109.159, [['The Anam', 'R'], ['The Anam', 'R']]],
  ['Phú Quốc', 'An Giang', 'Mekong Delta', 10.227, 103.964, [['JW Marriott Phú Quốc', 'R']]]
];

// Places still on the list.
var WISHLIST = [
  { id: 'mcr', name: 'Old Trafford', short: 'Manchester', city: 'Manchester', co: 'England', lat: 53.4631, lon: -2.2913, tzN: 7, tz: 'UTC+0 · 7 h behind Hanoi (6 in summer)',
    blurb: 'Manchester United’s ground since 1910, in Trafford, about 3 km south-west of Manchester city centre. Manchester itself is one of England’s youngest and fastest-growing cities.',
    popN: 551938, popS: '551,938', popSrc: 'Census 2021', densS: '4,773/km²',
    stats: [['Population', '551,938', 'City · Census 2021'], ['Density', '4,773/km²', 'Densest in North West England'], ['Greater Manchester', '2.87 M', '10 boroughs · 2021'], ['Median age', '31', 'England: 40']],
    spots: [
      { name: 'Old Trafford', kind: 'Stadium · Manchester United', figs: [['Opened', '1910'], ['Seats', '74,140'], ['Record crowd', '76,962']], note: '“The Theatre of Dreams” — England’s biggest club ground. The record crowd was a 1939 FA Cup semi-final, Wolves v Grimsby. In March 2025 the club announced a 100,000-seat replacement next door (Foster + Partners, ~£2 bn), aiming for the 2030–31 season.' },
      { name: 'United Trinity statue', kind: 'Monument', figs: [], note: 'George Best, Denis Law and Bobby Charlton in bronze outside the East Stand, facing Sir Matt Busby. Unveiled in 2008, 40 years after the 1968 European Cup.' },
      { name: 'Munich clock', kind: 'Memorial', figs: [], note: 'On the south-east corner, marked 6 February 1958 — the Munich air disaster, which killed eight United players.' }
    ] },
  { id: 'fnc', name: 'Madeira', short: 'Madeira', city: 'Funchal', co: 'Portugal', lat: 32.6496, lon: -16.9086, tzN: 7, tz: 'UTC+0 · 7 h behind Hanoi (6 in summer)',
    blurb: 'A Portuguese island in the Atlantic, closer to Morocco than to Lisbon. Roughly half its people live in the capital, Funchal — where Cristiano Ronaldo was born.',
    popN: 250744, popS: '250,744', popSrc: 'Region · Census 2021', densS: '313/km²',
    stats: [['Population', '250,744', 'Region · Census 2021'], ['Area', '801 km²', 'Whole archipelago'], ['Funchal', '105,782', 'Capital · 2021'], ['Highest point', '1,861 m', 'Pico Ruivo']],
    spots: [
      { name: 'Museu CR7', kind: 'Museum · Funchal', figs: [['Ronaldo born', '5 Feb 1985']], note: 'Ronaldo’s own museum of trophies and awards on the Funchal waterfront, next to his Pestana CR7 hotel, with a bronze statue of him outside.' },
      { name: 'Cristiano Ronaldo Airport', kind: 'Airport', figs: [['Runway', '2,781 m'], ['Renamed', '2017']], note: 'One of Europe’s best-known approaches: the runway was extended out over the shore on 180 concrete columns.' },
      { name: 'Pico Ruivo', kind: 'Peak', figs: [['Height', '1,861 m']], note: 'The island’s highest point. The classic hike starts at Pico do Arieiro (1,818 m) and follows the ridge.' },
      { name: 'Laurisilva', kind: 'Forest · UNESCO', figs: [['Listed', '1999']], note: 'A relic laurel forest of a type that once covered much of southern Europe. The levada irrigation channels double as walking paths through it.' }
    ] },
  { id: 'rio', name: 'Rio de Janeiro', short: 'Rio', city: 'Rio de Janeiro', co: 'Brazil', lat: -22.9122, lon: -43.2302, tzN: 10, tz: 'UTC−3 · 10 h behind Hanoi (no daylight saving)',
    blurb: 'Brazil’s second city and its capital until 1960. The mountains and beaches inside the city limits earned it a UNESCO listing in 2012.',
    popN: 6211223, popS: '6,211,223', popSrc: 'Census 2022', densS: '5,176/km²',
    stats: [['Population', '6.21 M', 'City · Census 2022'], ['Area', '~1,200 km²', '5,176 people/km²'], ['Greater Rio', '12.0 M', '22 municipalities · 2022'], ['2025 estimate', '6.73 M', 'IBGE']],
    spots: [
      { name: 'Maracanã', kind: 'Stadium · Flamengo & Fluminense', figs: [['Opened', '1950'], ['Seats', '73,139'], ['Record crowd', '173,850']], note: 'Built for the 1950 World Cup. The record is the official paid crowd for Uruguay’s 2–1 win over Brazil — the Maracanazo — with estimates passing 199,000. Also hosted the 2014 World Cup final.' },
      { name: 'Christ the Redeemer', kind: 'Monument', figs: [['Statue', '30 m'], ['Completed', '1931']], note: 'On top of Corcovado, about 700 m above the city, standing on an 8 m pedestal. Voted one of the New Seven Wonders in 2007.' },
      { name: 'Sugarloaf Mountain', kind: 'Peak', figs: [['Height', '396 m']], note: 'Granite peak at the mouth of Guanabara Bay, reached by cable car since 1912.' },
      { name: 'Copacabana', kind: 'Beach', figs: [['Length', '~4 km']], note: 'The city’s best-known beach, edged by its wave-pattern promenade.' }
    ] },
  { id: 'par', name: 'Paris', short: 'Paris', city: 'Paris', co: 'France', lat: 48.8566, lon: 2.3522, tzN: 6, tz: 'UTC+1 · 6 h behind Hanoi (5 in summer)',
    blurb: 'Small by area — 105 km² — at the centre of the EU’s largest urban area. The city proper has been slowly shrinking since 2011.',
    popN: 2047602, popS: '2,047,602', popSrc: 'INSEE est. 2026', densS: '~19,400/km²',
    stats: [['Population', '2.05 M', 'City · INSEE, Jan 2026'], ['Density', '~19,400/km²', '105 km²'], ['Urban area', '11.0 M', 'Unité urbaine · 2023'], ['Since 2011', '−9%', 'Peak: 2,249,975']],
    spots: [
      { name: 'Parc des Princes', kind: 'Stadium · Paris Saint-Germain', figs: [['Opened', '1972'], ['Seats', '47,929'], ['PSG since', '1974']], note: 'Inside the city on its south-west edge, by the Bois de Boulogne. PSG won their first Champions League in 2025.' },
      { name: 'Stade de France', kind: 'Stadium · national team', figs: [['Opened', '1998'], ['Seats', '~80,000']], note: 'Just outside the city in Saint-Denis. Hosted the 1998 World Cup final and the athletics at the 2024 Olympics.' },
      { name: 'Eiffel Tower', kind: 'Landmark', figs: [['Height', '330 m'], ['Built', '1889']], note: 'Built for the 1889 World’s Fair.' },
      { name: 'Louvre', kind: 'Museum', figs: [], note: 'The world’s most-visited art museum, home of the Mona Lisa.' }
    ] },
  { id: 'mad', name: 'Santiago Bernabéu', short: 'Madrid', city: 'Madrid', co: 'Spain', lat: 40.4531, lon: -3.6883, tzN: 6, tz: 'UTC+1 · 6 h behind Hanoi (5 in summer)',
    blurb: 'Real Madrid’s home on the Paseo de la Castellana, newly rebuilt. Madrid is Spain’s largest city and, at 660 m, one of Europe’s highest capitals.',
    popN: 3477497, popS: '3,477,497', popSrc: '2025', densS: '5,741/km²',
    stats: [['Population', '3.48 M', 'City · 2025'], ['Area', '606 km²', '5,741 people/km²'], ['Metro area', '~6.8 M', 'Madrid region core'], ['Elevation', '660 m', 'Among Europe’s highest capitals']],
    spots: [
      { name: 'Santiago Bernabéu', kind: 'Stadium · Real Madrid', figs: [['Opened', '1947'], ['Seats', '~80,000'], ['Rebuild', '2019–24']], note: 'The rebuild added a steel skin, a retractable roof and a pitch that slides into an underground greenhouse. No official capacity yet — FIFA lists 78,297, the project 81,044, and 83,186 is widely cited. Front-runner for the 2030 World Cup final.' },
      { name: 'Royal Palace', kind: 'Landmark', figs: [['Rooms', '3,418']], note: 'Official residence of the Spanish monarchy, used today for state ceremonies. Western Europe’s largest royal palace by floor area.' },
      { name: 'Prado & Retiro', kind: 'Museum · park · UNESCO', figs: [['Listed', '2021']], note: 'The Paseo del Prado and Buen Retiro park were listed together as a UNESCO World Heritage site in 2021.' }
    ] }
];

// Stadiums: name, who plays there, wishlist id, seats, seats as shown, 1 if only planned.
var GROUNDS = [['New Trafford', 'planned, ~2030', 'mcr', 100000, '100,000', 1], ['Santiago Bernabéu', 'Real Madrid', 'mad', 83186, '~78–83k'], ['Stade de France', 'France', 'par', 80000, '~80,000'],
  ['Old Trafford', 'Man United', 'mcr', 74140, '74,140'], ['Maracanã', 'Flamengo, Fluminense', 'rio', 73139, '73,139'], ['Parc des Princes', 'PSG', 'par', 47929, '47,929']];

var RONALDO = [['Funchal, Madeira', '5 Feb 1985', 'Born here'], ['Old Trafford', '2003–09 · 2021–22', '145 goals in 346 games for Manchester United'], ['Santiago Bernabéu', '2009–18', '450 goals in 438 games — Real Madrid’s all-time record']];
