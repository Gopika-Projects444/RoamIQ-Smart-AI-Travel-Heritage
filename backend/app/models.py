from datetime import datetime
from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    String,
    Text,
)
from sqlalchemy.orm import relationship
from app.database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(100), unique=True, nullable=False, index=True)
    email = Column(String(150), unique=True, nullable=False, index=True)
    phone = Column(String(30), unique=True, nullable=True, index=True)
    password_hash = Column(String(255), nullable=False)
    full_name = Column(String(150), default="Admin User")
    role = Column(String(50), default="tourist")  # admin | tourist
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    bookings = relationship("Booking", back_populates="user", cascade="all, delete-orphan")


class Category(Base):
    __tablename__ = "categories"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(120), unique=True, nullable=False)
    slug = Column(String(140), unique=True, nullable=False, index=True)
    description = Column(Text, default="")
    icon = Column(String(80), default="MapPin")
    image_url = Column(String(500), default="")
    created_at = Column(DateTime, default=datetime.utcnow)

    places = relationship("Place", back_populates="category", cascade="all, delete-orphan")


class Place(Base):
    __tablename__ = "places"

    id = Column(Integer, primary_key=True, index=True)
    category_id = Column(Integer, ForeignKey("categories.id", ondelete="SET NULL"), nullable=True)
    name = Column(String(200), nullable=False, index=True)
    slug = Column(String(220), unique=True, nullable=False, index=True)
    location = Column(String(200), nullable=False)
    district = Column(String(120), default="")
    description = Column(Text, default="")
    highlights = Column(Text, default="")
    timings = Column(String(150), default="6:00 AM - 8:00 PM")
    entry_fee = Column(String(100), default="Free")
    best_time_to_visit = Column(String(150), default="October - March")
    latitude = Column(Float, default=11.0168)
    longitude = Column(Float, default=76.9558)
    image_url = Column(String(500), default="")
    is_featured = Column(Boolean, default=False)
    views_count = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)

    category = relationship("Category", back_populates="places")
    attractions = relationship("Attraction", back_populates="place")
    hotels = relationship("Hotel", back_populates="place")
    restaurants = relationship("Restaurant", back_populates="place")
    events = relationship("Event", back_populates="place")


class Attraction(Base):
    __tablename__ = "attractions"

    id = Column(Integer, primary_key=True, index=True)
    place_id = Column(Integer, ForeignKey("places.id", ondelete="SET NULL"), nullable=True)
    name = Column(String(200), nullable=False)
    location = Column(String(200), default="")
    description = Column(Text, default="")
    distance_from_place = Column(String(80), default="")
    timings = Column(String(120), default="9:00 AM - 6:00 PM")
    image_url = Column(String(500), default="")
    created_at = Column(DateTime, default=datetime.utcnow)

    place = relationship("Place", back_populates="attractions")


class Hotel(Base):
    __tablename__ = "hotels"

    id = Column(Integer, primary_key=True, index=True)
    place_id = Column(Integer, ForeignKey("places.id", ondelete="SET NULL"), nullable=True)
    name = Column(String(200), nullable=False)
    location = Column(String(200), nullable=False)
    description = Column(Text, default="")
    facilities = Column(Text, default="Wi-Fi, Parking, Breakfast, AC")
    price_per_night = Column(Float, default=2500.0)
    rating = Column(Float, default=4.5)
    contact_phone = Column(String(50), default="")
    contact_email = Column(String(150), default="")
    website = Column(String(300), default="")
    latitude = Column(Float, default=11.0168)
    longitude = Column(Float, default=76.9558)
    image_url = Column(String(500), default="")
    created_at = Column(DateTime, default=datetime.utcnow)

    place = relationship("Place", back_populates="hotels")


class Restaurant(Base):
    __tablename__ = "restaurants"

    id = Column(Integer, primary_key=True, index=True)
    place_id = Column(Integer, ForeignKey("places.id", ondelete="SET NULL"), nullable=True)
    name = Column(String(200), nullable=False)
    location = Column(String(200), nullable=False)
    cuisine_type = Column(String(150), default="South Indian, Multi-Cuisine")
    description = Column(Text, default="")
    menu_highlights = Column(Text, default="")
    price_range = Column(String(80), default="₹300 - ₹800")
    timings = Column(String(120), default="7:30 AM - 10:30 PM")
    contact_phone = Column(String(50), default="")
    latitude = Column(Float, default=11.0168)
    longitude = Column(Float, default=76.9558)
    image_url = Column(String(500), default="")
    created_at = Column(DateTime, default=datetime.utcnow)

    place = relationship("Place", back_populates="restaurants")


class Event(Base):
    __tablename__ = "events"

    id = Column(Integer, primary_key=True, index=True)
    place_id = Column(Integer, ForeignKey("places.id", ondelete="SET NULL"), nullable=True)
    title = Column(String(200), nullable=False)
    description = Column(Text, default="")
    venue = Column(String(200), nullable=False)
    location = Column(String(200), default="")
    event_date = Column(String(50), nullable=False)
    end_date = Column(String(50), default="")
    timings = Column(String(120), default="6:00 PM - 9:30 PM")
    image_url = Column(String(500), default="")
    is_featured = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    place = relationship("Place", back_populates="events")


class Package(Base):
    __tablename__ = "packages"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(200), nullable=False)
    slug = Column(String(220), unique=True, nullable=False, index=True)
    duration_days = Column(Integer, default=3)
    price = Column(Float, default=7500.0)
    description = Column(Text, default="")
    itinerary = Column(Text, default="")
    inclusions = Column(Text, default="Accommodation, Breakfast, Sightseeing Transport, Guide")
    exclusions = Column(Text, default="Airfare, Personal Expenses")
    places_included = Column(String(500), default="")
    image_url = Column(String(500), default="")
    is_featured = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)


class GalleryItem(Base):
    __tablename__ = "gallery"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(200), nullable=False)
    media_type = Column(String(30), default="photo")  # photo | video
    media_url = Column(String(500), nullable=False)
    entity_type = Column(String(50), default="place")  # place | event | hotel | restaurant | general
    entity_id = Column(Integer, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)


class Review(Base):
    __tablename__ = "reviews"

    id = Column(Integer, primary_key=True, index=True)
    entity_type = Column(String(50), default="place")  # place | hotel | restaurant | package | event
    entity_id = Column(Integer, nullable=False, index=True)
    author_name = Column(String(120), nullable=False)
    author_email = Column(String(150), default="")
    rating = Column(Integer, default=5)
    comment = Column(Text, nullable=False)
    sentiment = Column(String(30), default="positive")  # positive | neutral | negative
    is_approved = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)


class Enquiry(Base):
    __tablename__ = "enquiries"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(120), nullable=False)
    email = Column(String(150), nullable=False)
    phone = Column(String(50), default="")
    subject = Column(String(200), default="General Tourism Enquiry")
    message = Column(Text, nullable=False)
    entity_type = Column(String(50), default="general")
    entity_id = Column(Integer, nullable=True)
    status = Column(String(30), default="pending")  # pending | replied | closed
    admin_reply = Column(Text, default="")
    replied_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)


class SiteSetting(Base):
    __tablename__ = "settings"

    id = Column(Integer, primary_key=True, index=True)
    site_name = Column(String(200), default="RoamIQ — Smart AI Travel & Heritage")
    tagline = Column(String(300), default="Discover Heritage, Beaches, Hills & Flavors with AI")
    about_text = Column(Text, default="")
    contact_email = Column(String(150), default="info@tourismportal.local")
    contact_phone = Column(String(50), default="+91 98765 43210")
    address = Column(String(300), default="Tourism House, Anna Salai, Chennai, Tamil Nadu")
    facebook_url = Column(String(300), default="")
    instagram_url = Column(String(300), default="")
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


class TripPlan(Base):
    __tablename__ = "trip_plans"

    id = Column(Integer, primary_key=True, index=True)
    share_code = Column(String(32), unique=True, nullable=False, index=True)
    title = Column(String(200), nullable=False)
    days = Column(Integer, default=3)
    budget = Column(String(80), default="Moderate")
    interests = Column(String(300), default="")
    itinerary_json = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)


class Booking(Base):
    __tablename__ = "bookings"

    id = Column(Integer, primary_key=True, index=True)
    booking_ref = Column(String(32), unique=True, nullable=False, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    booking_type = Column(String(50), default="package")  # package | hotel | place | custom
    item_id = Column(Integer, nullable=True)
    item_title = Column(String(250), nullable=False)
    travel_date = Column(String(50), nullable=False)
    travelers = Column(Integer, default=2)
    total_price = Column(Float, default=0.0)
    special_requests = Column(Text, default="")
    status = Column(String(40), default="confirmed")  # confirmed | pending | cancelled
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="bookings")
