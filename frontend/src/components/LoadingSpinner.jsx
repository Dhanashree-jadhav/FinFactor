const LoadingSpinner = () => {
  return (
    <div className="flex flex-col justify-center items-center p-8 sm:p-12 min-h-[300px]">
      <div className="relative">
        <div className="animate-spin rounded-full h-16 w-16 sm:h-20 sm:w-20 border-4 border-blue-200"></div>
        <div className="animate-spin rounded-full h-16 w-16 sm:h-20 sm:w-20 border-4 border-blue-600 border-t-transparent absolute top-0 left-0"></div>
      </div>
      <p className="mt-4 text-gray-600 text-sm sm:text-base font-medium animate-pulse">
        Loading...
      </p>
    </div>
  );
};

export default LoadingSpinner;
