# Design Document

## Overview

The NASA APOD Explorer is a full-stack web application built with a modern, decoupled architecture. The backend is a Node.js/Express REST API that serves as an intermediary between the NASA APOD API and the frontend, implementing intelligent caching to optimize performance. The frontend is a React-based single-page application built with Vite and styled with Tailwind CSS, providing an intuitive and responsive user interface for exploring astronomical imagery.

The system follows a three-tier architecture:
1. **Presentation Layer**: React frontend with component-based UI
2. **Application Layer**: Express.js REST API with business logic
3. **Data Layer**: In-memory cache and external NASA API integration

## Architecture

### System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                        Frontend (React)                      │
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
│                   Backend (Express.js)                       │
│  ┌──────────────────────────────────────────────────────┐   │
│  │                    Routes Layer                       │   │
│  │  /api/apod/today  /api/apod/date  /api/apod/recent  │   │
│  └────────────────────┬─────────────────────────────────┘   │
│                       │                                      │
│  ┌────────────────────▼─────────────────────────────────┐   │
│  │              Controllers Layer                        │   │
│  │  (Request validation, Response formatting)            │   │
│  └────────────────────┬─────────────────────────────────┘   │
│                       │                                      │
│  ┌────────────────────▼─────────────────────────────────┐   │
│  │               Services Layer                          │   │
│  │  (Business logic, NASA API integration)               │   │
│  └────────────────────┬─────────────────────────────────┘   │
│                       │                                      │
│  ┌────────────────────▼─────────────────────────────────┐   │
│  │              Cache Utility                            │   │
│  │  (In-memory storage with LRU eviction)                │   │
│  └───────────────────────────────────────────────────────┘   │
└───────────────────────────┼─────────────────────────────────┘
                            │ HTTPS
                   ┌────────▼────────┐
                   │   NASA APOD API │
                   │  api.nasa.gov   │
                   └─────────────────┘
```

### Technology Stack

**Backend:**
- Runtime: Node.js (v18+)
- Framework: Express.js
- HTTP Client: axios
- Environment Management: dotenv
- Logging: morgan (HTTP request logger)

**Frontend:**
- Framework: React 18
- Build Tool: Vite
- Styling: Tailwind CSS
- HTTP Client: axios
- Routing: React Router v6
- Date Handling: date-fns

**Development Tools:**
- Package Manager: npm
- Code Quality: ESLint
- API Testing: Thunder Client / Postman

## Components and Interfaces

### Backend Components

#### 1. Routes (`/backend/routes/apodRoutes.js`)

Defines HTTP endpoints and maps them to controller functions.

```javascript
// Route definitions
GET /api/apod/today
GET /api/apod/date?date=YYYY-MM-DD
GET /api/apod/recent
```

#### 2. Controllers (`/backend/controllers/apodController.js`)

Handles HTTP request/response cycle, validates input, and delegates to services.

**Key Functions:**
- `getTodayApod(req, res)`: Handles requests for today's APOD
- `getApodByDate(req, res)`: Validates date parameter and retrieves specific APOD
- `getRecentApods(req, res)`: Retrieves last 10 days of APOD data

**Responsibilities:**
- Request validation
- Error handling and HTTP status code management
- Response formatting

#### 3. Services (`/backend/services/apodService.js`)

Contains business logic and NASA API integration.

**Key Functions:**
- `fetchTodayApod()`: Retrieves today's APOD with cache check
- `fetchApodByDate(date)`: Retrieves APOD for specific date with cache check
- `fetchRecentApods(count)`: Retrieves multiple APOD entries efficiently
- `callNasaApi(date)`: Makes actual HTTP request to NASA API

**Responsibilities:**
- Cache interaction
- NASA API communication
- Data transformation
- Error propagation

#### 4. Cache Utility (`/backend/utils/cache.js`)

Implements in-memory caching with LRU eviction strategy.

**Cache Configuration:**
- Max Size: 100 entries
- TTL (Time To Live): 24 hours
- Eviction Strategy: Least Recently Used (LRU)

**Key Functions:**
- `get(key)`: Retrieves cached value if exists and not expired
- `set(key, value)`: Stores value with timestamp
- `has(key)`: Checks if valid cached entry exists
- `clear()`: Removes all cached entries
- `evictOldest()`: Removes least recently used entry when max size reached

**Cache Key Format:**
```
apod:{YYYY-MM-DD}
```

#### 5. Configuration (`/backend/config/config.js`)

Centralizes environment variables and configuration.

```javascript
{
  NASA_API_KEY: process.env.NASA_API_KEY,
  NASA_API_URL: 'https://api.nasa.gov/planetary/apod',
  PORT: process.env.PORT || 3000,
  CACHE_TTL: 24 * 60 * 60 * 1000, // 24 hours
  CACHE_MAX_SIZE: 100
}
```

### Frontend Components

#### 1. Pages

**Dashboard Page (`/frontend/src/pages/Dashboard.jsx`)**
- Displays today's APOD
- Shows loading state during fetch
- Handles error states
- Provides navigation to other views

**Date Picker Page (`/frontend/src/pages/DatePicker.jsx`)**
- Renders date input component
- Validates date selection
- Fetches and displays selected date's APOD
- Shows error for invalid dates

**Gallery Page (`/frontend/src/pages/Gallery.jsx`)**
- Displays grid of recent 10 APODs
- Implements responsive grid layout
- Handles individual image loading states
- Provides navigation to detail view

**Detail Page (`/frontend/src/pages/Detail.jsx`)**
- Shows full APOD information
- Displays high-resolution image or video
- Renders title, date, description, copyright
- Provides back navigation

#### 2. Reusable Components

**ApodCard (`/frontend/src/components/ApodCard.jsx`)**
- Displays APOD thumbnail with title and date
- Handles click events for navigation
- Shows loading skeleton
- Displays error state

**LoadingSpinner (`/frontend/src/components/LoadingSpinner.jsx`)**
- Reusable loading indicator
- Consistent styling across application

**ErrorMessage (`/frontend/src/components/ErrorMessage.jsx`)**
- Displays user-friendly error messages
- Provides retry functionality
- Consistent error UI

**MediaViewer (`/frontend/src/components/MediaViewer.jsx`)**
- Handles both image and video display
- Implements responsive sizing
- Provides full-screen capability

#### 3. Services

**API Service (`/frontend/src/services/api.js`)**

Centralizes all backend API calls.

```javascript
// API functions
getTodayApod()
getApodByDate(date)
getRecentApods()
```

**Configuration:**
- Base URL: `http://localhost:3000/api`
- Timeout: 10 seconds
- Error handling with axios interceptors

## Data Models

### APOD Data Model

The NASA API returns the following structure, which we'll use throughout the application:

```typescript
interface ApodData {
  date: string;              // YYYY-MM-DD format
  title: string;             // Title of the image/video
  explanation: string;       // Detailed description
  url: string;               // URL to the media file
  media_type: 'image' | 'video';  // Type of media
  hdurl?: string;            // High-definition image URL (optional)
  copyright?: string;        // Copyright holder (optional)
  service_version: string;   // API version
}
```

### Cache Entry Model

```typescript
interface CacheEntry {
  key: string;               // Cache key (e.g., "apod:2024-01-15")
  value: ApodData;           // The cached APOD data
  timestamp: number;         // Unix timestamp when cached
  accessCount: number;       // Number of times accessed (for LRU)
}
```

### API Response Model

Backend endpoints return a consistent response structure:

```typescript
interface ApiResponse {
  success: boolean;
  data?: ApodData | ApodData[];
  error?: {
    message: string;
    code: string;
  };
  cached?: boolean;          // Indicates if response came from cache
}
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*


### Property 1: Date-specific APOD retrieval

*For any* valid date in YYYY-MM-DD format, when the backend fetches APOD data for that date, the returned data's date field should match the requested date exactly.

**Validates: Requirements 1.1, 2.1**

### Property 2: Complete APOD data rendering

*For any* APOD data object, when rendered in the UI, the output should contain the title, date, description, and copyright fields (when copyright exists).

**Validates: Requirements 1.2, 2.5**

### Property 3: Media type conditional rendering

*For any* APOD data where media_type is 'video', the UI component should render a video player element instead of an image element.

**Validates: Requirements 1.3**

### Property 4: Date format validation

*For any* string input to the date endpoint, the backend should accept only strings matching YYYY-MM-DD format and reject all other formats with a 400 status code.

**Validates: Requirements 2.2, 2.3, 7.4**

### Property 5: Recent APOD count

*For any* request to the /api/apod/recent endpoint, the response should contain exactly 10 APOD entries.

**Validates: Requirements 3.1**

### Property 6: Cache-first retrieval

*For any* APOD date, when the same date is requested twice within the cache TTL period, the second request should return cached data without calling the NASA API.

**Validates: Requirements 4.1, 4.2**

### Property 7: LRU cache eviction

*For any* cache at maximum capacity, when a new entry is added, the least recently accessed entry should be removed from the cache.

**Validates: Requirements 4.3**

### Property 8: Cache expiry enforcement

*For any* cached entry, when the TTL period has elapsed, the next request for that date should fetch fresh data from the NASA API and update the cache.

**Validates: Requirements 4.4**

### Property 9: Cache timestamp storage

*For any* APOD data retrieved from the NASA API, when stored in the cache, the cache entry should include a timestamp for expiry tracking.

**Validates: Requirements 4.5**

### Property 10: Successful request status code

*For any* valid request to any backend endpoint, when processed successfully, the response should have a 200 status code and contain JSON data.

**Validates: Requirements 5.4**

### Property 11: Error response format

*For any* error condition during request processing, the backend should return an appropriate HTTP status code (4xx or 5xx) with an error object containing a message field in the response body.

**Validates: Requirements 5.5, 7.2**

### Property 12: API key inclusion

*For any* request made from the backend to the NASA API, the request URL should include the API key as a query parameter.

**Validates: Requirements 6.5**

## Error Handling

### Backend Error Handling Strategy

**1. Input Validation Errors (400 Bad Request)**
- Invalid date format
- Missing required parameters
- Out-of-range dates

Response format:
```json
{
  "success": false,
  "error": {
    "message": "Invalid date format. Expected YYYY-MM-DD",
    "code": "INVALID_INPUT"
  }
}
```

**2. External Service Errors (503 Service Unavailable)**
- NASA API unreachable
- Network timeout
- NASA API rate limiting

Response format:
```json
{
  "success": false,
  "error": {
    "message": "NASA API is currently unavailable. Please try again later.",
    "code": "SERVICE_UNAVAILABLE"
  }
}
```

**3. Not Found Errors (404 Not Found)**
- APOD data not available for requested date
- Invalid endpoint

Response format:
```json
{
  "success": false,
  "error": {
    "message": "No APOD data available for the requested date",
    "code": "NOT_FOUND"
  }
}
```

**4. Server Errors (500 Internal Server Error)**
- Unexpected exceptions
- Cache failures
- Data parsing errors

Response format:
```json
{
  "success": false,
  "error": {
    "message": "An unexpected error occurred. Please try again.",
    "code": "INTERNAL_ERROR"
  }
}
```

**5. Configuration Errors (Startup Failure)**
- Missing NASA_API_KEY environment variable
- Invalid configuration values

Action: Log error and prevent server startup

### Frontend Error Handling Strategy

**1. Network Errors**
- Display user-friendly message: "Unable to connect to server"
- Provide retry button
- Log error to console for debugging

**2. API Errors**
- Parse error message from backend response
- Display specific error message to user
- Provide navigation back to safe state

**3. Loading States**
- Show loading spinner during API calls
- Disable interactive elements during loading
- Timeout after 10 seconds with error message

**4. Validation Errors**
- Client-side validation before API call
- Display inline validation messages
- Prevent form submission with invalid data

### Error Logging

**Backend:**
- Use morgan for HTTP request logging
- Log all errors with stack traces to console
- Include timestamp, endpoint, and error details

**Frontend:**
- Log errors to browser console
- Include component name and error context
- Preserve error stack for debugging

## Testing Strategy

The NASA APOD Explorer will employ a comprehensive dual testing approach combining unit tests and property-based tests to ensure correctness and reliability.

### Unit Testing

Unit tests will verify specific examples, edge cases, and integration points:

**Backend Unit Tests:**
- Cache utility functions (get, set, eviction, expiry)
- Date validation logic
- API response formatting
- Error handling for specific scenarios
- Configuration loading

**Frontend Unit Tests:**
- Component rendering with specific props
- Navigation behavior
- API service function calls
- Error state rendering

**Testing Framework:** Jest for both backend and frontend

**Example Unit Tests:**
- Test cache returns null for non-existent key
- Test date validator rejects "2024-13-01" (invalid month)
- Test ApodCard renders with specific APOD data
- Test API service constructs correct URLs

### Property-Based Testing

Property-based tests will verify universal properties that should hold across all inputs. This approach will catch edge cases that might be missed by example-based unit tests.

**Property-Based Testing Library:** fast-check (JavaScript/TypeScript)

**Configuration:**
- Minimum iterations per property: 100 runs
- Each property test must reference its corresponding correctness property from this design document
- Tag format: `**Feature: nasa-apod-explorer, Property {number}: {property_text}**`

**Backend Property Tests:**

1. **Date-specific APOD retrieval property**
   - Generate random valid dates
   - Verify returned date matches requested date
   - **Feature: nasa-apod-explorer, Property 1: Date-specific APOD retrieval**

2. **Date format validation property**
   - Generate random strings (valid and invalid dates)
   - Verify only YYYY-MM-DD format is accepted
   - **Feature: nasa-apod-explorer, Property 4: Date format validation**

3. **Cache-first retrieval property**
   - Generate random dates
   - Make duplicate requests
   - Verify second request uses cache
   - **Feature: nasa-apod-explorer, Property 6: Cache-first retrieval**

4. **LRU cache eviction property**
   - Fill cache to capacity with random entries
   - Add new entry
   - Verify LRU entry was evicted
   - **Feature: nasa-apod-explorer, Property 7: LRU cache eviction**

5. **API key inclusion property**
   - Intercept NASA API requests
   - Verify API key parameter is present
   - **Feature: nasa-apod-explorer, Property 12: API key inclusion**

**Frontend Property Tests:**

1. **Complete APOD data rendering property**
   - Generate random APOD data objects
   - Verify all required fields appear in rendered output
   - **Feature: nasa-apod-explorer, Property 2: Complete APOD data rendering**

2. **Media type conditional rendering property**
   - Generate APOD data with different media types
   - Verify correct component (image/video) is rendered
   - **Feature: nasa-apod-explorer, Property 3: Media type conditional rendering**

### Integration Testing

Integration tests will verify the interaction between components:

- Backend routes → controllers → services → cache flow
- Frontend API service → backend endpoints
- End-to-end user flows (dashboard load, date selection, gallery navigation)

### Test Organization

```
/backend
  /tests
    /unit
      cache.test.js
      apodService.test.js
      apodController.test.js
    /property
      apod.property.test.js
      cache.property.test.js
    /integration
      api.integration.test.js

/frontend
  /src
    /components
      __tests__
        ApodCard.test.jsx
        MediaViewer.test.jsx
    /services
      __tests__
        api.test.js
    /property-tests
      rendering.property.test.js
```

### Test Execution

**Backend:**
```bash
npm test                    # Run all tests
npm run test:unit          # Run unit tests only
npm run test:property      # Run property tests only
npm run test:integration   # Run integration tests only
```

**Frontend:**
```bash
npm test                    # Run all tests
npm run test:coverage      # Run with coverage report
```

### Coverage Goals

- Unit test coverage: 80% minimum
- Property tests: All 12 correctness properties implemented
- Integration tests: All critical user paths covered

## Implementation Notes

### Backend Implementation Priorities

1. **Phase 1: Core Infrastructure**
   - Set up Express server with basic routing
   - Implement configuration management
   - Create cache utility with basic get/set

2. **Phase 2: NASA API Integration**
   - Implement service layer for NASA API calls
   - Add error handling for external API
   - Integrate cache with service layer

3. **Phase 3: REST Endpoints**
   - Implement all three endpoints
   - Add request validation
   - Format responses consistently

4. **Phase 4: Advanced Caching**
   - Implement LRU eviction
   - Add TTL expiry logic
   - Optimize cache performance

### Frontend Implementation Priorities

1. **Phase 1: Project Setup**
   - Initialize Vite + React project
   - Configure Tailwind CSS
   - Set up React Router

2. **Phase 2: Core Components**
   - Create reusable components (LoadingSpinner, ErrorMessage, ApodCard)
   - Implement MediaViewer for image/video display
   - Build API service layer

3. **Phase 3: Pages**
   - Implement Dashboard page
   - Create DatePicker page
   - Build Gallery page
   - Develop Detail page

4. **Phase 4: Polish**
   - Add loading states
   - Implement error handling
   - Optimize responsive design

### Development Workflow

1. Implement feature/component
2. Write unit tests for specific cases
3. Write property tests for universal behaviors
4. Run tests and fix issues
5. Manual testing in browser/API client
6. Code review and refactor

### Performance Considerations

**Backend:**
- Cache reduces NASA API calls by ~90% for repeated requests
- In-memory cache provides sub-millisecond lookup times
- Batch requests for recent APODs to minimize API calls

**Frontend:**
- Lazy load images in gallery view
- Implement image placeholders during loading
- Use React.memo for expensive components
- Debounce date picker input

### Security Considerations

**Backend:**
- API key stored in environment variables only
- Input validation prevents injection attacks
- CORS configured for frontend origin only
- Rate limiting to prevent abuse (future enhancement)

**Frontend:**
- No sensitive data stored in browser
- API calls use HTTPS in production
- Input sanitization before display
- CSP headers for XSS protection (future enhancement)

### Deployment Considerations

**Backend:**
- Environment variables configured on hosting platform
- Health check endpoint for monitoring
- Logging configured for production
- Process manager (PM2) for reliability

**Frontend:**
- Build optimized production bundle
- Serve static files via CDN
- Configure API base URL for production
- Enable gzip compression

### Future Enhancements

1. **Persistent Cache**: Replace in-memory cache with Redis
2. **User Favorites**: Allow users to save favorite APODs
3. **Search**: Full-text search across APOD descriptions
4. **Sharing**: Social media sharing functionality
5. **Offline Support**: Service worker for offline viewing
6. **Rate Limiting**: Implement rate limiting on backend
7. **Analytics**: Track popular dates and user behavior
8. **Accessibility**: WCAG 2.1 AA compliance
9. **Internationalization**: Multi-language support
10. **Dark Mode**: Theme toggle for user preference
