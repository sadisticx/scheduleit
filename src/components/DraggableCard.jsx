import React from 'react';
import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Clock, User, Building, X } from 'lucide-react';
import { useSchedule } from '../context/ScheduleContext';
import { getCardColor, calculateCardHeight } from '../utils/timeUtils';

export default function DraggableCard({ card, isStaging = false, onRemove }) {
  const { removeStagingCard } = useSchedule();
  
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
      isStaging,
    },
  });

  const style = {
    transform: CSS.Translate.toString(transform),
    opacity: isDragging ? 0.5 : 1,
  };

  const colors = getCardColor(card.subjectCode);
  const cardHeight = isStaging ? 'auto' : calculateCardHeight(card.units);

  const handleRemove = (e) => {
    e.stopPropagation();
    if (isStaging) {
      removeStagingCard(card.id);
    } else if (onRemove) {
      onRemove(card.id);
    }
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`
        relative group rounded-lg border-2 ${colors.bg} ${colors.border} ${colors.text}
        ${isDragging ? 'shadow-2xl z-50 cursor-grabbing' : 'shadow-sm cursor-grab hover:shadow-md'}
        transition-shadow
      `}
    >
      {/* Drag Handle */}
      <div
        {...attributes}
        {...listeners}
        className="absolute left-0 top-0 bottom-0 w-6 flex items-center justify-center bg-black/5 rounded-l-md cursor-grab active:cursor-grabbing"
      >
        <GripVertical className="w-4 h-4 opacity-50" />
      </div>

      {/* Remove Button */}
      <button
        onClick={handleRemove}
        className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 hover:bg-red-600 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center shadow-md z-10"
      >
        <X className="w-3 h-3" />
      </button>

      {/* Card Content */}
      <div className={`pl-7 pr-3 ${isStaging ? 'py-3' : 'py-2'}`}>
        {/* Subject Code - Main Header */}
        <div className="font-bold text-base leading-tight">
          {card.subjectCode}
        </div>
        
        {/* Subject Name - Only show in staging */}
        {isStaging && (
          <div className="text-xs opacity-75 mt-0.5 line-clamp-1">
            {card.subjectName}
          </div>
        )}

        {/* Info Row */}
        <div className={`flex flex-wrap gap-x-3 gap-y-1 ${isStaging ? 'mt-2' : 'mt-1'} text-xs`}>
          <span className="flex items-center gap-1">
            <User className="w-3 h-3" />
            <span className="truncate max-w-[100px]">{card.instructorName.split(' ').pop()}</span>
          </span>
          <span className="flex items-center gap-1">
            <Building className="w-3 h-3" />
            {card.roomName}
          </span>
          <span className="flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {card.units}h
          </span>
        </div>
      </div>
    </div>
  );
}
