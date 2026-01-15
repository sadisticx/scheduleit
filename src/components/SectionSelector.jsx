import React from 'react';
import { useSchedule } from '../context/ScheduleContext';
import { ToggleLeft, ToggleRight, Users } from 'lucide-react';

export default function SectionSelector() {
  const { sections, activeSection, setActiveSection, schedules } = useSchedule();

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
      <div className="flex items-center gap-3 mb-3">
        <div className="p-2 bg-violet-100 rounded-lg">
          <Users className="w-5 h-5 text-violet-600" />
        </div>
        <h2 className="font-semibold text-gray-800">Section View</h2>
      </div>

      <div className="flex gap-2">
        {sections.map(section => {
          const isActive = activeSection === section;
          const scheduledCount = schedules[section]?.length || 0;
          
          return (
            <button
              key={section}
              onClick={() => setActiveSection(section)}
              className={`
                flex-1 py-3 px-4 rounded-lg font-medium text-sm transition-all
                ${isActive 
                  ? 'bg-primary-600 text-white shadow-md' 
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }
              `}
            >
              <div className="flex items-center justify-center gap-2">
                {isActive ? (
                  <ToggleRight className="w-4 h-4" />
                ) : (
                  <ToggleLeft className="w-4 h-4" />
                )}
                <span>{section}</span>
              </div>
              <div className={`text-xs mt-1 ${isActive ? 'text-primary-200' : 'text-gray-400'}`}>
                {scheduledCount} classes
              </div>
            </button>
          );
        })}
      </div>

      <p className="text-xs text-gray-500 mt-3 text-center">
        Switch sections to compare schedules. Conflicts are validated across all sections.
      </p>
    </div>
  );
}
