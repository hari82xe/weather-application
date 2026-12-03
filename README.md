
# WeatherNow – Real-Time Weather Dashboard

WeatherNow is a responsive weather dashboard that allows users to search for cities around the world and view their current weather conditions. It uses asynchronous JavaScript and REST APIs to retrieve and display live weather information.

## Features

- **Live City Search:** Search for cities by typing their names.
- **City Suggestions:** Displays multiple matching cities with their region and country.
- **Current Temperature:** Shows the current temperature in Celsius.
- **Weather Conditions:** Displays weather descriptions and corresponding icons.
- **Humidity:** Shows the current relative humidity.
- **Wind Speed:** Displays wind speed information.
- **Feels-Like Temperature:** Shows the apparent temperature.
- **Precipitation:** Displays current precipitation measurements.
- **Error Handling:** Handles invalid city names and failed API requests.
- **Responsive Design:** Works across desktop, tablet and mobile devices.
- **Dynamic Updates:** Updates the dashboard based on the selected city.

## Technologies Used

- HTML5 – Structure of the application
- CSS3 – Styling and responsive design
- JavaScript (ES6+) – Application logic and DOM manipulation
- Fetch API – Retrieving data from REST APIs
- Async/Await – Handling asynchronous operations
- JSON – Processing API responses
- Open-Meteo API – Weather information and city search

## APIs Used

**1. Open-Meteo Geocoding API**

Used to search for cities and retrieve their geographical coordinates.

https://open-meteo.com/en/docs/geocoding-api

**2. Open-Meteo Weather API**

Used to retrieve current weather information based on latitude and longitude.

https://open-meteo.com/en/docs

## Project Structure

```text
WeatherNow/
│
├── index.html
├── style.css
├── script.js
└── README.md
```

## How to Run

1. Download or clone this repository.
2. Open the project folder in Visual Studio Code.
3. Open the folder using the Live Server extension.
4. Open the application in your browser.
5. Type a city name in the search box.
6. Select a city from the suggestions to view its weather.

**Requirements:**
- Internet connection
- Modern web browser
- No API key required

## Concepts Practised

- Fetch API and RESTful API integration
- Asynchronous JavaScript using async/await
- Promises and JSON parsing
- Try, catch and finally error handling
- DOM manipulation and event handling
- Dynamic search suggestions
- Debouncing user input
- Working with nested JSON objects
- Responsive web design

