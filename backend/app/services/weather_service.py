import logging
from datetime import datetime, timedelta
from typing import Any, Dict, List

import requests

from config import settings

logger = logging.getLogger(__name__)


def _classify_weather(temp_c: float, condition_text: str, is_rain: bool = False) -> Dict[str, Any]:
    cond_lower = condition_text.lower()
    if is_rain or any(k in cond_lower for k in ["rain", "drizzle", "shower", "storm", "thunder"]):
        category = "Rainy"
        guidance = (
            "Rain expected — prioritize water-resistant outerwear, darker hems, and closed footwear."
        )
        layering = "Recommended: Trench coat or lightweight shell + closed-toe shoes."
    elif temp_c <= 13.0 or any(k in cond_lower for k in ["snow", "sleet", "frost", "cold", "blizzard"]):
        category = "Cold"
        guidance = (
            "Chilly temperatures — layer knitwear or a structured coat over your base top."
        )
        layering = "Recommended: Base top + cardigan or blazer + outerwear coat."
    elif temp_c >= 24.0 or any(k in cond_lower for k in ["clear", "sunny", "fair"]):
        category = "Sunny"
        if temp_c >= 26.0:
            guidance = (
                "Warm weather — choose breathable cotton or linen pieces and skip heavy outerwear."
            )
            layering = "Recommended: Single light layer; avoid wool or heavy coats."
        else:
            guidance = (
                "Pleasant sunny conditions — versatile single layers or light separates work best."
            )
            layering = "Recommended: Light top + trousers/skirt; optional light overshirt."
    else:
        category = "Cloudy"
        guidance = (
            "Mild, overcast skies — balanced transitional pieces and an optional light layer fit well."
        )
        layering = "Recommended: Transitional top + light cardigan or jacket."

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
        return "Foggy", False
    if code in (51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82, 95, 96, 99):
        return "Rain showers", True
    if code in (71, 73, 75, 77, 85, 86):
        return "Snowy", False
    return "Mild clouds", False


def fetch_weather_for_city(city: str) -> Dict[str, Any]:
    clean_city = (city or settings.DEFAULT_CITY or "London").strip()

    # 1. Use OpenWeatherMap if OPENWEATHER_API_KEY is configured
    if settings.OPENWEATHER_API_KEY:
        try:
            resp = requests.get(
                "https://api.openweathermap.org/data/2.5/weather",
                params={
                    "q": clean_city,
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
                    "city": data.get("name", clean_city),
                    "country": data.get("sys", {}).get("country", ""),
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

    # 2. Fallback to Open-Meteo free live weather API (no API key required)
    try:
        geo = requests.get(
            "https://geocoding-api.open-meteo.com/v1/search",
            params={"name": clean_city, "count": 1, "language": "en", "format": "json"},
            timeout=6,
        )
        if geo.status_code == 200 and geo.json().get("results"):
            loc = geo.json()["results"][0]
            lat, lon = loc["latitude"], loc["longitude"]
            wx = requests.get(
                "https://api.open-meteo.com/v1/forecast",
                params={
                    "latitude": lat,
                    "longitude": lon,
                    "current": "temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m",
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
                    "city": loc.get("name", clean_city),
                    "country": loc.get("country_code", ""),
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

    # 3. Deterministic offline fallback if no network is reachable
    advice = _classify_weather(20.0, "Partly Cloudy", is_rain=False)
    return {
        "city": clean_city,
        "country": "",
        "temperature_c": 20.0,
        "feels_like_c": 19.5,
        "humidity": 54,
        "wind_kmh": 11.0,
        "condition": "Partly Cloudy (Offline Fallback)",
        "source": "offline-fallback",
        **advice,
    }


def fetch_weekly_forecast(city: str) -> Dict[str, Any]:
    """Return 7-day daily forecast starting today for the Weekly Outfit Planner."""
    clean_city = (city or settings.DEFAULT_CITY or "London").strip()
    try:
        geo = requests.get(
            "https://geocoding-api.open-meteo.com/v1/search",
            params={"name": clean_city, "count": 1, "language": "en", "format": "json"},
            timeout=6,
        )
        if geo.status_code == 200 and geo.json().get("results"):
            loc = geo.json()["results"][0]
            wx = requests.get(
                "https://api.open-meteo.com/v1/forecast",
                params={
                    "latitude": loc["latitude"],
                    "longitude": loc["longitude"],
                    "daily": "temperature_2m_max,temperature_2m_min,weather_code",
                    "forecast_days": 7,
                    "timezone": "auto",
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
                    "city": loc.get("name", clean_city),
                    "country": loc.get("country_code", ""),
                    "source": "open-meteo",
                    "days": days,
                }
    except Exception as exc:
        logger.warning("Weekly forecast lookup failed: %s", exc)

    today = datetime.now().date()
    sample_pattern = [
        (21.0, 14.0, "Partly Cloudy", False),
        (23.5, 15.0, "Clear Sky", False),
        (17.0, 11.5, "Rain Showers", True),
        (18.5, 12.0, "Overcast Clouds", False),
        (12.0, 6.5, "Crisp & Cold", False),
        (22.0, 14.5, "Clear Sky", False),
        (20.0, 13.0, "Partly Cloudy", False),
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
        "city": clean_city,
        "country": "",
        "source": "offline-fallback",
        "days": days,
    }
