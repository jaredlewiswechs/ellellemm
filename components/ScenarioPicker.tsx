'use client'

import { SCENARIOS, type Scenario } from '@/lib/scenarios'

interface ScenarioPickerProps {
  selected: Scenario
  onSelect: (s: Scenario) => void
}

export default function ScenarioPicker({ selected, onSelect }: ScenarioPickerProps) {
  return (
    <div className="grid grid-cols-3 gap-2">
      {SCENARIOS.map((s) => (
        <button
          key={s.id}
          onClick={() => onSelect(s)}
          className={`flex flex-col items-center gap-1 p-3 rounded-ios border-2 transition-all ${
            selected.id === s.id
              ? 'border-ios-blue bg-blue-50 dark:bg-blue-900/20'
              : 'border-transparent bg-ios-gray6 dark:bg-gray-800 hover:border-ios-gray4'
          }`}
        >
          <span className="text-2xl">{s.icon}</span>
          <span
            className={`text-[11px] font-semibold text-center leading-tight ${
              selected.id === s.id ? 'text-ios-blue' : 'text-gray-700 dark:text-gray-300'
            }`}
          >
            {s.name}
          </span>
        </button>
      ))}
    </div>
  )
}
