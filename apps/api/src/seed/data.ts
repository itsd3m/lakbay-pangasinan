import type { SiteInput } from '@ph/shared';

export interface SeedImage {
  /** English Wikipedia article whose lead photo to use (only accepted if it lives on Commons). */
  wikiTitle?: string;
  /** Wikimedia Commons file search, tried first when present. */
  commonsSearch?: string;
  /** The Commons file title must contain this text (guards against unrelated search hits). */
  mustInclude?: string;
}

export interface SeedSite extends SiteInput {
  slug: string;
  image: SeedImage;
}

/**
 * Starter content for the six launch sites.
 * Facts come from the English Wikipedia articles for each place (checked Dec 2026).
 * Fees, opening hours and exact coordinates change often, so they are left for staff to
 * confirm locally and fill in from the dashboard; visitors are told to check before travelling.
 */
export const seedSites: SeedSite[] = [
  {
    slug: 'hundred-islands-national-park',
    name: 'Hundred Islands National Park',
    town: 'Alaminos City',
    category: 'NATURAL',
    tags: ['Nature', 'Heritage'],
    isFeatured: true,
    sortOrder: 10,
    summary:
      'More than a hundred limestone islets off Alaminos. Hop between beaches, caves and snorkel spots by boat.',
    story:
      'Scattered across Lingayen Gulf off Alaminos City, the Hundred Islands are 124 limestone islands at low tide and 123 at high tide. ' +
      'Their mushroom-like shapes were carved by the sea over thousands of years, and their forests and reefs shelter birds, fish and crabs.\n\n' +
      'The islands were declared a national park on January 18, 1940, under President Manuel L. Quezon. ' +
      'Only a few islands are developed for visitors — Governor Island, Quezon Island and Children\'s Island are the best known — so most of the park remains as nature made it.',
    imageAlt: 'Green limestone islands rising from blue water in the Hundred Islands',
    address: 'Lucap Wharf, Alaminos City, Pangasinan',
    latitude: 16.2,
    longitude: 120.033,
    gettingThere:
      'Island-hopping boats leave from Lucap Wharf in Alaminos City. Register at the park office at the wharf, choose a boat and island route, and agree on a return time with your boatman.',
    openingHours: 'Boats run during daylight hours; confirm departure times at Lucap Wharf.',
    entranceFee: 'Environmental and boat-rental fees apply. Check current rates with the Alaminos City tourism office.',
    bestTimeToVisit: 'Dry season, roughly November to May; mornings have the calmest water.',
    tips: [
      'Bring water, sunscreen and a dry bag for phones and cameras.',
      'Leave nothing behind — the islands are a protected area.',
      'Wear water shoes; some island shores are rocky.',
    ],
    image: { wikiTitle: 'Hundred Islands National Park' },
  },
  {
    slug: 'cape-bolinao-lighthouse',
    name: 'Cape Bolinao Lighthouse',
    town: 'Patar, Bolinao',
    category: 'HISTORICAL',
    tags: ['Landmark'],
    isFeatured: true,
    sortOrder: 20,
    summary:
      'Lit since 1906 on the far western tip of the province, with the best sunset view in Bolinao.',
    story:
      'Built in 1905 and first lit in 1906, the Cape Bolinao Lighthouse stands 30.78 metres tall on the western tip of Pangasinan. ' +
      'Its light shines 107 metres above sea level, making it the second-highest lighthouse in the Philippines after Cape Bojeador in Ilocos Norte.\n\n' +
      'Its original equipment came from England and France. The light burned kerosene until the 1980s, when it was connected to the provincial power grid. ' +
      'Today the Philippine Coast Guard looks after the tower, and the hilltop around it offers sweeping views of the South China Sea.',
    imageAlt: 'White lighthouse tower on a hill above the sea in Bolinao',
    address: 'Barangay Patar, Bolinao, Pangasinan',
    latitude: 16.3072,
    longitude: 119.7856,
    gettingThere:
      'From Bolinao town proper, head west toward Barangay Patar; the lighthouse sits on the hill above the coast road. Tricycles from the town center can take you there.',
    openingHours: 'Access to the tower is managed by the Coast Guard and has been restricted at times; confirm before visiting.',
    entranceFee: null,
    bestTimeToVisit: 'Late afternoon, for the sunset over the sea.',
    tips: [
      'Combine the trip with a stop at Patar beach below the lighthouse hill.',
      'The hilltop is windy — bring a light jacket.',
    ],
    image: { wikiTitle: 'Cape Bolinao Lighthouse' },
  },
  {
    slug: 'balungao-hot-spring',
    name: 'Balungao Hot Spring',
    town: 'Balungao',
    category: 'NATURAL',
    tags: ['Wellness', 'Nature'],
    isFeatured: true,
    sortOrder: 30,
    summary:
      'Warm spring pools on the slopes of Mount Balungao, an easy escape from the lowland heat.',
    story:
      'On the slopes of Mount Balungao in eastern Pangasinan, warm spring water feeds pools set among trees and hills. ' +
      'The area is developed as the Mount Balungao Hilltop Adventure, where visitors can soak in the warm pools and enjoy views of the surrounding farmland.\n\n' +
      'It is a favorite weekend escape for families from nearby towns, and a quieter, greener contrast to Pangasinan\'s beaches.',
    imageAlt: 'Green hills of Mount Balungao in eastern Pangasinan',
    address: 'Mount Balungao, Balungao, Pangasinan',
    latitude: 15.8625,
    longitude: 120.6825,
    gettingThere:
      'Balungao is in eastern Pangasinan. From Urdaneta City, travel east via Rosales, then follow local signs to Mount Balungao.',
    openingHours: null,
    entranceFee: 'Entrance and pool fees apply; check current rates with the resort.',
    bestTimeToVisit: 'Cool mornings and late afternoons; weekdays are less crowded.',
    tips: ['Bring a change of clothes and a towel.', 'Stay hydrated after long soaks in warm water.'],
    image: { commonsSearch: 'Balungao hot spring', mustInclude: 'balungao', wikiTitle: 'Mount Balungao' },
  },
  {
    slug: 'balingasay-river',
    name: 'Balingasay River',
    town: 'Bolinao',
    category: 'NATURAL',
    tags: ['Nature'],
    isFeatured: false,
    sortOrder: 40,
    summary:
      'A clear, mangrove-lined river in Bolinao, often praised as one of the cleanest rivers in the region.',
    story:
      'The Balingasay River winds through Bolinao between banks of mangroves and nipa palms. ' +
      'Its clean, calm water has earned local recognition, and the community works to keep it that way.\n\n' +
      'A slow ride along the river is one of the most peaceful ways to see Bolinao — listen for birds in the mangroves and watch the light change on the water.',
    imageAlt: 'Calm river bordered by mangroves in Bolinao',
    address: 'Barangay Balingasay, Bolinao, Pangasinan',
    gettingThere:
      'The river is a short drive from Bolinao town proper. River cruises and raft rides start from resorts along the riverbank.',
    openingHours: null,
    entranceFee: 'Boat or raft rides are paid per group; ask the operators for current rates.',
    bestTimeToVisit: 'Early morning or late afternoon, when the water is calm and the light is soft.',
    tips: ['Help keep the river clean — bring your trash back with you.', 'Wear a hat; there is little shade on the water.'],
    image: { commonsSearch: 'Balingasay River', mustInclude: 'balingasay' },
  },
  {
    slug: 'manaoag-church',
    name: 'Our Lady of the Rosary of Manaoag',
    town: 'Manaoag',
    category: 'RELIGIOUS',
    tags: ['Pilgrimage', 'Heritage'],
    isFeatured: false,
    sortOrder: 50,
    summary:
      'One of the most visited pilgrimage churches in the Philippines, home of the beloved image of Our Lady of Manaoag.',
    story:
      'The Minor Basilica of Our Lady of the Rosary of Manaoag began as a chapel built by the Augustinians in 1600. ' +
      'The present church was built between 1901 and 1912 under the Dominicans, and its image of Our Lady survived a fire in 1898.\n\n' +
      'Pope Francis granted the church the title of Minor Basilica in 2014, and it was solemnly declared on February 17, 2015. ' +
      'Pilgrims from across Luzon visit to pray, light candles and give thanks, especially on the patronal feast on the first Sunday of October.',
    imageAlt: 'Facade of the Minor Basilica of Our Lady of Manaoag',
    address: 'Manaoag, Pangasinan',
    latitude: 16.04402,
    longitude: 120.4889,
    gettingThere:
      'Manaoag is in central Pangasinan, about 200 km north of Manila. Buses to Manaoag run from Manila and from nearby cities such as Dagupan and Urdaneta.',
    openingHours: 'Open daily; Mass times vary — check the basilica\'s official announcements.',
    entranceFee: 'Free',
    bestTimeToVisit: 'Weekday mornings are quieter than weekends and holidays.',
    tips: [
      'Dress modestly when entering the church.',
      'Expect large crowds on weekends, Holy Week and in October.',
    ],
    image: { wikiTitle: 'Manaoag Church' },
  },
  {
    slug: 'pangasinan-provincial-capitol',
    name: 'Pangasinan Provincial Capitol',
    town: 'Lingayen',
    category: 'HISTORICAL',
    tags: ['Landmark', 'Architecture'],
    isFeatured: false,
    sortOrder: 60,
    summary:
      'A grand neoclassical landmark from 1918, rebuilt after the war and still the seat of the provincial government.',
    story:
      'Completed in 1918, the Pangasinan Provincial Capitol is a two-storey neoclassical building of columns and pediments facing Lingayen Gulf. ' +
      'It was badly damaged during World War II and rebuilt to its pre-war appearance in 1949.\n\n' +
      'A major rehabilitation finished in 2008 restored its grand lobby, staircase and courtroom. ' +
      'It celebrated its centennial in 2018 and remains the working seat of the Pangasinan provincial government.',
    imageAlt: 'White neoclassical Pangasinan Provincial Capitol building in Lingayen',
    address: 'Capitol Complex, Lingayen, Pangasinan',
    latitude: 16.033513,
    longitude: 120.231519,
    gettingThere:
      'The Capitol is in Lingayen, the provincial capital, beside Lingayen Beach. Jeepneys and buses connect Lingayen with Dagupan City.',
    openingHours: 'A working government building; the grounds are open to visitors.',
    entranceFee: 'Free',
    bestTimeToVisit: 'Late afternoon, then walk to the beach for sunset over Lingayen Gulf.',
    tips: ['Respect office hours and security rules inside the building.', 'Pair your visit with a walk along Lingayen Beach.'],
    image: { wikiTitle: 'Pangasinan Provincial Capitol' },
  },
{
    slug: 'st-james-the-great-church-bolinao',
    name: 'St. James the Great Church',
    town: 'Bolinao',
    category: 'RELIGIOUS',
    tags: ['Heritage', 'Coral stone'],
    isFeatured: false,
    sortOrder: 70,
    summary: 'An old coral-stone church in Bolinao town proper, with a parish history that goes back to 1609.',
    story:
      'The parish of St. James the Great in Bolinao was canonically erected in 1609, after Augustinian friars took over the mission; Augustinians had first worked in Bolinao between 1585 and 1587. ' +
      'The church is built of black coral stone, with a trefoil-arched main door and a façade of stacked columns alternating with window openings.\n\n' +
      'It has weathered a lot: an earthquake in 1788, a convent fire in 1819 and Typhoon Emong in 2009, each followed by repairs. ' +
      'A marker in front claims the site of the first Mass in the Philippines, a claim historians still debate, so read it as part of the town\'s story.',
    imageAlt: 'Coral-stone façade of St. James the Great Church in Bolinao',
    address: 'Poblacion, Bolinao, Pangasinan',
    latitude: 16.388408,
    longitude: 119.893706,
    gettingThere: 'The church faces the town plaza of Bolinao, a short walk from the municipal hall. Buses to Bolinao run from Dagupan and Alaminos.',
    openingHours: 'Open daily; Mass times vary — check with the parish office.',
    entranceFee: 'Free',
    bestTimeToVisit: 'Early morning, before the town gets busy.',
    tips: ['Dress modestly; it is an active parish.', 'Combine with the lighthouse and Enchanted Cave on the same day.'],
    image: { wikiTitle: 'Saint James the Great Parish Church (Bolinao)' },
  },
  {
    slug: 'calasiao-church',
    name: 'Calasiao Church',
    town: 'Calasiao',
    category: 'RELIGIOUS',
    tags: ['Cultural Treasure', 'Baroque'],
    isFeatured: false,
    sortOrder: 80,
    summary: 'A Baroque brick church and National Cultural Treasure, with a five-storey octagonal bell tower.',
    story:
      'The Saints Peter and Paul Parish Church in Calasiao traces its founding to 1588 and was built in stages by the Dominicans. ' +
      'It was burned in 1763, rebuilt in 1852, and restored again between 1853 and 1858 after another fire.\n\n' +
      'Its brick façade and massive carved retablo are why the National Museum and the National Commission for Culture and the Arts declared it a National Cultural Treasure on September 29, 2001. ' +
      'The 30-metre octagonal bell tower you see today is a replica: the original fell in the July 16, 1990 earthquake.',
    imageAlt: 'Brick façade and octagonal bell tower of Calasiao Church',
    address: 'Poblacion West, Calasiao, Pangasinan',
    latitude: 16.036,
    longitude: 120.2125,
    gettingThere: 'Calasiao is next to Dagupan City. Jeepneys between Dagupan and Calasiao pass the town proper, a short walk from the church.',
    openingHours: 'Open daily; Mass times vary — check with the parish office.',
    entranceFee: 'Free',
    bestTimeToVisit: 'Any morning, then try Calasiao\'s famous puto while you are in town.',
    tips: ['Look up at the carved retablo behind the altar.', 'Dress modestly; it is an active parish.'],
    image: { wikiTitle: 'Saints Peter and Paul Parish Church (Calasiao)' },
  },
  {
    slug: 'manleluag-spring',
    name: 'Manleluag Spring Protected Landscape',
    town: 'Mangatarem',
    category: 'NATURAL',
    tags: ['Nature', 'Hot spring'],
    isFeatured: false,
    sortOrder: 90,
    summary: 'Hot springs and forest trails in a protected landscape near Mount Malabobo, home to over 90 bird species.',
    story:
      'Manleluag in Barangay Malabobo, Mangatarem, has two hot springs near Mount Malabobo, an extinct volcano. ' +
      'The area was a forest reserve before becoming a national park in 1940, and in 2004 it was proclaimed a protected landscape covering about 1,935 hectares.\n\n' +
      'The Baracbac and Basican rivers run through it, and more than 90 bird species have been recorded here, including the Philippine frogmouth and the rufous hornbill. ' +
      'Footpaths let you walk between the springs and the forest.',
    imageAlt: 'Forest and spring pools at Manleluag in Mangatarem',
    address: 'Barangay Malabobo, Mangatarem, Pangasinan',
    latitude: 15.70306,
    longitude: 120.2825,
    gettingThere: 'Mangatarem is in southwestern Pangasinan; the nearest city is San Carlos. From Mangatarem town, continue to Barangay Malabobo.',
    openingHours: null,
    entranceFee: 'Entrance fees apply; check with the park office.',
    bestTimeToVisit: 'Early morning, for cooler air and more birds.',
    tips: ['Bring binoculars if you like birdwatching.', 'Stay on the marked trails; it is a protected area.'],
    image: { wikiTitle: 'Manleluag Spring Protected Landscape' },
  },
  {
    slug: 'st-vincent-ferrer-statue-bayambang',
    name: 'St. Vincent Ferrer Statue',
    town: 'Bayambang',
    category: 'RELIGIOUS',
    tags: ['Landmark', 'World record'],
    isFeatured: false,
    sortOrder: 100,
    summary: 'The world\'s tallest bamboo sculpture, 50.23 metres high, standing over a prayer park in Bayambang.',
    story:
      'Guinness World Records recognised this statue of St. Vincent Ferrer, Bayambang\'s patron saint, as the tallest bamboo sculpture in the world on April 5, 2019, the night the prayer park opened. ' +
      'It measures 50.23 metres including its base.\n\n' +
      'Inside is a steel frame; outside, 22,626 engineered bamboo panels. ' +
      'It was finished in about ten months, timed with the 400th anniversary of the parish and the 600th anniversary of the saint\'s death.',
    imageAlt: 'Giant bamboo statue of St. Vincent Ferrer in Bayambang',
    address: 'St. Vincent Ferrer Prayer Park, Bayambang, Pangasinan',
    latitude: 15.8197,
    longitude: 120.444125,
    gettingThere: 'Bayambang is in central Pangasinan. The prayer park is in town; tricycles from the town proper can take you there.',
    openingHours: null,
    entranceFee: null,
    bestTimeToVisit: 'Late afternoon, when the light hits the bamboo.',
    tips: ['Stand back across the park for the full-height photo.'],
    image: { wikiTitle: 'St. Vincent Ferrer Statue' },
  },
  {
    slug: 'enchanted-cave-bolinao',
    name: 'Enchanted Cave',
    town: 'Patar, Bolinao',
    category: 'NATURAL',
    tags: ['Nature', 'Swimming'],
    isFeatured: false,
    sortOrder: 110,
    summary: 'A small karst cave on the road to Patar with a clear freshwater pool you can swim in.',
    story:
      'Also called Bolinao Cave, the Enchanted Cave is a small karst cave in Barangay Patar with a pool of sweet water inside. ' +
      'It is privately run, with concrete paths and lighting down to the water.\n\n' +
      'Swimmers enter from the pool rim, and the number allowed in at one time is limited, so it rarely feels crowded inside.',
    imageAlt: 'Clear freshwater pool inside the Enchanted Cave in Bolinao',
    address: 'Patar Road, Barangay Patar, Bolinao, Pangasinan',
    latitude: 16.342093,
    longitude: 119.804273,
    gettingThere: 'On the road from Bolinao town to Patar Beach and the lighthouse. Tricycles from the town center can drop you at the entrance.',
    openingHours: 'Daily, daytime; confirm with the operator.',
    entranceFee: 'Entrance and swimming fees apply; ask at the gate.',
    bestTimeToVisit: 'Weekdays, when there is less of a queue to swim.',
    tips: ['Bring swimwear and a towel.', 'Steps can be slippery near the pool.'],
    image: { commonsSearch: 'Enchanted Cave Bolinao', mustInclude: 'cave', wikiTitle: 'Bolinao' },
  },
];
