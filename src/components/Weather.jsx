import React from 'react';



const Weather = ({ weather }) => {
  if (!weather) return null;

  const icon = weather.weather && weather.weather[0] && weather.weather[0].icon;
  const desc = weather.weather && weather.weather[0] && weather.weather[0].description;
  const temp = Math.round(weather.main.temp);
  const city = weather.name;
  const country = weather.sys && weather.sys.country;
  const feels = Math.round(weather.main.feels_like);
  const humidity = weather.main.humidity;
  const wind = weather.wind && weather.wind.speed;

  // local times
  const timezone = weather.timezone || 0; // seconds
  const localDt = new Date((weather.dt + timezone) * 1000);
  const timeStr = localDt.toUTCString().replace('GMT', '').trim();

  return (
    <div className="card weather-current">
      <div style={{display:'flex', alignItems:'center', gap:12}}>
        <img src={icon ? `https://openweathermap.org/img/wn/${icon}@2x.png` : ''} alt={desc} />
        <div className="meta">
          <div style={{fontSize:18, fontWeight:700}}>{city}{country ? (', ' + country) : ''}</div>
          <div style={{fontSize:14, color:'var(--muted)'}}>{desc}</div>
          <div style={{marginTop:6, fontSize:28}}>{temp}°C</div>
          <div style={{fontSize:13, color:'var(--muted)'}}>Feels like {feels}° · Humidity {humidity}% · Wind {wind} m/s</div>
          <div style={{fontSize:12, color:'var(--muted)', marginTop:6}}>Local time: {timeStr}</div>
        </div>
      </div>
    </div>
  );
};

export default Weather;