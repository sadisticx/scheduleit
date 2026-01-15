import React, { createContext, useContext, useReducer, useEffect } from 'react';

// Initial dummy data for the repository
const initialSubjects = [
  { id: 'sub-1', code: 'CC101', name: 'Introduction to Computing', units: 3, yearLevel: 1 },
  { id: 'sub-2', code: 'CC102', name: 'Computer Programming 1', units: 3, yearLevel: 1 },
  { id: 'sub-3', code: 'GE101', name: 'Mathematics in Modern World', units: 3, yearLevel: 1 },
  { id: 'sub-4', code: 'GE102', name: 'Purposive Communication', units: 3, yearLevel: 1 },
  { id: 'sub-5', code: 'PE101', name: 'Physical Fitness', units: 2, yearLevel: 1 },
  { id: 'sub-6', code: 'CC201', name: 'Data Structures & Algorithms', units: 3, yearLevel: 2 },
  { id: 'sub-7', code: 'CC202', name: 'Object-Oriented Programming', units: 3, yearLevel: 2 },
  { id: 'sub-8', code: 'CC203', name: 'Database Management Systems', units: 3, yearLevel: 2 },
  { id: 'sub-9', code: 'IT201', name: 'Web Development', units: 3, yearLevel: 2 },
  { id: 'sub-10', code: 'IT202', name: 'Network Fundamentals', units: 2, yearLevel: 2 },
  { id: 'sub-11', code: 'CC301', name: 'Software Engineering', units: 3, yearLevel: 3 },
  { id: 'sub-12', code: 'CC302', name: 'Operating Systems', units: 3, yearLevel: 3 },
  { id: 'sub-13', code: 'IT301', name: 'Information Assurance & Security', units: 3, yearLevel: 3 },
  { id: 'sub-14', code: 'IT302', name: 'System Integration & Architecture', units: 3, yearLevel: 3 },
  { id: 'sub-15', code: 'CC401', name: 'Capstone Project 1', units: 3, yearLevel: 4 },
  { id: 'sub-16', code: 'CC402', name: 'Capstone Project 2', units: 3, yearLevel: 4 },
  { id: 'sub-17', code: 'IT401', name: 'IT Professional Ethics', units: 2, yearLevel: 4 },
  { id: 'sub-18', code: 'OJT401', name: 'On-the-Job Training', units: 6, yearLevel: 4 },
];

const initialInstructors = [
  { id: 'inst-1', name: 'Dr. Maria Santos' },
  { id: 'inst-2', name: 'Prof. Juan Dela Cruz' },
  { id: 'inst-3', name: 'Engr. Ana Reyes' },
  { id: 'inst-4', name: 'Mr. Pedro Garcia' },
  { id: 'inst-5', name: 'Ms. Elena Bautista' },
  { id: 'inst-6', name: 'Dr. Ricardo Mendoza' },
  { id: 'inst-7', name: 'Prof. Carmen Villanueva' },
  { id: 'inst-8', name: 'Engr. Miguel Torres' },
];

const initialRooms = [
  { id: 'room-1', name: 'Room 101', type: 'Lecture' },
  { id: 'room-2', name: 'Room 102', type: 'Lecture' },
  { id: 'room-3', name: 'Room 103', type: 'Lecture' },
  { id: 'room-4', name: 'CompLab 1', type: 'Laboratory' },
  { id: 'room-5', name: 'CompLab 2', type: 'Laboratory' },
  { id: 'room-6', name: 'CompLab 3', type: 'Laboratory' },
  { id: 'room-7', name: 'AVR', type: 'Lecture' },
  { id: 'room-8', name: 'Gym', type: 'PE' },
];

const initialSections = ['BSIT-1A', 'BSIT-1B'];

// Helper to load from localStorage
const loadFromStorage = (key, defaultValue) => {
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : defaultValue;
  } catch {
    return defaultValue;
  }
};

// Initial state
const getInitialState = () => ({
  subjects: loadFromStorage('scheduleit_subjects', initialSubjects),
  instructors: loadFromStorage('scheduleit_instructors', initialInstructors),
  rooms: loadFromStorage('scheduleit_rooms', initialRooms),
  sections: loadFromStorage('scheduleit_sections', initialSections),
  activeSection: loadFromStorage('scheduleit_activeSection', 'BSIT-1A'),
  // Cards waiting to be scheduled (in staging area)
  stagingCards: loadFromStorage('scheduleit_stagingCards', []),
  // Scheduled classes per section: { 'BSIT-1A': [{ ...cardData, day, startTime }], ... }
  schedules: loadFromStorage('scheduleit_schedules', { 'BSIT-1A': [], 'BSIT-1B': [] }),
  // Saved templates by year level: { 1: [...templates], 2: [...templates], ... }
  // Each template contains: subject, instructor info but NOT room (room selected when using template)
  savedTemplates: loadFromStorage('scheduleit_savedTemplates', { 1: [], 2: [], 3: [], 4: [] }),
  // Toast notifications
  toasts: [],
});

// Action types
const ACTIONS = {
  ADD_SUBJECT: 'ADD_SUBJECT',
  ADD_INSTRUCTOR: 'ADD_INSTRUCTOR',
  ADD_ROOM: 'ADD_ROOM',
  ADD_STAGING_CARD: 'ADD_STAGING_CARD',
  REMOVE_STAGING_CARD: 'REMOVE_STAGING_CARD',
  SCHEDULE_CARD: 'SCHEDULE_CARD',
  UNSCHEDULE_CARD: 'UNSCHEDULE_CARD',
  MOVE_SCHEDULED_CARD: 'MOVE_SCHEDULED_CARD',
  SET_ACTIVE_SECTION: 'SET_ACTIVE_SECTION',
  ADD_TOAST: 'ADD_TOAST',
  REMOVE_TOAST: 'REMOVE_TOAST',
  RESET_DATA: 'RESET_DATA',
  // Template actions
  SAVE_TEMPLATE: 'SAVE_TEMPLATE',
  UPDATE_TEMPLATE: 'UPDATE_TEMPLATE',
  DELETE_TEMPLATE: 'DELETE_TEMPLATE',
  USE_TEMPLATE: 'USE_TEMPLATE',
};

// Reducer
function scheduleReducer(state, action) {
  switch (action.type) {
    case ACTIONS.ADD_SUBJECT:
      return {
        ...state,
        subjects: [...state.subjects, { ...action.payload, id: `sub-${Date.now()}` }],
      };

    case ACTIONS.ADD_INSTRUCTOR:
      return {
        ...state,
        instructors: [...state.instructors, { ...action.payload, id: `inst-${Date.now()}` }],
      };

    case ACTIONS.ADD_ROOM:
      return {
        ...state,
        rooms: [...state.rooms, { ...action.payload, id: `room-${Date.now()}` }],
      };

    case ACTIONS.ADD_STAGING_CARD:
      return {
        ...state,
        stagingCards: [...state.stagingCards, { ...action.payload, id: `card-${Date.now()}` }],
      };

    case ACTIONS.REMOVE_STAGING_CARD:
      return {
        ...state,
        stagingCards: state.stagingCards.filter(card => card.id !== action.payload),
      };

    case ACTIONS.SCHEDULE_CARD: {
      const { cardId, day, startTime, fromStaging } = action.payload;
      const section = state.activeSection;
      
      let card;
      let newStagingCards = state.stagingCards;
      
      if (fromStaging) {
        card = state.stagingCards.find(c => c.id === cardId);
        newStagingCards = state.stagingCards.filter(c => c.id !== cardId);
      } else {
        // Moving from schedule
        card = state.schedules[section]?.find(c => c.id === cardId);
      }
      
      if (!card) return state;
      
      const scheduledCard = {
        ...card,
        day,
        startTime,
        scheduledId: `scheduled-${Date.now()}`,
      };
      
      const currentSchedule = state.schedules[section] || [];
      const filteredSchedule = fromStaging 
        ? currentSchedule 
        : currentSchedule.filter(c => c.id !== cardId);
      
      return {
        ...state,
        stagingCards: newStagingCards,
        schedules: {
          ...state.schedules,
          [section]: [...filteredSchedule, scheduledCard],
        },
      };
    }

    case ACTIONS.UNSCHEDULE_CARD: {
      const section = state.activeSection;
      const card = state.schedules[section]?.find(c => c.id === action.payload);
      
      if (!card) return state;
      
      // Move back to staging
      const { day, startTime, scheduledId, ...cardData } = card;
      
      return {
        ...state,
        stagingCards: [...state.stagingCards, cardData],
        schedules: {
          ...state.schedules,
          [section]: state.schedules[section].filter(c => c.id !== action.payload),
        },
      };
    }

    case ACTIONS.MOVE_SCHEDULED_CARD: {
      const { cardId, day, startTime } = action.payload;
      const section = state.activeSection;
      
      return {
        ...state,
        schedules: {
          ...state.schedules,
          [section]: state.schedules[section].map(card =>
            card.id === cardId ? { ...card, day, startTime } : card
          ),
        },
      };
    }

    case ACTIONS.SET_ACTIVE_SECTION:
      return {
        ...state,
        activeSection: action.payload,
      };

    case ACTIONS.ADD_TOAST:
      return {
        ...state,
        toasts: [...state.toasts, { id: Date.now(), ...action.payload }],
      };

    case ACTIONS.REMOVE_TOAST:
      return {
        ...state,
        toasts: state.toasts.filter(t => t.id !== action.payload),
      };

    case ACTIONS.RESET_DATA:
      return getInitialState();

    case ACTIONS.SAVE_TEMPLATE: {
      const { yearLevel, template } = action.payload;
      const newTemplate = { ...template, id: `template-${Date.now()}` };
      return {
        ...state,
        savedTemplates: {
          ...state.savedTemplates,
          [yearLevel]: [...(state.savedTemplates[yearLevel] || []), newTemplate],
        },
      };
    }

    case ACTIONS.UPDATE_TEMPLATE: {
      const { yearLevel, templateId, updatedTemplate } = action.payload;
      return {
        ...state,
        savedTemplates: {
          ...state.savedTemplates,
          [yearLevel]: state.savedTemplates[yearLevel].map(t =>
            t.id === templateId ? { ...t, ...updatedTemplate } : t
          ),
        },
      };
    }

    case ACTIONS.DELETE_TEMPLATE: {
      const { yearLevel, templateId } = action.payload;
      return {
        ...state,
        savedTemplates: {
          ...state.savedTemplates,
          [yearLevel]: state.savedTemplates[yearLevel].filter(t => t.id !== templateId),
        },
      };
    }

    case ACTIONS.USE_TEMPLATE: {
      // Add template as a staging card with selected room
      const { template, roomId, roomName, roomType } = action.payload;
      const card = {
        ...template,
        roomId,
        roomName,
        roomType,
        id: `card-${Date.now()}`,
      };
      // Remove the template id from the card
      delete card.id;
      return {
        ...state,
        stagingCards: [...state.stagingCards, { ...card, id: `card-${Date.now()}` }],
      };
    }

    default:
      return state;
  }
}

// Context
const ScheduleContext = createContext(null);

// Provider component
export function ScheduleProvider({ children }) {
  const [state, dispatch] = useReducer(scheduleReducer, null, getInitialState);

  // Persist to localStorage
  useEffect(() => {
    localStorage.setItem('scheduleit_subjects', JSON.stringify(state.subjects));
    localStorage.setItem('scheduleit_instructors', JSON.stringify(state.instructors));
    localStorage.setItem('scheduleit_rooms', JSON.stringify(state.rooms));
    localStorage.setItem('scheduleit_sections', JSON.stringify(state.sections));
    localStorage.setItem('scheduleit_activeSection', JSON.stringify(state.activeSection));
    localStorage.setItem('scheduleit_stagingCards', JSON.stringify(state.stagingCards));
    localStorage.setItem('scheduleit_schedules', JSON.stringify(state.schedules));
    localStorage.setItem('scheduleit_savedTemplates', JSON.stringify(state.savedTemplates));
  }, [state.subjects, state.instructors, state.rooms, state.sections, state.activeSection, state.stagingCards, state.schedules, state.savedTemplates]);

  // Helper functions
  const addSubject = (subject) => dispatch({ type: ACTIONS.ADD_SUBJECT, payload: subject });
  const addInstructor = (instructor) => dispatch({ type: ACTIONS.ADD_INSTRUCTOR, payload: instructor });
  const addRoom = (room) => dispatch({ type: ACTIONS.ADD_ROOM, payload: room });
  const addStagingCard = (card) => dispatch({ type: ACTIONS.ADD_STAGING_CARD, payload: card });
  const removeStagingCard = (cardId) => dispatch({ type: ACTIONS.REMOVE_STAGING_CARD, payload: cardId });
  const scheduleCard = (cardId, day, startTime, fromStaging = true) => 
    dispatch({ type: ACTIONS.SCHEDULE_CARD, payload: { cardId, day, startTime, fromStaging } });
  const unscheduleCard = (cardId) => dispatch({ type: ACTIONS.UNSCHEDULE_CARD, payload: cardId });
  const moveScheduledCard = (cardId, day, startTime) => 
    dispatch({ type: ACTIONS.MOVE_SCHEDULED_CARD, payload: { cardId, day, startTime } });
  const setActiveSection = (section) => dispatch({ type: ACTIONS.SET_ACTIVE_SECTION, payload: section });
  
  const addToast = (message, type = 'info') => {
    const id = Date.now();
    dispatch({ type: ACTIONS.ADD_TOAST, payload: { message, type } });
    setTimeout(() => dispatch({ type: ACTIONS.REMOVE_TOAST, payload: id }), 4000);
  };

  // Template functions
  const saveTemplate = (yearLevel, template) => 
    dispatch({ type: ACTIONS.SAVE_TEMPLATE, payload: { yearLevel, template } });
  const updateTemplate = (yearLevel, templateId, updatedTemplate) =>
    dispatch({ type: ACTIONS.UPDATE_TEMPLATE, payload: { yearLevel, templateId, updatedTemplate } });
  const deleteTemplate = (yearLevel, templateId) =>
    dispatch({ type: ACTIONS.DELETE_TEMPLATE, payload: { yearLevel, templateId } });
  const useTemplate = (template, roomId, roomName, roomType) =>
    dispatch({ type: ACTIONS.USE_TEMPLATE, payload: { template, roomId, roomName, roomType } });

  // Get year level from section name (e.g., "BSIT-1A" -> 1)
  const getYearFromSection = (section) => {
    const match = section.match(/-(\d)/);
    return match ? parseInt(match[1]) : 1;
  };

  // Get templates for current section's year level
  const getTemplatesForCurrentSection = () => {
    const yearLevel = getYearFromSection(state.activeSection);
    return state.savedTemplates[yearLevel] || [];
  };

  // Conflict detection: Check if a card would conflict at a given time slot
  const checkConflict = (card, day, startTime, excludeCardId = null) => {
    const conflicts = [];
    const cardEndTime = startTime + card.units * 60; // units * 60 minutes
    
    // Check all sections for conflicts
    Object.entries(state.schedules).forEach(([section, scheduledCards]) => {
      scheduledCards.forEach(scheduled => {
        if (excludeCardId && scheduled.id === excludeCardId) return;
        if (scheduled.day !== day) return;
        
        const scheduledEndTime = scheduled.startTime + scheduled.units * 60;
        
        // Check time overlap
        const hasOverlap = startTime < scheduledEndTime && cardEndTime > scheduled.startTime;
        
        if (hasOverlap) {
          // Check room conflict
          if (card.roomId === scheduled.roomId) {
            conflicts.push({
              type: 'room',
              section,
              scheduled,
              message: `Room "${card.roomName}" is already booked by ${scheduled.subjectCode} in ${section}`,
            });
          }
          
          // Check instructor conflict
          if (card.instructorId === scheduled.instructorId) {
            conflicts.push({
              type: 'instructor',
              section,
              scheduled,
              message: `${card.instructorName} is already teaching ${scheduled.subjectCode} in ${section}`,
            });
          }
        }
      });
    });
    
    return conflicts;
  };

  const value = {
    ...state,
    addSubject,
    addInstructor,
    addRoom,
    addStagingCard,
    removeStagingCard,
    scheduleCard,
    unscheduleCard,
    moveScheduledCard,
    setActiveSection,
    addToast,
    checkConflict,
    // Template functions
    saveTemplate,
    updateTemplate,
    deleteTemplate,
    useTemplate,
    getYearFromSection,
    getTemplatesForCurrentSection,
  };

  return (
    <ScheduleContext.Provider value={value}>
      {children}
    </ScheduleContext.Provider>
  );
}

// Custom hook
export function useSchedule() {
  const context = useContext(ScheduleContext);
  if (!context) {
    throw new Error('useSchedule must be used within a ScheduleProvider');
  }
  return context;
}

export default ScheduleContext;
