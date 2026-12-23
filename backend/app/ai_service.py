import json
import re
from typing import Any, Dict, List, Optional
import httpx
from app.config import settings


def get_active_ai_provider() -> str:
    if settings.GROQ_API_KEY.strip():
        return f"groq ({settings.GROQ_MODEL})"
    if settings.GEMINI_API_KEY.strip():
        return f"gemini ({settings.GEMINI_MODEL})"
    if settings.OLLAMA_BASE_URL.strip():
        return f"ollama ({settings.OLLAMA_MODEL})"
    return "smart-local-fallback"


async def call_llm(system_prompt: str, user_prompt: str, temperature: float = 0.5) -> Optional[str]:
    """Call the first configured free/open-source LLM provider, or return None to trigger fallback."""
    timeout = httpx.Timeout(25.0)
    try:
        if settings.GROQ_API_KEY.strip():
            async with httpx.AsyncClient(timeout=timeout) as client:
                resp = await client.post(
                    "https://api.groq.com/openai/v1/chat/completions",
                    headers={
                        "Authorization": f"Bearer {settings.GROQ_API_KEY.strip()}",
                        "Content-Type": "application/json",
                    },
                    json={
                        "model": settings.GROQ_MODEL,
                        "temperature": temperature,
                        "messages": [
                            {"role": "system", "content": system_prompt},
                            {"role": "user", "content": user_prompt},
                        ],
                    },
                )
                if resp.status_code == 200:
                    return resp.json()["choices"][0]["message"]["content"]

        if settings.GEMINI_API_KEY.strip():
            url = (
                f"https://generativelanguage.googleapis.com/v1beta/models/"
                f"{settings.GEMINI_MODEL}:generateContent?key={settings.GEMINI_API_KEY.strip()}"
            )
            async with httpx.AsyncClient(timeout=timeout) as client:
                resp = await client.post(
                    url,
                    json={
                        "contents": [
                            {
                                "parts": [
                                    {"text": f"{system_prompt}\n\n{user_prompt}"}
                                ]
                            }
                        ],
                        "generationConfig": {"temperature": temperature},
                    },
                )
                if resp.status_code == 200:
                    candidates = resp.json().get("candidates", [])
                    if candidates:
                        return candidates[0]["content"]["parts"][0]["text"]

        if settings.OLLAMA_BASE_URL.strip():
            base = settings.OLLAMA_BASE_URL.rstrip("/")
            async with httpx.AsyncClient(timeout=timeout) as client:
                resp = await client.post(
                    f"{base}/api/chat",
                    json={
                        "model": settings.OLLAMA_MODEL,
                        "stream": False,
                        "messages": [
                            {"role": "system", "content": system_prompt},
                            {"role": "user", "content": user_prompt},
                        ],
                    },
                )
                if resp.status_code == 200:
                    return resp.json().get("message", {}).get("content")
    except Exception:
        return None
    return None


def classify_sentiment(comment: str, rating: int) -> str:
    lower = comment.lower()
    negative_words = ["bad", "poor", "worst", "dirty", "rude", "crowded", "expensive", "disappointing", "terrible"]
    positive_words = ["amazing", "beautiful", "clean", "great", "awesome", "peaceful", "excellent", "wonderful", "love"]
    if rating <= 2 or any(w in lower for w in negative_words):
        return "negative"
    if rating >= 4 or any(w in lower for w in positive_words):
        return "positive"
    return "neutral"


def _extract_json_block(text: str) -> Optional[Dict[str, Any]]:
    try:
        return json.loads(text)
    except Exception:
        match = re.search(r"\{.*\}", text, re.DOTALL)
        if match:
            try:
                return json.loads(match.group(0))
            except Exception:
                return None
    return None


async def generate_ai_itinerary(
    days: int,
    budget: str,
    interests: List[str],
    starting_location: str,
    places: List[Dict[str, Any]],
    hotels: List[Dict[str, Any]],
    restaurants: List[Dict[str, Any]],
    events: List[Dict[str, Any]],
) -> Dict[str, Any]:
    context = {
        "places": [{"id": p["id"], "name": p["name"], "location": p["location"], "category": p.get("category_name", ""), "timings": p["timings"], "entry_fee": p["entry_fee"]} for p in places[:15]],
        "hotels": [{"name": h["name"], "location": h["location"], "price_per_night": h["price_per_night"]} for h in hotels[:10]],
        "restaurants": [{"name": r["name"], "location": r["location"], "cuisine": r["cuisine_type"], "price_range": r["price_range"]} for r in restaurants[:10]],
        "events": [{"title": e["title"], "location": e["location"], "date": e["event_date"]} for e in events[:8]],
    }
    sys_prompt = (
        "You are an expert Full-Stack AI Travel Concierge. Generate a practical day-by-day tourism itinerary "
        "using ONLY the provided portal database items where possible. Return valid JSON with keys: "
        "`title` (string), `summary` (string), `estimated_budget` (string), `days` (list of objects with "
        "`day` (int), `theme` (string), `morning` (string), `afternoon` (string), `evening` (string), "
        "`recommended_stay` (string), `recommended_food` (string), `tips` (string))."
    )
    user_prompt = (
        f"Create a {days}-day trip plan starting from {starting_location or 'Chennai'} "
        f"with a {budget} budget. Interests: {', '.join(interests) or 'Heritage, Beaches, Local Food'}.\n"
        f"Available portal data:\n{json.dumps(context)}"
    )
    llm_raw = await call_llm(sys_prompt, user_prompt, temperature=0.4)
    if llm_raw:
        parsed = _extract_json_block(llm_raw)
        if parsed and "days" in parsed:
            parsed["provider"] = get_active_ai_provider()
            return parsed

    # Smart database-grounded fallback
    interest_lower = [i.lower() for i in interests]
    filtered_places = [
        p for p in places
        if not interest_lower or any(i in (p.get("category_name", "") + " " + p["description"] + " " + p["name"]).lower() for i in interest_lower)
    ]
    if not filtered_places:
        filtered_places = places

    plan_days = []
    for d in range(1, max(1, min(days, 10)) + 1):
        p1 = filtered_places[(d - 1) % len(filtered_places)] if filtered_places else None
        p2 = filtered_places[d % len(filtered_places)] if len(filtered_places) > 1 else p1
        hotel = hotels[(d - 1) % len(hotels)] if hotels else None
        rest = restaurants[(d - 1) % len(restaurants)] if restaurants else None

        plan_days.append({
            "day": d,
            "theme": f"Explore {p1['location'] if p1 else starting_location} & Local Culture",
            "morning": f"Visit {p1['name']} ({p1['location']}) — Timings: {p1['timings']}, Entry: {p1['entry_fee']}." if p1 else "Morning heritage walk and local sightseeing.",
            "afternoon": f"Head to {p2['name']} ({p2['location']}) and explore nearby attractions." if p2 else "Explore local museums and handicraft markets.",
            "evening": f"Sunset leisure walk and cultural evening" + (f" — Check out {events[0]['title']} at {events[0]['venue']}." if events and d == 1 else "."),
            "recommended_stay": f"{hotel['name']} ({hotel['location']}) — ₹{int(hotel['price_per_night'])}/night" if hotel else "Central Heritage Stay",
            "recommended_food": f"{rest['name']} ({rest['cuisine_type']}, {rest['price_range']})" if rest else "Authentic South Indian Thali",
            "tips": "Start early around 7:30 AM to beat midday heat and carry water.",
        })

    budget_map = {"Budget": "₹3,500 - ₹6,000", "Moderate": "₹8,000 - ₹15,000", "Luxury": "₹20,000 - ₹40,000"}
    return {
        "title": f"{days}-Day {', '.join(interests) if interests else 'Discovery'} Trip",
        "summary": f"Curated {days}-day {budget.lower()} itinerary grounded in our verified Tourism Portal places, stays, and dining spots.",
        "estimated_budget": budget_map.get(budget, "₹8,000 - ₹15,000"),
        "days": plan_days,
        "provider": "smart-local-fallback",
    }


async def ai_natural_search(query: str, categories: List[str]) -> Dict[str, Any]:
    sys_prompt = (
        "Extract structured search filters from a tourist's natural language query. "
        "Return JSON with keys: `keywords` (list of strings), `category` (matching one of the provided categories or empty string), "
        "`location` (city/district or empty string), `intent_summary` (short string)."
    )
    user_prompt = f"Query: {query}\nAvailable Categories: {', '.join(categories)}"
    llm_raw = await call_llm(sys_prompt, user_prompt, temperature=0.1)
    if llm_raw:
        parsed = _extract_json_block(llm_raw)
        if parsed and "keywords" in parsed:
            parsed["provider"] = get_active_ai_provider()
            return parsed

    q_lower = query.lower()
    matched_cat = ""
    for c in categories:
        if c.lower().rstrip("s") in q_lower:
            matched_cat = c
            break
    stop_words = {"best", "near", "with", "for", "days", "day", "trip", "places", "place", "to", "visit", "in", "and", "the", "a", "of", "good"}
    keywords = [w for w in re.findall(r"[a-zA-Z]+", q_lower) if w not in stop_words and len(w) > 2]
    return {
        "keywords": keywords[:5],
        "category": matched_cat,
        "location": "",
        "intent_summary": f"Searching for {', '.join(keywords[:4]) or query}" + (f" in category {matched_cat}" if matched_cat else ""),
        "provider": "smart-local-fallback",
    }


async def ai_chat_assistant(
    message: str,
    places: List[Dict[str, Any]],
    events: List[Dict[str, Any]],
    packages: List[Dict[str, Any]],
) -> Dict[str, Any]:
    context = {
        "places": [{"name": p["name"], "location": p["location"], "timings": p["timings"], "best_time": p["best_time_to_visit"]} for p in places[:12]],
        "events": [{"title": e["title"], "date": e["event_date"], "venue": e["venue"]} for e in events[:6]],
        "packages": [{"title": pk["title"], "days": pk["duration_days"], "price": pk["price"]} for pk in packages[:6]],
    }
    sys_prompt = (
        "You are a friendly, concise AI Tourism Assistant for the Tourism Management Portal. "
        "Answer using the provided portal data when relevant. Keep answers under 120 words."
    )
    user_prompt = f"Tourist question: {message}\nPortal Data: {json.dumps(context)}"
    llm_raw = await call_llm(sys_prompt, user_prompt, temperature=0.5)
    if llm_raw:
        return {"reply": llm_raw.strip(), "provider": get_active_ai_provider()}

    msg_lower = message.lower()
    matching_places = [p for p in places if any(word in (p["name"] + " " + p["location"] + " " + p["description"]).lower() for word in msg_lower.split() if len(word) > 3)]
    if "event" in msg_lower or "festival" in msg_lower:
        ev_text = ", ".join(f"{e['title']} ({e['event_date']} at {e['venue']})" for e in events[:3])
        reply = f"Upcoming highlights include: {ev_text}." if ev_text else "Check our Events & Festivals section for upcoming cultural celebrations!"
    elif "package" in msg_lower or "price" in msg_lower or "budget" in msg_lower:
        pk_text = ", ".join(f"{pk['title']} ({pk['duration_days']}D - ₹{int(pk['price'])})" for pk in packages[:3])
        reply = f"Popular tour packages: {pk_text}. You can also use 'Plan Your Trip' for a custom AI itinerary!" if pk_text else "Explore our Packages tab for curated multi-day trips."
    elif matching_places:
        p = matching_places[0]
        reply = f"**{p['name']}** ({p['location']}) — Timings: {p['timings']}, Entry: {p['entry_fee']}, Best time: {p['best_time_to_visit']}. {p['description'][:140]}..."
    else:
        top = ", ".join(p["name"] for p in places[:4])
        reply = f"Welcome! Top destinations in our portal include {top}. Ask me about timings, upcoming festivals, tour packages, or try our AI Trip Planner!"
    return {"reply": reply, "provider": "smart-local-fallback"}


async def ai_summarize_reviews(entity_name: str, reviews: List[Dict[str, Any]]) -> Dict[str, Any]:
    if not reviews:
        return {
            "summary": "No reviews yet. Be the first tourist to share your experience!",
            "pros": [],
            "cons": [],
            "average_rating": 0,
            "provider": "smart-local-fallback",
        }
    avg = round(sum(r["rating"] for r in reviews) / len(reviews), 1)
    sys_prompt = (
        "Summarize tourist reviews into JSON with keys: `summary` (2 sentences), `pros` (list of 2-3 short strings), "
        "`cons` (list of 0-2 short strings)."
    )
    user_prompt = f"Entity: {entity_name}\nReviews:\n" + "\n".join(f"- ({r['rating']}/5) {r['comment']}" for r in reviews[:20])
    llm_raw = await call_llm(sys_prompt, user_prompt, temperature=0.3)
    if llm_raw:
        parsed = _extract_json_block(llm_raw)
        if parsed and "summary" in parsed:
            parsed["average_rating"] = avg
            parsed["provider"] = get_active_ai_provider()
            return parsed

    pos = [r["comment"] for r in reviews if r["rating"] >= 4]
    neg = [r["comment"] for r in reviews if r["rating"] <= 2]
    return {
        "summary": f"Tourists rate {entity_name} {avg}/5 across {len(reviews)} review(s), highlighting its atmosphere and visitor experience.",
        "pros": [p[:90] for p in pos[:2]] or ["Well-rated visitor experience"],
        "cons": [n[:90] for n in neg[:2]] or ["Can get busy during peak weekend hours"],
        "average_rating": avg,
        "provider": "smart-local-fallback",
    }


async def ai_generate_admin_content(entity_type: str, name: str, location: str, keywords: str) -> Dict[str, Any]:
    sys_prompt = (
        "You are a Tourism Content Copywriter. Generate engaging tourism portal copy in JSON with keys: "
        "`description` (2-3 rich sentences), `highlights` (comma-separated 4 highlights), `best_time_to_visit` (short string)."
    )
    user_prompt = f"Type: {entity_type}\nName: {name}\nLocation: {location}\nKeywords: {keywords}"
    llm_raw = await call_llm(sys_prompt, user_prompt, temperature=0.6)
    if llm_raw:
        parsed = _extract_json_block(llm_raw)
        if parsed and "description" in parsed:
            parsed["provider"] = get_active_ai_provider()
            return parsed

    return {
        "description": f"{name} in {location or 'Tamil Nadu'} is a must-visit {entity_type} known for {keywords or 'scenic beauty, rich heritage, and vibrant local culture'}. Visitors can enjoy memorable sightseeing, authentic local cuisine, and well-connected hospitality nearby.",
        "highlights": f"Scenic Views, Cultural Heritage, {keywords or 'Family Friendly'}, Photography Spot",
        "best_time_to_visit": "October - March (Pleasant Weather)",
        "provider": "smart-local-fallback",
    }


async def ai_draft_enquiry_reply(name: str, subject: str, message: str) -> Dict[str, Any]:
    sys_prompt = "Write a polite, helpful, concise customer support reply from a Tourism Portal Admin (under 90 words)."
    user_prompt = f"Tourist Name: {name}\nSubject: {subject}\nMessage: {message}"
    llm_raw = await call_llm(sys_prompt, user_prompt, temperature=0.4)
    if llm_raw:
        return {"draft_reply": llm_raw.strip(), "provider": get_active_ai_provider()}

    return {
        "draft_reply": (
            f"Dear {name},\n\nThank you for reaching out regarding \"{subject}\". "
            "Our tourism desk has reviewed your request and will be glad to assist you with timings, guided packages, "
            "and nearby stay recommendations. Please let us know your preferred travel dates so we can share a tailored plan.\n\n"
            "Warm regards,\nTourism Portal Support Team"
        ),
        "provider": "smart-local-fallback",
    }
