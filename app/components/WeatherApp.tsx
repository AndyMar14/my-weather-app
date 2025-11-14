'use client';

import { useState } from 'react';
import axios from 'axios';

interface WeatherData {
  temperature: number;
  humidity: number;
  description: string;
  city: string;
  country: string;
}

export default function WeatherApp() {
  const [city, setCity] = useState('');
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSearch = async () => {
    if (!city.trim()) {
      setError('Por favor, ingresa el nombre de una ciudad');
      return;
    }

    setLoading(true);
    setError(null);
    setWeatherData(null);

    try {
      const response = await axios.get(`/api/weather?city=${encodeURIComponent(city)}`);
      setWeatherData(response.data);
    } catch (err) {
      if (axios.isAxiosError(err) && err.response) {
        setError(err.response.data.error || 'Error al obtener los datos del clima');
      } else {
        setError('Error al obtener los datos del clima. Por favor, intenta de nuevo.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-400 via-blue-500 to-blue-600 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-2xl p-8 w-full max-w-md">
        <h1 className="text-3xl font-bold text-gray-800 mb-6 text-center">
          Aplicación de Clima
        </h1>

        <div className="mb-6">
          <div className="flex gap-2">
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              onKeyUp ={handleKeyPress}
              placeholder="Ingresa el nombre de una ciudad"
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
              data-testid="city-input"
            />
            <button
              onClick={handleSearch}
              disabled={loading}
              className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              data-testid="search-button"
            >
              {loading ? 'Buscando...' : 'Buscar'}
            </button>
          </div>
        </div>

        {error && (
          <div
            className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg"
            data-testid="error-message"
          >
            {error}
          </div>
        )}

        {weatherData && (
          <div
            className="bg-blue-50 rounded-lg p-6 border border-blue-200"
            data-testid="weather-data"
          >
            <h2 className="text-2xl font-semibold text-gray-800 mb-4">
              {weatherData.city}, {weatherData.country}
            </h2>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-600 font-medium">Temperatura:</span>
                <span className="text-2xl font-bold text-blue-600" data-testid="temperature">
                  {weatherData.temperature}°C
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600 font-medium">Humedad:</span>
                <span className="text-lg font-semibold text-gray-800" data-testid="humidity">
                  {weatherData.humidity}%
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600 font-medium">Descripción:</span>
                <span className="text-lg font-semibold text-gray-800 capitalize" data-testid="description">
                  {weatherData.description}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

