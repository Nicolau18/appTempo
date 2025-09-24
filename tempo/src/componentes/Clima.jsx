import React, { useState } from "react";
import "./Clima.css"; 

function Clima() {
  const [cidade, setCidade] = useState("");
  const [climaAtual, setClimaAtual] = useState(null);
  const [previsao, setPrevisao] = useState([]);
  const [loading, setLoading] = useState(false);

  const API_KEY = "36c872edbf644b949ce897d1f07779ef"; 

  async function buscarDados() {
    if (!cidade) return alert("Digite o nome de uma cidade!");

    setLoading(true);
    setClimaAtual(null);
    setPrevisao([]);

    try {
      const resAtual = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${cidade}&appid=${API_KEY}&units=metric&lang=pt`
      );
      const dadosAtual = await resAtual.json();

      if (dadosAtual.cod !== 200) {
        alert("Cidade não encontrada!");
        setLoading(false);
        return;
      }

      setClimaAtual(dadosAtual);

      const resPrev = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?q=${cidade}&appid=${API_KEY}&units=metric&lang=pt`
      );
      const dadosPrev = await resPrev.json();

      const previsoesAgrupadas = [];
      const datasUnicas = new Set();

      for (let item of dadosPrev.list) {
        const data = item.dt_txt.split(" ")[0];
        const hora = item.dt_txt.split(" ")[1];
        if (!datasUnicas.has(data) && hora === "12:00:00") {
          previsoesAgrupadas.push(item);
          datasUnicas.add(data);
        }
      }

      setPrevisao(previsoesAgrupadas.slice(0, 3));
      setLoading(false);
    } catch (err) {
      console.error("Erro ao buscar dados:", err);
      setLoading(false);
    }
  }

  return (
    <div className="app-container">
      <h1>☀️ Saiba o tempo em Angola</h1>

      <div className="search-box">
        <input
          type="text"
          value={cidade}
          onChange={(e) => setCidade(e.target.value)}
          placeholder="Digite o nome da cidade"
        />
        <button onClick={buscarDados}>Buscar</button>
      </div>

      {loading && <h3>Carregando...</h3>}

      {climaAtual && (
        <div className="weather-now">
          <h2>Agora em {climaAtual.name}</h2>
          <p>
            {climaAtual.weather[0].description} |{" "}
            {Math.round(climaAtual.main.temp)}°C
          </p>
          <img
            src={`https://openweathermap.org/img/wn/${climaAtual.weather[0].icon}@2x.png`}
            alt="icone clima"
          />
        </div>
      )}

      {previsao.length > 0 && (
        <>
          <h2>Próximos 3 dias</h2>
          <div className="forecast">
            {previsao.map((dia, index) => (
              <div key={index} className="forecast-card">
                <h3>{new Date(dia.dt_txt).toLocaleDateString("pt-BR")}</h3>
                <p>{dia.weather[0].description}</p>
                <p>{Math.round(dia.main.temp)}°C</p>
                <img
                  src={`https://openweathermap.org/img/wn/${dia.weather[0].icon}@2x.png`}
                  alt="icone clima"
                />
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default Clima;

