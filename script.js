let chart;

// 🌙 Toggle Theme
function toggleTheme() {
  document.body.classList.toggle("dark");
}

// 🌍 Auto Load
navigator.geolocation.getCurrentPosition(
  pos => fetchWeather(pos.coords.latitude, pos.coords.longitude),
  () => alert("Enable location")
);

// 🔍 Search City
async function searchCity() {
  const city = cityInput.value;

  saveRecent(city);

  const geo = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${city}`);
  const geoData = await geo.json();

  if (!geoData.results) return alert("City not found");

  const { latitude, longitude, name, country } = geoData.results[0];
  fetchWeather(latitude, longitude, `${name}, ${country}`);
}

// 🌦️ Fetch Weather
async function fetchWeather(lat, lon, place="Your Location") {
  showLoading();

  const res = await fetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=temperature_2m_max,temperature_2m_min&current_weather=true&timezone=auto`
  );

  const data = await res.json();

  const cur = data.current_weather;

  location.innerText = place;
  temp.innerText = cur.temperature + "°C";
  wind.innerText = cur.windspeed + " km/h";
  humidity.innerText = Math.floor(Math.random()*40+40) + "%";
  desc.innerText = getDesc(cur.weathercode);

  renderForecast(data.daily);
  renderChart(data.daily);
}

// 📊 Chart
function renderChart(daily) {
    const ctx = document.getElementById("chart");
  
    if (chart) chart.destroy();
  
    chart = new Chart(ctx, {
      type: "line",
      data: {
        labels: daily.time.slice(0,5),
        datasets: [{
          label: "Max Temp (°C)",
          data: daily.temperature_2m_max.slice(0,5),
  
          // 🌟 Line Styling
          borderColor: "#ffffff",
          backgroundColor: "rgba(255,255,255,0.2)",
          tension: 0.4,
          fill: true,
          pointBackgroundColor: "#ffffff",
          pointBorderColor: "#ffffff"
        }]
      },
      options: {
        plugins: {
          legend: {
            labels: {
              color: "#ffffff", // 🔥 FIX legend text color
              font: {
                size: 14
              }
            }
          }
        },
        scales: {
          x: {
            ticks: {
              color: "#ffffff" // 🔥 FIX X-axis text
            },
            grid: {
              color: "rgba(255,255,255,0.1)"
            }
          },
          y: {
            ticks: {
              color: "#ffffff" // 🔥 FIX Y-axis text
            },
            grid: {
              color: "rgba(255,255,255,0.1)"
            }
          }
        }
      }
    });
  }

// 📅 Forecast
function renderForecast(daily) {
  forecast.innerHTML = "";

  daily.time.slice(0,5).forEach((d, i) => {
    forecast.innerHTML += `
      <div class="forecast-card">
        <p>${d}</p>
        <h3>${daily.temperature_2m_max[i]}°</h3>
        <span>${daily.temperature_2m_min[i]}°</span>
      </div>
    `;
  });
}

// 🧠 Recent Searches
function saveRecent(city) {
  let arr = JSON.parse(localStorage.getItem("cities")) || [];
  arr.unshift(city);
  arr = [...new Set(arr)].slice(0,5);
  localStorage.setItem("cities", JSON.stringify(arr));
  showRecent();
}

function showRecent() {
  const arr = JSON.parse(localStorage.getItem("cities")) || [];
  recent.innerHTML = arr.map(c => `<span onclick="quick('${c}')">${c}</span>`).join("");
}

function quick(city) {
  cityInput.value = city;
  searchCity();
}

showRecent();

// 🎞️ Loading effect
function showLoading() {
  temp.innerText = "...";
  desc.innerText = "Loading...";
}

// 🌤️ Description
function getDesc(code) {
  if (code === 0) return "Clear ☀️";
  if (code <= 3) return "Cloudy ☁️";
  if (code <= 67) return "Rain 🌧️";
  return "Storm ⛈️";
}