const celsiusBtn = document.getElementById("celsiusBtn");
const fahrenheitBtn = document.getElementById("fahrenheitBtn");
const addFavoriteBtn = document.getElementById("addFavoriteBtn");
const favoriteList = document.getElementById("favoriteList");

let currentCity = "";

// API Configuration
const API_KEY = "0414ddefb05bc744be54febeb967f2ae";
const BASE_URL = "https://api.openweathermap.org/data/2.5/weather";

const FORECAST_URL = "https://api.openweathermap.org/data/2.5/forecast";
// DOM Elements
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const locationBtn = document.getElementById("locationBtn");
const forecastContainer = document.getElementById("forecastContainer");

const loader = document.getElementById("loader");
const errorMessage = document.getElementById("errorMessage");

// Weather Display
const cityName = document.getElementById("cityName");
const temperature = document.getElementById("temperature");
const condition = document.getElementById("condition");
const humidity = document.getElementById("humidity");
const wind = document.getElementById("wind");
const pressure = document.getElementById("pressure");
const feelsLike = document.getElementById("feelsLike");
const weatherIcon = document.getElementById("weatherIcon");

// Temperature Unit
let currentUnit = "metric";

searchBtn.addEventListener("click", () => {

    const city = cityInput.value.trim();

    if(city === ""){
        showError("Please enter a city name.");
        return;
    }

    hideError();

    getWeather(city);

});

cityInput.addEventListener("keypress", (event) => {

    if(event.key === "Enter"){
        searchBtn.click();
    }

});

function showError(message){

    errorMessage.textContent = message;
    errorMessage.classList.remove("hidden");

}

function hideError(){

    errorMessage.classList.add("hidden");

}

function showLoader(){

    loader.classList.remove("hidden");

}

function hideLoader(){

    loader.classList.add("hidden");

}
async function getWeather(city) {

   currentCity = city;

    showLoader();
    hideError();

    try {

        const response = await fetch(
            `${BASE_URL}?q=${city}&appid=${API_KEY}&units=${currentUnit}`
        );

        if (!response.ok) {
            throw new Error("City not found.");
        }

        const data = await response.json();

        displayWeather(data);
        getForecast(city);

    } catch (error) {

        showError(error.message);

    } finally {

        hideLoader();

    }

}
function displayWeather(data) {

    cityName.textContent = data.name;

    temperature.textContent = `${Math.round(data.main.temp)}°`;

    condition.textContent = data.weather[0].main;

    humidity.textContent = `${data.main.humidity}%`;

    wind.textContent = `${data.wind.speed} m/s`;

    pressure.textContent = `${data.main.pressure} hPa`;

    feelsLike.textContent = `${Math.round(data.main.feels_like)}°`;

    weatherIcon.src =
        `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;

        localStorage.setItem("lastCity", data.name);
}

celsiusBtn.addEventListener("click", () => {

    currentUnit = "metric";

    celsiusBtn.classList.add("active");
    fahrenheitBtn.classList.remove("active");

    if(currentCity){
        getWeather(currentCity);
    }

});

fahrenheitBtn.addEventListener("click", () => {

    currentUnit = "imperial";

    fahrenheitBtn.classList.add("active");
    celsiusBtn.classList.remove("active");

    if(currentCity){
        getWeather(currentCity);
    }

});

window.addEventListener("load", () => {

    loadFavorites();

    const lastCity = localStorage.getItem("lastCity");

    if(lastCity){
        getWeather(lastCity);
    }

});

locationBtn.addEventListener("click", () => {

    if (!navigator.geolocation) {
        showError("Geolocation is not supported by your browser.");
        return;
    }

    showLoader();

    navigator.geolocation.getCurrentPosition(
        async (position) => {

            const lat = position.coords.latitude;
            const lon = position.coords.longitude;

            try {

                const response = await fetch(
                    `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=${currentUnit}`
                );

                const data = await response.json();

                displayWeather(data);
                getForecast(data.name);

            } catch (error) {
                showError("Unable to fetch location weather.");
            } finally {
                hideLoader();
            }

        },
        () => {
            hideLoader();
            showError("Location access denied.");
        }
    );

});

const hour = new Date().getHours();

if(hour >= 18 || hour <= 6){
    document.body.classList.add("night");
}

async function getForecast(city){

    try{

        const response = await fetch(
            `${FORECAST_URL}?q=${city}&appid=${API_KEY}&units=${currentUnit}`
        );

        if(!response.ok){
            throw new Error("Forecast not available.");
        }

        const data = await response.json();

        displayForecast(data.list);

    }catch(error){

        console.log(error);
        forecastContainer.innerHTML =
            "<p>Forecast unavailable.</p>";

    }

}

function displayForecast(forecastList){

    if(!forecastList){
        return;
    }

    forecastContainer.innerHTML = "";

    const dailyForecast = forecastList.filter(item =>
        item.dt_txt.includes("12:00:00")
    );

    dailyForecast.forEach(day=>{

        const card=document.createElement("div");

        card.className="forecast-card";

        const date=new Date(day.dt_txt);

        card.innerHTML=`
            <h4>${date.toLocaleDateString("en-US",{weekday:"short"})}</h4>
            <img src="https://openweathermap.org/img/wn/${day.weather[0].icon}@2x.png">
            <p>${Math.round(day.main.temp)}°</p>
            <p>${day.weather[0].main}</p>
        `;

        forecastContainer.appendChild(card);

    });

}

function loadFavorites(){

    favoriteList.innerHTML = "";

    const favorites =
        JSON.parse(localStorage.getItem("favorites")) || [];

    favorites.forEach(city => {

        const li = document.createElement("li");

        li.textContent = city;

        li.addEventListener("click", () => {
            getWeather(city);
        });

        favoriteList.appendChild(li);

    });

}
addFavoriteBtn.addEventListener("click", () => {

    if(currentCity === ""){
        showError("Search a city first.");
        return;
    }

    let favorites =
        JSON.parse(localStorage.getItem("favorites")) || [];

    if(!favorites.includes(currentCity)){

        favorites.push(currentCity);

        localStorage.setItem(
            "favorites",
            JSON.stringify(favorites)
        );

        loadFavorites();

    }

});