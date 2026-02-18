import React from 'react';

interface ToggleProps {
  enabled: boolean;
  onToggle: () => void;
  label?: string;
}

const Toggle: React.FC<ToggleProps> = ({ enabled, onToggle, label }) => {
  return (
    <div className='inline-flex items-center space-x-2'>
      {label && <span className='text-gray-700'>{label}</span>}

      <button
        type='button'
        role='switch'
        aria-checked={enabled}
        onClick={onToggle}
        className={`relative h-5 w-10 rounded-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
          enabled ? 'bg-blue-600' : 'bg-gray-300'
        }`}
      >
        <span
          className={`absolute left-0 top-0.5 size-4 rounded-full bg-white shadow transition-transform duration-200 ${
            enabled ? 'translate-x-5' : 'translate-x-0.5'
          }`}
        />
      </button>
    </div>
  );
};

export default Toggle;
