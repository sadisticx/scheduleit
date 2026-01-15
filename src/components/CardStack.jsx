import React from 'react';
import { useSchedule } from '../context/ScheduleContext';
import DraggableCard from './DraggableCard';
import { Layers, Inbox } from 'lucide-react';

export default function CardStack() {
  const { stagingCards } = useSchedule();

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 flex-1 flex flex-col min-h-0">
      <div className="flex items-center gap-2 mb-4">
        <div className="p-2 bg-amber-100 rounded-lg">
          <Layers className="w-5 h-5 text-amber-600" />
        </div>
        <h2 className="text-lg font-semibold text-gray-800">Card Stack</h2>
        <span className="ml-auto text-sm text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
          {stagingCards.length}
        </span>
      </div>

      <div className="flex-1 overflow-y-auto min-h-0">
        {stagingCards.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-400 py-8">
            <Inbox className="w-12 h-12 mb-3 opacity-50" />
            <p className="text-sm text-center">
              No cards in stack.<br />
              Create a class card above.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {stagingCards.map(card => (
              <DraggableCard 
                key={card.id} 
                card={card} 
                isStaging={true}
              />
            ))}
          </div>
        )}
      </div>

      {stagingCards.length > 0 && (
        <div className="mt-4 pt-4 border-t border-gray-100">
          <p className="text-xs text-gray-500 text-center">
            Drag cards to the schedule grid →
          </p>
        </div>
      )}
    </div>
  );
}
