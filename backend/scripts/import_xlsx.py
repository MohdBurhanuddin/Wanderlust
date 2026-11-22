"""
Converts wanderlust_mock_data.xlsx into backend/data/mock-data.json.

Usage (from the backend folder):
    python scripts/import_xlsx.py "C:/Users/Burhan/Desktop/wanderlust_mock_data.xlsx"

What it does:
  * reads every data sheet (Users, Agents, Hotels, Flights, Packages, Reservations, Agent_Bookings)
  * fixes invalid ObjectIds (e.g. "6740u..." -> valid 24-char hex)
  * resolves inconsistent rows (package rows are linked by username, totals recomputed)
  * adds extra hotels / airports / flights so every user destination has data
"""
import json
import os
import sys
from datetime import date, datetime

import openpyxl

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "data", "mock-data.json")
DEFAULT_XLSX = os.path.join(os.path.expanduser("~"), "Desktop", "wanderlust_mock_data.xlsx")

# 5th character of the sheet ids is a letter tag (u/a/p/r/h); make it valid hex
ID_TAG = {"u": "b", "a": "a", "p": "c", "r": "d", "h": "e"}


def fix_id(raw):
    raw = str(raw).strip()
    chars = list(raw)
    if len(chars) == 24 and chars[4] in ID_TAG:
        chars[4] = ID_TAG[chars[4]]
    return "".join(chars)


def as_str(v):
    if v is None:
        return None
    if isinstance(v, (datetime, date)):
        return v.strftime("%Y-%m-%d")
    s = str(v).strip()
    return None if s in ("", "N/A", "None") else s


def as_list(v):
    s = as_str(v)
    return [x.strip() for x in s.split(",") if x.strip()] if s else []


def as_bool(v):
    return str(v).strip().lower() in ("true", "1", "yes")


def as_num(v, default=0):
    try:
        return float(v) if "." in str(v) else int(v)
    except (TypeError, ValueError):
        return default


def read_sheet(wb, name):
    """Rows are: title, subtitle, header, data...  -> list of dicts keyed by header."""
    rows = [r for r in wb[name].iter_rows(values_only=True) if any(c is not None for c in r)]
    header = [as_str(h) for h in rows[2]]
    out = []
    for r in rows[3:]:
        rec = {header[i]: r[i] for i in range(len(header)) if header[i]}
        if any(v is not None for v in rec.values()):
            out.append(rec)
    return out


# ----------------------------------------------------------------------------
# Extra data (added to cover destinations used by users but missing in sheet)
# ----------------------------------------------------------------------------
EXTRA_HOTELS = [
    # hotelId, entityId, city, country, name, type, stars, score, price, description, amenities
    ("htl_201", "27536218", "Lisbon", "Portugal", "Bairro Alto Hotel", "Hotel", 5, 4.8, 320,
     "Restored 18th-century building between Chiado and Bairro Alto with a rooftop terrace over the Tagus river.",
     "Rooftop Terrace, WiFi, Restaurant, Bar, Gym"),
    ("htl_202", "27536218", "Lisbon", "Portugal", "Lisbon Destination Hostel", "Hostel", 2, 4.6, 45,
     "Sunny hostel inside Rossio railway station with free breakfast and walking tours of the old town.",
     "WiFi, Breakfast, Shared Kitchen, Lockers"),
    ("htl_203", "27538638", "Seoul", "South Korea", "Lotte Hotel Seoul", "Hotel", 5, 4.7, 290,
     "Landmark Myeongdong tower hotel connected to department stores, steps from Namsan and Gyeongbokgung.",
     "Pool, Spa, WiFi, Restaurant, Fitness Center"),
    ("htl_204", "27538638", "Seoul", "South Korea", "L7 Hongdae", "Hotel", 4, 4.5, 140,
     "Trendy hotel in the Hongdae arts district with rooftop pool, live music and K-culture nightlife nearby.",
     "Rooftop Pool, WiFi, Bar, Cafe"),
    ("htl_205", "27538374", "Reykjavik", "Iceland", "The Reykjavik EDITION", "Hotel", 5, 4.8, 480,
     "Harbourfront luxury hotel by Harpa concert hall, a perfect base for Northern Lights and glacier tours.",
     "Spa, WiFi, Restaurant, Bar, Tour Desk"),
    ("htl_206", "27538374", "Reykjavik", "Iceland", "Kex Hostel", "Hostel", 2, 4.3, 70,
     "Converted biscuit factory with sea views, a buzzing gastropub and easy access to hot spring tours.",
     "WiFi, Bar, Restaurant, Lockers"),
    ("htl_207", "27548283", "Barcelona", "Spain", "Hotel Arts Barcelona", "Hotel", 5, 4.8, 410,
     "Beachfront skyscraper in Port Olimpic with Mediterranean views, infinity pool and Michelin dining.",
     "Pool, Spa, Beachfront, WiFi, Restaurant"),
    ("htl_208", "27548283", "Barcelona", "Spain", "Casa Gracia", "Apartment", 3, 4.5, 110,
     "Boutique stay on Passeig de Gracia near Casa Mila, with shared terrace and tapas bars around the corner.",
     "WiFi, Terrace, Kitchenette, Laundry"),
    ("htl_209", "27546111", "Singapore", "Singapore", "Marina Bay Sands", "Resort", 5, 4.7, 560,
     "Iconic integrated resort with the world-famous rooftop infinity pool overlooking Gardens by the Bay.",
     "Infinity Pool, Spa, WiFi, Casino, Shopping Mall"),
    ("htl_210", "27546111", "Singapore", "Singapore", "Hotel G Singapore", "Hotel", 4, 4.4, 160,
     "Stylish Bugis hotel close to hawker centres, Kampong Glam and the MRT for quick city exploring.",
     "WiFi, Restaurant, Gym, 24h Front Desk"),
    ("htl_211", "27542089", "Kyoto", "Japan", "The Ritz-Carlton Kyoto", "Hotel", 5, 4.9, 720,
     "Riverside luxury on the Kamogawa with traditional tea ceremony experiences and views of Higashiyama.",
     "Spa, Pool, WiFi, Restaurant, Tea Lounge"),
    ("htl_212", "27542089", "Kyoto", "Japan", "Gion Ryokan Karaku", "Ryokan", 4, 4.7, 260,
     "Modern ryokan in historic Gion offering kaiseki dinners, tatami rooms and walks to Yasaka Shrine.",
     "Onsen, Restaurant, WiFi, Yukata"),
    ("htl_213", "27539403", "Athens", "Greece", "Hotel Grande Bretagne", "Hotel", 5, 4.8, 380,
     "Historic grand hotel on Syntagma Square with a rooftop restaurant facing the Acropolis.",
     "Pool, Spa, WiFi, Rooftop Dining, Gym"),
    ("htl_214", "27539403", "Athens", "Greece", "Plaka Hotel", "Hotel", 3, 4.4, 115,
     "Family-run hotel in the old Plaka quarter with a roof garden and easy walks to ancient ruins.",
     "WiFi, Roof Garden, Breakfast, Air Conditioning"),
    ("htl_215", "27541986", "Cape Town", "South Africa", "One&Only Cape Town", "Resort", 5, 4.9, 540,
     "V&A Waterfront resort with Table Mountain views, island spa and gateway to the winelands.",
     "Pool, Spa, WiFi, Restaurant, Kids Club"),
    ("htl_216", "27541986", "Cape Town", "South Africa", "Atlantic Point Backpackers", "Hostel", 2, 4.5, 40,
     "Friendly Green Point hostel near the coastline promenade, offering safari and vineyard day trips.",
     "WiFi, Breakfast, Bar, Tour Desk"),
    ("htl_217", "27544937", "Costa Rica", "Costa Rica", "Nayara Tented Camp", "Eco Lodge", 5, 4.9, 650,
     "Luxury rainforest tents near Arenal Volcano with private hot-spring plunge pools and wildlife walks.",
     "Hot Springs, Spa, Restaurant, Yoga, Eco Tours"),
    ("htl_218", "27544937", "Costa Rica", "Costa Rica", "Selina La Fortuna", "Hostel", 2, 4.3, 55,
     "Social eco-hostel at the foot of Arenal offering zip-lining, rainforest hikes and a co-working space.",
     "WiFi, Pool, Bar, Tour Desk"),
    ("htl_219", "27536700", "Karachi", "Pakistan", "Movenpick Hotel Karachi", "Hotel", 5, 4.4, 160,
     "Business and leisure hotel near Clifton with Arabian Sea views, halal dining and outdoor pool.",
     "Pool, WiFi, Restaurant, Gym, Business Center"),
    ("htl_220", "27536700", "Karachi", "Pakistan", "Avari Towers Karachi", "Hotel", 5, 4.3, 140,
     "Tall city-centre landmark offering Japanese and Pakistani restaurants and easy access to Saddar.",
     "Pool, WiFi, Restaurant, Spa"),
    ("htl_221", "27538402", "Lahore", "Pakistan", "Pearl Continental Lahore", "Hotel", 5, 4.5, 150,
     "Classic luxury hotel on The Mall near Lahore Museum, the Walled City and Food Street.",
     "Pool, Spa, WiFi, Restaurant, Gym"),
    ("htl_222", "27538402", "Lahore", "Pakistan", "Nishat Hotel Johar Town", "Hotel", 4, 4.4, 95,
     "Modern hotel beside Emporium Mall with rooftop dining, family suites and halal breakfast.",
     "WiFi, Restaurant, Gym, Breakfast"),
    ("htl_223", "27538450", "Islamabad", "Pakistan", "Serena Hotel Islamabad", "Hotel", 5, 4.7, 210,
     "Garden hotel at the foot of the Margalla Hills with Islamic architecture and fine dining.",
     "Pool, Spa, WiFi, Restaurant, Garden"),
    ("htl_224", "27538450", "Islamabad", "Pakistan", "Hotel One Islamabad", "Hotel", 3, 4.2, 60,
     "Comfortable budget hotel in Blue Area close to Faisal Mosque, Daman-e-Koh and Centaurus Mall.",
     "WiFi, Breakfast, Parking, 24h Front Desk"),
]

# code, city, country, airport name, lat, lon
AIRPORTS = [
    ("JFK", "New York", "United States", "John F. Kennedy International", 40.64, -73.78),
    ("CDG", "Paris", "France", "Paris Charles de Gaulle", 49.01, 2.55),
    ("LHR", "London", "United Kingdom", "London Heathrow", 51.47, -0.45),
    ("HND", "Tokyo", "Japan", "Tokyo Haneda", 35.55, 139.78),
    ("MAD", "Madrid", "Spain", "Adolfo Suarez Madrid-Barajas", 40.49, -3.57),
    ("CUN", "Cancun", "Mexico", "Cancun International", 21.04, -86.87),
    ("YYZ", "Toronto", "Canada", "Toronto Pearson International", 43.68, -79.63),
    ("BER", "Berlin", "Germany", "Berlin Brandenburg", 52.36, 13.50),
    ("KHI", "Karachi", "Pakistan", "Jinnah International", 24.90, 67.16),
    ("IST", "Istanbul", "Turkey", "Istanbul Airport", 41.26, 28.74),
    ("SYD", "Sydney", "Australia", "Sydney Kingsford Smith", -33.94, 151.18),
    ("DPS", "Bali", "Indonesia", "Ngurah Rai International", -8.75, 115.17),
    ("ORD", "Chicago", "United States", "Chicago O'Hare International", 41.98, -87.90),
    ("FCO", "Rome", "Italy", "Rome Fiumicino", 41.80, 12.25),
    ("GRU", "Sao Paulo", "Brazil", "Sao Paulo Guarulhos", -23.43, -46.47),
    ("LIS", "Lisbon", "Portugal", "Lisbon Humberto Delgado", 38.77, -9.13),
    ("MLE", "Maldives", "Maldives", "Velana International", 4.19, 73.53),
    ("LAX", "Los Angeles", "United States", "Los Angeles International", 33.94, -118.41),
    ("ICN", "Seoul", "South Korea", "Incheon International", 37.46, 126.44),
    ("CAI", "Cairo", "Egypt", "Cairo International", 30.12, 31.41),
    ("DXB", "Dubai", "UAE", "Dubai International", 25.25, 55.36),
    ("MAN", "Manchester", "United Kingdom", "Manchester Airport", 53.35, -2.27),
    ("KEF", "Reykjavik", "Iceland", "Keflavik International", 63.99, -22.62),
    ("MXP", "Milan", "Italy", "Milan Malpensa", 45.63, 8.72),
    ("BCN", "Barcelona", "Spain", "Barcelona El Prat", 41.30, 2.08),
    ("BOS", "Boston", "United States", "Boston Logan International", 42.36, -71.01),
    ("LHE", "Lahore", "Pakistan", "Allama Iqbal International", 31.52, 74.40),
    ("ISB", "Islamabad", "Pakistan", "Islamabad International", 33.55, 72.83),
    ("SIN", "Singapore", "Singapore", "Singapore Changi", 1.36, 103.99),
    ("KIX", "Kyoto", "Japan", "Kansai International (Osaka/Kyoto)", 34.43, 135.24),
    ("SJO", "Costa Rica", "Costa Rica", "Juan Santamaria International", 9.99, -84.20),
    ("ARN", "Stockholm", "Sweden", "Stockholm Arlanda", 59.65, 17.92),
    ("MEX", "Mexico City", "Mexico", "Mexico City International", 19.44, -99.07),
    ("YVR", "Vancouver", "Canada", "Vancouver International", 49.19, -123.18),
    ("ATH", "Athens", "Greece", "Athens International", 37.94, 23.94),
    ("WAW", "Warsaw", "Poland", "Warsaw Chopin", 52.17, 20.97),
    ("CPT", "Cape Town", "South Africa", "Cape Town International", -33.97, 18.60),
    ("LOS", "Lagos", "Nigeria", "Murtala Muhammed International", 6.58, 3.32),
    ("JED", "Jeddah", "Saudi Arabia", "King Abdulaziz International", 21.68, 39.16),
    ("DOH", "Doha", "Qatar", "Hamad International", 25.27, 51.61),
]

# extra flights so additional user trips have a matching itinerary
EXTRA_FLIGHTS = [
    ("itn_2015", "tok_sky_9015", "LHE", "LHR", "2027-04-01", "2027-04-11", "two-way", "economy", "Pakistan International Airlines", "PK 757", "8h 45m", 0, 890),
    ("itn_2016", "tok_sky_9016", "ARN", "SJO", "2027-01-22", "2027-02-02", "two-way", "economy", "Iberia", "IB 6313", "16h 20m", 1, 1240),
    ("itn_2017", "tok_sky_9017", "MEX", "KIX", "2027-03-25", "2027-04-04", "two-way", "economy", "ANA", "NH 179", "15h 30m", 1, 1380),
    ("itn_2018", "tok_sky_9018", "YVR", "SIN", "2027-02-01", "2027-02-08", "two-way", "economy", "Singapore Airlines", "SQ 33", "15h 55m", 0, 1150),
    ("itn_2019", "tok_sky_9019", "WAW", "ATH", "2027-05-12", "2027-05-19", "two-way", "economy", "Aegean Airlines", "A3 891", "2h 50m", 0, 260),
    ("itn_2020", "tok_sky_9020", "LOS", "CPT", "2027-03-10", "2027-03-18", "two-way", "economy", "South African Airways", "SA 61", "6h 10m", 0, 640),
    ("itn_2021", "tok_sky_9021", "KHI", "DXB", "2026-12-20", "2026-12-27", "two-way", "economy", "Emirates", "EK 601", "2h 10m", 0, 330),
    ("itn_2022", "tok_sky_9022", "ISB", "JED", "2027-01-10", "2027-01-20", "two-way", "economy", "Saudia", "SV 727", "4h 40m", 0, 470),
]


def main(xlsx_path):
    wb = openpyxl.load_workbook(xlsx_path, data_only=True)

    # ---------------- Users ----------------
    users = []
    for r in read_sheet(wb, "Users"):
        users.append({
            "_id": fix_id(r["_id (ObjectId)"]),
            "username": as_str(r["username"]),
            "email": as_str(r["email"]),
            "role": "user",
            "createdAt": as_str(r.get("createdAt")),
            "userPreferences": {
                "destination": as_str(r["pref.destination"]),
                "departureLocation": as_str(r["pref.departureLocation"]),
                "startDate": as_str(r["pref.startDate"]),
                "endDate": as_str(r["pref.endDate"]),
                "budget": as_num(r["pref.budget (USD)"]),
                "interests": as_list(r["pref.interests"]),
                "foodPreferences": as_list(r["pref.foodPreferences"]),
                "travelStyle": as_str(r["pref.travelStyle"]) or "standard",
                "pace": as_num(r["pref.pace (1-5)"], 3),
                "adults": as_num(r["pref.adults"], 1),
                "kids": as_num(r["pref.kids"], 0),
            },
        })
    user_by_name = {u["username"]: u for u in users}

    # ---------------- Agents ----------------
    agents = []
    for r in read_sheet(wb, "Agents"):
        bio = as_str(r["bio (50-300 chars)"]) or ""
        if len(bio) < 50:
            bio = (bio + " Experienced Wanderlust travel agent ready to plan your next trip.")[:300]
        agents.append({
            "_id": fix_id(r["_id (ObjectId)"]),
            "username": as_str(r["username"]),
            "email": as_str(r["email"]),
            "role": "agent",
            "phone": as_str(r["phone"]),
            "experienceYears": as_num(r["experienceYears"]),
            "languagesSpoken": as_list(r["languagesSpoken"]),
            "specialties": as_list(r["specialties"]),
            "bio": bio[:300],
            "price": {
                "amount": as_num(r["price.amount"]),
                "currency": as_str(r["price.currency"]) or "USD",
                "description": as_str(r["price.description"]) or "per day",
            },
            "location": {
                "country": as_str(r["location.country"]),
                "state": as_str(r["location.state"]) or "",
                "city": as_str(r["location.city"]),
            },
            "rating": as_num(r["rating"]),
            "reviewCount": as_num(r["reviewCount"]),
            "availability": as_bool(r["availability"]),
            "createdAt": as_str(r.get("createdAt")),
        })
    agent_by_name = {a["username"]: a for a in agents}

    # ---------------- Hotels ----------------
    hotels = []
    for r in read_sheet(wb, "Hotels"):
        hotels.append({
            "hotelId": as_str(r["hotelId"]),
            "id": as_str(r["id (Encoded Skyscanner ID)"]),
            "entityId": as_str(r["entityId (City)"]),
            "city": as_str(r["city"]),
            "country": as_str(r["country"]),
            "name": as_str(r["name"]),
            "propertyType": as_str(r["propertyType"]),
            "starRating": as_num(r["starRating"]),
            "reviewScore": as_num(r["reviewScore"]),
            "lowestPrice": as_num(r["lowestPrice (USD)"]),
            "currency": as_str(r["currency"]) or "USD",
            "description": as_str(r["description"]),
            "amenities": as_list(r["amenities"]),
            "source": "xlsx",
        })
    for (hid, ent, city, country, name, ptype, stars, score, price, desc, amen) in EXTRA_HOTELS:
        hotels.append({
            "hotelId": hid, "id": f"enc_{hid}_{ent}", "entityId": ent, "city": city,
            "country": country, "name": name, "propertyType": ptype, "starRating": stars,
            "reviewScore": score, "lowestPrice": price, "currency": "USD", "description": desc,
            "amenities": [a.strip() for a in amen.split(",")], "source": "added",
        })
    hotel_by_hid = {h["hotelId"]: h for h in hotels}

    # ---------------- Flights ----------------
    flights = []
    for r in read_sheet(wb, "Flights"):
        flights.append({
            "itineraryId": as_str(r["itineraryId"]), "token": as_str(r["token"]),
            "fromSkyId": as_str(r["fromSkyId"]), "toSkyId": as_str(r["toSkyId"]),
            "departDate": as_str(r["departDate"]), "returnDate": as_str(r["returnDate"]),
            "tripType": as_str(r["tripType"]), "cabinClass": as_str(r["cabinClass"]),
            "airline": as_str(r["airline"]), "flightNumber": as_str(r["flightNumber"]),
            "duration": as_str(r["duration"]), "stops": as_num(r["stops"]),
            "price": as_num(r["price (USD)"]), "currency": as_str(r["currency"]) or "USD",
            "source": "xlsx",
        })
    for (iid, tok, frm, to, dep, ret, ttype, cabin, airline, num, dur, stops, price) in EXTRA_FLIGHTS:
        flights.append({
            "itineraryId": iid, "token": tok, "fromSkyId": frm, "toSkyId": to,
            "departDate": dep, "returnDate": ret, "tripType": ttype, "cabinClass": cabin,
            "airline": airline, "flightNumber": num, "duration": dur, "stops": stops,
            "price": price, "currency": "USD", "source": "added",
        })
    flight_by_id = {f["itineraryId"]: f for f in flights}

    # ---------------- Packages (linked by username; totals recomputed) ----------------
    for r in read_sheet(wb, "Packages"):
        user = user_by_name.get(as_str(r["username"]))
        hotel = hotel_by_hid.get(as_str(r["hotelId"]))
        flight = flight_by_id.get(as_str(r["itineraryId"]))
        if not (user and hotel and flight):
            continue
        nights = as_num(r["nights"], 1)
        total = hotel["lowestPrice"] * nights + flight["price"]
        user.setdefault("packages", []).append({
            "hotelId": hotel["hotelId"], "id": hotel["id"],
            "itineraryId": flight["itineraryId"], "token": flight["token"],
            "totalCost": total, "createdAt": as_str(r.get("createdAt")),
        })
        prefs = user.setdefault("hotelPreferences", [])
        if not any(p["hotelId"] == hotel["hotelId"] for p in prefs):
            prefs.append({"hotelId": hotel["hotelId"], "id": hotel["id"]})
        fprefs = user.setdefault("flightPreferences", [])
        if not any(p["itineraryId"] == flight["itineraryId"] for p in fprefs):
            fprefs.append({"token": flight["token"], "itineraryId": flight["itineraryId"], "price": flight["price"]})

    # ---------------- Reservations / bookmarks ----------------
    for r in read_sheet(wb, "Reservations"):
        user = user_by_name.get(as_str(r["username"]))
        if not user:
            continue
        rtype = as_str(r["type (hotel|flight)"])
        item = as_str(r["itemId (hotelId|itineraryId)"])
        if rtype == "hotel" and item in hotel_by_hid:
            item = hotel_by_hid[item]["id"]  # the UI bookmarks hotels by their encoded id
        user.setdefault("reservations", []).append({
            "type": rtype, "itemId": item, "date": as_str(r["date"]),
            "isBookmarked": as_bool(r["isBookmarked"]), "isBooked": as_bool(r["isBooked"]),
        })

    # ---------------- Agent hire workflow ----------------
    for r in read_sheet(wb, "Agent_Bookings"):
        user = user_by_name.get(as_str(r["user.username"]))
        agent = agent_by_name.get(as_str(r["agent.username"]))
        if not (user and agent):
            continue
        status = as_str(r["status"])
        start, end = as_str(r["startDate"]), as_str(r["endDate"])
        when = as_str(r["createdAt / actionDate"])
        ur = user.setdefault("userReservation", {"userHiredAgents": [], "userHireRequests": [], "userCancelledRequest": []})
        ar = agent.setdefault("agentReservation", {"agentHireRequests": [], "agentHiredUsers": [], "agentCancelledRequest": []})
        if status == "active":
            ur["userHiredAgents"].append({"agentId": agent["_id"], "startDate": start, "endDate": end, "status": "active", "hiredAt": when})
            ar["agentHiredUsers"].append({"userId": user["_id"], "startDate": start, "endDate": end, "status": "active", "hiredAt": when})
        elif status == "pending":
            ur["userHireRequests"].append({"agentId": agent["_id"], "startDate": start, "endDate": end, "status": "pending"})
            ar["agentHireRequests"].append({"userId": user["_id"], "startDate": start, "endDate": end, "status": "pending"})
        else:  # rejected / cancelled -> schema only allows "rejected" in cancelled lists
            ur["userCancelledRequest"].append({"agentId": agent["_id"], "startDate": start, "endDate": end, "cancelledAt": when, "status": "rejected"})
            ar["agentCancelledRequest"].append({"userId": user["_id"], "startDate": start, "endDate": end, "cancelledAt": when, "status": "rejected"})

    airports = [
        {"skyId": c, "city": city, "country": country, "name": name, "lat": lat, "lon": lon}
        for (c, city, country, name, lat, lon) in AIRPORTS
    ]

    data = {
        "generatedFrom": os.path.basename(xlsx_path),
        "generatedAt": datetime.now().strftime("%Y-%m-%d %H:%M"),
        "users": users,
        "agents": agents,
        "hotels": hotels,
        "flights": flights,
        "airports": airports,
    }
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w", encoding="utf-8") as fh:
        json.dump(data, fh, indent=2, ensure_ascii=False)
    print(f"Wrote {os.path.normpath(OUT)}")
    print(f"  users={len(users)} agents={len(agents)} hotels={len(hotels)} flights={len(flights)} airports={len(airports)}")


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else DEFAULT_XLSX)
