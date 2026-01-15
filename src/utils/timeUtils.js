// Time utility functions for the schedule grid

// Days of the week
export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const DAY_ABBREV = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// Time range: 7:00 AM to 9:00 PM (in minutes from midnight)
export const START_TIME = 7 * 60; // 7:00 AM = 420 minutes
export const END_TIME = 21 * 60;  // 9:00 PM = 1260 minutes
export const SLOT_DURATION = 30;  // 30-minute intervals
export const SLOT_HEIGHT = 30;    // pixels per 30-minute slot
export const HOUR_HEIGHT = SLOT_HEIGHT * 2; // 60px per hour

// Generate time slots from 7:00 AM to 9:00 PM
export const generateTimeSlots = () => {
  const slots = [];
  for (let time = START_TIME; time < END_TIME; time += SLOT_DURATION) {
    slots.push(time);
  }
  return slots;
};

// Convert minutes to display format (e.g., 420 -> "7:00 AM")
export const minutesToDisplay = (minutes) => {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  const period = hours >= 12 ? 'PM' : 'AM';
  const displayHours = hours > 12 ? hours - 12 : hours === 0 ? 12 : hours;
  return `${displayHours}:${mins.toString().padStart(2, '0')} ${period}`;
};

// Convert minutes to short format (e.g., 420 -> "7:00")
export const minutesToShort = (minutes) => {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  const period = hours >= 12 ? 'PM' : 'AM';
  const displayHours = hours > 12 ? hours - 12 : hours === 0 ? 12 : hours;
  return `${displayHours}:${mins.toString().padStart(2, '0')}`;
};

// Calculate card height based on units (1 unit = 1 hour = 60px)
export const calculateCardHeight = (units) => {
  return units * HOUR_HEIGHT;
};

// Calculate position from time (pixels from top of grid)
export const timeToPosition = (time) => {
  const minutesFromStart = time - START_TIME;
  const slots = minutesFromStart / SLOT_DURATION;
  return slots * SLOT_HEIGHT;
};

// Calculate time from position (snap to nearest slot)
export const positionToTime = (position) => {
  const slots = Math.round(position / SLOT_HEIGHT);
  return START_TIME + (slots * SLOT_DURATION);
};

// Snap position to nearest slot
export const snapToSlot = (position) => {
  const slots = Math.round(position / SLOT_HEIGHT);
  return slots * SLOT_HEIGHT;
};

// Check if a time slot would be valid (not going past 9 PM)
export const isValidTimeSlot = (startTime, units) => {
  const endTime = startTime + (units * 60);
  return startTime >= START_TIME && endTime <= END_TIME;
};

// Get end time for a class
export const getEndTime = (startTime, units) => {
  return startTime + (units * 60);
};

// Format time range (e.g., "7:00 AM - 10:00 AM")
export const formatTimeRange = (startTime, units) => {
  const endTime = getEndTime(startTime, units);
  return `${minutesToDisplay(startTime)} - ${minutesToDisplay(endTime)}`;
};

// Generate color based on subject code (for visual distinction)
export const getCardColor = (subjectCode) => {
  const colors = [
    { bg: 'bg-blue-100', border: 'border-blue-400', text: 'text-blue-800' },
    { bg: 'bg-green-100', border: 'border-green-400', text: 'text-green-800' },
    { bg: 'bg-purple-100', border: 'border-purple-400', text: 'text-purple-800' },
    { bg: 'bg-orange-100', border: 'border-orange-400', text: 'text-orange-800' },
    { bg: 'bg-pink-100', border: 'border-pink-400', text: 'text-pink-800' },
    { bg: 'bg-cyan-100', border: 'border-cyan-400', text: 'text-cyan-800' },
    { bg: 'bg-yellow-100', border: 'border-yellow-400', text: 'text-yellow-800' },
    { bg: 'bg-indigo-100', border: 'border-indigo-400', text: 'text-indigo-800' },
  ];
  
  // Simple hash function based on subject code
  let hash = 0;
  for (let i = 0; i < subjectCode.length; i++) {
    hash = subjectCode.charCodeAt(i) + ((hash << 5) - hash);
  }
  
  return colors[Math.abs(hash) % colors.length];
};
