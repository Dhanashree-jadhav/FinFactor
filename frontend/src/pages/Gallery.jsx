import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { getRecentApods } from '../services/api';
import ApodCard from '../components/ApodCard';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';

function Gallery() {
  const [apods, setApods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const fetchRecentApods = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getRecentApods();
      setApods(data.data);
    } catch (err) {
      setError(err.message || 'Failed to load recent APODs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecentApods();
  }, []);

  const handleCardClick = (apod) => {
    navigate(`/detail/${apod.date}`, { state: { apod } });
  };

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-12">
      <div className="text-center mb-8 sm:mb-12">
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-800 mb-3 sm:mb-4 leading-tight">
          Recent APOD Gallery
        </h1>
        <p className="text-sm sm:text-base text-gray-600 max-w-2xl mx-auto mb-6">
          Browse through the last 10 days of stunning astronomical imagery
        </p>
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

      {loading && <LoadingSpinner />}

      {error && (
        <ErrorMessage 
          message={error} 
          onRetry={fetchRecentApods}
        />
      )}

      {!loading && !error && apods && apods.length > 0 && (
        <div className="max-w-7xl mx-auto animate-fadeIn">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
            {apods.map((apod, index) => (
              <div
                key={apod.date}
                className="animate-fadeIn"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <ApodCard
                  apod={apod}
                  onClick={() => handleCardClick(apod)}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {!loading && !error && apods && apods.length === 0 && (
        <div className="text-center py-12">
          <svg className="h-24 w-24 mx-auto text-gray-400 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
          </svg>
          <p className="text-gray-600 text-lg">No APODs available at the moment</p>
        </div>
      )}
    </div>
  );
}

export default Gallery;
