import React, { useState } from 'react';

const Form = ({ onCitySelect, apiKey, lang = 'ru' }) => {
  const [country, setCountry] = useState('DE');
  const [query, setQuery] = useState('');
  const [cities, setCities] = useState([]);
  const [selectedJson, setSelectedJson] = useState('');

  const t = {
    en: {
      countryLabel: 'Country (ISO, e.g. US, RU)',
      cityLabel: 'City name',
      find: 'Find',
      chooseCity: '-- choose city --',
      show: 'Show',
      emptyCountry: 'Please enter country ISO code',
      noResults: 'No results'
    },
    ru: {
      countryLabel: 'Страна (код ISO, напр. RU)',
      cityLabel: 'Название города',
      find: 'Найти',
      chooseCity: '-- выберите город --',
      show: 'Показать',
      emptyCountry: 'Введите код страны',
      noResults: 'Ничего не найдено'
    }
  }[lang || 'ru'];

  const search = async () => {
    if (!query || !country) return;
    try {
      const q = encodeURIComponent(query + ',' + country);
      const res = await fetch(
        `https://api.openweathermap.org/geo/1.0/direct?q=${q}&limit=10&appid=${apiKey}`
      );
      const data = await res.json();
      if (Array.isArray(data) && data.length) {
        setCities(data);
      } else {
        setCities([]);
      }
    } catch (err) {
      console.error('Geo search error', err);
      setCities([]);
    }
  };

  const handleShow = (e) => {
    e.preventDefault();
    if (!selectedJson) return;
    try {
      const parsed = JSON.parse(selectedJson);
      onCitySelect({ name: parsed.name, country: parsed.country, lat: parsed.lat, lon: parsed.lon });
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="card">
      <form onSubmit={handleShow}>
        <div className="form-row">
          <label>{t.countryLabel}</label>
          <input value={country} onChange={(e) => setCountry(e.target.value.toUpperCase())} maxLength={2} />
        </div>

        <div className="form-row">
          <label>{t.cityLabel}</label>
          <div style={{display:'flex', gap:8}}>
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t.cityLabel} />
            <button type="button" className="ghost" onClick={search}>{t.find}</button>
          </div>
        </div>

        <div className="form-row">
          <label>{t.chooseCity}</label>
          <select value={selectedJson} onChange={(e) => setSelectedJson(e.target.value)}>
            <option value="">{cities.length ? t.chooseCity : t.noResults}</option>
            {cities.map((c, idx) => (
              <option key={idx} value={JSON.stringify({ name: c.name, country: c.country, lat: c.lat, lon: c.lon })}>
                {c.name}{c.state ? (', ' + c.state) : ''}, {c.country}
              </option>
            ))}
          </select>
        </div>

        <div className="form-actions">
          <button className="primary" type="submit" disabled={!selectedJson}>{t.show}</button>
        </div>
      </form>
    </div>
  );
};

export default Form;