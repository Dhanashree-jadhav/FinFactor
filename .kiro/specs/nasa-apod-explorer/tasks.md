# Implementation Plan

- [x] 1. Set up project structure and initialize both backend and frontend





  - Create root directory structure with /backend and /frontend folders
  - Initialize backend Node.js project with Express dependencies
  - Initialize frontend React project with Vite and Tailwind CSS
  - Set up .gitignore files for both projects
  - Create .env.example files with required environment variables
  - _Requirements: 6.4, 10.1_

- [x] 2. Implement backend cache utility





  - Create /backend/utils/cache.js with in-memory cache implementation
  - Implement get() method to retrieve cached values with expiry check
  - Implement set() method to store values with timestamp
  - Implement has() method to check for valid cached entries
  - Implement evictOldest() method for LRU eviction when max size reached
  - Implement clear() method to remove all entries
  - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5_

- [x] 2.1 Write property test for cache-first retrieval


  - **Property 6: Cache-first retrieval**
  - **Validates: Requirements 4.1, 4.2**

- [x] 2.2 Write property test for LRU cache eviction


  - **Property 7: LRU cache eviction**
  - **Validates: Requirements 4.3**

- [x] 2.3 Write property test for cache timestamp storage


  - **Property 9: Cache timestamp storage**
  - **Validates: Requirements 4.5**

- [x] 2.4 Write unit tests for cache utility


  - Test get() returns null for non-existent keys
  - Test set() stores values correctly
  - Test expiry removes old entries
  - Test eviction at max capacity
  - _Requirements: 4.1, 4.2, 4.3, 4.4_

- [x] 3. Implement backend configuration management








  - Create /backend/config/config.js to centralize environment variables
  - Load NASA_API_KEY from process.env with validation
  - Define NASA_API_URL, PORT, CACHE_TTL, and CACHE_MAX_SIZE constants
  - Add startup validation to ensure API key is present
  - _Requirements: 6.1, 6.3_

- [x] 4. Implement backend service layer for NASA API integration





  - Create /backend/services/apodService.js
  - Implement callNasaApi(date) function to make HTTP requests to NASA API
  - Implement fetchTodayApod() function with cache integration
  - Implement fetchApodByDate(date) function with cache integration
  - Implement fetchRecentApods(count) function to retrieve multiple entries
  - Add error handling for NASA API failures
  - _Requirements: 1.1, 2.1, 3.1, 4.1, 4.2, 6.5, 7.2_

- [x] 4.1 Write property test for date-specific APOD retrieval


  - **Property 1: Date-specific APOD retrieval**
  - **Validates: Requirements 1.1, 2.1**

- [x] 4.2 Write property test for API key inclusion


  - **Property 12: API key inclusion**
  - **Validates: Requirements 6.5**

- [x] 4.3 Write unit tests for service layer


  - Test fetchTodayApod() returns today's date
  - Test fetchApodByDate() with specific dates
  - Test error handling when NASA API fails
  - Test cache integration in service functions
  - _Requirements: 1.1, 2.1, 4.1, 7.2_

- [x] 5. Implement backend controllers





  - Create /backend/controllers/apodController.js
  - Implement getTodayApod(req, res) controller function
  - Implement getApodByDate(req, res) controller with date validation
  - Implement getRecentApods(req, res) controller function
  - Add input validation for date format (YYYY-MM-DD)
  - Add error handling and HTTP status code management
  - Format responses with consistent structure (success, data, error, cached)
  - _Requirements: 2.2, 2.3, 5.4, 5.5, 7.1, 7.4, 7.5_

- [x] 5.1 Write property test for date format validation


  - **Property 4: Date format validation**
  - **Validates: Requirements 2.2, 2.3, 7.4**

- [x] 5.2 Write property test for successful request status code


  - **Property 10: Successful request status code**
  - **Validates: Requirements 5.4**

- [x] 5.3 Write property test for error response format


  - **Property 11: Error response format**
  - **Validates: Requirements 5.5, 7.2**

- [x] 5.4 Write unit tests for controllers


  - Test getTodayApod() returns 200 with data
  - Test getApodByDate() validates date format
  - Test getApodByDate() returns 400 for invalid dates
  - Test error responses include proper status codes
  - _Requirements: 2.2, 2.3, 5.4, 5.5, 7.4_

- [x] 6. Implement backend routes





  - Create /backend/routes/apodRoutes.js
  - Define GET /api/apod/today route mapped to getTodayApod controller
  - Define GET /api/apod/date route with date query parameter mapped to getApodByDate controller
  - Define GET /api/apod/recent route mapped to getRecentApods controller
  - _Requirements: 5.1, 5.2, 5.3_

- [x] 7. Set up Express server and wire all backend components





  - Create /backend/server.js as main entry point
  - Configure Express middleware (JSON parsing, CORS, morgan logging)
  - Mount apodRoutes at /api/apod
  - Add global error handler middleware
  - Start server on configured PORT
  - _Requirements: 5.1, 5.2, 5.3, 8.1, 8.2, 8.3_

- [x] 8. Checkpoint - Ensure backend tests pass





  - Ensure all tests pass, ask the user if questions arise.

- [x] 9. Set up frontend project structure and routing





  - Configure Vite with React and Tailwind CSS
  - Install dependencies (react-router-dom, axios, date-fns)
  - Create /frontend/src/pages directory for page components
  - Create /frontend/src/components directory for reusable components
  - Set up React Router with routes for Dashboard, DatePicker, Gallery, and Detail pages
  - Configure Tailwind CSS with custom theme if needed
  - _Requirements: 10.5_

- [x] 10. Implement frontend API service layer





  - Create /frontend/src/services/api.js
  - Configure axios with base URL (http://localhost:3000/api)
  - Implement getTodayApod() function
  - Implement getApodByDate(date) function
  - Implement getRecentApods() function
  - Add axios interceptors for error handling
  - Set request timeout to 10 seconds
  - _Requirements: 7.3_

- [x] 10.1 Write unit tests for API service


  - Test getTodayApod() constructs correct URL
  - Test getApodByDate() includes date parameter
  - Test error handling in API calls
  - _Requirements: 7.3_

- [x] 11. Create reusable frontend components





  - Create LoadingSpinner component for loading states
  - Create ErrorMessage component with retry functionality
  - Create ApodCard component for displaying APOD thumbnails
  - Create MediaViewer component to handle both images and videos
  - Style components with Tailwind CSS for consistent design
  - _Requirements: 1.3, 9.1, 9.2, 9.4_

- [x] 11.1 Write property test for media type conditional rendering


  - **Property 3: Media type conditional rendering**
  - **Validates: Requirements 1.3**

- [x] 11.2 Write property test for complete APOD data rendering


  - **Property 2: Complete APOD data rendering**
  - **Validates: Requirements 1.2, 2.5**


- [x] 11.3 Write unit tests for reusable components


  - Test LoadingSpinner renders correctly
  - Test ErrorMessage displays message and retry button
  - Test ApodCard renders with APOD data
  - Test MediaViewer switches between image and video
  - _Requirements: 1.2, 1.3_

- [x] 12. Implement Dashboard page





  - Create /frontend/src/pages/Dashboard.jsx
  - Fetch today's APOD data on component mount using getTodayApod()
  - Display loading state while fetching data
  - Render APOD title, date, description, and copyright using MediaViewer
  - Handle error states with ErrorMessage component
  - Add navigation links to Gallery and DatePicker pages
  - _Requirements: 1.1, 1.2, 1.4, 1.5_

- [x] 12.1 Write unit tests for Dashboard page


  - Test Dashboard fetches data on mount
  - Test loading state is displayed
  - Test error state is handled
  - _Requirements: 1.1, 1.5_

- [x] 13. Implement DatePicker page





  - Create /frontend/src/pages/DatePicker.jsx
  - Add date input component with YYYY-MM-DD format
  - Validate date input on client side before API call
  - Fetch APOD data for selected date using getApodByDate()
  - Display selected date's APOD in detailed view
  - Handle invalid date errors with clear messaging
  - Add navigation back to Dashboard
  - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5_

- [x] 13.1 Write unit tests for DatePicker page


  - Test date input validation
  - Test APOD fetch on date selection
  - Test error handling for invalid dates
  - _Requirements: 2.2, 2.3_

- [x] 14. Implement Gallery page





  - Create /frontend/src/pages/Gallery.jsx
  - Fetch recent 10 APODs on component mount using getRecentApods()
  - Display APODs in responsive grid layout using ApodCard components
  - Implement click handlers on cards to navigate to Detail page
  - Show loading indicators for each image slot during fetch
  - Handle errors for individual failed image loads
  - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5_

- [x] 14.1 Write property test for recent APOD count


  - **Property 5: Recent APOD count**
  - **Validates: Requirements 3.1**

- [x] 14.2 Write unit tests for Gallery page


  - Test Gallery fetches recent APODs on mount
  - Test grid layout renders ApodCard components
  - Test navigation to Detail page on card click
  - _Requirements: 3.1, 3.3_

- [x] 15. Implement Detail page





  - Create /frontend/src/pages/Detail.jsx
  - Accept APOD data via route parameters or state
  - Display full-size image or video using MediaViewer
  - Render complete APOD information (title, date, description, copyright)
  - Add back navigation button to previous page
  - Handle missing data gracefully
  - _Requirements: 1.2, 1.3, 1.4, 2.5_

- [x] 15.1 Write unit tests for Detail page


  - Test Detail page renders all APOD fields
  - Test MediaViewer is used for media display
  - Test back navigation works correctly
  - _Requirements: 1.2, 2.5_

- [x] 16. Add responsive design and polish to frontend





  - Ensure all pages are responsive on mobile, tablet, and desktop
  - Add hover states and transitions to interactive elements
  - Implement consistent spacing and typography across pages
  - Optimize image loading with placeholders
  - Add meta tags for SEO and social sharing
  - _Requirements: 9.1, 9.2, 9.4, 9.5_

- [x] 17. Checkpoint - Ensure all tests pass





  - Ensure all tests pass, ask the user if questions arise.

- [x] 18. Create comprehensive README documentation





  - Write project overview and architecture description
  - Document the caching mechanism with configuration details
  - Provide API endpoint documentation with examples
  - Write step-by-step instructions for running backend locally
  - Write step-by-step instructions for running frontend locally
  - Include folder structure diagram for both backend and frontend
  - Document how to obtain and configure NASA API key
  - Add troubleshooting section for common issues
  - _Requirements: 10.1, 10.2, 10.3, 10.4, 10.5_

- [x] 19. Final testing and validation



















  - Test complete user flows end-to-end manually
  - Verify all API endpoints work correctly
  - Test caching behavior with repeated requests
  - Verify error handling for all error scenarios
  - Test responsive design on multiple devices
  - Validate that no API keys are hardcoded
  - Ensure .env.example is complete and accurate
  - _Requirements: 6.2, 6.4, 7.1, 7.2, 7.3, 7.4_
