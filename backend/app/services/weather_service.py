import logging
from datetime import datetime, timedelta
from typing import Any, Dict, List, Optional

import requests

from config import settings

logger = logging.getLogger(__name__)

# All 28 Indian States + 8 Union Territories with capital/hub coordinates
INDIA_STATES: List[Dict[str, Any]] = [
    # North India
    {"state": "Delhi", "capital": "New Delhi", "region": "North", "lat": 28.6139, "lon": 77.2090},
    {"state": "Haryana", "capital": "Chandigarh", "region": "North", "lat": 30.7333, "lon": 76.7794},
    {"state": "Himachal Pradesh", "capital": "Shimla", "region": "North", "lat": 31.1048, "lon": 77.1734},
    {"state": "Jammu & Kashmir", "capital": "Srinagar", "region": "North", "lat": 34.0837, "lon": 74.7973},
    {"state": "Ladakh", "capital": "Leh", "region": "North", "lat": 34.1526, "lon": 77.5771},
    {"state": "Punjab", "capital": "Amritsar", "region": "North", "lat": 31.6340, "lon": 74.8723},
    {"state": "Rajasthan", "capital": "Jaipur", "region": "North", "lat": 26.9124, "lon": 75.7873},
    {"state": "Uttar Pradesh", "capital": "Lucknow", "region": "North", "lat": 26.8467, "lon": 80.9462},
    {"state": "Uttarakhand", "capital": "Dehradun", "region": "North", "lat": 30.3165, "lon": 78.0322},
    {"state": "Chandigarh", "capital": "Chandigarh", "region": "North", "lat": 30.7333, "lon": 76.7794},
    # West India
    {"state": "Goa", "capital": "Panaji", "region": "West", "lat": 15.4909, "lon": 73.8278},
    {"state": "Gujarat", "capital": "Ahmedabad", "region": "West", "lat": 23.0225, "lon": 72.5714},
    {"state": "Maharashtra", "capital": "Mumbai", "region": "West", "lat": 19.0760, "lon": 72.8777},
    {"state": "Dadra & Nagar Haveli and Daman & Diu", "capital": "Daman", "region": "West", "lat": 20.3974, "lon": 72.8328},
    # Central India
    {"state": "Chhattisgarh", "capital": "Raipur", "region": "Central", "lat": 21.2514, "lon": 81.6296},
    {"state": "Madhya Pradesh", "capital": "Bhopal", "region": "Central", "lat": 23.2599, "lon": 77.4126},
    # South India
    {"state": "Andhra Pradesh", "capital": "Visakhapatnam", "region": "South", "lat": 17.6868, "lon": 83.2185},
    {"state": "Karnataka", "capital": "Bengaluru", "region": "South", "lat": 12.9716, "lon": 77.5946},
    {"state": "Kerala", "capital": "Kochi", "region": "South", "lat": 9.9312, "lon": 76.2673},
    {"state": "Tamil Nadu", "capital": "Chennai", "region": "South", "lat": 13.0827, "lon": 80.2707},
    {"state": "Telangana", "capital": "Hyderabad", "region": "South", "lat": 17.3850, "lon": 78.4867},
    {"state": "Puducherry", "capital": "Puducherry", "region": "South", "lat": 11.9416, "lon": 79.8083},
    {"state": "Lakshadweep", "capital": "Kavaratti", "region": "South", "lat": 10.5667, "lon": 72.6417},
    {"state": "Andaman & Nicobar Islands", "capital": "Port Blair", "region": "South", "lat": 11.6234, "lon": 92.7265},
    # East India
    {"state": "Bihar", "capital": "Patna", "region": "East", "lat": 25.5941, "lon": 85.1376},
    {"state": "Jharkhand", "capital": "Ranchi", "region": "East", "lat": 23.3441, "lon": 85.3096},
    {"state": "Odisha", "capital": "Bhubaneswar", "region": "East", "lat": 20.2961, "lon": 85.8245},
    {"state": "West Bengal", "capital": "Kolkata", "region": "East", "lat": 22.5726, "lon": 88.3639},
    # North-East India
    {"state": "Arunachal Pradesh", "capital": "Itanagar", "region": "North-East", "lat": 27.0844, "lon": 93.6053},
    {"state": "Assam", "capital": "Guwahati", "region": "North-East", "lat": 26.1445, "lon": 91.7362},
    {"state": "Manipur", "capital": "Imphal", "region": "North-East", "lat": 24.8170, "lon": 93.9368},
    {"state": "Meghalaya", "capital": "Shillong", "region": "North-East", "lat": 25.5788, "lon": 91.8933},
    {"state": "Mizoram", "capital": "Aizawl", "region": "North-East", "lat": 23.7271, "lon": 92.7176},
    {"state": "Nagaland", "capital": "Kohima", "region": "North-East", "lat": 25.6751, "lon": 94.1086},
    {"state": "Sikkim", "capital": "Gangtok", "region": "North-East", "lat": 27.3389, "lon": 88.6065},
    {"state": "Tripura", "capital": "Agartala", "region": "North-East", "lat": 23.8315, "lon": 91.2868},
]

_CITY_ALIASES = {
    "bangalore": "Karnataka",
    "pune": "Maharashtra",
    "noida": "Uttar Pradesh",
    "kanpur": "Uttar Pradesh",
    "varanasi": "Uttar Pradesh",
    "agra": "Uttar Pradesh",
    "surat": "Gujarat",
    "vadodara": "Gujarat",
    "indore": "Madhya Pradesh",
    "udaipur": "Rajasthan",
    "jodhpur": "Rajasthan",
    "trivandrum": "Kerala",
    "thiruvananthapuram": "Kerala",
    "coimbatore": "Tamil Nadu",
    "madurai": "Tamil Nadu",
    "mysuru": "Karnataka",
    "mysore": "Karnataka",
    "nagpur": "Maharashtra",
    "amritsar": "Punjab",
    "ludhiana": "Punjab",
    "delhi": "Delhi",
    "new delhi": "Delhi",
}


def resolve_india_location(place: Optional[str]) -> Dict[str, Any]:
    """Resolve an Indian state or city name strictly within India."""
    raw = (place or settings.DEFAULT_CITY or "Delhi").strip()
    norm = raw.lower()

    # Exact match on state or capital
    for entry in INDIA_STATES:
        if entry["state"].lower() == norm or entry["capital"].lower() == norm:
            return entry

    # Common Indian city aliases
    if norm in _CITY_ALIASES:
        target_state = _CITY_ALIASES[norm]
        for entry in INDIA_STATES:
            if entry["state"] == target_state:
                return {**entry, "capital": raw.title()}

    # Partial match on Indian state name
    for entry in INDIA_STATES:
        if norm in entry["state"].lower() or norm in entry["capital"].lower():
            return entry

    # Query Open-Meteo Geocoding strictly constrained to India (IN)
    try:
        geo = requests.get(
            "https://geocoding-api.open-meteo.com/v1/search",
            params={
                "name": raw,
                "count": 5,
                "language": "en",
                "format": "json",
                "countryCode": "IN",
            },
            timeout=5,
        )
        if geo.status_code == 200 and geo.json().get("results"):
            for loc in geo.json()["results"]:
                if loc.get("country_code") == "IN":
                    return {
                        "state": loc.get("admin1") or "India",
                        "capital": loc.get("name", raw.title()),
                        "region": "India",
                        "lat": loc["latitude"],
                        "lon": loc["longitude"],
                    }
    except Exception:
        pass

    # Fallback to New Delhi, India if non-Indian place (e.g. legacy "London") was passed
    return INDIA_STATES[0]


def _classify_weather(temp_c: float, condition_text: str, is_rain: bool = False) -> Dict[str, Any]:
    cond_lower = condition_text.lower()
    if is_rain or any(k in cond_lower for k in ["rain", "drizzle", "shower", "storm", "thunder"]):
        category = "Rainy"
        guidance = (
            "Monsoon/rain alert — prioritize quick-dry bottoms, water-resistant outerwear, and closed footwear."
        )
        layering = "Recommended: Light water-resistant jacket or trench + closed-toe shoes."
    elif temp_c <= 15.0 or any(k in cond_lower for k in ["snow", "sleet", "frost", "cold", "blizzard"]):
        category = "Cold"
        guidance = (
            "Chilly temperatures — layer knitwear or a structured coat over your base top."
        )
        layering = "Recommended: Base top + cardigan or blazer + warm outerwear."
    elif temp_c >= 26.0 or any(k in cond_lower for k in ["clear", "sunny", "fair"]):
        category = "Sunny"
        if temp_c >= 30.0:
            guidance = (
                "Warm Indian sunshine — choose breathable cotton or linen pieces and skip heavy layers."
            )
            layering = "Recommended: Single breathable cotton/linen layer; avoid heavy outerwear."
        else:
            guidance = (
                "Pleasant sunny conditions — versatile single layers or light separates work best."
            )
            layering = "Recommended: Light top + trousers/skirt; optional airy overshirt."
    else:
        category = "Cloudy"
        guidance = (
            "Mild, overcast skies — balanced transitional pieces and an optional light layer fit well."
        )
        layering = "Recommended: Transitional top + light cardigan or overshirt."

    return {
        "weather_category": category,
        "guidance": guidance,
        "layering_tip": layering,
    }


def _wmo_code_to_description(code: int) -> tuple[str, bool]:
    if code == 0:
        return "Clear sky", False
    if code in (1, 2):
        return "Partly cloudy", False
    if code == 3:
        return "Overcast clouds", False
    if code in (45, 48):
        return "Misty / Foggy", False
    if code in (51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82, 95, 96, 99):
        return "Rain showers", True
    if code in (71, 73, 75, 77, 85, 86):
        return "Snowy", False
    return "Mild clouds", False


def fetch_weather_for_city(city: str) -> Dict[str, Any]:
    loc = resolve_india_location(city)
    city_name = loc["capital"]
    state_name = loc["state"]

    # 1. Use OpenWeatherMap scoped to India (,IN) if OPENWEATHER_API_KEY is configured
    if settings.OPENWEATHER_API_KEY:
        try:
            resp = requests.get(
                "https://api.openweathermap.org/data/2.5/weather",
                params={
                    "lat": loc["lat"],
                    "lon": loc["lon"],
                    "appid": settings.OPENWEATHER_API_KEY,
                    "units": "metric",
                },
                timeout=6,
            )
            if resp.status_code == 200:
                data = resp.json()
                temp_c = float(data["main"]["temp"])
                feels_like = float(data["main"]["feels_like"])
                humidity = int(data["main"]["humidity"])
                wind_kmh = round(float(data.get("wind", {}).get("speed", 0.0)) * 3.6, 1)
                cond = data["weather"][0]["description"].title()
                main_cond = data["weather"][0]["main"].lower()
                is_rain = main_cond in ("rain", "drizzle", "thunderstorm")
                advice = _classify_weather(temp_c, cond, is_rain=is_rain)
                return {
                    "city": city_name,
                    "state": state_name,
                    "country": "India",
                    "temperature_c": round(temp_c, 1),
                    "feels_like_c": round(feels_like, 1),
                    "humidity": humidity,
                    "wind_kmh": wind_kmh,
                    "condition": cond,
                    "source": "openweathermap",
                    **advice,
                }
        except Exception as exc:
            logger.warning("OpenWeatherMap request failed: %s", exc)

    # 2. Open-Meteo free live weather API using exact Indian state coordinates
    try:
        wx = requests.get(
            "https://api.open-meteo.com/v1/forecast",
            params={
                "latitude": loc["lat"],
                "longitude": loc["lon"],
                "current": "temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m",
                "timezone": "Asia/Kolkata",
            },
            timeout=6,
        )
        if wx.status_code == 200:
            cur = wx.json()["current"]
            temp_c = float(cur["temperature_2m"])
            feels_like = float(cur["apparent_temperature"])
            humidity = int(cur["relative_humidity_2m"])
            wind_kmh = round(float(cur["wind_speed_10m"]), 1)
            cond, is_rain = _wmo_code_to_description(int(cur["weather_code"]))
            advice = _classify_weather(temp_c, cond, is_rain=is_rain)
            return {
                "city": city_name,
                "state": state_name,
                "country": "India",
                "temperature_c": round(temp_c, 1),
                "feels_like_c": round(feels_like, 1),
                "humidity": humidity,
                "wind_kmh": wind_kmh,
                "condition": cond,
                "source": "open-meteo",
                **advice,
            }
    except Exception as exc:
        logger.warning("Open-Meteo weather lookup failed: %s", exc)

    # 3. Offline fallback tailored to India
    advice = _classify_weather(24.0, "Partly Cloudy", is_rain=False)
    return {
        "city": city_name,
        "state": state_name,
        "country": "India",
        "temperature_c": 24.0,
        "feels_like_c": 24.0,
        "humidity": 52,
        "wind_kmh": 10.0,
        "condition": "Partly Cloudy (Offline Fallback)",
        "source": "offline-fallback",
        **advice,
    }


def fetch_weekly_forecast(city: str) -> Dict[str, Any]:
    """Return 7-day daily forecast for an Indian state/city."""
    loc = resolve_india_location(city)
    city_name = loc["capital"]
    state_name = loc["state"]

    try:
        wx = requests.get(
            "https://api.open-meteo.com/v1/forecast",
            params={
                "latitude": loc["lat"],
                "longitude": loc["lon"],
                "daily": "temperature_2m_max,temperature_2m_min,weather_code",
                "forecast_days": 7,
                "timezone": "Asia/Kolkata",
            },
            timeout=6,
        )
        if wx.status_code == 200:
            daily = wx.json()["daily"]
            days: List[Dict[str, Any]] = []
            for idx, date_str in enumerate(daily["time"]):
                t_max = float(daily["temperature_2m_max"][idx])
                t_min = float(daily["temperature_2m_min"][idx])
                avg_t = (t_max + t_min) / 2.0
                cond, is_rain = _wmo_code_to_description(int(daily["weather_code"][idx]))
                advice = _classify_weather(avg_t, cond, is_rain=is_rain)
                dt = datetime.strptime(date_str, "%Y-%m-%d").date()
                days.append(
                    {
                        "date": date_str,
                        "day_name": dt.strftime("%a"),
                        "day_label": dt.strftime("%b %d"),
                        "temp_max_c": round(t_max, 1),
                        "temp_min_c": round(t_min, 1),
                        "condition": cond,
                        "weather_category": advice["weather_category"],
                        "layering_tip": advice["layering_tip"],
                    }
                )
            return {
                "city": city_name,
                "state": state_name,
                "country": "India",
                "source": "open-meteo",
                "days": days,
            }
    except Exception as exc:
        logger.warning("Weekly forecast lookup failed: %s", exc)

    today = datetime.now().date()
    sample_pattern = [
        (26.0, 16.0, "Clear Sky", False),
        (27.5, 17.0, "Partly Cloudy", False),
        (23.0, 15.5, "Rain Showers", True),
        (25.0, 16.0, "Overcast Clouds", False),
        (19.0, 11.5, "Cool Breeze", False),
        (27.0, 17.5, "Clear Sky", False),
        (25.5, 16.5, "Partly Cloudy", False),
    ]
    days = []
    for i, (tmax, tmin, cond, is_rain) in enumerate(sample_pattern):
        dt = today + timedelta(days=i)
        advice = _classify_weather((tmax + tmin) / 2.0, cond, is_rain=is_rain)
        days.append(
            {
                "date": dt.isoformat(),
                "day_name": dt.strftime("%a"),
                "day_label": dt.strftime("%b %d"),
                "temp_max_c": tmax,
                "temp_min_c": tmin,
                "condition": cond,
                "weather_category": advice["weather_category"],
                "layering_tip": advice["layering_tip"],
            }
        )
    return {
        "city": city_name,
        "state": state_name,
        "country": "India",
        "source": "offline-fallback",
        "days": days,
    }
