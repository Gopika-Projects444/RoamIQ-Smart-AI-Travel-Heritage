import csv
import io
import json
import secrets
from datetime import datetime
from typing import List, Optional
from fastapi import Depends, FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from sqlalchemy import func, or_
from sqlalchemy.orm import Session

from app.ai_service import (
    ai_chat_assistant,
    ai_draft_enquiry_reply,
    ai_generate_admin_content,
    ai_natural_search,
    ai_summarize_reviews,
    classify_sentiment,
    generate_ai_itinerary,
    get_active_ai_provider,
)
from app.auth import create_access_token, get_current_admin, get_current_user, get_password_hash, verify_password
from app.database import Base, SessionLocal, engine, get_db
from app.models import (
    Attraction,
    Booking,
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
    TripPlan,
    User,
)
from app.schemas import (
    AIChatRequest,
    AIContentRequest,
    AIEnquiryDraftRequest,
    AIItineraryRequest,
    AISearchRequest,
    AttractionBase,
    AttractionOut,
    BookingCreate,
    BookingOut,
    CategoryBase,
    CategoryOut,
    EnquiryCreate,
    EnquiryOut,
    EnquiryReply,
    EventBase,
    EventOut,
    GalleryBase,
    GalleryOut,
    HotelBase,
    HotelOut,
    LoginRequest,
    PackageBase,
    PackageOut,
    PlaceBase,
    PlaceOut,
    RestaurantBase,
    RestaurantOut,
    ReviewCreate,
    ReviewOut,
    SettingOut,
    SettingUpdate,
    TokenResponse,
    UserLoginRequest,
    UserRegisterRequest,
)
from app.seed import seed_database

app = FastAPI(
    title="Tourism Management Portal API",
    description="Full-Stack Tourism Management Portal REST API with AI Trip Planner, Smart Search & Admin Analytics",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def on_startup():
    from sqlalchemy import text
    with engine.connect() as conn:
        try:
            conn.execute(text("ALTER TABLE users ADD COLUMN phone VARCHAR(30) UNIQUE NULL"))
            conn.commit()
        except Exception:
            pass
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_database(db)
        setting = db.query(SiteSetting).first()
        if setting and setting.site_name == "Tamil Nadu & South India Tourism Portal":
            setting.site_name = "RoamIQ — Smart AI Travel & Heritage"
            db.commit()
    finally:
        db.close()


@app.get("/")
def root():
    return {
        "message": "Tourism Management Portal API is running",
        "docs": "/docs",
        "ai_provider": get_active_ai_provider(),
    }


# ==================== AUTH (ADMIN & TOURIST) ====================
@app.post("/api/auth/login", response_model=TokenResponse)
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.username == payload.username).first()
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid username or password")
    if user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin privileges required")
    token = create_access_token({"sub": user.username, "role": user.role})
    return TokenResponse(
        access_token=token,
        username=user.username,
        full_name=user.full_name,
        role=user.role,
    )


@app.post("/api/users/register", response_model=TokenResponse)
def register_tourist(payload: UserRegisterRequest, db: Session = Depends(get_db)):
    email_clean = payload.email.strip().lower()
    phone_clean = payload.phone.strip()

    existing = db.query(User).filter(
        or_(User.email == email_clean, User.phone == phone_clean)
    ).first()
    if existing:
        raise HTTPException(
            status_code=400,
            detail="An account with this email or phone number already exists. Only one account per user is allowed — please log in.",
        )

    user = User(
        username=email_clean,
        email=email_clean,
        phone=phone_clean,
        full_name=payload.full_name.strip(),
        password_hash=get_password_hash(payload.password),
        role="tourist",
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    token = create_access_token({"sub": user.username, "role": user.role})
    return TokenResponse(
        access_token=token,
        username=user.username,
        full_name=user.full_name,
        role=user.role,
    )


@app.post("/api/users/login", response_model=TokenResponse)
def login_tourist(payload: UserLoginRequest, db: Session = Depends(get_db)):
    email_clean = payload.email.strip().lower()
    user = db.query(User).filter(or_(User.email == email_clean, User.username == email_clean)).first()
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    token = create_access_token({"sub": user.username, "role": user.role})
    return TokenResponse(
        access_token=token,
        username=user.username,
        full_name=user.full_name,
        role=user.role,
    )


@app.get("/api/users/me")
def get_user_me(user: User = Depends(get_current_user)):
    return {
        "id": user.id,
        "username": user.username,
        "email": user.email,
        "phone": user.phone,
        "full_name": user.full_name,
        "role": user.role,
    }


@app.post("/api/bookings", response_model=BookingOut)
def create_booking(
    payload: BookingCreate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    ref = f"TRV-{secrets.token_hex(3).upper()}"
    booking = Booking(
        booking_ref=ref,
        user_id=user.id,
        booking_type=payload.booking_type,
        item_id=payload.item_id,
        item_title=payload.item_title,
        travel_date=payload.travel_date,
        travelers=payload.travelers,
        total_price=payload.total_price,
        special_requests=payload.special_requests,
        status="confirmed",
    )
    db.add(booking)
    db.commit()
    db.refresh(booking)
    return booking


@app.get("/api/bookings/my", response_model=List[BookingOut])
def my_bookings(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return (
        db.query(Booking)
        .filter(Booking.user_id == user.id)
        .order_by(Booking.created_at.desc())
        .all()
    )


@app.put("/api/bookings/{booking_id}/cancel", response_model=BookingOut)
def cancel_my_booking(
    booking_id: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    booking = (
        db.query(Booking)
        .filter(Booking.id == booking_id, Booking.user_id == user.id)
        .first()
    )
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    booking.status = "cancelled"
    db.commit()
    db.refresh(booking)
    return booking


@app.get("/api/auth/me")
def get_me(admin: User = Depends(get_current_admin)):
    return {
        "id": admin.id,
        "username": admin.username,
        "email": admin.email,
        "full_name": admin.full_name,
        "role": admin.role,
    }


# ==================== PUBLIC REST API (Diagram) ====================
@app.get("/api/categories", response_model=List[CategoryOut])
def list_categories(db: Session = Depends(get_db)):
    return db.query(Category).order_by(Category.id.asc()).all()


@app.get("/api/places", response_model=List[PlaceOut])
def list_places(
    category_id: Optional[int] = None,
    location: Optional[str] = None,
    q: Optional[str] = None,
    featured: Optional[bool] = None,
    db: Session = Depends(get_db),
):
    query = db.query(Place)
    if category_id:
        query = query.filter(Place.category_id == category_id)
    if location:
        query = query.filter(or_(Place.location.ilike(f"%{location}%"), Place.district.ilike(f"%{location}%")))
    if q:
        like = f"%{q}%"
        query = query.filter(or_(Place.name.ilike(like), Place.description.ilike(like), Place.location.ilike(like), Place.highlights.ilike(like)))
    if featured is not None:
        query = query.filter(Place.is_featured == featured)
    return query.order_by(Place.is_featured.desc(), Place.id.desc()).all()


@app.get("/api/places/{place_id}")
def get_place_details(place_id: int, db: Session = Depends(get_db)):
    place = db.query(Place).filter(Place.id == place_id).first()
    if not place:
        raise HTTPException(status_code=404, detail="Place not found")
    place.views_count = (place.views_count or 0) + 1
    db.commit()
    db.refresh(place)

    category = db.query(Category).filter(Category.id == place.category_id).first()
    attractions = db.query(Attraction).filter(Attraction.place_id == place.id).all()
    hotels = db.query(Hotel).filter(Hotel.place_id == place.id).all()
    restaurants = db.query(Restaurant).filter(Restaurant.place_id == place.id).all()
    events = db.query(Event).filter(Event.place_id == place.id).all()
    gallery = db.query(GalleryItem).filter(GalleryItem.entity_type == "place", GalleryItem.entity_id == place.id).all()
    reviews = db.query(Review).filter(Review.entity_type == "place", Review.entity_id == place.id, Review.is_approved == True).order_by(Review.created_at.desc()).all()

    return {
        "place": PlaceOut.model_validate(place),
        "category": CategoryOut.model_validate(category) if category else None,
        "attractions": [AttractionOut.model_validate(a) for a in attractions],
        "hotels": [HotelOut.model_validate(h) for h in hotels],
        "restaurants": [RestaurantOut.model_validate(r) for r in restaurants],
        "events": [EventOut.model_validate(e) for e in events],
        "gallery": [GalleryOut.model_validate(g) for g in gallery],
        "reviews": [ReviewOut.model_validate(rv) for rv in reviews],
    }


@app.get("/api/attractions", response_model=List[AttractionOut])
def list_attractions(place_id: Optional[int] = None, q: Optional[str] = None, db: Session = Depends(get_db)):
    query = db.query(Attraction)
    if place_id:
        query = query.filter(Attraction.place_id == place_id)
    if q:
        query = query.filter(or_(Attraction.name.ilike(f"%{q}%"), Attraction.location.ilike(f"%{q}%")))
    return query.order_by(Attraction.id.desc()).all()


@app.get("/api/hotels", response_model=List[HotelOut])
def list_hotels(place_id: Optional[int] = None, q: Optional[str] = None, max_price: Optional[float] = None, db: Session = Depends(get_db)):
    query = db.query(Hotel)
    if place_id:
        query = query.filter(Hotel.place_id == place_id)
    if q:
        query = query.filter(or_(Hotel.name.ilike(f"%{q}%"), Hotel.location.ilike(f"%{q}%"), Hotel.facilities.ilike(f"%{q}%")))
    if max_price is not None:
        query = query.filter(Hotel.price_per_night <= max_price)
    return query.order_by(Hotel.rating.desc()).all()


@app.get("/api/restaurants", response_model=List[RestaurantOut])
def list_restaurants(place_id: Optional[int] = None, q: Optional[str] = None, db: Session = Depends(get_db)):
    query = db.query(Restaurant)
    if place_id:
        query = query.filter(Restaurant.place_id == place_id)
    if q:
        query = query.filter(or_(Restaurant.name.ilike(f"%{q}%"), Restaurant.location.ilike(f"%{q}%"), Restaurant.cuisine_type.ilike(f"%{q}%")))
    return query.order_by(Restaurant.id.desc()).all()


@app.get("/api/events", response_model=List[EventOut])
def list_events(q: Optional[str] = None, date: Optional[str] = None, db: Session = Depends(get_db)):
    query = db.query(Event)
    if q:
        query = query.filter(or_(Event.title.ilike(f"%{q}%"), Event.location.ilike(f"%{q}%"), Event.venue.ilike(f"%{q}%")))
    if date:
        query = query.filter(Event.event_date >= date)
    return query.order_by(Event.event_date.asc()).all()


@app.get("/api/packages", response_model=List[PackageOut])
def list_packages(q: Optional[str] = None, db: Session = Depends(get_db)):
    query = db.query(Package)
    if q:
        query = query.filter(or_(Package.title.ilike(f"%{q}%"), Package.places_included.ilike(f"%{q}%")))
    return query.order_by(Package.is_featured.desc(), Package.id.desc()).all()


@app.get("/api/gallery", response_model=List[GalleryOut])
def list_gallery(entity_type: Optional[str] = None, db: Session = Depends(get_db)):
    query = db.query(GalleryItem)
    if entity_type:
        query = query.filter(GalleryItem.entity_type == entity_type)
    return query.order_by(GalleryItem.id.desc()).all()


@app.get("/api/reviews", response_model=List[ReviewOut])
def list_reviews(entity_type: Optional[str] = None, entity_id: Optional[int] = None, db: Session = Depends(get_db)):
    query = db.query(Review).filter(Review.is_approved == True)
    if entity_type:
        query = query.filter(Review.entity_type == entity_type)
    if entity_id:
        query = query.filter(Review.entity_id == entity_id)
    return query.order_by(Review.created_at.desc()).all()


@app.post("/api/reviews", response_model=ReviewOut)
def create_review(payload: ReviewCreate, db: Session = Depends(get_db)):
    sentiment = classify_sentiment(payload.comment, payload.rating)
    review = Review(**payload.model_dump(), sentiment=sentiment, is_approved=True)
    db.add(review)
    db.commit()
    db.refresh(review)
    return review


@app.post("/api/enquiries", response_model=EnquiryOut)
def submit_enquiry(payload: EnquiryCreate, db: Session = Depends(get_db)):
    enquiry = Enquiry(**payload.model_dump())
    db.add(enquiry)
    db.commit()
    db.refresh(enquiry)
    return enquiry


@app.get("/api/tourism-info")
def get_tourism_info(db: Session = Depends(get_db)):
    setting = db.query(SiteSetting).first()
    return {
        "settings": SettingOut.model_validate(setting) if setting else None,
        "counts": {
            "categories": db.query(Category).count(),
            "places": db.query(Place).count(),
            "hotels": db.query(Hotel).count(),
            "restaurants": db.query(Restaurant).count(),
            "events": db.query(Event).count(),
            "packages": db.query(Package).count(),
        },
        "ai_provider": get_active_ai_provider(),
    }


@app.get("/api/trip-plans/{share_code}")
def get_shared_trip_plan(share_code: str, db: Session = Depends(get_db)):
    plan = db.query(TripPlan).filter(TripPlan.share_code == share_code).first()
    if not plan:
        raise HTTPException(status_code=404, detail="Shared trip plan not found")
    return {
        "share_code": plan.share_code,
        "title": plan.title,
        "days": plan.days,
        "budget": plan.budget,
        "interests": plan.interests,
        "itinerary": json.loads(plan.itinerary_json),
        "created_at": plan.created_at,
    }


# ==================== AI ENDPOINTS ====================
@app.get("/api/ai/status")
def ai_status():
    return {"provider": get_active_ai_provider()}


@app.post("/api/ai/plan-trip")
async def ai_plan_trip(payload: AIItineraryRequest, db: Session = Depends(get_db)):
    cats = {c.id: c.name for c in db.query(Category).all()}
    places = [
        {
            "id": p.id,
            "name": p.name,
            "location": p.location,
            "category_name": cats.get(p.category_id, ""),
            "description": p.description,
            "timings": p.timings,
            "entry_fee": p.entry_fee,
        }
        for p in db.query(Place).all()
    ]
    hotels = [{"name": h.name, "location": h.location, "price_per_night": h.price_per_night} for h in db.query(Hotel).all()]
    restaurants = [{"name": r.name, "location": r.location, "cuisine_type": r.cuisine_type, "price_range": r.price_range} for r in db.query(Restaurant).all()]
    events = [{"title": e.title, "location": e.location, "venue": e.venue, "event_date": e.event_date} for e in db.query(Event).all()]

    result = await generate_ai_itinerary(
        days=payload.days,
        budget=payload.budget,
        interests=payload.interests,
        starting_location=payload.starting_location,
        places=places,
        hotels=hotels,
        restaurants=restaurants,
        events=events,
    )

    share_code = None
    if payload.save_plan:
        share_code = secrets.token_hex(4).upper()
        plan = TripPlan(
            share_code=share_code,
            title=result.get("title", f"{payload.days}-Day Trip"),
            days=payload.days,
            budget=payload.budget,
            interests=", ".join(payload.interests),
            itinerary_json=json.dumps(result),
        )
        db.add(plan)
        db.commit()
    result["share_code"] = share_code
    return result


@app.post("/api/ai/search")
async def ai_search(payload: AISearchRequest, db: Session = Depends(get_db)):
    categories = db.query(Category).all()
    cat_names = [c.name for c in categories]
    parsed = await ai_natural_search(payload.query, cat_names)

    query = db.query(Place)
    if parsed.get("category"):
        matched_cat = next((c for c in categories if c.name.lower() == parsed["category"].lower()), None)
        if matched_cat:
            query = query.filter(Place.category_id == matched_cat.id)

    keywords = parsed.get("keywords") or []
    if keywords:
        conds = []
        for kw in keywords:
            like = f"%{kw}%"
            conds.extend([Place.name.ilike(like), Place.description.ilike(like), Place.location.ilike(like), Place.highlights.ilike(like)])
        places = query.filter(or_(*conds)).all()
        if not places:
            places = query.all()
    else:
        places = query.all()

    return {
        "ai_intent": parsed,
        "places": [PlaceOut.model_validate(p) for p in places],
    }


@app.post("/api/ai/chat")
async def ai_chat(payload: AIChatRequest, db: Session = Depends(get_db)):
    places = [{"name": p.name, "location": p.location, "timings": p.timings, "entry_fee": p.entry_fee, "best_time_to_visit": p.best_time_to_visit, "description": p.description} for p in db.query(Place).all()]
    events = [{"title": e.title, "event_date": e.event_date, "venue": e.venue} for e in db.query(Event).all()]
    packages = [{"title": pk.title, "duration_days": pk.duration_days, "price": pk.price} for pk in db.query(Package).all()]
    return await ai_chat_assistant(payload.message, places, events, packages)


@app.get("/api/ai/reviews-summary/{entity_type}/{entity_id}")
async def ai_reviews_summary(entity_type: str, entity_id: int, db: Session = Depends(get_db)):
    reviews = db.query(Review).filter(Review.entity_type == entity_type, Review.entity_id == entity_id).all()
    entity_name = f"{entity_type.title()} #{entity_id}"
    if entity_type == "place":
        p = db.query(Place).filter(Place.id == entity_id).first()
        if p:
            entity_name = p.name
    return await ai_summarize_reviews(entity_name, [{"rating": r.rating, "comment": r.comment} for r in reviews])


@app.post("/api/ai/admin/generate-content")
async def ai_admin_generate(payload: AIContentRequest, admin: User = Depends(get_current_admin)):
    return await ai_generate_admin_content(payload.entity_type, payload.name, payload.location, payload.keywords)


@app.post("/api/ai/admin/draft-reply")
async def ai_admin_draft_reply(payload: AIEnquiryDraftRequest, admin: User = Depends(get_current_admin)):
    return await ai_draft_enquiry_reply(payload.name, payload.subject, payload.message)


# ==================== ADMIN DASHBOARD & CRUD ====================
@app.get("/api/admin/dashboard")
def admin_dashboard(admin: User = Depends(get_current_admin), db: Session = Depends(get_db)):
    top_places = db.query(Place).order_by(Place.views_count.desc()).limit(5).all()
    recent_enquiries = db.query(Enquiry).order_by(Enquiry.created_at.desc()).limit(5).all()
    recent_reviews = db.query(Review).order_by(Review.created_at.desc()).limit(5).all()
    return {
        "counts": {
            "places": db.query(Place).count(),
            "categories": db.query(Category).count(),
            "attractions": db.query(Attraction).count(),
            "hotels": db.query(Hotel).count(),
            "restaurants": db.query(Restaurant).count(),
            "events": db.query(Event).count(),
            "packages": db.query(Package).count(),
            "gallery": db.query(GalleryItem).count(),
            "enquiries": db.query(Enquiry).count(),
            "pending_enquiries": db.query(Enquiry).filter(Enquiry.status == "pending").count(),
            "reviews": db.query(Review).count(),
            "bookings": db.query(Booking).count(),
        },
        "top_places": [PlaceOut.model_validate(p) for p in top_places],
        "recent_enquiries": [EnquiryOut.model_validate(e) for e in recent_enquiries],
        "recent_reviews": [ReviewOut.model_validate(r) for r in recent_reviews],
    }


def _crud_update(obj, data: dict, db: Session):
    for k, v in data.items():
        setattr(obj, k, v)
    db.commit()
    db.refresh(obj)
    return obj


# Categories CRUD
@app.post("/api/admin/categories", response_model=CategoryOut)
def create_category(payload: CategoryBase, db: Session = Depends(get_db), admin: User = Depends(get_current_admin)):
    obj = Category(**payload.model_dump())
    db.add(obj)
    db.commit()
    db.refresh(obj)
    return obj


@app.put("/api/admin/categories/{item_id}", response_model=CategoryOut)
def update_category(item_id: int, payload: CategoryBase, db: Session = Depends(get_db), admin: User = Depends(get_current_admin)):
    obj = db.query(Category).filter(Category.id == item_id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Category not found")
    return _crud_update(obj, payload.model_dump(), db)


@app.delete("/api/admin/categories/{item_id}")
def delete_category(item_id: int, db: Session = Depends(get_db), admin: User = Depends(get_current_admin)):
    obj = db.query(Category).filter(Category.id == item_id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Category not found")
    db.delete(obj)
    db.commit()
    return {"deleted": True}


# Places CRUD
@app.post("/api/admin/places", response_model=PlaceOut)
def create_place(payload: PlaceBase, db: Session = Depends(get_db), admin: User = Depends(get_current_admin)):
    obj = Place(**payload.model_dump())
    db.add(obj)
    db.commit()
    db.refresh(obj)
    return obj


@app.put("/api/admin/places/{item_id}", response_model=PlaceOut)
def update_place(item_id: int, payload: PlaceBase, db: Session = Depends(get_db), admin: User = Depends(get_current_admin)):
    obj = db.query(Place).filter(Place.id == item_id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Place not found")
    return _crud_update(obj, payload.model_dump(), db)


@app.delete("/api/admin/places/{item_id}")
def delete_place(item_id: int, db: Session = Depends(get_db), admin: User = Depends(get_current_admin)):
    obj = db.query(Place).filter(Place.id == item_id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Place not found")
    db.delete(obj)
    db.commit()
    return {"deleted": True}


# Attractions CRUD
@app.post("/api/admin/attractions", response_model=AttractionOut)
def create_attraction(payload: AttractionBase, db: Session = Depends(get_db), admin: User = Depends(get_current_admin)):
    obj = Attraction(**payload.model_dump())
    db.add(obj)
    db.commit()
    db.refresh(obj)
    return obj


@app.put("/api/admin/attractions/{item_id}", response_model=AttractionOut)
def update_attraction(item_id: int, payload: AttractionBase, db: Session = Depends(get_db), admin: User = Depends(get_current_admin)):
    obj = db.query(Attraction).filter(Attraction.id == item_id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Attraction not found")
    return _crud_update(obj, payload.model_dump(), db)


@app.delete("/api/admin/attractions/{item_id}")
def delete_attraction(item_id: int, db: Session = Depends(get_db), admin: User = Depends(get_current_admin)):
    obj = db.query(Attraction).filter(Attraction.id == item_id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Attraction not found")
    db.delete(obj)
    db.commit()
    return {"deleted": True}


# Hotels CRUD
@app.post("/api/admin/hotels", response_model=HotelOut)
def create_hotel(payload: HotelBase, db: Session = Depends(get_db), admin: User = Depends(get_current_admin)):
    obj = Hotel(**payload.model_dump())
    db.add(obj)
    db.commit()
    db.refresh(obj)
    return obj


@app.put("/api/admin/hotels/{item_id}", response_model=HotelOut)
def update_hotel(item_id: int, payload: HotelBase, db: Session = Depends(get_db), admin: User = Depends(get_current_admin)):
    obj = db.query(Hotel).filter(Hotel.id == item_id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Hotel not found")
    return _crud_update(obj, payload.model_dump(), db)


@app.delete("/api/admin/hotels/{item_id}")
def delete_hotel(item_id: int, db: Session = Depends(get_db), admin: User = Depends(get_current_admin)):
    obj = db.query(Hotel).filter(Hotel.id == item_id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Hotel not found")
    db.delete(obj)
    db.commit()
    return {"deleted": True}


# Restaurants CRUD
@app.post("/api/admin/restaurants", response_model=RestaurantOut)
def create_restaurant(payload: RestaurantBase, db: Session = Depends(get_db), admin: User = Depends(get_current_admin)):
    obj = Restaurant(**payload.model_dump())
    db.add(obj)
    db.commit()
    db.refresh(obj)
    return obj


@app.put("/api/admin/restaurants/{item_id}", response_model=RestaurantOut)
def update_restaurant(item_id: int, payload: RestaurantBase, db: Session = Depends(get_db), admin: User = Depends(get_current_admin)):
    obj = db.query(Restaurant).filter(Restaurant.id == item_id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Restaurant not found")
    return _crud_update(obj, payload.model_dump(), db)


@app.delete("/api/admin/restaurants/{item_id}")
def delete_restaurant(item_id: int, db: Session = Depends(get_db), admin: User = Depends(get_current_admin)):
    obj = db.query(Restaurant).filter(Restaurant.id == item_id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Restaurant not found")
    db.delete(obj)
    db.commit()
    return {"deleted": True}


# Events CRUD
@app.post("/api/admin/events", response_model=EventOut)
def create_event(payload: EventBase, db: Session = Depends(get_db), admin: User = Depends(get_current_admin)):
    obj = Event(**payload.model_dump())
    db.add(obj)
    db.commit()
    db.refresh(obj)
    return obj


@app.put("/api/admin/events/{item_id}", response_model=EventOut)
def update_event(item_id: int, payload: EventBase, db: Session = Depends(get_db), admin: User = Depends(get_current_admin)):
    obj = db.query(Event).filter(Event.id == item_id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Event not found")
    return _crud_update(obj, payload.model_dump(), db)


@app.delete("/api/admin/events/{item_id}")
def delete_event(item_id: int, db: Session = Depends(get_db), admin: User = Depends(get_current_admin)):
    obj = db.query(Event).filter(Event.id == item_id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Event not found")
    db.delete(obj)
    db.commit()
    return {"deleted": True}


# Packages CRUD
@app.post("/api/admin/packages", response_model=PackageOut)
def create_package(payload: PackageBase, db: Session = Depends(get_db), admin: User = Depends(get_current_admin)):
    obj = Package(**payload.model_dump())
    db.add(obj)
    db.commit()
    db.refresh(obj)
    return obj


@app.put("/api/admin/packages/{item_id}", response_model=PackageOut)
def update_package(item_id: int, payload: PackageBase, db: Session = Depends(get_db), admin: User = Depends(get_current_admin)):
    obj = db.query(Package).filter(Package.id == item_id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Package not found")
    return _crud_update(obj, payload.model_dump(), db)


@app.delete("/api/admin/packages/{item_id}")
def delete_package(item_id: int, db: Session = Depends(get_db), admin: User = Depends(get_current_admin)):
    obj = db.query(Package).filter(Package.id == item_id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Package not found")
    db.delete(obj)
    db.commit()
    return {"deleted": True}


# Gallery CRUD
@app.post("/api/admin/gallery", response_model=GalleryOut)
def create_gallery(payload: GalleryBase, db: Session = Depends(get_db), admin: User = Depends(get_current_admin)):
    obj = GalleryItem(**payload.model_dump())
    db.add(obj)
    db.commit()
    db.refresh(obj)
    return obj


@app.delete("/api/admin/gallery/{item_id}")
def delete_gallery(item_id: int, db: Session = Depends(get_db), admin: User = Depends(get_current_admin)):
    obj = db.query(GalleryItem).filter(GalleryItem.id == item_id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Gallery item not found")
    db.delete(obj)
    db.commit()
    return {"deleted": True}


# Bookings Management
@app.get("/api/admin/bookings")
def admin_list_bookings(db: Session = Depends(get_db), admin: User = Depends(get_current_admin)):
    rows = (
        db.query(Booking, User)
        .join(User, Booking.user_id == User.id)
        .order_by(Booking.created_at.desc())
        .all()
    )
    return [
        {
            "id": b.id,
            "booking_ref": b.booking_ref,
            "user_id": b.user_id,
            "customer_name": u.full_name,
            "customer_email": u.email,
            "customer_phone": u.phone or "",
            "booking_type": b.booking_type,
            "item_id": b.item_id,
            "item_title": b.item_title,
            "travel_date": b.travel_date,
            "travelers": b.travelers,
            "total_price": b.total_price,
            "special_requests": b.special_requests,
            "status": b.status,
            "created_at": b.created_at,
        }
        for b, u in rows
    ]


@app.put("/api/admin/bookings/{booking_id}/status")
def admin_update_booking_status(
    booking_id: int,
    status: str = Query(...),
    db: Session = Depends(get_db),
    admin: User = Depends(get_current_admin),
):
    obj = db.query(Booking).filter(Booking.id == booking_id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Booking not found")
    obj.status = status
    db.commit()
    db.refresh(obj)
    return obj


@app.delete("/api/admin/bookings/{booking_id}")
def admin_delete_booking(booking_id: int, db: Session = Depends(get_db), admin: User = Depends(get_current_admin)):
    obj = db.query(Booking).filter(Booking.id == booking_id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Booking not found")
    db.delete(obj)
    db.commit()
    return {"deleted": True}


# Enquiries Management
@app.get("/api/admin/enquiries", response_model=List[EnquiryOut])
def admin_list_enquiries(db: Session = Depends(get_db), admin: User = Depends(get_current_admin)):
    return db.query(Enquiry).order_by(Enquiry.created_at.desc()).all()


@app.put("/api/admin/enquiries/{item_id}/reply", response_model=EnquiryOut)
def admin_reply_enquiry(item_id: int, payload: EnquiryReply, db: Session = Depends(get_db), admin: User = Depends(get_current_admin)):
    obj = db.query(Enquiry).filter(Enquiry.id == item_id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Enquiry not found")
    obj.admin_reply = payload.admin_reply
    obj.status = payload.status
    obj.replied_at = datetime.utcnow()
    db.commit()
    db.refresh(obj)
    return obj


@app.delete("/api/admin/enquiries/{item_id}")
def admin_delete_enquiry(item_id: int, db: Session = Depends(get_db), admin: User = Depends(get_current_admin)):
    obj = db.query(Enquiry).filter(Enquiry.id == item_id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Enquiry not found")
    db.delete(obj)
    db.commit()
    return {"deleted": True}


# Reviews Management
@app.get("/api/admin/reviews", response_model=List[ReviewOut])
def admin_list_reviews(db: Session = Depends(get_db), admin: User = Depends(get_current_admin)):
    return db.query(Review).order_by(Review.created_at.desc()).all()


@app.delete("/api/admin/reviews/{item_id}")
def admin_delete_review(item_id: int, db: Session = Depends(get_db), admin: User = Depends(get_current_admin)):
    obj = db.query(Review).filter(Review.id == item_id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Review not found")
    db.delete(obj)
    db.commit()
    return {"deleted": True}


# Reports & Export
@app.get("/api/admin/reports")
def admin_reports(db: Session = Depends(get_db), admin: User = Depends(get_current_admin)):
    category_breakdown = (
        db.query(Category.name, func.count(Place.id))
        .outerjoin(Place, Place.category_id == Category.id)
        .group_by(Category.id, Category.name)
        .all()
    )
    sentiment_breakdown = (
        db.query(Review.sentiment, func.count(Review.id))
        .group_by(Review.sentiment)
        .all()
    )
    places_by_views = db.query(Place).order_by(Place.views_count.desc()).all()
    return {
        "category_breakdown": [{"category": name, "places_count": count} for name, count in category_breakdown],
        "sentiment_breakdown": [{"sentiment": s, "count": c} for s, c in sentiment_breakdown],
        "places_views": [{"id": p.id, "name": p.name, "location": p.location, "views": p.views_count} for p in places_by_views],
        "total_views": sum(p.views_count or 0 for p in places_by_views),
        "enquiry_resolution_rate": (
            round(
                (db.query(Enquiry).filter(Enquiry.status == "replied").count() / max(1, db.query(Enquiry).count())) * 100,
                1,
            )
        ),
    }


@app.get("/api/admin/reports/export")
def export_places_csv(db: Session = Depends(get_db), admin: User = Depends(get_current_admin)):
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["ID", "Name", "Location", "District", "Timings", "Entry Fee", "Views Count", "Featured"])
    for p in db.query(Place).all():
        writer.writerow([p.id, p.name, p.location, p.district, p.timings, p.entry_fee, p.views_count, p.is_featured])
    output.seek(0)
    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=tourism_places_report.csv"},
    )


# Settings
@app.get("/api/admin/settings", response_model=SettingOut)
def get_settings(db: Session = Depends(get_db), admin: User = Depends(get_current_admin)):
    setting = db.query(SiteSetting).first()
    if not setting:
        setting = SiteSetting()
        db.add(setting)
        db.commit()
        db.refresh(setting)
    return setting


@app.put("/api/admin/settings", response_model=SettingOut)
def update_settings(payload: SettingUpdate, db: Session = Depends(get_db), admin: User = Depends(get_current_admin)):
    setting = db.query(SiteSetting).first()
    if not setting:
        setting = SiteSetting()
        db.add(setting)
    return _crud_update(setting, payload.model_dump(), db)
