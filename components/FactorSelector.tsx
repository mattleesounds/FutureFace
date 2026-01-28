'use client';

import { cn } from '@/lib/utils';

interface Option {
  value: string;
  label: string;
}

interface FactorSelectorProps {
  label: string;
  options: Option[];
  value: string;
  onChange: (value: string) => void;
  description?: string;
}

export function FactorSelector({
  label,
  options,
  value,
  onChange,
  description
}: FactorSelectorProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-gray-700">{label}</label>
        {description && (
          <span className="text-xs text-gray-500">{description}</span>
        )}
      </div>
      <div
        className="flex rounded-lg border border-gray-200 overflow-hidden"
        role="group"
        aria-label={label}
      >
        {options.map((option, index) => (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            className={cn(
              'flex-1 py-2 px-3 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-inset focus:ring-blue-500',
              value === option.value
                ? 'bg-blue-600 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-50',
              index !== 0 && 'border-l border-gray-200'
            )}
            aria-pressed={value === option.value}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}

// Pre-configured factor selectors
export function SunExposureSelector({
  value,
  onChange
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <FactorSelector
      label="Sun Exposure"
      options={[
        { value: 'low', label: 'Low' },
        { value: 'medium', label: 'Medium' },
        { value: 'high', label: 'High' }
      ]}
      value={value}
      onChange={onChange}
    />
  );
}

export function SmokingSelector({
  value,
  onChange
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <FactorSelector
      label="Smoking"
      options={[
        { value: 'no', label: 'No' },
        { value: 'yes', label: 'Yes' }
      ]}
      value={value}
      onChange={onChange}
    />
  );
}

export function AlcoholSelector({
  value,
  onChange
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <FactorSelector
      label="Alcohol"
      options={[
        { value: 'low', label: 'Low' },
        { value: 'moderate', label: 'Moderate' },
        { value: 'heavy', label: 'Heavy' }
      ]}
      value={value}
      onChange={onChange}
    />
  );
}

export function SleepSelector({
  value,
  onChange
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <FactorSelector
      label="Sleep Quality"
      options={[
        { value: 'poor', label: 'Poor' },
        { value: 'okay', label: 'Okay' },
        { value: 'good', label: 'Good' }
      ]}
      value={value}
      onChange={onChange}
    />
  );
}

export function TimeJumpSelector({
  value,
  onChange
}: {
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-gray-700">
        Years into the future
      </label>
      <div
        className="flex rounded-lg border border-gray-200 overflow-hidden"
        role="group"
        aria-label="Years into the future"
      >
        {[10, 20, 30].map((years, index) => (
          <button
            key={years}
            type="button"
            onClick={() => onChange(years)}
            className={cn(
              'flex-1 py-3 px-4 text-base font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-inset focus:ring-blue-500',
              value === years
                ? 'bg-blue-600 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-50',
              index !== 0 && 'border-l border-gray-200'
            )}
            aria-pressed={value === years}
          >
            +{years} years
          </button>
        ))}
      </div>
    </div>
  );
}
