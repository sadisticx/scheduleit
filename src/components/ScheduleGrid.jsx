import React, { useState, useCallback } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { useSchedule } from '../context/ScheduleContext';
import { 
  DAYS, 
  DAY_ABBREV, 
  generateTimeSlots, 
  minutesToDisplay,
  minutesToShort,
  SLOT_HEIGHT,
  START_TIME,
  calculateCardHeight,
  timeToPosition,
  getCardColor,
  formatTimeRange
} from '../utils/timeUtils';
import { GripVertical, User, Building, X } from 'lucide-react';
import { useDraggable } from '@dnd-kit/core';

// Scheduled Card Component (draggable within grid)
function ScheduledCard({ card }) {
  const { unscheduleCard } = useSchedule();
  const colors = getCardColor(card.subjectCode);
  const height = calculateCardHeight(card.units);
  const top = timeToPosition(card.startTime);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    isDragging,
  } = useDraggable({
    id: card.id,
    data: {
      card,
      isStaging: false,
    },
  });

  const style = {
    position: 'absolute',
    top: `${top}px`,
    left: '4px',
    right: '4px',
    height: `${height}px`,
    transform: transform ? `translate(${transform.x}px, ${transform.y}px)` : undefined,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 50 : 10,
  };

  const handleRemove = (e) => {
    e.stopPropagation();
    unscheduleCard(card.id);
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`
        group rounded-lg border-2 ${colors.bg} ${colors.border} ${colors.text}
        ${isDragging ? 'shadow-2xl cursor-grabbing' : 'shadow-sm cursor-grab hover:shadow-md'}
        transition-shadow overflow-hidden
      `}
    >
      {/* Drag Handle */}
      <div
        {...attributes}
        {...listeners}
        className="absolute left-0 top-0 bottom-0 w-5 flex items-center justify-center bg-black/5 cursor-grab active:cursor-grabbing"
      >
        <GripVertical className="w-3 h-3 opacity-50" />
      </div>

      {/* Remove Button */}
      <button
        onClick={handleRemove}
        className="absolute top-1 right-1 w-5 h-5 bg-red-500 hover:bg-red-600 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center shadow-md z-20"
      >
        <X className="w-3 h-3" />
      </button>

      {/* Card Content */}
      <div className="pl-6 pr-6 py-1.5 h-full flex flex-col">
        <div className="font-bold text-sm leading-tight">
          {card.subjectCode}
        </div>
        
        <div className="text-[10px] opacity-75 mt-0.5">
          {formatTimeRange(card.startTime, card.units)}
        </div>

        {card.units >= 2 && (
          <div className="flex flex-col gap-0.5 mt-1 text-[10px]">
            <span className="flex items-center gap-1 truncate">
              <User className="w-3 h-3 flex-shrink-0" />
              {card.instructorName.split(' ').pop()}
            </span>
            <span className="flex items-center gap-1 truncate">
              <Building className="w-3 h-3 flex-shrink-0" />
              {card.roomName}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

// Droppable Cell Component
function DroppableCell({ day, time }) {
  const { setNodeRef, isOver } = useDroppable({
    id: `cell-${day}-${time}`,
    data: { day, time },
  });

  return (
    <div
      ref={setNodeRef}
      className={`
        time-slot border-b border-r border-gray-100
        ${isOver ? 'bg-primary-50' : 'hover:bg-gray-50'}
        transition-colors
      `}
    />
  );
}

// Day Column Component
function DayColumn({ day, dayIndex, scheduledCards }) {
  const timeSlots = generateTimeSlots();
  const dayCards = scheduledCards.filter(card => card.day === day);

  return (
    <div className="relative">
      {/* Time slots as drop targets */}
      {timeSlots.map(time => (
        <DroppableCell key={`${day}-${time}`} day={day} time={time} />
      ))}
      
      {/* Scheduled cards overlay */}
      {dayCards.map(card => (
        <ScheduledCard key={card.id} card={card} />
      ))}
    </div>
  );
}

export default function ScheduleGrid() {
  const { schedules, activeSection } = useSchedule();
  const timeSlots = generateTimeSlots();
  const scheduledCards = schedules[activeSection] || [];

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex flex-col h-full">
      {/* Header */}
      <div className="grid grid-cols-[80px_repeat(6,1fr)] border-b border-gray-200 bg-gray-50">
        <div className="p-3 text-center text-sm font-medium text-gray-500">
          Time
        </div>
        {DAYS.map((day, idx) => (
          <div key={day} className="p-3 text-center border-l border-gray-200">
            <div className="font-semibold text-gray-800">{DAY_ABBREV[idx]}</div>
            <div className="text-xs text-gray-500">{day}</div>
          </div>
        ))}
      </div>

      {/* Grid Body */}
      <div className="flex-1 overflow-auto">
        <div className="grid grid-cols-[80px_repeat(6,1fr)] min-w-[800px]">
          {/* Time Labels Column */}
          <div className="border-r border-gray-200 bg-gray-50/50">
            {timeSlots.map((time, idx) => (
              <div
                key={time}
                className="time-slot flex items-center justify-end pr-3 text-xs text-gray-500 border-b border-gray-100"
              >
                {idx % 2 === 0 ? minutesToShort(time) : ''}
              </div>
            ))}
          </div>

          {/* Day Columns */}
          {DAYS.map((day, idx) => (
            <DayColumn
              key={day}
              day={day}
              dayIndex={idx}
              scheduledCards={scheduledCards}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
