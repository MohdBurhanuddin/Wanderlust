// ============================================================================
// Local travel catalog (replaces the external Skyscanner RapidAPI)
//
// Data comes from data/mock-data.json, which is generated from
// wanderlust_mock_data.xlsx by scripts/import_xlsx.py.
// Every function returns data in the same shape the old Skyscanner API
// returned, so the frontend works without any UI changes.
// Cities / routes that are not in the dataset get deterministic generated
// data (same input -> same output), so searches never come back empty.
// ============================================================================
import { readFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA = JSON.parse(
  readFileSync(join(__dirname, "mock-data.json"), "utf-8")
);

export const users = DATA.users;
export const agents = DATA.agents;
const HOTELS = DATA.hotels;
const FLIGHTS = DATA.flights;
const AIRPORTS = DATA.airports;

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
const hash = (str) => {
  let h = 2166136261;
  for (const c of String(str)) {
    h ^= c.charCodeAt(0);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};

// Small seeded random generator so generated data is stable
const seeded = (seed) => {
  let a = hash(seed);
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const norm = (s) => String(s || "").trim().toLowerCase();
const slug = (s) => norm(s).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const titleCase = (s) =>
  String(s || "")
    .split(/[\s-]+/)
    .filter(Boolean)
    .map((w) => w[0].toUpperCase() + w.slice(1).toLowerCase())
    .join(" ");

const HOTEL_IMAGES = [
  "1566073771259-6a8506099945",
  "1551882547-ff40c63fe5fa",
  "1542314831-068cd1dbfeeb",
  "1520250497591-112f2f40a3f4",
  "1571896349842-33c89424de2d",
  "1582719478250-c89cae4dc85b",
  "1584132967334-10e028bd69f7",
  "1611892440504-42a792e24d32",
  "1590490360182-c33d57733427",
  "1618773928121-c32242e63f39",
  "1631049307264-da0ec9d70304",
  "1596394516093-501ba68a0ba6",
  "1564501049412-61c2a3083791",
  "1445019980597-93fa8acb246c",
  "1578683010236-d716f9a3f461",
  "1455587734955-081b22074882",
].map((id) => `https://images.unsplash.com/photo-${id}?w=1200&q=80`);

const imagesFor = (key, count = 7) => {
  const start = hash(key) % HOTEL_IMAGES.length;
  return Array.from(
    { length: count },
    (_, i) => HOTEL_IMAGES[(start + i * 3) % HOTEL_IMAGES.length]
  );
};

const scoreDesc = (score) =>
  score >= 4.7
    ? "Exceptional"
    : score >= 4.4
    ? "Excellent"
    : score >= 4
    ? "Very good"
    : "Good";

// ---------------------------------------------------------------------------
// Cities
// ---------------------------------------------------------------------------
const CITIES = (() => {
  const map = new Map();
  for (const h of HOTELS) {
    if (!map.has(norm(h.city)))
      map.set(norm(h.city), {
        city: h.city,
        country: h.country,
        entityId: h.entityId,
      });
  }
  for (const a of AIRPORTS) {
    if (!map.has(norm(a.city)))
      map.set(norm(a.city), {
        city: a.city,
        country: a.country,
        entityId: `gen_${slug(a.city)}`,
      });
  }
  return [...map.values()];
})();

const cityByEntityId = (entityId) => {
  const id = String(entityId || "");
  const known = CITIES.find((c) => c.entityId === id);
  if (known) return known;
  if (id.startsWith("gen_")) {
    const name = titleCase(id.slice(4).replace(/-/g, " "));
    return CITIES.find((c) => norm(c.city) === norm(name)) || {
      city: name,
      country: "",
      entityId: id,
    };
  }
  return null;
};

// ---------------------------------------------------------------------------
// Hotels
// ---------------------------------------------------------------------------
const GEN_HOTEL_TEMPLATES = [
  ["Grand Hotel", "Hotel", 5, 4.7, 260, "Pool, Spa, WiFi, Restaurant, Gym"],
  ["Central Inn", "Hotel", 4, 4.4, 140, "WiFi, Restaurant, Breakfast, Bar"],
  ["Boutique Suites", "Apartment", 4, 4.5, 175, "WiFi, Kitchenette, Laundry, Terrace"],
  ["Budget Stay", "Hostel", 2, 4.1, 45, "WiFi, Lockers, Shared Kitchen"],
];

const generatedHotels = (cityInfo) => {
  const citySlug = slug(cityInfo.city);
  return GEN_HOTEL_TEMPLATES.map(([suffix, type, stars, score, price, amen], i) => {
    const rnd = seeded(`${citySlug}-${i}`);
    return {
      hotelId: `gen_${citySlug}_${i + 1}`,
      id: `gen_${citySlug}_${i + 1}`,
      entityId: cityInfo.entityId,
      city: cityInfo.city,
      country: cityInfo.country,
      name: `${cityInfo.city} ${suffix}`,
      propertyType: type,
      starRating: stars,
      reviewScore: Math.round((score - 0.2 + rnd() * 0.3) * 10) / 10,
      lowestPrice: Math.round(price * (0.85 + rnd() * 0.3)),
      currency: "USD",
      description: `A well-rated ${type.toLowerCase()} in ${cityInfo.city}, close to the main sights, restaurants and public transport.`,
      amenities: amen.split(", "),
      source: "generated",
    };
  });
};

const hotelsForCity = (cityInfo) => {
  if (!cityInfo) return [];
  const found = HOTELS.filter((h) => norm(h.city) === norm(cityInfo.city));
  return found.length ? found : generatedHotels(cityInfo);
};

const findHotel = (id) => {
  const known = HOTELS.find((h) => h.id === id || h.hotelId === id);
  if (known) return known;
  const m = /^gen_(.+)_(\d+)$/.exec(String(id || ""));
  if (!m) return null;
  const cityInfo = cityByEntityId(`gen_${m[1]}`);
  return generatedHotels(cityInfo).find((h) => h.id === id) || null;
};

const distanceText = (h) =>
  `${((hash(h.id) % 45) / 10 + 0.3).toFixed(1)} km from city centre`;

const hasFood = (h) =>
  h.amenities.some((a) => /restaurant|breakfast|dining|all-inclusive|cafe/i.test(a));

// Shape of one hotel in the search result list (Skyscanner "hotelCards")
export const toHotelCard = (h) => ({
  id: h.id,
  hotelId: h.hotelId,
  name: h.name,
  stars: h.starRating,
  city: h.city,
  country: h.country,
  propertyType: h.propertyType,
  images: imagesFor(h.id, 4),
  distance: distanceText(h),
  food: hasFood(h) ? "Breakfast available" : null,
  lowestPrice: {
    rawPrice: h.lowestPrice,
    price: `$${h.lowestPrice}`,
    currency: h.currency,
  },
  reviewsSummary: {
    score: h.reviewScore,
    scoreDesc: scoreDesc(h.reviewScore),
    total: 50 + (hash(h.id) % 900),
  },
});

export const hotelAutocomplete = (query) => {
  const q = norm(query);
  if (!q) return [];
  const matches = CITIES.filter(
    (c) => norm(c.city).includes(q) || norm(c.country).includes(q)
  );
  const list = matches.length
    ? matches
    : [{ city: titleCase(query), country: "", entityId: `gen_${slug(query)}` }];
  return list.slice(0, 8).map((c) => ({
    entityName: c.city,
    entityId: c.entityId,
    hierarchy: c.country ? `${c.city}, ${c.country}` : c.city,
    class: "City",
    entityType: "city",
  }));
};

export const searchHotels = ({ entityId, min, max, page = 1, perPage = 6 }) => {
  const cityInfo = cityByEntityId(entityId);
  const all = hotelsForCity(cityInfo)
    .filter((h) => h.lowestPrice >= min && h.lowestPrice <= max)
    .sort((a, b) => b.reviewScore - a.reviewScore);
  const p = Math.max(1, parseInt(page) || 1);
  return all.slice((p - 1) * perPage, p * perPage).map(toHotelCard);
};

export const hotelDetail = (id) => {
  const h = findHotel(id);
  if (!h) return null;
  const policies = [
    {
      icon: "checkin",
      title: "Check-in / Check-out",
      values: [{ content: "Check-in from 14:00, check-out until 12:00" }],
    },
  ];
  if (hasFood(h)) {
    policies.push({
      icon: "food",
      title: "Food & drink",
      values: [{ content: "Breakfast available" }, { content: "On-site restaurant" }],
    });
  }
  return {
    general: { name: h.name, stars: h.starRating, propertyType: h.propertyType },
    location: { address: `${h.city}${h.country ? ", " + h.country : ""}` },
    distance: distanceText(h),
    gallery: { images: imagesFor(h.id, 7).map((src) => ({ gallery: src, dynamic: src })) },
    goodToKnow: {
      description: { content: h.description },
      policies: { content: policies },
    },
    amenities: {
      content: [{ description: h.amenities.join(", ") }],
      contentV2: [
        { id: "Popular facilities", items: h.amenities.map((a) => ({ id: a })) },
        { id: "Property type", items: [{ id: h.propertyType }] },
        { id: "Star rating", items: [{ id: `${h.starRating} stars` }] },
      ],
    },
    reviews: {
      rating: (h.reviewScore * 2).toFixed(1),
      ratingDescription: scoreDesc(h.reviewScore),
      numberOfReviews: 50 + (hash(h.id) % 900),
    },
    price: { rawPrice: h.lowestPrice, currency: h.currency },
  };
};

export const featuredHotels = (cityName, limit = 4) => {
  const q = norm(cityName);
  let list =
    q && q !== "unknown location"
      ? HOTELS.filter((h) => norm(h.city) === q || norm(h.city).startsWith(q))
      : [];
  if (!list.length) list = [...HOTELS].sort((a, b) => b.reviewScore - a.reviewScore);
  return list.slice(0, limit).map(toHotelCard);
};

export const countByCity = (cities) =>
  cities.map((c) => HOTELS.filter((h) => norm(h.city) === norm(c)).length);

export const allHotels = () => HOTELS;
export const findHotelById = findHotel;

// ---------------------------------------------------------------------------
// Airports & flights
// ---------------------------------------------------------------------------
const AIRLINES = [
  "Emirates", "Qatar Airways", "Turkish Airlines", "Lufthansa", "British Airways",
  "Air France", "Singapore Airlines", "Etihad Airways", "KLM", "Pakistan International Airlines",
];
const HUBS = ["DXB", "DOH", "IST", "FRA", "AMS", "SIN"];

const airportByCode = (code) => {
  const c = String(code || "").toUpperCase();
  return (
    AIRPORTS.find((a) => a.skyId === c) || {
      skyId: c || "XXX",
      city: c || "Unknown",
      country: "",
      name: `${c || "Unknown"} Airport`,
      lat: null,
      lon: null,
    }
  );
};

// Local SVG logo (no external image hosting needed)
const logoFor = (airline) => {
  const initials = airline.split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
  const hue = hash(airline) % 360;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64" height="64" rx="12" fill="hsl(${hue},60%,40%)"/><text x="32" y="41" font-family="Arial" font-size="24" font-weight="bold" fill="#fff" text-anchor="middle">${initials}</text></svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
};

const distanceKm = (a, b) => {
  if (a.lat == null || b.lat == null) return 2500 + (hash(a.skyId + b.skyId) % 5000);
  const R = 6371;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lon - a.lon);
  const x =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
};

const parseDuration = (text) => {
  const m = /(\d+)\s*h\s*(\d+)?/i.exec(text || "");
  return m ? parseInt(m[1]) * 60 + parseInt(m[2] || 0) : null;
};

const CABIN_FACTOR = { economy: 1, premium_economy: 1.6, business: 2.8, first: 4.5 };

const isoAt = (dateStr, minutesFromMidnight) => {
  const d = new Date(`${dateStr}T00:00:00`);
  d.setMinutes(d.getMinutes() + minutesFromMidnight);
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:00`;
};

const buildLeg = ({ from, to, date, depMinutes, duration, stops, airline, flightNumber, seed }) => {
  const origin = airportByCode(from);
  const dest = airportByCode(to);
  const segments = [];
  let prev = origin;
  for (let i = 0; i < stops; i++) {
    const hub = airportByCode(HUBS[(hash(seed) + i) % HUBS.length]);
    segments.push({ origin: { displayCode: prev.skyId, name: prev.name }, destination: { displayCode: hub.skyId, name: hub.name }, flightNumber });
    prev = hub;
  }
  segments.push({ origin: { displayCode: prev.skyId, name: prev.name }, destination: { displayCode: dest.skyId, name: dest.name }, flightNumber });
  return {
    id: `${from}-${to}-${date}`,
    origin: { id: origin.skyId, displayCode: origin.skyId, name: origin.name, city: origin.city, country: origin.country },
    destination: { id: dest.skyId, displayCode: dest.skyId, name: dest.name, city: dest.city, country: dest.country },
    departure: isoAt(date, depMinutes),
    arrival: isoAt(date, depMinutes + duration),
    durationInMinutes: duration,
    stopCount: stops,
    carriers: { marketing: [{ id: slug(airline), name: airline, logoUrl: logoFor(airline) }] },
    segments,
  };
};

// Build a full itinerary object. `spec` describes one flight.
const buildItinerary = (spec) => {
  const legs = [
    buildLeg({ ...spec, from: spec.from, to: spec.to, date: spec.departDate }),
  ];
  if (spec.returnDate) {
    legs.push(
      buildLeg({
        ...spec,
        from: spec.to,
        to: spec.from,
        date: spec.returnDate,
        depMinutes: (spec.depMinutes + 7 * 60) % (22 * 60),
        seed: spec.seed + "-r",
      })
    );
  }
  return {
    id: spec.id,
    price: { raw: spec.price, formatted: `$${spec.price.toLocaleString("en-US")}` },
    legs,
    cabinClass: spec.cabinClass,
    flightNumber: spec.flightNumber,
    isSelfTransfer: false,
    tags: [],
  };
};

// Encode generated itineraries in the id so details can be rebuilt later
const genId = (from, to, departDate, returnDate, cabin, n) =>
  ["gen", from, to, departDate.replace(/-/g, ""), (returnDate || "").replace(/-/g, "") || "x", cabin, n].join("~");

const generatedSpec = (from, to, departDate, returnDate, cabin, n) => {
  const seed = `${from}-${to}-${departDate}-${n}`;
  const rnd = seeded(seed);
  const km = distanceKm(airportByCode(from), airportByCode(to));
  const stops = km > 6000 ? (n === 0 ? 0 : 1) : n === 3 ? 1 : 0;
  const airline = AIRLINES[(hash(seed) + n) % AIRLINES.length];
  const duration = Math.round(km / 13.5 + 35 + stops * (80 + rnd() * 90));
  const base = 60 + km * 0.085 * (returnDate ? 1.8 : 1);
  const price = Math.round(base * (0.8 + rnd() * 0.5) * (CABIN_FACTOR[cabin] || 1) * (stops ? 0.85 : 1));
  return {
    id: genId(from, to, departDate, returnDate, cabin, n),
    seed,
    from,
    to,
    departDate,
    returnDate,
    cabinClass: cabin,
    airline,
    flightNumber: `${airline.split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase()} ${100 + (hash(seed) % 899)}`,
    depMinutes: 6 * 60 + Math.floor(rnd() * 15) * 60 + (n * 25) % 60,
    duration,
    stops,
    price,
  };
};

const datasetSpec = (f, departDate, returnDate) => ({
  id: f.itineraryId,
  seed: f.itineraryId,
  token: f.token,
  from: f.fromSkyId,
  to: f.toSkyId,
  departDate: departDate || f.departDate,
  returnDate: returnDate === undefined ? f.returnDate : returnDate,
  cabinClass: f.cabinClass || "economy",
  airline: f.airline,
  flightNumber: f.flightNumber,
  depMinutes: 7 * 60 + (hash(f.itineraryId) % 12) * 60,
  duration:
    parseDuration(f.duration) ||
    Math.round(distanceKm(airportByCode(f.fromSkyId), airportByCode(f.toSkyId)) / 13.5 + 35),
  stops: f.stops || 0,
  price: f.price,
});

export const flightAutocomplete = (query) => {
  const q = norm(query);
  if (!q) return [];
  const matches = AIRPORTS.filter(
    (a) =>
      norm(a.skyId) === q ||
      norm(a.city).includes(q) ||
      norm(a.name).includes(q) ||
      norm(a.country).includes(q)
  );
  return matches.slice(0, 8).map((a) => ({
    presentation: {
      id: a.skyId,
      title: `${a.city} (${a.skyId})`,
      suggestionTitle: `${a.name} (${a.skyId})`,
      subtitle: a.country,
      skyId: a.skyId,
    },
    navigation: {
      entityId: a.skyId,
      entityType: "AIRPORT",
      localizedName: a.name,
      relevantFlightParams: { skyId: a.skyId, entityId: a.skyId, flightPlaceType: "AIRPORT" },
    },
  }));
};

export const searchFlights = ({ from, to, departDate, returnDate, cabinClass = "economy" }) => {
  from = String(from || "").toUpperCase();
  to = String(to || "").toUpperCase();
  const cabin = String(cabinClass || "economy").toLowerCase().replace(/\s+/g, "_");
  const ret = returnDate || null;

  // Flights from the spreadsheet for this route (moved to the requested dates)
  const fromDataset = FLIGHTS.filter((f) => f.fromSkyId === from && f.toSkyId === to).map((f) =>
    buildItinerary(datasetSpec(f, departDate, ret))
  );
  // Plus generated alternatives so there is always a choice of flights
  const generated = [0, 1, 2, 3].map((n) =>
    buildItinerary(generatedSpec(from, to, departDate, ret, cabin, n))
  );
  const itineraries = [...fromDataset, ...generated].sort((a, b) => a.price.raw - b.price.raw);
  return {
    status: true,
    data: {
      context: { status: "complete", totalResults: itineraries.length },
      token: `local_${from}_${to}_${String(departDate).replace(/-/g, "")}`,
      itineraries,
    },
  };
};

const BOOKING_AGENTS = [
  ["Wanderlust Travel", 4.8, 1520],
  ["SkyDeals", 4.5, 874],
  ["FlyCheap", 4.1, 2310],
  ["GlobeTrotter Tickets", 4.6, 645],
  ["Airline direct", 4.7, 3980],
];

const pricingOptionsFor = (itinerary) => {
  const rnd = seeded(itinerary.id + "-pricing");
  const carrier = itinerary.legs[0].carriers.marketing[0].name;
  return BOOKING_AGENTS.map(([name, rating, count], i) => {
    const price = Math.round(itinerary.price.raw * (1 + (i === 0 ? 0 : rnd() * 0.18)));
    const agentName = name === "Airline direct" ? carrier : name;
    const leg = itinerary.legs[0];
    return {
      price: { amount: price * 100, currency: "USD" }, // amount in cents (UI divides by 100)
      pricingItems: [
        {
          agent: { name: agentName, rating: { value: rating, count } },
          uri: `https://www.google.com/travel/flights?q=${encodeURIComponent(
            `Flights from ${leg.origin.displayCode} to ${leg.destination.displayCode} on ${leg.departure.slice(0, 10)}`
          )}`,
        },
      ],
    };
  });
};

const toDetailLeg = (leg) => {
  const parts = (iso) => {
    const d = new Date(iso);
    return { year: d.getFullYear(), month: d.getMonth() + 1, day: d.getDate(), hour: d.getHours(), minute: d.getMinutes() };
  };
  return {
    id: leg.id,
    origin: { id: leg.origin.displayCode, name: leg.origin.city, displayCode: leg.origin.displayCode, airport: { name: leg.origin.name } },
    destination: { id: leg.destination.displayCode, name: leg.destination.city, displayCode: leg.destination.displayCode, airport: { name: leg.destination.name } },
    departure: parts(leg.departure),
    arrival: parts(leg.arrival),
    durationMinutes: leg.durationInMinutes,
    stopCount: leg.stopCount,
    segments: leg.segments,
  };
};

const rebuildItinerary = (id) => {
  const ds = FLIGHTS.find((f) => f.itineraryId === id);
  if (ds) return buildItinerary(datasetSpec(ds));
  const parts = String(id || "").split("~");
  if (parts[0] !== "gen" || parts.length !== 7) return null;
  const [, from, to, dep, ret, cabin, n] = parts;
  const toDate = (s) => `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}`;
  return buildItinerary(
    generatedSpec(from, to, toDate(dep), ret === "x" ? null : toDate(ret), cabin, parseInt(n))
  );
};

export const flightDetail = (id) => {
  const itinerary = rebuildItinerary(id);
  if (!itinerary) return null;
  return {
    status: true,
    data: {
      itinerary: {
        id: itinerary.id,
        legs: itinerary.legs.map(toDetailLeg),
        pricingOptions: pricingOptionsFor(itinerary),
      },
    },
  };
};

export const findFlightById = (id) => rebuildItinerary(id);

// Simple route lookup by city name / airport code (used by best-flights)
export const resolveAirport = (query) => {
  const q = norm(query);
  return (
    AIRPORTS.find((a) => norm(a.skyId) === q) ||
    AIRPORTS.find((a) => norm(a.city) === q) ||
    AIRPORTS.find((a) => norm(a.city).includes(q) || norm(a.name).includes(q)) ||
    null
  );
};
