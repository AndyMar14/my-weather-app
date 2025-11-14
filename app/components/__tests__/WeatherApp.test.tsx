import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import WeatherApp from '../WeatherApp';
import axios from 'axios';

// Mock axios
jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

// Mock axios.isAxiosError
const originalIsAxiosError = axios.isAxiosError;

describe('WeatherApp', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (axios.isAxiosError as jest.Mock) = jest.fn((error) => {
      return error && error.isAxiosError === true;
    });
  });

  afterEach(() => {
    (axios.isAxiosError as jest.Mock) = originalIsAxiosError as any;
  });

  describe('Campo de entrada y botón de búsqueda', () => {
    test('debe renderizar el campo de entrada y el botón de búsqueda', () => {
      render(<WeatherApp />);

      const input = screen.getByTestId('city-input');
      const button = screen.getByTestId('search-button');

      expect(input).toBeInTheDocument();
      expect(button).toBeInTheDocument();
      expect(button).toHaveTextContent('Buscar');
    });

    test('debe permitir escribir en el campo de entrada', async () => {
      const user = userEvent.setup();
      render(<WeatherApp />);

      const input = screen.getByTestId('city-input') as HTMLInputElement;
      await user.type(input, 'Madrid');

      expect(input.value).toBe('Madrid');
    });

    test('debe ejecutar la búsqueda al presionar Enter en el campo de entrada', async () => {
      const user = userEvent.setup();
      const mockWeatherData = {
        temperature: 20,
        humidity: 65,
        description: 'cielo despejado',
        city: 'Madrid',
        country: 'ES',
      };

      mockedAxios.get.mockResolvedValueOnce({ data: mockWeatherData });

      render(<WeatherApp />);

      const input = screen.getByTestId('city-input');
      await user.type(input, 'Madrid');
      await user.keyboard('{Enter}');

      await waitFor(() => {
        expect(mockedAxios.get).toHaveBeenCalledWith(
          '/api/weather?city=Madrid'
        );
      });
    });
  });

  describe('Búsqueda exitosa', () => {
    test('debe mostrar la información del clima después de una búsqueda exitosa', async () => {
      const user = userEvent.setup();
      const mockWeatherData = {
        temperature: 20,
        humidity: 65,
        description: 'cielo despejado',
        city: 'Madrid',
        country: 'ES',
      };

      mockedAxios.get.mockResolvedValueOnce({ data: mockWeatherData });

      render(<WeatherApp />);

      const input = screen.getByTestId('city-input');
      const button = screen.getByTestId('search-button');

      await user.type(input, 'Madrid');
      await user.click(button);

      await waitFor(() => {
        expect(screen.getByTestId('weather-data')).toBeInTheDocument();
      });

      expect(screen.getByText('Madrid, ES')).toBeInTheDocument();
      expect(screen.getByTestId('temperature')).toHaveTextContent('20°C');
      expect(screen.getByTestId('humidity')).toHaveTextContent('65%');
      expect(screen.getByTestId('description')).toHaveTextContent('cielo despejado');
    });

    test('debe mostrar el estado de carga mientras se busca', async () => {
      const user = userEvent.setup();
      const mockWeatherData = {
        temperature: 15,
        humidity: 70,
        description: 'nublado',
        city: 'Barcelona',
        country: 'ES',
      };

      // Delay the response to test loading state
      mockedAxios.get.mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            setTimeout(() => resolve({ data: mockWeatherData }), 100);
          })
      );

      render(<WeatherApp />);

      const input = screen.getByTestId('city-input');
      const button = screen.getByTestId('search-button');

      await user.type(input, 'Barcelona');
      await user.click(button);

      expect(button).toHaveTextContent('Buscando...');
      expect(button).toBeDisabled();

      await waitFor(() => {
        expect(screen.getByTestId('weather-data')).toBeInTheDocument();
      });
    });
  });

  describe('Manejo de errores', () => {
    test('debe mostrar un error cuando se ingresa un nombre de ciudad inválido', async () => {
      const user = userEvent.setup();

      const errorResponse = {
        isAxiosError: true,
        response: {
          status: 404,
          data: {
            error: 'Ciudad no encontrada. Por favor, verifica el nombre de la ciudad.',
          },
        },
      };

      mockedAxios.get.mockRejectedValueOnce(errorResponse);
      (axios.isAxiosError as jest.Mock).mockReturnValue(true);

      render(<WeatherApp />);

      const input = screen.getByTestId('city-input');
      const button = screen.getByTestId('search-button');

      await user.type(input, 'CiudadInexistente123');
      await user.click(button);

      await waitFor(() => {
        expect(screen.getByTestId('error-message')).toBeInTheDocument();
      });

      expect(
        screen.getByText('Ciudad no encontrada. Por favor, verifica el nombre de la ciudad.')
      ).toBeInTheDocument();
    });

    test('debe mostrar un error cuando el campo está vacío', async () => {
      const user = userEvent.setup();

      render(<WeatherApp />);

      const button = screen.getByTestId('search-button');
      await user.click(button);

      await waitFor(() => {
        expect(screen.getByTestId('error-message')).toBeInTheDocument();
      });

      expect(
        screen.getByText('Por favor, ingresa el nombre de una ciudad')
      ).toBeInTheDocument();
    });

    test('debe mostrar un error genérico cuando ocurre un error de red', async () => {
      const user = userEvent.setup();

      const errorResponse = {
        isAxiosError: true,
        response: {
          status: 500,
          data: {
            error: 'Error al obtener los datos del clima. Por favor, intenta de nuevo.',
          },
        },
      };

      mockedAxios.get.mockRejectedValueOnce(errorResponse);
      (axios.isAxiosError as jest.Mock).mockReturnValue(true);

      render(<WeatherApp />);

      const input = screen.getByTestId('city-input');
      const button = screen.getByTestId('search-button');

      await user.type(input, 'London');
      await user.click(button);

      await waitFor(() => {
        expect(screen.getByTestId('error-message')).toBeInTheDocument();
      });

      expect(
        screen.getByText('Error al obtener los datos del clima. Por favor, intenta de nuevo.')
      ).toBeInTheDocument();
    });

    test('debe limpiar el error y los datos anteriores cuando se realiza una nueva búsqueda', async () => {
      const user = userEvent.setup();

      // First, trigger an error
      const errorResponse = {
        isAxiosError: true,
        response: {
          status: 404,
          data: {
            error: 'Ciudad no encontrada.',
          },
        },
      };

      mockedAxios.get.mockRejectedValueOnce(errorResponse);
      (axios.isAxiosError as jest.Mock).mockReturnValue(true);

      render(<WeatherApp />);

      const input = screen.getByTestId('city-input');
      const button = screen.getByTestId('search-button');

      await user.type(input, 'InvalidCity');
      await user.click(button);

      await waitFor(() => {
        expect(screen.getByTestId('error-message')).toBeInTheDocument();
      });

      // Then, perform a successful search
      const mockWeatherData = {
        temperature: 25,
        humidity: 60,
        description: 'soleado',
        city: 'Valencia',
        country: 'ES',
      };

      mockedAxios.get.mockResolvedValueOnce({ data: mockWeatherData });
      (axios.isAxiosError as jest.Mock).mockReturnValue(false);

      await user.clear(input);
      await user.type(input, 'Valencia');
      await user.click(button);

      await waitFor(() => {
        expect(screen.queryByTestId('error-message')).not.toBeInTheDocument();
        expect(screen.getByTestId('weather-data')).toBeInTheDocument();
      });
    });
  });
});

