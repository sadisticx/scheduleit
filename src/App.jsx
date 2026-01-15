import React, { useState } from 'react';
import { 
  DndContext, 
  DragOverlay,
  useSensor,
  useSensors,
  PointerSensor,
  KeyboardSensor,
  closestCenter,
} from '@dnd-kit/core';
import { useSchedule } from './context/ScheduleContext';
import StagingArea from './components/StagingArea';
import CardStack from './components/CardStack';
import ScheduleGrid from './components/ScheduleGrid';
import SectionSelector from './components/SectionSelector';
import RepositoryManager from './components/RepositoryManager';
import SavedTemplates from './components/SavedTemplates';
import ToastContainer from './components/ToastContainer';
import DraggableCard from './components/DraggableCard';
import { 
  Calendar, 
  Clock, 
  GripVertical, 
  User, 
  Building 
} from 'lucide-react';
import {
  START_TIME,
  END_TIME,
  SLOT_DURATION,
  SLOT_HEIGHT,
  positionToTime,
  isValidTimeSlot,
  getCardColor,
  calculateCardHeight,
  formatTimeRange,
} from './utils/timeUtils';

// Custom drag overlay component for better visual feedback
function DragOverlayCard({ card }) {
  if (!card) return null;
  
  const colors = getCardColor(card.subjectCode);
  const height = calculateCardHeight(card.units);

  return (
    <div
      className={`
        rounded-lg border-2 ${colors.bg} ${colors.border} ${colors.text}
        shadow-2xl cursor-grabbing opacity-90
      `}
      style={{
        width: '180px',
        height: `${height}px`,
        minHeight: '60px',
      }}
    >
      <div className="absolute left-0 top-0 bottom-0 w-5 flex items-center justify-center bg-black/5 rounded-l-md">
        <GripVertical className="w-3 h-3 opacity-50" />
      </div>
      <div className="pl-6 pr-3 py-2 h-full flex flex-col">
        <div className="font-bold text-sm leading-tight">
          {card.subjectCode}
        </div>
        <div className="flex flex-col gap-0.5 mt-1 text-[10px]">
          <span className="flex items-center gap-1 truncate">
            <User className="w-3 h-3 flex-shrink-0" />
            {card.instructorName.split(' ').pop()}
          </span>
          <span className="flex items-center gap-1 truncate">
            <Building className="w-3 h-3 flex-shrink-0" />
            {card.roomName}
          </span>
          <span className="flex items-center gap-1">
            <Clock className="w-3 h-3 flex-shrink-0" />
            {card.units}h
          </span>
        </div>
      </div>
    </div>
  );
}

function App() {
  const { 
    scheduleCard, 
    moveScheduledCard, 
    checkConflict, 
    addToast,
    activeSection 
  } = useSchedule();
  
  const [activeCard, setActiveCard] = useState(null);
  const [conflictCard, setConflictCard] = useState(null);

  // Configure sensors for drag detection
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8, // Minimum distance before drag starts
      },
    }),
    useSensor(KeyboardSensor)
  );

  const handleDragStart = (event) => {
    const { active } = event;
    const cardData = active.data.current?.card;
    setActiveCard(cardData);
    setConflictCard(null);
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;
    setActiveCard(null);

    if (!over) {
      setConflictCard(null);
      return;
    }

    // Parse drop target ID (format: "cell-{day}-{time}")
    const overId = over.id;
    if (typeof overId !== 'string' || !overId.startsWith('cell-')) {
      return;
    }

    const [, day, timeStr] = overId.split('-');
    const dropTime = parseInt(timeStr);

    const cardData = active.data.current?.card;
    const isFromStaging = active.data.current?.isStaging;
    const cardId = active.id;

    if (!cardData) return;

    // Validate time slot
    if (!isValidTimeSlot(dropTime, cardData.units)) {
      addToast(`Class would extend past 9:00 PM. Please choose an earlier time slot.`, 'error');
      setConflictCard(null);
      return;
    }

    // Check for conflicts
    const conflicts = checkConflict(cardData, day, dropTime, isFromStaging ? null : cardId);

    if (conflicts.length > 0) {
      // Show conflict messages
      conflicts.forEach(conflict => {
        addToast(conflict.message, 'error');
      });
      setConflictCard(cardId);
      setTimeout(() => setConflictCard(null), 1500);
      return;
    }

    // Schedule the card
    if (isFromStaging) {
      scheduleCard(cardId, day, dropTime, true);
      addToast(`${cardData.subjectCode} scheduled for ${day} at ${formatTimeRange(dropTime, cardData.units).split(' - ')[0]}`, 'success');
    } else {
      moveScheduledCard(cardId, day, dropTime);
      addToast(`${cardData.subjectCode} moved to ${day}`, 'success');
    }

    setConflictCard(null);
  };

  const handleDragCancel = () => {
    setActiveCard(null);
    setConflictCard(null);
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={handleDragCancel}
    >
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
        {/* Header */}
        <header className="bg-white border-b border-gray-200 shadow-sm">
          <div className="max-w-[1800px] mx-auto px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary-600 rounded-xl">
                  <Calendar className="w-7 h-7 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">ScheduleIT</h1>
                  <p className="text-sm text-gray-500">Class Scheduling System</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <div className="text-sm font-medium text-gray-900">
                    Currently Editing: <span className="text-primary-600">{activeSection}</span>
                  </div>
                  <div className="text-xs text-gray-500">
                    Drag cards from the stack to schedule
                  </div>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-[1800px] mx-auto p-6">
          {/* Repository Manager */}
          <div className="mb-6">
            <RepositoryManager />
          </div>

          {/* Main Layout: Sidebar + Grid */}
          <div className="flex gap-6">
            {/* Left Sidebar */}
            <div className="w-80 flex-shrink-0 space-y-6">
              <SectionSelector />
              <StagingArea />
              <SavedTemplates />
              <CardStack />
            </div>

            {/* Schedule Grid */}
            <div className="flex-1 min-w-0">
              <ScheduleGrid />
            </div>
          </div>
        </main>

        {/* Toast Notifications */}
        <ToastContainer />

        {/* Drag Overlay */}
        <DragOverlay dropAnimation={null}>
          {activeCard && <DragOverlayCard card={activeCard} />}
        </DragOverlay>
      </div>
    </DndContext>
  );
}

export default App;
