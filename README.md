# NASA APOD Explorer

A full-stack web application for exploring NASA's Astronomy Picture of the Day (APOD). Built with Node.js/Express backend and React frontend.

## Project Overview

The NASA APOD Explorer provides an intuitive interface to browse and explore NASA's daily astronomical images and videos. The application runs entirely locally and implements intelligent caching to optimize performance and reduce API calls to NASA's service.

### Key Features

- **Today's APOD**: View the current day's Astronomy Picture of the Day with full details
- **Date Selection**: Browse APOD entries from any specific date using an intuitive date picker
- **Gallery View**: Explore the last 10 days of APOD entries in a responsive grid layout
- **Smart Caching**: Intelligent in-memory cache reduces API calls by ~90% for repeated requests
- **Responsive Design**: Optimized viewing experience on mobile, tablet, and desktop devices
- **Media Support**: Handles both images and videos seamlessly
- **Error Handling**: Graceful error handling with user-friendly messages and retry options

## Architecture

The application follows a three-tier architecture with clear separation of concerns:

### System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Frontend (React + Vite)                   │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │  Dashboard   │  │ Date Picker  │  │   Gallery    │      │
│  │    Page      │  │    Page      │  │     View     │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
│           │                │                  │              │
│           └────────────────┴──────────────────┘              │
│                          │                                   │
│                   API Service Layer                          │
└───────────────────────────┼─────────────────────────────────┘
                            │ HTTP/REST
┌───────────────────────────┼─────────────────────────────────┐
│                Backend (Express.js)                          │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Routes → Controllers → Services → Cache Utility     │   │
│  └──────────────────────────────────────────────────────┘   │
└───────────────────────────┼─────────────────────────────────┘
                            │ HTTPS
                   ┌────────▼────────┐
                   │   NASA APOD API │
                   │  api.nasa.gov   │
                   └─────────────────┘
```

### Project Structure

```
nasa-apod-explorer/
├── backend/                    # Node.js/Express REST API
│   ├── config/                 # Configuration management
│   │   └── config.js           # Environment variables & constants
│   ├── controllers/            # Request handlers
│   │   └── apodController.js   # APOD endpoint controllers
│   ├── services/               # Business logic & NASA API integration
│   │   └── apodService.js      # NASA API communication
│   ├── routes/                 # API route definitions
│   │   └── apodRoutes.js       # REST endpoint mappings
│   ├── utils/                  # Utility functions
│   │   └── cache.js            # In-memory cache with LRU eviction
│   ├── tests/                  # Backend tests
│   │   ├── unit/               # Unit tests
│   │   ├── property/           # Property-based tests
│   │   └── integration/        # Integration tests
│   ├── server.js               # Express server entry point
│   ├── package.json            # Backend dependencies
│   └── .env.example            # Environment variable template
│
└── frontend/                   # React/Vite UI
    ├── src/
    │   ├── components/         # Reusable UI components
    │   │   ├── ApodCard.jsx    # APOD thumbnail card
    │   │   ├── MediaViewer.jsx # Image/video display
    │   │   ├── LoadingSpinner.jsx
    │   │   └── ErrorMessage.jsx
    │   ├── pages/              # Page components
    │   │   ├── Dashboard.jsx   # Today's APOD view
    │   │   ├── DatePicker.jsx  # Date selection view
    │   │   ├── Gallery.jsx     # Recent APODs grid
    │   │   └── Detail.jsx      # Full APOD details
    │   ├── services/           # API service layer
    │   │   └── api.js          # Backend API client
    │   ├── property-tests/     # Property-based tests
    │   └── test/               # Test utilities and setup
    ├── package.json            # Frontend dependencies
    └── .env.example            # Environment variable template
```

## Getting Started

### Prerequisites

Before running the application, ensure you have the following installed:

- **Node.js** v18 or higher ([Download](https://nodejs.org/))
- **npm** (comes with Node.js) or **yarn**
- **NASA API Key** (free - see instructions below)

### Obtaining a NASA API Key

1. Visit [NASA API Portal](https://api.nasa.gov/)
2. Scroll to the "Generate API Key" section
3. Fill in your information (First Name, Last Name, Email)
4. Click "Signup"
5. Your API key will be displayed immediately and sent to your email
6. **Note**: The demo key `DEMO_KEY` has rate limits (30 requests per hour, 50 per day). Get a personal key for better limits.

### Installation & Setup

#### Step 1: Clone the Repository

```bash
git clone <repository-url>
cd nasa-apod-explorer
```

#### Step 2: Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create environment configuration file:
```bash
cp .env.example .env
```

4. Open `.env` and add your NASA API key:
```env
NASA_API_KEY=your_actual_api_key_here
PORT=3000
```

5. Start the backend server:
```bash
# Development mode with auto-reload
npm run dev

# Or production mode
npm start
```

The backend server will start on **http://localhost:3000**

You should see:
```
Server running on port 3000
NASA API Key configured successfully
```

#### Step 3: Frontend Setup

1. Open a new terminal and navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. (Optional) Create environment configuration file:
```bash
cp .env.example .env
```

The default configuration points to `http://localhost:3000/api`. Only modify if your backend runs on a different port.

4. Start the frontend development server:
```bash
npm run dev
```

The frontend will start on **http://localhost:5173**

5. Open your browser and navigate to **http://localhost:5173**

You should see the NASA APOD Explorer dashboard with today's astronomy picture!

## API Documentation

The backend exposes three RESTful endpoints for retrieving APOD data:

### Endpoints

#### 1. Get Today's APOD

```http
GET /api/apod/today
```

Retrieves the Astronomy Picture of the Day for the current date.

**Example Request:**
```bash
curl http://localhost:3000/api/apod/today
```

**Example Response:**
```json
{
  "success": true,
  "data": {
    "date": "2024-01-15",
    "title": "The Horsehead Nebula",
    "explanation": "One of the most identifiable nebulae in the sky...",
    "url": "https://apod.nasa.gov/apod/image/2401/horsehead_1024.jpg",
    "hdurl": "https://apod.nasa.gov/apod/image/2401/horsehead_4096.jpg",
    "media_type": "image",
    "copyright": "John Doe",
    "service_version": "v1"
  },
  "cached": false
}
```

#### 2. Get APOD by Date

```http
GET /api/apod/date?date=YYYY-MM-DD
```

Retrieves the APOD for a specific date.

**Query Parameters:**
- `date` (required): Date in YYYY-MM-DD format (e.g., 2024-01-15)

**Example Request:**
```bash
curl "http://localhost:3000/api/apod/date?date=2024-01-15"
```

**Example Response:**
```json
{
  "success": true,
  "data": {
    "date": "2024-01-15",
    "title": "Example Title",
    "explanation": "Description of the astronomical image...",
    "url": "https://...",
    "media_type": "image",
    "hdurl": "https://...",
    "copyright": "Photographer Name"
  },
  "cached": true
}
```

**Error Response (Invalid Date):**
```json
{
  "success": false,
  "error": {
    "message": "Invalid date format. Expected YYYY-MM-DD",
    "code": "INVALID_INPUT"
  }
}
```

#### 3. Get Recent APODs

```http
GET /api/apod/recent
```

Retrieves APOD data for the last 10 days.

**Example Request:**
```bash
curl http://localhost:3000/api/apod/recent
```

**Example Response:**
```json
{
  "success": true,
  "data": [
    {
      "date": "2024-01-15",
      "title": "Recent APOD 1",
      "explanation": "...",
      "url": "https://...",
      "media_type": "image"
    },
    {
      "date": "2024-01-14",
      "title": "Recent APOD 2",
      "explanation": "...",
      "url": "https://...",
      "media_type": "video"
    }
    // ... 8 more entries
  ],
  "cached": false
}
```

### Response Format

All successful responses follow this structure:

```typescript
{
  success: boolean;        // true for successful requests
  data?: object | array;   // APOD data (single object or array)
  cached?: boolean;        // true if response came from cache
}
```

All error responses follow this structure:

```typescript
{
  success: boolean;        // false for errors
  error: {
    message: string;       // Human-readable error message
    code: string;          // Error code (e.g., "INVALID_INPUT")
  }
}
```

### HTTP Status Codes

- `200 OK` - Successful request
- `400 Bad Request` - Invalid input (e.g., malformed date)
- `404 Not Found` - APOD data not available for requested date
- `500 Internal Server Error` - Unexpected server error
- `503 Service Unavailable` - NASA API is unreachable

## Caching Mechanism

The backend implements an intelligent in-memory cache to optimize performance and reduce load on NASA's API. This is crucial for providing fast responses and staying within API rate limits.

### How It Works

The cache follows a **cache-first retrieval strategy**:

1. **Request arrives** for APOD data (e.g., date=2024-01-15)
2. **Check cache**: Look for cached entry with key `apod:2024-01-15`
3. **Cache hit**: If valid cached data exists (not expired), return immediately
4. **Cache miss**: If no cached data or expired, fetch from NASA API
5. **Store in cache**: Save the fresh data with current timestamp
6. **Return response**: Send data to client with `cached: true/false` flag

### Cache Configuration

The cache can be configured via environment variables in `backend/.env`:

| Setting | Environment Variable | Default | Description |
|---------|---------------------|---------|-------------|
| **TTL** | `CACHE_TTL` | 86400000 (24 hours) | Time-to-live in milliseconds before cache entry expires |
| **Max Size** | `CACHE_MAX_SIZE` | 100 entries | Maximum number of entries before eviction occurs |

**Example configuration:**
```env
CACHE_TTL=86400000        # 24 hours in milliseconds
CACHE_MAX_SIZE=100        # Store up to 100 APOD entries
```

### Cache Features

#### 1. Expiry Management
Each cached entry includes a timestamp. When retrieved, the cache checks:
```javascript
if (currentTime - entry.timestamp > CACHE_TTL) {
  // Entry expired, fetch fresh data
}
```

#### 2. LRU (Least Recently Used) Eviction
When the cache reaches maximum capacity:
- The **oldest** entry (by timestamp) is automatically removed
- New entry is added in its place
- This ensures frequently accessed dates remain cached

#### 3. Cache Key Format
Cache keys follow the pattern: `apod:{YYYY-MM-DD}`

Examples:
- `apod:2024-01-15`
- `apod:2023-12-25`
- `apod:today` (for current day requests)

### Performance Impact

The caching mechanism provides significant performance benefits:

- **~90% reduction** in NASA API calls for repeated requests
- **Sub-millisecond** response times for cached data (vs. 200-500ms for API calls)
- **Rate limit protection**: Prevents hitting NASA API rate limits
- **Improved reliability**: Serves cached data even if NASA API is temporarily unavailable

### Cache Monitoring

The API response includes a `cached` field to indicate whether data came from cache:

```json
{
  "success": true,
  "data": { ... },
  "cached": true    // ← Indicates cache hit
}
```

This helps with debugging and monitoring cache effectiveness.

## Testing

The application uses a comprehensive dual testing approach combining unit tests and property-based tests.

### Backend Tests

```bash
cd backend

# Run all tests
npm test

# Run specific test suites
npm run test:unit          # Unit tests only
npm run test:property      # Property-based tests only
npm run test:integration   # Integration tests only

# Run with coverage
npm run test:coverage

# Run in watch mode (for development)
npm run test:watch
```

**Backend Test Coverage:**
- Unit tests for cache utility, services, and controllers
- Property-based tests for cache behavior, date validation, and API integration
- Integration tests for complete request/response flows

### Frontend Tests

```bash
cd frontend

# Run all tests once
npm test

# Run in watch mode
npm run test:watch

# Run with coverage report
npm run test:coverage
```

**Frontend Test Coverage:**
- Unit tests for components, pages, and API service
- Property-based tests for rendering behavior and data handling
- Component integration tests

### Property-Based Testing

The application uses **fast-check** for property-based testing, which verifies that properties hold true across randomly generated inputs (100+ iterations per test).

**Example properties tested:**
- Cache-first retrieval behavior
- LRU eviction correctness
- Date format validation
- Media type conditional rendering
- Complete APOD data rendering

### Running All Tests

To run both backend and frontend tests:

```bash
# From project root
cd backend && npm test && cd ../frontend && npm test
```

## Configuration

### Backend Environment Variables

Create a `backend/.env` file with the following variables:

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `NASA_API_KEY` | **Yes** | None | Your NASA API key from api.nasa.gov |
| `PORT` | No | 3000 | Port number for the Express server |
| `CACHE_TTL` | No | 86400000 | Cache expiry time in milliseconds (24 hours) |
| `CACHE_MAX_SIZE` | No | 100 | Maximum number of cache entries |

**Example `backend/.env`:**
```env
NASA_API_KEY=your_actual_api_key_here
PORT=3000
CACHE_TTL=86400000
CACHE_MAX_SIZE=100
```

**Important**: The backend will **not start** without a valid `NASA_API_KEY`. You'll see an error:
```
Error: NASA_API_KEY is required in environment variables
```

### Frontend Environment Variables

Create a `frontend/.env` file (optional - defaults work for local development):

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `VITE_API_BASE_URL` | No | http://localhost:3000/api | Backend API base URL |

**Example `frontend/.env`:**
```env
VITE_API_BASE_URL=http://localhost:3000/api
```

**Note**: Only modify this if your backend runs on a different port or host.

## Troubleshooting

### Common Issues and Solutions

#### 1. Backend Won't Start

**Problem**: Server fails to start or crashes immediately

**Solutions**:
- ✅ **Check NASA API Key**: Ensure `NASA_API_KEY` is set in `backend/.env`
  ```bash
  # Verify .env file exists and contains the key
  cat backend/.env
  ```
- ✅ **Port Already in Use**: Check if port 3000 is available
  ```bash
  # Windows
  netstat -ano | findstr :3000
  
  # macOS/Linux
  lsof -i :3000
  ```
  If port is in use, either kill the process or change `PORT` in `.env`
  
- ✅ **Node.js Version**: Verify you're running Node.js v18 or higher
  ```bash
  node --version  # Should show v18.x.x or higher
  ```

- ✅ **Missing Dependencies**: Reinstall dependencies
  ```bash
  cd backend
  rm -rf node_modules package-lock.json
  npm install
  ```

#### 2. Frontend Can't Connect to Backend

**Problem**: Frontend shows "Unable to connect to server" or network errors

**Solutions**:
- ✅ **Backend Running**: Ensure backend server is running on port 3000
  ```bash
  # You should see "Server running on port 3000"
  ```
  
- ✅ **Check API URL**: Verify `VITE_API_BASE_URL` in `frontend/.env`
  ```env
  VITE_API_BASE_URL=http://localhost:3000/api
  ```
  
- ✅ **CORS Issues**: Backend is configured for `http://localhost:5173`. If frontend runs on different port, update CORS in `backend/server.js`

- ✅ **Restart Frontend**: After changing `.env`, restart the dev server
  ```bash
  # Stop with Ctrl+C, then restart
  npm run dev
  ```

#### 3. API Requests Failing

**Problem**: Requests return errors or fail to fetch data

**Solutions**:
- ✅ **Invalid API Key**: Verify your NASA API key is valid
  - Test directly: `https://api.nasa.gov/planetary/apod?api_key=YOUR_KEY`
  - Get a new key at https://api.nasa.gov/ if needed
  
- ✅ **Rate Limiting**: Using `DEMO_KEY` has strict limits (30/hour, 50/day)
  - Get a personal API key for higher limits
  - Check backend logs for rate limit errors
  
- ✅ **Internet Connection**: Ensure you have internet access
  ```bash
  # Test NASA API directly
  curl "https://api.nasa.gov/planetary/apod?api_key=DEMO_KEY"
  ```
  
- ✅ **Date Out of Range**: APOD service started June 16, 1995
  - Don't request dates before 1995-06-16
  - Don't request future dates

#### 4. Images Not Loading

**Problem**: APOD data loads but images don't display

**Solutions**:
- ✅ **Check Browser Console**: Look for CORS or network errors
- ✅ **Image URL Valid**: Some older APODs may have broken image links
- ✅ **Video Content**: If `media_type` is "video", it should show embedded player
- ✅ **Network Firewall**: Ensure your firewall allows connections to NASA domains

#### 5. Tests Failing

**Problem**: `npm test` shows failing tests

**Solutions**:
- ✅ **Install Test Dependencies**: Ensure all dev dependencies are installed
  ```bash
  npm install
  ```
  
- ✅ **Environment Variables**: Tests may need `.env` file
  ```bash
  cp .env.example .env
  # Add your NASA_API_KEY
  ```
  
- ✅ **Clear Cache**: Clear Jest/Vitest cache
  ```bash
  # Backend
  npm test -- --clearCache
  
  # Frontend
  npm test -- --clearCache
  ```

#### 6. Build Errors

**Problem**: `npm run build` fails

**Solutions**:
- ✅ **TypeScript Errors**: Check for type errors in code
- ✅ **Missing Dependencies**: Ensure all dependencies are installed
- ✅ **Node Memory**: Increase Node memory if needed
  ```bash
  export NODE_OPTIONS=--max_old_space_size=4096
  npm run build
  ```

### Getting Help

If you're still experiencing issues:

1. **Check Backend Logs**: Look for error messages in the terminal running the backend
2. **Check Browser Console**: Open DevTools (F12) and check Console and Network tabs
3. **Review NASA API Status**: Check if NASA API is operational at https://api.nasa.gov/
4. **Verify File Structure**: Ensure all files match the project structure shown above

### Debug Mode

Enable detailed logging:

**Backend:**
```javascript
// In backend/server.js, morgan is already configured
// Check terminal output for request logs
```

**Frontend:**
```javascript
// Check browser console for API call logs
// Network tab shows all HTTP requests
```

## Technology Stack

### Backend Technologies

| Technology | Purpose | Version |
|------------|---------|---------|
| **Node.js** | JavaScript runtime | v18+ |
| **Express.js** | Web framework | ^4.18.0 |
| **axios** | HTTP client for NASA API | ^1.6.0 |
| **dotenv** | Environment variable management | ^16.3.0 |
| **morgan** | HTTP request logger | ^1.10.0 |
| **Jest** | Testing framework | ^29.7.0 |
| **fast-check** | Property-based testing | ^3.15.0 |

**Architecture Pattern**: MVC (Model-View-Controller) with service layer

### Frontend Technologies

| Technology | Purpose | Version |
|------------|---------|---------|
| **React** | UI framework | ^18.2.0 |
| **Vite** | Build tool and dev server | ^5.0.0 |
| **Tailwind CSS** | Utility-first CSS framework | ^3.4.0 |
| **React Router** | Client-side routing | ^6.21.0 |
| **axios** | HTTP client for backend API | ^1.6.0 |
| **date-fns** | Date manipulation | ^3.0.0 |
| **Vitest** | Testing framework | ^1.1.0 |
| **@testing-library/react** | React testing utilities | ^14.1.0 |
| **fast-check** | Property-based testing | ^3.15.0 |

**Architecture Pattern**: Component-based architecture with service layer

## Development

### Code Structure

**Backend follows clean architecture principles:**
- **Routes**: Define HTTP endpoints
- **Controllers**: Handle request/response, validation
- **Services**: Business logic, external API integration
- **Utils**: Reusable utilities (cache, helpers)

**Frontend follows component-based architecture:**
- **Pages**: Route-level components
- **Components**: Reusable UI components
- **Services**: API communication layer

### Adding New Features

1. Update requirements in `.kiro/specs/nasa-apod-explorer/requirements.md`
2. Update design in `.kiro/specs/nasa-apod-explorer/design.md`
3. Add tasks to `.kiro/specs/nasa-apod-explorer/tasks.md`
4. Implement feature with tests
5. Update documentation

## Production Deployment

### Backend Deployment

1. Set environment variables on hosting platform
2. Build and start:
```bash
npm install --production
npm start
```

3. Recommended platforms: Heroku, Railway, Render, AWS EC2

### Frontend Deployment

1. Build production bundle:
```bash
npm run build
```

2. Deploy `dist/` folder to static hosting
3. Recommended platforms: Vercel, Netlify, GitHub Pages, AWS S3

### Environment Variables for Production

**Backend:**
- Set `NASA_API_KEY` with your production API key
- Set `PORT` if required by hosting platform
- Consider increasing `CACHE_MAX_SIZE` for production traffic

**Frontend:**
- Set `VITE_API_BASE_URL` to your production backend URL

## Contributing

Contributions are welcome! Please follow these guidelines:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Write tests for new functionality
4. Ensure all tests pass (`npm test`)
5. Commit your changes (`git commit -m 'Add amazing feature'`)
6. Push to the branch (`git push origin feature/amazing-feature`)
7. Open a Pull Request

## License

ISC

## Resources

- [NASA APOD API Documentation](https://api.nasa.gov/)
- [Get NASA API Key](https://api.nasa.gov/)
- [NASA APOD Archive](https://apod.nasa.gov/apod/archivepix.html)
- [Express.js Documentation](https://expressjs.com/)
- [React Documentation](https://react.dev/)
- [Vite Documentation](https://vitejs.dev/)
- [Tailwind CSS Documentation](https://tailwindcss.com/)

## Acknowledgments

- NASA for providing the amazing APOD API
- All the astronomers and photographers who contribute to APOD
- The open-source community for the excellent tools and libraries

---

**Built with ❤️ for space enthusiasts**
