// src/App.jsx
import React, { useState, useEffect, useRef } from "react";
import "./App.css";

/**
 * API key: пытаемся взять из Vite env, иначе использовать плейсхолдер.
 * Для Vite положи VITE_OPENWEATHER_API_KEY=твой_ключ в .env и перезапусти сервер.
 */
const API_KEY = "3a431ca64495a65abf899ccd0b8feea9";

/* Переводы простые — расширяй по вкусу */
const T = {
    ru: {
        title: "Погода",
        placeholder: "Введите город",
        find: "Найти",
        loading: "Загружаю данные...",
        noData: "Данных нет",
        feelsLike: "Ощущается",
        humidity: "Влажность",
        clouds: "Облачность",
        visibility: "Видимость",
        precipitationProb: "Вероятность осадков",
        sunrise: "Восход",
        sunset: "Закат",
        wind: "Ветер",
        dark: "Тёмная тема",
        light: "Светлая тема",
    },
    en: {
        title: "Weather",
        placeholder: "Enter city",
        find: "Find",
        loading: "Loading data...",
        noData: "No data",
        feelsLike: "Feels like",
        humidity: "Humidity",
        clouds: "Clouds",
        visibility: "Visibility",
        precipitationProb: "Precip. prob.",
        sunrise: "Sunrise",
        sunset: "Sunset",
        wind: "Wind",
        dark: "Dark theme",
        light: "Light theme",
    },
};

export default function App() {
    const [theme, setTheme] = useState("light"); // light | dark
    const [lang, setLang] = useState("ru"); // 'ru' or 'en'
    const [query, setQuery] = useState("");
    const [city, setCity] = useState(""); // last searched city name (used for auto-refresh)
    const [weather, setWeather] = useState(null);
    const [forecast, setForecast] = useState([]); // массив forecast.list
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const refreshTimerRef = useRef(null);

    // Тема — вешаем класс на body
    useEffect(() => {
        if (theme === "dark") document.body.classList.add("dark");
        else document.body.classList.remove("dark");
    }, [theme]);

    // Функция загрузки current + forecast по имени города
    const fetchAll = async (cityName, language = lang) => {
        if (!cityName || !API_KEY || API_KEY === "YOUR_OPENWEATHER_API_KEY") {
            setError("API key missing — вставь ключ в VITE_OPENWEATHER_API_KEY или в App.jsx");
            setWeather(null);
            setForecast([]);
            return;
        }

        setLoading(true);
        setError(null);

        try {
            // Текущая погода
            const curRaw = await fetch(
                `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(
                    cityName
                )}&units=metric&lang=${language}&appid=${API_KEY}`
            );
            const cur = await curRaw.json();
            if (cur.cod && +cur.cod !== 200) {
                setError(cur.message || "Ошибка при получении текущей погоды");
                setWeather(null);
                setForecast([]);
                setLoading(false);
                return;
            }
            setWeather(cur);

            // Прогноз 5 дней (интервал 3 часа)
            const forRaw = await fetch(
                `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(
                    cityName
                )}&units=metric&lang=${language}&appid=${API_KEY}`
            );
            const forData = await forRaw.json();
            if (forData.cod && +forData.cod !== 200) {
                // В редких случаях forecast возвращает cod строкой '200'
                console.warn("Forecast API:", forData);
                setForecast([]);
            } else {
                // Выбираем по одному слоту в день: пробуем 12:00, иначе берем равномерно
                let daily = [];
                if (Array.isArray(forData.list) && forData.list.length > 0) {
                    daily = forData.list.filter((it) => it.dt_txt && it.dt_txt.includes("12:00:00"));
                    if (daily.length < 5) {
                        // fallback: берём каждые ~8 записей (примерно раз в сутки)
                        daily = [];
                        for (let i = 0; i < forData.list.length && daily.length < 5; i += 8) {
                            daily.push(forData.list[i]);
                        }
                    }
                    daily = daily.slice(0, 5);
                }
                setForecast(daily);
            }
        } catch (err) {
            console.error("Fetch error", err);
            setError("Ошибка сети или API");
            setWeather(null);
            setForecast([]);
        } finally {
            setLoading(false);
        }
    };

    // поиск (форма)
    const handleSearch = (e) => {
        e?.preventDefault();
        if (!query.trim()) return;
        const q = query.trim();
        setCity(q);
        fetchAll(q, lang);
        // сброс таймера и запуск нового
        if (refreshTimerRef.current) {
            clearInterval(refreshTimerRef.current);
        }
        refreshTimerRef.current = setInterval(() => {
            fetchAll(q, lang);
        }, 120000); // 2 минуты
    };

    // Если язык поменялся и есть уже показанный город — перезагрузим данные сразу
    useEffect(() => {
        if (city) {
            fetchAll(city, lang);
            // рестартим таймер
            if (refreshTimerRef.current) clearInterval(refreshTimerRef.current);
            refreshTimerRef.current = setInterval(() => {
                fetchAll(city, lang);
            }, 120000);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [lang]);

    // Очистка таймера при размонтировании
    useEffect(() => {
        return () => {
            if (refreshTimerRef.current) clearInterval(refreshTimerRef.current);
        };
    }, []);

    // Хелпер формат времени/даты по локали
    const locale = lang === "ru" ? "ru-RU" : "en-US";
    const fmtTime = (tsSec) =>
        new Date(tsSec * 1000).toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" });

    // Вероятность осадков: берем из ближайшего прогноза, если есть pop
    const precipitationPercent = () => {
        if (weather && (weather.rain || weather.snow)) {
            // если есть данные дождя/снега за 1h
            if (weather.rain && weather.rain["1h"]) return Math.round(weather.rain["1h"] * 100) + "%";
            if (weather.snow && weather.snow["1h"]) return Math.round(weather.snow["1h"] * 100) + "%";
        }
        if (forecast && forecast.length > 0 && typeof forecast[0].pop !== "undefined") {
            return Math.round(forecast[0].pop * 100) + "%";
        }
        return "—";
    };

    return (
        <div className="app-wrapper">
            <header className="app-header">
                <h1>{T[lang].title}</h1>
                <div className="controls">
                    <div className="theme-switch">
                        <button
                            onClick={() => setTheme((t) => (t === "light" ? "dark" : "light"))}
                            aria-label="Toggle theme"
                        >
                            {theme === "light" ? T[lang].dark : T[lang].light}
                        </button>
                    </div>

                    <div className="lang-switch">
                        <select value={lang} onChange={(e) => setLang(e.target.value)}>
                            <option value="ru">Русский</option>
                            <option value="en">English</option>
                        </select>
                    </div>
                </div>
            </header>

            <main className="main-grid">
                <aside className="left-column card">
                    <form onSubmit={handleSearch}>
                        <div className="form-row">
                            <label>{T[lang].placeholder}</label>
                            <input
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                placeholder={T[lang].placeholder}
                                aria-label="city-input"
                            />
                        </div>
                        <div className="form-actions">
                            <button className="primary" type="submit">
                                {T[lang].find}
                            </button>
                        </div>
                        <div style={{ marginTop: 8, color: "var(--muted)", fontSize: 13 }}>
                            {API_KEY && API_KEY !== "YOUR_OPENWEATHER_API_KEY" ? (
                                <span>{city ? `Последний поиск: ${city}` : "Введите город и нажмите Найти"}</span>
                            ) : (
                                <span style={{ color: "crimson" }}>
                  Вставь ключ OpenWeather в VITE_OPENWEATHER_API_KEY или в App.jsx
                </span>
                            )}
                        </div>
                    </form>
                </aside>

                <section className="right-column">
                    {loading && (
                        <div className="card">
                            <p>{T[lang].loading}</p>
                        </div>
                    )}

                    {error && (
                        <div className="card">
                            <p style={{ color: "crimson" }}>{error}</p>
                        </div>
                    )}

                    {!loading && !error && !weather && (
                        <div className="card">
                            <p>{T[lang].noData}</p>
                        </div>
                    )}

                    {weather && (
                        <div className="card weather-current">
                            <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                                <img
                                    src={`https://openweathermap.org/img/wn/${weather.weather?.[0]?.icon}@2x.png`}
                                    alt={weather.weather?.[0]?.description || ""}
                                />
                                <div className="meta">
                                    <div style={{ fontSize: 18, fontWeight: 700 }}>
                                        {weather.name} {weather.sys?.country ? `, ${weather.sys.country}` : ""}
                                    </div>
                                    <div style={{ marginTop: 6, fontSize: 28 }}>{Math.round(weather.main.temp)}°C</div>

                                    <div style={{ marginTop: 6, fontSize: 13, color: "var(--muted)" }}>
                                        <div>{T[lang].feelsLike}: {Math.round(weather.main.feels_like)}°C</div>
                                        <div>{T[lang].humidity}: {weather.main.humidity}%</div>
                                        <div>{T[lang].clouds}: {weather.clouds?.all ?? "—"}%</div>
                                        <div>{T[lang].visibility}: {typeof weather.visibility === "number" ? `${(weather.visibility/1000).toFixed(1)} km` : "—"}</div>
                                        <div>{T[lang].precipitationProb}: {precipitationPercent()}</div>
                                        <div>{T[lang].sunrise}: {fmtTime(weather.sys?.sunrise)}</div>
                                        <div>{T[lang].sunset}: {fmtTime(weather.sys?.sunset)}</div>
                                        <div>{T[lang].wind}: {weather.wind?.speed ?? "—"} m/s</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {forecast && forecast.length > 0 && (
                        <div className="card">
                            <h3 style={{ marginTop: 0 }}>{lang === "ru" ? "Прогноз на 5 дней" : "5-day forecast"}</h3>
                            <div className="forecast-list">
                                {forecast.map((d) => (
                                    <div className="forecast-day" key={d.dt}>
                                        <div style={{ fontWeight: 700 }}>
                                            {new Date(d.dt * 1000).toLocaleDateString(locale, { weekday: "short", day: "numeric" })}
                                        </div>
                                        <img
                                            src={`https://openweathermap.org/img/wn/${d.weather?.[0]?.icon}@2x.png`}
                                            alt={d.weather?.[0]?.description || ""}
                                            style={{ width: 48, height: 48 }}
                                        />
                                        <div style={{ fontSize: 14 }}>{Math.round(d.main.temp)}°C</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </section>
            </main>

            <footer className="app-footer">
                <small style={{ color: "var(--muted)" }}>
                    This educational project was created for educational purposes by student Dmitry Duscov
                </small>
            </footer>
        </div>
    );
}
