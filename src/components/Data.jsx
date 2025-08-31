import { useState, useEffect } from 'react';
import Forecast from './Forecast';


const API_KEY = "3a431ca64495a65abf899ccd0b8feea9";

export default function Data({ city }) {
    const [currentWeather, setCurrentWeather] = useState(null);
    const [forecast, setForecast] = useState(null);
    const [error, setError] = useState(null);

    const fetchWeather = async () => {
        try {
            // Текущая погода
            const resCurrent = await fetch(
                `https://api.openweathermap.org/data/2.5/weather?lat=${city.lat}&lon=${city.lon}&units=metric&lang=ru&appid=${API_KEY}`
            );
            const dataCurrent = await resCurrent.json();

            if (dataCurrent.cod !== 200) {
                setError("Не удалось загрузить погоду 😢");
                return;
            }

            // Прогноз на 5 дней
            const resForecast = await fetch(
                `https://api.openweathermap.org/data/2.5/forecast?lat=${city.lat}&lon=${city.lon}&units=metric&lang=ru&appid=${API_KEY}`
            );
            const dataForecast = await resForecast.json();

            setCurrentWeather(dataCurrent);
            setForecast(dataForecast.list);
            setError(null);
        } catch (err) {
            console.error("Ошибка загрузки данных:", err);
            setError("Ошибка загрузки данных 😢");
        }
    };

    useEffect(() => {
        if (!city) return;
        fetchWeather();
        const interval = setInterval(fetchWeather, 120000); // 2 минуты
        return () => clearInterval(interval);
    }, [city]);

    if (!city) return <p>Выберите город 👈</p>;
    if (error) return <p>{error}</p>;
    if (!currentWeather) return <p>Загружаем погоду…</p>;

    const sunrise = new Date(currentWeather.sys.sunrise * 1000).toLocaleTimeString();
    const sunset = new Date(currentWeather.sys.sunset * 1000).toLocaleTimeString();

    // вероятность осадков из ближайшего прогноза
    const pop = forecast && forecast.length > 0 ? Math.round(forecast[0].pop * 100) : null;

    return (
        <div className="weather-info">
            <h2>{currentWeather.name}, {currentWeather.sys.country}</h2>
            <ul>
                <li>Температура: {Math.round(currentWeather.main.temp)}°C</li>
                <li>Влажность: {currentWeather.main.humidity}%</li>
                <li>Облачность: {currentWeather.clouds.all}%</li>
                <li>Видимость: {currentWeather.visibility / 1000} км</li>
                <li>Скорость ветра: {currentWeather.wind.speed} м/с</li>
                <li>Восход: {sunrise}</li>
                <li>Закат: {sunset}</li>
                {pop !== null && <li>Вероятность осадков: {pop}%</li>}
            </ul>
            <Forecast forecastList={forecast} />
        </div>
    );
}
