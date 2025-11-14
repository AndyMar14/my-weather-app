# Aplicación de Clima

Una aplicación de clima simple construida con Next.js que permite a los usuarios buscar el clima actual de cualquier ciudad. La aplicación muestra información relevante como la temperatura, la humedad y una descripción del clima.

## Características

- 🔍 Búsqueda de clima por ciudad
- 🌡️ Muestra temperatura actual en grados Celsius
- 💧 Muestra el porcentaje de humedad
- ☁️ Descripción del clima (ej: "soleado", "nublado")
- ⚠️ Manejo de errores para ciudades inválidas
- ✅ Pruebas unitarias con Jest y React Testing Library
- 📊 Coverage de pruebas del 80%

## Requisitos Previos

- Node.js 18.14.0 o superior
- npm, yarn, pnpm o bun
- Una API key de OpenWeatherMap (gratuita en [openweathermap.org](https://openweathermap.org/api))

## Instalación

1. Clona el repositorio o navega al directorio del proyecto:
```bash
cd my-weather-app
```

2. Instala las dependencias:
```bash
npm install
```

3. Configura la API key de OpenWeatherMap:
   - Crea un archivo `.env.local` en la raíz del proyecto
   - Agrega tu API key:
```env
NEXT_PUBLIC_OPENWEATHER_API_KEY=tu_api_key_aqui
```

   O alternativamente:
```env
OPENWEATHER_API_KEY=tu_api_key_aqui
```

   Para obtener una API key gratuita:
   - Visita [https://openweathermap.org/api](https://openweathermap.org/api)
   - Regístrate para obtener una cuenta gratuita
   - Copia tu API key y pégala en el archivo `.env.local`

## Ejecutar la Aplicación

### Modo Desarrollo

```bash
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000) en tu navegador para ver la aplicación.

### Modo Producción

1. Construye la aplicación:
```bash
npm run build
```

2. Inicia el servidor de producción:
```bash
npm start
```

## Ejecutar las Pruebas

### Ejecutar todas las pruebas

```bash
npm test
```

### Ejecutar pruebas en modo watch

```bash
npm run test:watch
```

### Ejecutar pruebas con coverage

```bash
npm run test:coverage
```

El coverage report se generará en la carpeta `coverage/`. La configuración requiere un coverage mínimo del 80% para:
- Branches (ramas)
- Functions (funciones)
- Lines (líneas)
- Statements (declaraciones)

## Estructura del Proyecto

```
my-weather-app/
├── app/
│   ├── api/
│   │   └── weather/
│   │       ├── route.ts              # API route para obtener datos del clima
│   │       └── __tests__/
│   │           └── route.test.ts      # Pruebas de la API route
│   ├── components/
│   │   ├── WeatherApp.tsx             # Componente principal de la aplicación
│   │   └── __tests__/
│   │       └── WeatherApp.test.tsx   # Pruebas del componente
│   ├── page.tsx                      # Página principal
│   └── layout.tsx                     # Layout de la aplicación
├── jest.config.js                    # Configuración de Jest
├── jest.setup.js                     # Setup de Jest
└── package.json                       # Dependencias y scripts
```

## Pruebas Unitarias

Las pruebas unitarias cubren los siguientes casos:

1. **Campo de entrada y botón de búsqueda**
   - Verifica que el campo de entrada y el botón se renderizan correctamente
   - Verifica que se puede escribir en el campo de entrada
   - Verifica que se puede buscar presionando Enter

2. **Búsqueda exitosa**
   - Verifica que se muestra la información del clima después de una búsqueda exitosa
   - Verifica que se muestra el estado de carga mientras se busca

3. **Manejo de errores**
   - Verifica que se muestra un error cuando se ingresa un nombre de ciudad inválido
   - Verifica que se muestra un error cuando el campo está vacío
   - Verifica que se muestra un error genérico cuando ocurre un error de red
   - Verifica que se limpian los errores anteriores cuando se realiza una nueva búsqueda

## Tecnologías Utilizadas

- **Next.js 16** - Framework de React para producción
- **React 19** - Biblioteca de JavaScript para construir interfaces de usuario
- **TypeScript** - Superset de JavaScript con tipado estático
- **Tailwind CSS** - Framework de CSS utility-first
- **Axios** - Cliente HTTP para realizar solicitudes a la API
- **Jest** - Framework de pruebas de JavaScript
- **React Testing Library** - Utilidades para probar componentes de React
- **OpenWeatherMap API** - API pública para obtener datos del clima

## Uso

1. Abre la aplicación en tu navegador
2. Ingresa el nombre de una ciudad en el campo de entrada
3. Haz clic en el botón "Buscar" o presiona Enter
4. La aplicación mostrará:
   - Nombre de la ciudad y país
   - Temperatura actual en grados Celsius
   - Porcentaje de humedad
   - Descripción del clima

## Manejo de Errores

La aplicación maneja los siguientes errores:

- **Ciudad no encontrada**: Muestra un mensaje cuando la ciudad ingresada no existe
- **Campo vacío**: Muestra un mensaje cuando se intenta buscar sin ingresar una ciudad
- **Error de red**: Muestra un mensaje genérico cuando ocurre un error de conexión
- **API key no configurada**: Muestra un error si la API key no está configurada

## Contribuir

Las contribuciones son bienvenidas. Por favor:

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## Licencia

Este proyecto está bajo la Licencia MIT.
