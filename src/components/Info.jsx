import React from 'react';

const Info = ({ text, lang }) => {
  return (
    <div className="card info-card">
      <h2 style={{margin:'6px 0'}}>{text || 'Info'}</h2>
      <p style={{margin:0, color:'var(--muted)'}}>Можно переключать язык и тему в шапке.</p>
    </div>
  );
};

export default Info;