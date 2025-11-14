import { NextRequest } from 'next/server';
import { GET } from '../route';
import axios from 'axios';

// Mock Next.js server modules
jest.mock('next/server', () => ({
  NextRequest: class {
    nextUrl: { searchParams: URLSearchParams };
    constructor(url: string) {
      this.nextUrl = new URL(url);
    }
  },
  NextResponse: {
    json: (data: unknown, init?: { status?: number }) => ({
      json: async () => data,
      status: init?.status || 200,
    }),
  },
}));

jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('/api/weather', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    jest.resetModules();
    process.env = {
      ...originalEnv,
      NEXT_PUBLIC_OPENWEATHER_API_KEY: 'test-api-key',
    };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  test('debe retornar datos del clima para una ciudad válida', async () => {
    const mockWeatherResponse = {
      data: {
        main: {
          temp: 20.4,
          humidity: 65,
        },
        weather: [
          {
            description: 'cielo despejado',
          },
        ],
        name: 'Madrid',
        sys: {
          country: 'ES',
        },
      },
    };

    mockedAxios.get.mockResolvedValueOnce(mockWeatherResponse);

    const request = {
      nextUrl: new URL('http://localhost:3000/api/weather?city=Madrid'),
    } as unknown as NextRequest;
    const response = await GET(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data).toEqual({
      temperature: 20,
      humidity: 65,
      description: 'cielo despejado',
      city: 'Madrid',
      country: 'ES',
    });
  });

  test('debe retornar error 400 cuando no se proporciona una ciudad', async () => {
    const request = {
      nextUrl: new URL('http://localhost:3000/api/weather'),
    } as unknown as NextRequest;
    const response = await GET(request);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toBe('Por favor, proporciona el nombre de una ciudad');
  });

  test('debe retornar error 404 cuando la ciudad no existe', async () => {
    const error = {
      isAxiosError: true,
      response: {
        status: 404,
      },
    };
    
    mockedAxios.get.mockRejectedValueOnce(error);
    mockedAxios.isAxiosError = jest.fn().mockReturnValue(true);

    const request = {
      nextUrl: new URL('http://localhost:3000/api/weather?city=CiudadInexistente'),
    } as unknown as NextRequest;
    const response = await GET(request);
    const data = await response.json();

    expect(response.status).toBe(404);
    expect(data.error).toBe('Ciudad no encontrada. Por favor, verifica el nombre de la ciudad.');
  });

  test('debe retornar error 500 cuando no hay API key configurada', async () => {
    process.env.NEXT_PUBLIC_OPENWEATHER_API_KEY = '';
    process.env.OPENWEATHER_API_KEY = '';

    const request = {
      nextUrl: new URL('http://localhost:3000/api/weather?city=Madrid'),
    } as unknown as NextRequest;
    const response = await GET(request);
    const data = await response.json();

    expect(response.status).toBe(500);
    expect(data.error).toBe('API key de OpenWeatherMap no configurada');
  });

  test('debe retornar error 500 cuando ocurre un error genérico', async () => {
    mockedAxios.get.mockRejectedValueOnce(new Error('Network error'));

    const request = {
      nextUrl: new URL('http://localhost:3000/api/weather?city=Madrid'),
    } as unknown as NextRequest;
    const response = await GET(request);
    const data = await response.json();

    expect(response.status).toBe(500);
    expect(data.error).toBe('Error al obtener los datos del clima. Por favor, intenta de nuevo.');
  });
});

