
"use strict";

// ========================================
// GET HTML ELEMENTS
// ========================================

const searchForm = document.getElementById("search-form");
const cityInput = document.getElementById("city-input");
const searchButton = document.getElementById("search-button");

const suggestionsBox = document.getElementById("city-suggestions");
const statusMessage = document.getElementById("status-message");
const weatherCard = document.getElementById("weather-card");

const cityName = document.getElementById("city-name");
const locationDetails = document.getElementById("location-details");
const temperature = document.getElementById("temperature");
const weatherDescription = document.getElementById("weather-description");
const weatherIcon = document.getElementById("weather-icon");

const feelsLike = document.getElementById("feels-like");
const humidity = document.getElementById("humidity");
const windSpeed = document.getElementById("wind-speed");
const precipitation = document.getElementById("precipitation");
const feelsLikeDetail = document.getElementById("feels-like-detail");
const updatedTime = document.getElementById("updated-time");

// ========================================
// APPLICATION STATE
// ========================================

let selectedLocation = null;
let currentSuggestions = [];

let debounceTimer;
let suggestionRequest = 0;
let weatherRequest = 0;

// ========================================
// SHOW STATUS MESSAGE
// ========================================

function showStatus(message, type = "") {
    statusMessage.textContent = message;
    statusMessage.className = "status-message " + type;
}

// ========================================
// CITY SEARCH API
// ========================================

async function searchCities(query) {

    const url =
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=10&language=en&format=json`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Unable to connect to the city search service.");
    }

    const data = await response.json();

    return data.results || [];
}

// ========================================
// DISPLAY CITY SUGGESTIONS
// ========================================

function displaySuggestions(cities) {

    currentSuggestions = cities;

    suggestionsBox.replaceChildren();
    suggestionsBox.classList.remove("hidden");

    if (cities.length === 0) {

        const message = document.createElement("div");

        message.className = "suggestions-empty";
        message.textContent = "No matching cities found.";

        suggestionsBox.appendChild(message);

        return;
    }

    cities.forEach((city, index) => {

        const button = document.createElement("button");

        button.type = "button";
        button.className = "suggestion-item";
        button.setAttribute("role", "option");
        button.dataset.index = index;

        const icon = document.createElement("span");

        icon.className = "suggestion-icon";
        icon.textContent = "📍";

        const info = document.createElement("span");

        info.className = "suggestion-info";

        const name = document.createElement("span");

        name.className = "suggestion-name";
        name.textContent = city.name;

        const details = document.createElement("span");

        details.className = "suggestion-location";

        details.textContent = [
            city.admin1,
            city.country
        ].filter(Boolean).join(", ");

        info.append(name, details);
        button.append(icon, info);

        suggestionsBox.appendChild(button);
    });
}

// ========================================
// LIVE SEARCH WHILE TYPING
// ========================================

cityInput.addEventListener("input", function () {

    const query = cityInput.value.trim();

    selectedLocation = null;

    clearTimeout(debounceTimer);

    const requestId = ++suggestionRequest;

    if (query.length < 2) {

        suggestionsBox.classList.add("hidden");
        suggestionsBox.replaceChildren();

        return;
    }

    debounceTimer = setTimeout(async function () {

        try {

            const cities = await searchCities(query);

            // Prevent old responses from replacing new ones
            if (requestId !== suggestionRequest) return;

            displaySuggestions(cities);

        } catch (error) {

            if (requestId !== suggestionRequest) return;

            console.error("City search error:", error);

            suggestionsBox.classList.add("hidden");
        }

    }, 350);
});

// ========================================
// SELECT A CITY
// ========================================

suggestionsBox.addEventListener("click", function (event) {

    const button = event.target.closest(".suggestion-item");

    if (!button) return;

    const index = Number(button.dataset.index);

    const city = currentSuggestions[index];

    if (!city) return;

    selectedLocation = city;

    cityInput.value = city.name;

    // Invalidate any pending suggestion request
    suggestionRequest++;

    clearTimeout(debounceTimer);

    suggestionsBox.classList.add("hidden");

    getWeather(city);
});

// ========================================
// HIDE SUGGESTIONS ON OUTSIDE CLICK
// ========================================

document.addEventListener("click", function (event) {

    if (!event.target.closest(".search-wrap")) {

        suggestionsBox.classList.add("hidden");
    }
});

// ========================================
// WEATHER CONDITION INFORMATION
// ========================================

function getWeatherInfo(code, isDay) {

    const weatherCodes = {

        0: ["Clear sky", isDay ? "☀️" : "🌙"],
        1: ["Mainly clear", isDay ? "🌤️" : "🌙"],
        2: ["Partly cloudy", "⛅"],
        3: ["Overcast", "☁️"],

        45: ["Foggy", "🌫️"],
        48: ["Depositing rime fog", "🌫️"],

        51: ["Light drizzle", "🌦️"],
        53: ["Moderate drizzle", "🌦️"],
        55: ["Dense drizzle", "🌧️"],

        56: ["Light freezing drizzle", "🌧️"],
        57: ["Dense freezing drizzle", "🌧️"],

        61: ["Slight rain", "🌧️"],
        63: ["Moderate rain", "🌧️"],
        65: ["Heavy rain", "🌧️"],

        66: ["Light freezing rain", "🌧️"],
        67: ["Heavy freezing rain", "🌧️"],

        71: ["Slight snowfall", "🌨️"],
        73: ["Moderate snowfall", "🌨️"],
        75: ["Heavy snowfall", "❄️"],
        77: ["Snow grains", "❄️"],

        80: ["Slight rain showers", "🌦️"],
        81: ["Moderate rain showers", "🌧️"],
        82: ["Violent rain showers", "⛈️"],

        85: ["Slight snow showers", "🌨️"],
        86: ["Heavy snow showers", "❄️"],

        95: ["Thunderstorm", "⛈️"],
        96: ["Thunderstorm with hail", "⛈️"],
        99: ["Thunderstorm with heavy hail", "⛈️"]
    };

    return weatherCodes[code] || ["Unknown weather", "🌡️"];
}

// ========================================
// FETCH WEATHER DATA
// ========================================

async function getWeather(location) {

    if (!location) {

        showStatus("Please select a valid city.", "error");

        return;
    }

    const requestId = ++weatherRequest;

    searchButton.disabled = true;
    searchButton.textContent = "Loading...";

    weatherCard.classList.add("hidden");

    showStatus("Fetching the latest weather information...");

    try {

        const weatherURL =
            `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m&timezone=auto`;

        const response = await fetch(weatherURL);

        if (!response.ok) {

            throw new Error("Unable to retrieve weather information.");
        }

        const data = await response.json();

        if (!data.current || !data.current_units) {

            throw new Error("Weather information is currently unavailable.");
        }

        // Ignore older weather requests
        if (requestId !== weatherRequest) return;

        displayWeather(location, data);

        showStatus("Weather updated successfully.");

    } catch (error) {

        if (requestId !== weatherRequest) return;

        console.error("Weather API Error:", error);

        showStatus(
            error.message || "Something went wrong. Please try again.",
            "error"
        );

    } finally {

        if (requestId === weatherRequest) {

            searchButton.disabled = false;
            searchButton.textContent = "Search";
        }
    }
}

// ========================================
// DISPLAY WEATHER DATA
// ========================================

function displayWeather(location, data) {

    const current = data.current;
    const units = data.current_units;

    const weather = getWeatherInfo(
        current.weather_code,
        current.is_day
    );

    // City information
    cityName.textContent = location.name;

    locationDetails.textContent = [
        location.admin1,
        location.country
    ].filter(Boolean).join(", ");

    // Temperature
    temperature.textContent =
        Math.round(current.temperature_2m);

    weatherDescription.textContent = weather[0];

    weatherIcon.textContent = weather[1];

    // Feels-like temperature
    feelsLike.textContent =
        `Feels like ${Math.round(current.apparent_temperature)}${units.temperature_2m}`;

    feelsLikeDetail.textContent =
        `${Math.round(current.apparent_temperature)}${units.temperature_2m}`;

    // Humidity
    humidity.textContent =
        `${current.relative_humidity_2m}${units.relative_humidity_2m}`;

    // Wind speed
    windSpeed.textContent =
        `${current.wind_speed_10m} ${units.wind_speed_10m}`;

    // Precipitation
    precipitation.textContent =
        `${current.precipitation} ${units.precipitation}`;

    // Observation time
    updatedTime.textContent =
        `Local observation time: ${current.time.replace("T", " ")}`;

    weatherCard.classList.remove("hidden");
}

// ========================================
// SEARCH FORM SUBMISSION
// ========================================

searchForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const query = cityInput.value.trim();

    if (!query) {

        showStatus("Please enter a city name.", "error");

        return;
    }

    // Use the selected suggestion if available
    if (selectedLocation && selectedLocation.name === query) {

        getWeather(selectedLocation);

        return;
    }

    searchButton.disabled = true;
    searchButton.textContent = "Searching...";

    try {

        const cities = await searchCities(query);

        if (cities.length === 0) {

            throw new Error("City not found. Please try another city.");
        }

        // Use the first matching city
        selectedLocation = cities[0];

        cityInput.value = selectedLocation.name;

        await getWeather(selectedLocation);

    } catch (error) {

        console.error("Search Error:", error);

        showStatus(error.message, "error");

    } finally {

        searchButton.disabled = false;
        searchButton.textContent = "Search";
    }
});
