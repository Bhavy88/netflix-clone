import React from 'react';
import { AlertCircle } from 'lucide-react';

const ErrorMessage = ({ message = 'Something went wrong. Please try again later.', onRetry }) => {
  return (
    <div className="w-full bg-red-950/60 border border-red-800 text-red-200 p-4 rounded-md my-4 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <AlertCircle className="w-5 h-5 text-red-500 shrink-0" />
        <p className="text-sm font-medium">{message}</p>
      </div>
      {onRetry && (
        <button
          onClick={onRetry}
          className="bg-red-700 hover:bg-red-600 text-white text-xs font-bold px-3 py-1.5 rounded transition shrink-0"
        >
          Retry
        </button>
      )}
    </div>
  );
};

export default ErrorMessage;
