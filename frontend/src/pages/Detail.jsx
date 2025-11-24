import { useState, useEffect } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { getApodByDate } from '../services/api';
import MediaViewer from '../components/MediaViewer';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';

function Detail() {
  const { date } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  
  const [apod, setApod] = useState(location.state?.apod || null);
  const [loading, setLoading] = useState(!location.state?.apod);
  const [error, setError] = useState(null);

  const fetchApod = async () => {
    if (!date) {
      setError('No date provided');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const data = await getApodByDate(date);
      setApod(data.data);
    } catch (err) {
      setError(err.message || 'Failed to load APOD data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Only fetch if we don't have APOD data from navigation state
    if (!apod && date) {
      fetchApod();
    }
  }, [date]);

  const handleBack = () => {
    navigate(-1);
  };

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-12">
      <button
        onClick={handleBack}
        className="mb-6 sm:mb-8 px-4 sm:px-6 py-2 sm:py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transform hover:scale-105 active:scale-95 font-medium shadow-lg hover:shadow-xl inline-flex items-center"
      >
        <svg className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
        </svg>
        Back
      </button>

      {loading && <LoadingSpinner />}

      {error && (
        <ErrorMessage 
          message={error} 
          onRetry={fetchApod}
        />
      )}

      {!loading && !error && !apod && (
        <div className="max-w-4xl mx-auto text-center py-12">
          <svg className="h-24 w-24 mx-auto text-gray-400 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p className="text-gray-600 text-lg sm:text-xl font-medium">
            No APOD data available
          </p>
        </div>
      )}

      {!loading && !error && apod && (
        <div className="max-w-5xl mx-auto animate-fadeIn">
          <MediaViewer apod={apod} className="mb-6 sm:mb-8" />
          
          <div className="bg-white rounded-xl shadow-xl p-6 sm:p-8 lg:p-10 transition-all duration-300 hover:shadow-2xl">
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-800 mb-3 sm:mb-4 leading-tight">
              {apod.title}
            </h1>
            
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

export default Detail;
