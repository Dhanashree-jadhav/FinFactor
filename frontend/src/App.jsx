import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import DatePicker from './pages/DatePicker';
import Gallery from './pages/Gallery';
import Detail from './pages/Detail';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
        {/* Navigation Header */}
        <nav className="bg-white shadow-lg sticky top-0 z-50">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex items-center justify-between">
              <Link 
                to="/" 
                className="text-xl sm:text-2xl font-bold text-gray-800 hover:text-blue-600 transition-all duration-300 hover:scale-105"
              >
                🌌 NASA APOD Explorer
              </Link>
              <div className="flex space-x-3 sm:space-x-6">
                <Link 
                  to="/" 
                  className="text-sm sm:text-base text-gray-600 hover:text-blue-600 transition-all duration-200 font-medium hover:scale-105 transform"
                >
                  Dashboard
                </Link>
                <Link 
                  to="/date-picker" 
                  className="text-sm sm:text-base text-gray-600 hover:text-blue-600 transition-all duration-200 font-medium hover:scale-105 transform"
                >
                  Date Picker
                </Link>
                <Link 
                  to="/gallery" 
                  className="text-sm sm:text-base text-gray-600 hover:text-blue-600 transition-all duration-200 font-medium hover:scale-105 transform"
                >
                  Gallery
                </Link>
              </div>
            </div>
          </div>
        </nav>

        {/* Main Content */}
        <main className="pb-8">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/date-picker" element={<DatePicker />} />
            <Route path="/gallery" element={<Gallery />} />
            <Route path="/detail/:date" element={<Detail />} />
          </Routes>
        </main>

        {/* Footer */}
        <footer className="bg-gray-800 text-white py-6 mt-auto">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <p className="text-sm sm:text-base">
              Data provided by NASA's Astronomy Picture of the Day API
            </p>
            <p className="text-xs sm:text-sm text-gray-400 mt-2">
              © {new Date().getFullYear()} NASA APOD Explorer
            </p>
          </div>
        </footer>
      </div>
    </Router>
  );
}

export default App;
