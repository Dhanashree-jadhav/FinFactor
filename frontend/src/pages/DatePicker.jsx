import { useState } from 'react';
import { Link } from 'react-router-dom';
import { getApodByDate } from '../services/api';
import MediaViewer from '../components/MediaViewer';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';

function DatePicker() {
  const [selectedDate, setSelectedDate] = useState('');
  const [apod, setApod] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [validationError, setValidationError] = useState('');

  // Validate date format (YYYY-MM-DD)
  const validateDate = (dateString) => {
    // Check format with regex
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(dateString)) {
      return 'Invalid date format. Please use YYYY-MM-DD format.';
    }

    // Check if it's a valid date
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      return 'Invalid date. Please enter a valid date.';
    }

    // Check if date is not in the future
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (date > today) {
      return 'Cannot select a future date.';
    }

    // Check if date is not before APOD service start (June 16, 1995)
    const apodStartDate = new Date('1995-06-16');
    if (date < apodStartDate) {
      return 'APOD service started on June 16, 1995. Please select a later date.';
    }

    return '';
  };

  const handleDateChange = (e) => {
    const date = e.target.value;
    setSelectedDate(date);
    setValidationError('');
    setError(null);
  };

  const fetchApodForDate = async () => {
    // Validate date before making API call
    const validationErr = validateDate(selectedDate);
    if (validationErr) {
      setValidationError(validationErr);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      setValidationError('');
      const data = await getApodByDate(selectedDate);
      setApod(data.data);
    } catch (err) {
      setError(err.message || 'Failed to load APOD for the selected date');
      setApod(null);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    fetchApodForDate();
  };

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-12">
      <div className="text-center mb-8 sm:mb-12">
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-800 mb-3 sm:mb-4 leading-tight">
          Pick a Date
        </h1>
        <p className="text-sm sm:text-base text-gray-600 max-w-2xl mx-auto">
          Travel through time and explore the cosmos from any date since June 16, 1995
        </p>
      </div>

      {/* Date Selection Form */}
      <div className="max-w-lg mx-auto mb-8 sm:mb-12">
        <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-xl p-6 sm:p-8 transition-all duration-300 hover:shadow-2xl">
          <label htmlFor="date-input" className="block text-sm sm:text-base font-semibold text-gray-700 mb-3">
            Select a date to view APOD
          </label>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              id="date-input"
              type="date"
              value={selectedDate}
              onChange={handleDateChange}
              className="flex-1 px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-base"
              placeholder="YYYY-MM-DD"
            />
            <button
              type="submit"
              disabled={!selectedDate || loading}
              className="px-6 sm:px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:bg-gray-400 disabled:cursor-not-allowed disabled:transform-none transform hover:scale-105 active:scale-95 font-semibold shadow-lg hover:shadow-xl"
            >
              {loading ? 'Loading...' : '🔍 View'}
            </button>
          </div>
          {validationError && (
            <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-600 flex items-start">
                <svg className="h-5 w-5 mr-2 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {validationError}
              </p>
            </div>
          )}
        </form>

        <div className="mt-6 text-center">
          <Link
            to="/"
            className="inline-flex items-center text-blue-600 hover:text-blue-800 transition-all duration-200 font-medium hover:scale-105 transform"
          >
            <svg className="h-5 w-5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to Dashboard
          </Link>
        </div>
      </div>

      {/* Loading State */}
      {loading && <LoadingSpinner />}

      {/* Error State */}
      {error && (
        <ErrorMessage 
          message={error} 
          onRetry={fetchApodForDate}
        />
      )}

      {/* APOD Display */}
      {!loading && !error && apod && (
        <div className="max-w-5xl mx-auto animate-fadeIn">
          <MediaViewer apod={apod} className="mb-6 sm:mb-8" />
          
          <div className="bg-white rounded-xl shadow-xl p-6 sm:p-8 lg:p-10 transition-all duration-300 hover:shadow-2xl">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-800 mb-3 sm:mb-4 leading-tight">
              {apod.title}
            </h2>
            
            <div className="flex items-center text-gray-600 mb-4 sm:mb-6">
              <svg className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <span className="text-sm sm:text-base font-medium">{apod.date}</span>
            </div>
            
            <p className="text-base sm:text-lg text-gray-700 leading-relaxed mb-6 whitespace-pre-line">
              {apod.explanation}
            </p>
            
            {apod.copyright && (
              <div className="pt-4 border-t border-gray-200">
                <p className="text-sm sm:text-base text-gray-500 italic flex items-center">
                  <svg className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Copyright: {apod.copyright}
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default DatePicker;
