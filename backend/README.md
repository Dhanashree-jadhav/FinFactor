# NASA APOD Backend

Backend API service for the NASA APOD Explorer application.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create a `.env` file based on `.env.example`:
```bash
cp .env.example .env
```

3. Add your NASA API key to the `.env` file. Get your key at: https://api.nasa.gov/

4. Start the development server:
```bash
npm run dev
```

## API Endpoints

- `GET /api/apod/today` - Get today's APOD
- `GET /api/apod/date?date=YYYY-MM-DD` - Get APOD for specific date
- `GET /api/apod/recent` - Get last 10 days of APOD data

## Testing

```bash
npm test                    # Run all tests
npm run test:unit          # Run unit tests only
npm run test:property      # Run property tests only
npm run test:integration   # Run integration tests only
```
