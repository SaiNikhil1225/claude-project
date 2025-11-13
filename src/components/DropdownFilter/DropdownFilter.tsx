import React from "react";

interface DropdownFilterProps {
  label: string;
  value: string;
  options: Array<{value: string; label: string}>;
  onChange: (value: string) => void;
}

const DropdownFilter: React.FC<DropdownFilterProps> = ({label, value, options, onChange}) => {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      <select value={value} onChange={(e) => onChange(e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent">
        {options.map((option) => (<option key={option.value} value={option.value}>{option.label}</option>))}
      </select>
    </div>
  );
};

export default DropdownFilter;
