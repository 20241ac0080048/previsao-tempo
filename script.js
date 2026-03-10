const apiKey = "b35a17a87dd4682376499cc8ba4658ab";
let map;

const cityInput = document.querySelector("#city-input");
const searchBtn = document.querySelector("#search-btn");
const geoBtn = document.querySelector("#geo-btn");
const weatherContainer = document.querySelector("#weather-card");
const historyContainer = document.querySelector("#history");

// 1. Atualiza Cor do Fundo
const updateBackgroundColor = (condition) => {
    const body = document.body;
    body.className = ""; 
    const cond = condition.toLowerCase();

    if (cond.includes("clear")) body.classList.add("clear");
    else if (cond.includes("cloud")) body.classList.add("clouds");
    else if (cond.includes("rain") || cond.includes("drizzle")) body.classList.add("rain");
    else if (cond.includes("snow")) body.classList.add("snow");
    else if (cond.includes("mist") || cond.includes("fog")) body.classList.add("mist");
    else body.classList.add("default-bg");
};

// 2. Atualiza Mapa
const updateMap = (lat, lon) => {
    if (map) map.remove();
    map = L.map('map').setView([lat, lon], 12);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map);
    L.marker([lat, lon]).addTo(map);
};

// 3. Histórico
const saveToHistory = (city) => {
    let history = JSON.parse(localStorage.getItem("historico_cidades")) || [];
    if (!history.includes(city)) {
        history.push(city);
        if (history.length > 5) history.shift();
        localStorage.setItem("historico_cidades", JSON.stringify(history));
    }
    renderHistory();
};

const renderHistory = () => {
    const history = JSON.parse(localStorage.getItem("historico_cidades")) || [];
    historyContainer.innerHTML = "";
    history.forEach(city => {
        const btn = document.createElement("button");
        btn.classList.add("history-btn");
        btn.innerText = city;
        btn.onclick = () => { getWeatherData(city); };
        historyContainer.appendChild(btn);
    });
};

// 4. Busca por Nome ou Coordenadas
const getWeatherData = async (city) => {
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURI(city)}&units=metric&appid=${apiKey}&lang=pt_br`;
    fetchWeather(url);
};

const getWeatherDataByCoords = async (lat, lon) => {
    const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${apiKey}&lang=pt_br`;
    fetchWeather(url);
};

const fetchWeather = async (url) => {
    try {
        const res = await fetch(url);
        const data = await res.json();
        if (data.cod === "404") return showError();
        showWeatherData(data);
    } catch (e) {
        showError();
    }
};

// 5. Exibe os dados
const showWeatherData = (data) => {
    const { name, main, weather, wind, coord } = data;
    
    document.querySelector("#city-name").innerText = name;
    document.querySelector("#temperature").innerText = `${Math.round(main.temp)}°C`;
    document.querySelector("#description").innerText = weather[0].description;
    document.querySelector("#feels-like").innerText = `${Math.round(main.feels_like)}°C`;
    document.querySelector("#humidity").innerText = `${main.humidity}%`;
    document.querySelector("#wind").innerText = `${Math.round(wind.speed * 3.6)}km/h`;
    document.querySelector("#weather-icon").src = `https://openweathermap.org/img/wn/${weather[0].icon}@2x.png`;

    updateBackgroundColor(weather[0].main);
    updateMap(coord.lat, coord.lon);
    saveToHistory(name);

    weatherContainer.classList.remove("hidden");
    document.querySelector("#error-msg").classList.add("hidden");
    localStorage.setItem("ultimo_clima", JSON.stringify(data));
};

const showError = () => {
    document.querySelector("#error-msg").classList.remove("hidden");
    weatherContainer.classList.add("hidden");
};

// --- EVENTOS ---

// Busca por Input
searchBtn.addEventListener("click", () => {
    const city = cityInput.value.trim();
    if (city) getWeatherData(city);
});

cityInput.addEventListener("keyup", (e) => {
    if (e.key === "Enter") searchBtn.click();
});

// Busca por Geolocalização
geoBtn.addEventListener("click", () => {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                getWeatherDataByCoords(pos.coords.latitude, pos.coords.longitude);
            },
            () => alert("Erro ao obter localização. Verifique as permissões do seu navegador.")
        );
    } else {
        alert("Seu navegador não suporta geolocalização.");
    }
});

// Inicialização
window.onload = () => {
    renderHistory();
    const saved = localStorage.getItem("ultimo_clima");
    if (saved) showWeatherData(JSON.parse(saved));
};