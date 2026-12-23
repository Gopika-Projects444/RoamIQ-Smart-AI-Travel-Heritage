import json
from sqlalchemy.orm import Session
from app.auth import get_password_hash
from app.models import (
    Attraction,
    Category,
    Enquiry,
    Event,
    GalleryItem,
    Hotel,
    Package,
    Place,
    Restaurant,
    Review,
    SiteSetting,
    User,
)


def seed_database(db: Session) -> None:
    """Populate realistic tourism data if database is empty."""
    if not db.query(User).filter(User.username == "admin").first():
        db.add(
            User(
                username="admin",
                email="admin@tourismportal.local",
                password_hash=get_password_hash("admin123"),
                full_name="Portal Administrator",
                role="admin",
            )
        )

    if not db.query(SiteSetting).first():
        db.add(
            SiteSetting(
                site_name="RoamIQ — Smart AI Travel & Heritage",
                tagline="Explore Sacred Temples, Misty Hills, Golden Beaches & AI-Curated Journeys",
                about_text=(
                    "Welcome to the official Tourism Management Portal. Discover UNESCO heritage monuments, "
                    "serene hill stations, vibrant festivals, handpicked stays, and authentic culinary trails "
                    "powered by an intelligent AI Trip Planner."
                ),
                contact_email="concierge@tourismportal.local",
                contact_phone="+91 44 2538 4321",
                address="Tourism Complex, Wallajah Road, Chennai 600002",
                facebook_url="https://facebook.com",
                instagram_url="https://instagram.com",
            )
        )

    if db.query(Category).count() == 0:
        categories = [
            Category(
                name="Temples & Heritage",
                slug="temples-heritage",
                description="Ancient Dravidian temples, UNESCO monuments, and living architectural marvels.",
                icon="Landmark",
                image_url="https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=900&q=80",
            ),
            Category(
                name="Beaches & Coast",
                slug="beaches-coast",
                description="Sun-kissed shorelines, historic lighthouses, and serene coastal promenades.",
                icon="Waves",
                image_url="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=900&q=80",
            ),
            Category(
                name="Hill Stations",
                slug="hill-stations",
                description="Misty tea estates, botanical gardens, and cool Western Ghats retreats.",
                icon="Mountain",
                image_url="https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=900&q=80",
            ),
            Category(
                name="Museums & Culture",
                slug="museums-culture",
                description="Royal palaces, bronze galleries, and living folk traditions.",
                icon="Building2",
                image_url="https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=900&q=80",
            ),
            Category(
                name="Wildlife & Nature",
                slug="wildlife-nature",
                description="Tiger reserves, cascading waterfalls, and lush biosphere sanctuaries.",
                icon="Trees",
                image_url="https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=900&q=80",
            ),
        ]
        db.add_all(categories)
        db.flush()

        cat_map = {c.slug: c.id for c in categories}

        places = [
            Place(
                category_id=cat_map["temples-heritage"],
                name="Meenakshi Amman Temple",
                slug="meenakshi-amman-temple",
                location="Madurai",
                district="Madurai",
                description="An iconic 14-acre historic Hindu temple complex famous for its towering polychrome gopurams, thousand-pillar hall, and sacred Golden Lotus tank.",
                highlights="Thousand Pillar Hall, Golden Lotus Tank, 14 Towering Gopurams, Evening Aarti",
                timings="5:00 AM - 12:30 PM, 4:00 PM - 10:00 PM",
                entry_fee="Free (Special Darshan ₹50)",
                best_time_to_visit="October - March",
                latitude=9.9195,
                longitude=78.1193,
                image_url="https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=1000&q=80",
                is_featured=True,
                views_count=1240,
            ),
            Place(
                category_id=cat_map["beaches-coast"],
                name="Mahabalipuram Shore Temple & Beach",
                slug="mahabalipuram-shore-temple",
                location="Mahabalipuram",
                district="Chengalpattu",
                description="A UNESCO World Heritage coastal site featuring 7th-century Pallava rock-cut monuments, Pancha Rathas, and the scenic Bay of Bengal shoreline.",
                highlights="Shore Temple Sunrise, Arjuna's Penance, Krishna's Butterball, Pancha Rathas",
                timings="6:00 AM - 6:00 PM",
                entry_fee="₹40 (Indians) / ₹600 (Foreigners)",
                best_time_to_visit="November - February",
                latitude=12.6165,
                longitude=80.1993,
                image_url="https://images.unsplash.com/photo-1590050752117-238cb0fb12b1?auto=format&fit=crop&w=1000&q=80",
                is_featured=True,
                views_count=980,
            ),
            Place(
                category_id=cat_map["hill-stations"],
                name="Ooty Botanical Gardens & Nilgiri Hills",
                slug="ooty-botanical-gardens",
                location="Ooty (Udhagamandalam)",
                district="Nilgiris",
                description="Queen of Hill Stations nestled in the Nilgiris, offering sprawling terraced botanical gardens, heritage toy train rides, and misty tea plantations.",
                highlights="Nilgiri Mountain Railway, Ooty Lake, Doddabetta Peak, Tea Factory Tour",
                timings="7:00 AM - 6:30 PM",
                entry_fee="₹50",
                best_time_to_visit="March - June, September - November",
                latitude=11.4102,
                longitude=76.6950,
                image_url="https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=1000&q=80",
                is_featured=True,
                views_count=1510,
            ),
            Place(
                category_id=cat_map["temples-heritage"],
                name="Brihadeeswarar Temple (Big Temple)",
                slug="brihadeeswarar-temple-thanjavur",
                location="Thanjavur",
                district="Thanjavur",
                description="Built by Raja Raja Chola I in 1010 AD, this UNESCO Great Living Chola Temple showcases an 80-ton monolithic granite cupola and Chola frescoes.",
                highlights="216-ft Vimana, Monolithic Nandi, Chola Bronze Gallery, Maratha Palace",
                timings="6:00 AM - 12:30 PM, 4:00 PM - 8:30 PM",
                entry_fee="Free",
                best_time_to_visit="October - March",
                latitude=10.7828,
                longitude=79.1318,
                image_url="https://images.unsplash.com/photo-1621996659490-3275b4d0d951?auto=format&fit=crop&w=1000&q=80",
                is_featured=True,
                views_count=890,
            ),
            Place(
                category_id=cat_map["hill-stations"],
                name="Kodaikanal Lake & Coaker's Walk",
                slug="kodaikanal-lake",
                location="Kodaikanal",
                district="Dindigul",
                description="Known as the Princess of Hill Stations, famous for its star-shaped lake, pine forests, Bryant Park, and dramatic valley viewpoints.",
                highlights="Star-Shaped Lake Boating, Coaker's Walk, Pillar Rocks, Pine Forest",
                timings="6:00 AM - 7:00 PM",
                entry_fee="Free (Boating Extra)",
                best_time_to_visit="April - June, October - December",
                latitude=10.2381,
                longitude=77.4892,
                image_url="https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1000&q=80",
                is_featured=False,
                views_count=760,
            ),
            Place(
                category_id=cat_map["wildlife-nature"],
                name="Hogenakkal Falls & Gorge",
                slug="hogenakkal-falls",
                location="Dharmapuri",
                district="Dharmapuri",
                description="Often called the Niagara of India, where the Kaveri River plunges through dramatic carbonatite rock gorges with traditional coracle rides.",
                highlights="Coracle Boat Ride, Medicinal Oil Massage, Hanging Bridge, Fresh Fish Fry",
                timings="7:00 AM - 5:30 PM",
                entry_fee="₹20",
                best_time_to_visit="July - February",
                latitude=12.1180,
                longitude=77.7755,
                image_url="https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?auto=format&fit=crop&w=1000&q=80",
                is_featured=False,
                views_count=640,
            ),
        ]
        db.add_all(places)
        db.flush()

        db.add_all([
            Attraction(
                place_id=places[0].id,
                name="Thirumalai Nayakkar Mahal",
                location="Madurai",
                description="17th-century Indo-Saracenic palace famous for massive white pillars and evening light-and-sound show.",
                distance_from_place="1.5 km from Meenakshi Temple",
                timings="9:00 AM - 5:00 PM",
                image_url="https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=800&q=80",
            ),
            Attraction(
                place_id=places[1].id,
                name="Pancha Rathas Monolithic Temples",
                location="Mahabalipuram",
                description="Five chariot-shaped monolithic rock-cut temples carved from single pink granite boulders.",
                distance_from_place="1.2 km from Shore Temple",
                timings="6:00 AM - 6:00 PM",
                image_url="https://images.unsplash.com/photo-1590050752117-238cb0fb12b1?auto=format&fit=crop&w=800&q=80",
            ),
            Attraction(
                place_id=places[2].id,
                name="Doddabetta Peak & Telescope House",
                location="Ooty",
                description="Highest peak in the Nilgiri mountains at 2,637 meters offering panoramic mist-covered views.",
                distance_from_place="9 km from Ooty Town",
                timings="7:00 AM - 6:00 PM",
                image_url="https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=800&q=80",
            ),
        ])

        db.add_all([
            Hotel(
                place_id=places[0].id,
                name="Heritage Madurai Resort",
                location="Madurai",
                description="Luxury heritage courtyard resort designed by Geoffrey Bawa with temple-inspired architecture and pool.",
                facilities="Swimming Pool, Spa, Wi-Fi, Multi-Cuisine Dining, Airport Transfer",
                price_per_night=6500.0,
                rating=4.8,
                contact_phone="+91 452 238 5455",
                contact_email="stay@heritagemadurai.local",
                latitude=9.9391,
                longitude=78.0968,
                image_url="https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=900&q=80",
            ),
            Hotel(
                place_id=places[1].id,
                name="Radisson Blu Resort Temple Bay",
                location="Mahabalipuram",
                description="Beachfront resort overlooking the Shore Temple with infinity pool and private sea-view chalets.",
                facilities="Private Beach, Infinity Pool, Spa, Wi-Fi, Breakfast Included",
                price_per_night=8200.0,
                rating=4.7,
                contact_phone="+91 44 2744 3636",
                contact_email="bookings@templebay.local",
                latitude=12.6120,
                longitude=80.1945,
                image_url="https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=900&q=80",
            ),
            Hotel(
                place_id=places[2].id,
                name="Savoy - IHCL SeleQtions",
                location="Ooty",
                description="1829 colonial heritage hotel surrounded by manicured gardens and misty Nilgiri slopes.",
                facilities="Fireplace Cottages, Tea Lounge, Spa, Wi-Fi, Kids Play Area",
                price_per_night=7400.0,
                rating=4.6,
                contact_phone="+91 423 222 5500",
                contact_email="savoy@nilgiris.local",
                latitude=11.4160,
                longitude=76.7010,
                image_url="https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=900&q=80",
            ),
        ])

        db.add_all([
            Restaurant(
                place_id=places[0].id,
                name="Murugan Idli Shop",
                location="Madurai",
                cuisine_type="Authentic South Indian Vegetarian",
                description="Legendary Madurai eatery famous for pillowy soft idlis, 4 varieties of chutney, and Jigarthanda.",
                menu_highlights="Kushboo Idli, Podi Dosa, Ghee Pongal, Madurai Jigarthanda",
                price_range="₹150 - ₹400",
                timings="7:00 AM - 10:30 PM",
                contact_phone="+91 452 234 5678",
                latitude=9.9210,
                longitude=78.1180,
                image_url="https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=900&q=80",
            ),
            Restaurant(
                place_id=places[1].id,
                name="Moonrakers Coastal Kitchen",
                location="Mahabalipuram",
                cuisine_type="Seafood & Coastal Tamil",
                description="Lively open-air coastal restaurant serving fresh catch of the day, calamari, and wood-fired specialties.",
                menu_highlights="Grilled Red Snapper, Masala Prawns, Coconut Curry, Lime Soda",
                price_range="₹450 - ₹1,200",
                timings="11:30 AM - 11:00 PM",
                contact_phone="+91 44 2744 2211",
                latitude=12.6208,
                longitude=80.1945,
                image_url="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=900&q=80",
            ),
            Restaurant(
                place_id=places[2].id,
                name="Earl's Secret",
                location="Ooty",
                cuisine_type="Nilgiri Colonial & Continental",
                description="Charming glasshouse restaurant tucked inside King's Cliff serving wood-fired soups and Nilgiri tea.",
                menu_highlights="Roasted Tomato Basil Soup, Herb Roast, Homemade Chocolate Fudge",
                price_range="₹500 - ₹1,400",
                timings="12:00 PM - 10:00 PM",
                contact_phone="+91 423 244 2020",
                latitude=11.4180,
                longitude=76.7050,
                image_url="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=80",
            ),
        ])

        db.add_all([
            Event(
                place_id=places[1].id,
                title="Mamallapuram Indian Dance Festival",
                description="Month-long classical dance festival featuring Bharatanatyam, Kathak, Kuchipudi, and Odissi against the illuminated Shore Temple.",
                venue="Shore Temple Open Air Stage",
                location="Mahabalipuram",
                event_date="2026-12-26",
                end_date="2027-01-20",
                timings="6:00 PM - 9:00 PM",
                image_url="https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=900&q=80",
                is_featured=True,
            ),
            Event(
                place_id=places[0].id,
                title="Madurai Chithirai Thiruvizha",
                description="Grand 12-day heritage festival celebrating the celestial wedding of Goddess Meenakshi and Lord Sundareswarar.",
                venue="Meenakshi Temple & Vaigai River",
                location="Madurai",
                event_date="2027-04-14",
                end_date="2027-04-25",
                timings="All Day",
                image_url="https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?auto=format&fit=crop&w=900&q=80",
                is_featured=True,
            ),
            Event(
                place_id=places[2].id,
                title="Ooty Annual Flower Show",
                description="Spectacular floral sculptures, rare Nilgiri orchids, and horticultural exhibitions at the Government Botanical Garden.",
                venue="Government Botanical Garden",
                location="Ooty",
                event_date="2027-05-15",
                end_date="2027-05-20",
                timings="9:00 AM - 7:00 PM",
                image_url="https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=900&q=80",
                is_featured=False,
            ),
        ])

        db.add_all([
            Package(
                title="Royal Chola & Temple Heritage Trail",
                slug="royal-chola-temple-trail",
                duration_days=4,
                price=14500.0,
                description="A curated 4-day cultural journey through Chennai, Mahabalipuram, Thanjavur Big Temple, and Madurai.",
                itinerary=json.dumps([
                    "Day 1: Arrival in Chennai & Mahabalipuram Shore Temple sunset",
                    "Day 2: Drive to Thanjavur Brihadeeswarar Temple & Palace Museum",
                    "Day 3: Madurai Meenakshi Temple & Thirumalai Nayakkar Mahal",
                    "Day 4: Local culinary walk & departure",
                ]),
                inclusions="3-Star Heritage Stays, Daily Breakfast, AC Cab, Certified Heritage Guide",
                exclusions="Monument Entry Tickets, Lunches & Dinners",
                places_included="Mahabalipuram, Thanjavur, Madurai",
                image_url="https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=900&q=80",
                is_featured=True,
            ),
            Package(
                title="Nilgiri Mist & Tea Estate Escape",
                slug="nilgiri-mist-tea-escape",
                duration_days=3,
                price=11800.0,
                description="Unwind in the cool hills of Ooty & Coonoor with heritage toy train rides, tea tasting, and lake boating.",
                itinerary=json.dumps([
                    "Day 1: Coimbatore to Ooty, Botanical Gardens & Ooty Lake",
                    "Day 2: Nilgiri Toy Train to Coonoor, Sim's Park & Tea Factory",
                    "Day 3: Doddabetta Peak sunrise & return",
                ]),
                inclusions="Boutique Hill Resort, Breakfast, Toy Train Tickets, Sightseeing Cab",
                exclusions="Personal Expenses, Adventure Activities",
                places_included="Ooty, Coonoor, Doddabetta",
                image_url="https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=900&q=80",
                is_featured=True,
            ),
        ])

        db.add_all([
            GalleryItem(
                title="Shore Temple Golden Sunrise",
                media_type="photo",
                media_url="https://images.unsplash.com/photo-1590050752117-238cb0fb12b1?auto=format&fit=crop&w=900&q=80",
                entity_type="place",
                entity_id=places[1].id,
            ),
            GalleryItem(
                title="Misty Nilgiri Tea Slopes",
                media_type="photo",
                media_url="https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=900&q=80",
                entity_type="place",
                entity_id=places[2].id,
            ),
            GalleryItem(
                title="Meenakshi Gopuram Architecture",
                media_type="photo",
                media_url="https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=900&q=80",
                entity_type="place",
                entity_id=places[0].id,
            ),
        ])

        db.add_all([
            Review(
                entity_type="place",
                entity_id=places[0].id,
                author_name="Ananya Krishnan",
                author_email="ananya@example.com",
                rating=5,
                comment="Breathtaking gopurams and super peaceful morning darshan. The evening lamp lighting ceremony is unforgettable!",
                sentiment="positive",
            ),
            Review(
                entity_type="place",
                entity_id=places[1].id,
                author_name="Karthik Raja",
                author_email="karthik@example.com",
                rating=5,
                comment="Amazing sunrise view at Shore Temple. Clean beach promenade and great seafood nearby.",
                sentiment="positive",
            ),
            Review(
                entity_type="place",
                entity_id=places[2].id,
                author_name="Priya Nair",
                author_email="priya@example.com",
                rating=4,
                comment="Lovely cool weather and lush botanical gardens, though weekend traffic near the lake can be slightly crowded.",
                sentiment="positive",
            ),
        ])

        db.add_all([
            Enquiry(
                name="Vikram Sundar",
                email="vikram@example.com",
                phone="+91 98400 11223",
                subject="4-Day Family Heritage Tour",
                message="Hi, we are a family of 4 planning to visit Madurai and Thanjavur next month. Could you suggest the best package?",
                entity_type="package",
                entity_id=1,
                status="pending",
            ),
        ])

    db.commit()
