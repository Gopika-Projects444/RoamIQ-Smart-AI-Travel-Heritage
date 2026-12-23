from datetime import datetime
from typing import Any, List, Optional
from pydantic import BaseModel, Field


class LoginRequest(BaseModel):
    username: str
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    username: str
    full_name: str
    role: str = "admin"


class UserRegisterRequest(BaseModel):
    full_name: str
    email: str
    phone: str
    password: str = Field(min_length=6)


class UserLoginRequest(BaseModel):
    email: str
    password: str


class BookingCreate(BaseModel):
    booking_type: str = "package"
    item_id: Optional[int] = None
    item_title: str
    travel_date: str
    travelers: int = Field(default=2, ge=1, le=20)
    total_price: float = Field(default=0.0, ge=0)
    special_requests: str = ""


class BookingOut(BookingCreate):
    id: int
    booking_ref: str
    user_id: int
    status: str
    created_at: datetime

    class Config:
        from_attributes = True


class CategoryBase(BaseModel):
    name: str
    slug: str
    description: str = ""
    icon: str = "MapPin"
    image_url: str = ""


class CategoryOut(CategoryBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True


class PlaceBase(BaseModel):
    category_id: Optional[int] = None
    name: str
    slug: str
    location: str
    district: str = ""
    description: str = ""
    highlights: str = ""
    timings: str = "6:00 AM - 8:00 PM"
    entry_fee: str = "Free"
    best_time_to_visit: str = "October - March"
    latitude: float = 11.0168
    longitude: float = 76.9558
    image_url: str = ""
    is_featured: bool = False


class PlaceOut(PlaceBase):
    id: int
    views_count: int
    created_at: datetime

    class Config:
        from_attributes = True


class AttractionBase(BaseModel):
    place_id: Optional[int] = None
    name: str
    location: str = ""
    description: str = ""
    distance_from_place: str = ""
    timings: str = "9:00 AM - 6:00 PM"
    image_url: str = ""


class AttractionOut(AttractionBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True


class HotelBase(BaseModel):
    place_id: Optional[int] = None
    name: str
    location: str
    description: str = ""
    facilities: str = "Wi-Fi, Parking, Breakfast, AC"
    price_per_night: float = 2500.0
    rating: float = 4.5
    contact_phone: str = ""
    contact_email: str = ""
    website: str = ""
    latitude: float = 11.0168
    longitude: float = 76.9558
    image_url: str = ""


class HotelOut(HotelBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True


class RestaurantBase(BaseModel):
    place_id: Optional[int] = None
    name: str
    location: str
    cuisine_type: str = "South Indian"
    description: str = ""
    menu_highlights: str = ""
    price_range: str = "₹300 - ₹800"
    timings: str = "7:30 AM - 10:30 PM"
    contact_phone: str = ""
    latitude: float = 11.0168
    longitude: float = 76.9558
    image_url: str = ""


class RestaurantOut(RestaurantBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True


class EventBase(BaseModel):
    place_id: Optional[int] = None
    title: str
    description: str = ""
    venue: str
    location: str = ""
    event_date: str
    end_date: str = ""
    timings: str = "6:00 PM - 9:30 PM"
    image_url: str = ""
    is_featured: bool = False


class EventOut(EventBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True


class PackageBase(BaseModel):
    title: str
    slug: str
    duration_days: int = 3
    price: float = 7500.0
    description: str = ""
    itinerary: str = ""
    inclusions: str = ""
    exclusions: str = ""
    places_included: str = ""
    image_url: str = ""
    is_featured: bool = False


class PackageOut(PackageBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True


class GalleryBase(BaseModel):
    title: str
    media_type: str = "photo"
    media_url: str
    entity_type: str = "place"
    entity_id: Optional[int] = None


class GalleryOut(GalleryBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True


class ReviewCreate(BaseModel):
    entity_type: str = "place"
    entity_id: int
    author_name: str
    author_email: str = ""
    rating: int = Field(ge=1, le=5)
    comment: str


class ReviewOut(ReviewCreate):
    id: int
    sentiment: str
    is_approved: bool
    created_at: datetime

    class Config:
        from_attributes = True


class EnquiryCreate(BaseModel):
    name: str
    email: str
    phone: str = ""
    subject: str = "General Tourism Enquiry"
    message: str
    entity_type: str = "general"
    entity_id: Optional[int] = None


class EnquiryReply(BaseModel):
    admin_reply: str
    status: str = "replied"


class EnquiryOut(EnquiryCreate):
    id: int
    status: str
    admin_reply: str
    replied_at: Optional[datetime] = None
    created_at: datetime

    class Config:
        from_attributes = True


class SettingUpdate(BaseModel):
    site_name: str
    tagline: str
    about_text: str
    contact_email: str
    contact_phone: str
    address: str
    facebook_url: str = ""
    instagram_url: str = ""


class SettingOut(SettingUpdate):
    id: int

    class Config:
        from_attributes = True


class AIItineraryRequest(BaseModel):
    days: int = Field(default=3, ge=1, le=10)
    budget: str = "Moderate"
    interests: List[str] = []
    starting_location: str = "Chennai"
    save_plan: bool = False


class AIChatRequest(BaseModel):
    message: str


class AISearchRequest(BaseModel):
    query: str


class AIContentRequest(BaseModel):
    entity_type: str = "place"
    name: str
    location: str = ""
    keywords: str = ""


class AIEnquiryDraftRequest(BaseModel):
    name: str
    subject: str
    message: str
