// src/components/Forecast.jsx
export default function Forecast({ forecastList }) {
    if (!forecastList) return null;

    // Группируем по дате
    const byDay = {};
    forecastList.forEach(item => {
        const date = new Date(item.dt * 1000).toLocaleDateString();
        if (!byDay[date]) byDay[date] = [];
        byDay[date].push(item);
    });

    // Берём по одному "среднему" значению на день (например, полдень)
    const days = Object.entries(byDay).slice(0, 5).map(([date, values]) => {
        const mid = values[Math.floor(values.length / 2)];
        return {
            date,
            temp: Math.round(mid.main.temp),
            icon: mid.weather[0].icon,
            desc: mid.weather[0].description
        };
    });

    return (
        <div className="forecast-list">
            {days.map(d => (
                <div key={d.date} className="forecast-day">
                    <p>{d.date}</p>
                    <img
                        src={`https://openweathermap.org/img/wn/${d.icon}@2x.png`}
                        alt={d.desc}
                    />
                    <p>{d.temp}°C</p>
                </div>
            ))}
        </div>
    );
}
