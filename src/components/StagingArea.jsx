import React, { useState } from 'react';
import { useSchedule } from '../context/ScheduleContext';
import { Plus, BookOpen, User, Building, GraduationCap, Save } from 'lucide-react';

export default function StagingArea() {
  const { 
    subjects, 
    instructors, 
    rooms, 
    addStagingCard,
    saveTemplate,
    addToast 
  } = useSchedule();

  const [yearLevel, setYearLevel] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [instructorId, setInstructorId] = useState('');
  const [roomId, setRoomId] = useState('');

  // Filter subjects by year level
  const filteredSubjects = yearLevel 
    ? subjects.filter(s => s.yearLevel === parseInt(yearLevel))
    : [];

  const handleAddToStack = () => {
    if (!subjectId || !instructorId || !roomId) {
      addToast('Please select all required fields', 'error');
      return;
    }

    const subject = subjects.find(s => s.id === subjectId);
    const instructor = instructors.find(i => i.id === instructorId);
    const room = rooms.find(r => r.id === roomId);

    if (!subject || !instructor || !room) {
      addToast('Invalid selection', 'error');
      return;
    }

    const card = {
      subjectId: subject.id,
      subjectCode: subject.code,
      subjectName: subject.name,
      units: subject.units,
      yearLevel: subject.yearLevel,
      instructorId: instructor.id,
      instructorName: instructor.name,
      roomId: room.id,
      roomName: room.name,
      roomType: room.type,
    };

    addStagingCard(card);
    addToast(`Added ${subject.code} to stack`, 'success');

    // Reset form
    setSubjectId('');
    setInstructorId('');
    setRoomId('');
  };

  const handleSaveAsTemplate = () => {
    if (!subjectId || !instructorId) {
      addToast('Please select subject and instructor first', 'error');
      return;
    }

    const subject = subjects.find(s => s.id === subjectId);
    const instructor = instructors.find(i => i.id === instructorId);

    if (!subject || !instructor) {
      addToast('Invalid selection', 'error');
      return;
    }

    const template = {
      subjectId: subject.id,
      subjectCode: subject.code,
      subjectName: subject.name,
      units: subject.units,
      yearLevel: subject.yearLevel,
      instructorId: instructor.id,
      instructorName: instructor.name,
    };

    saveTemplate(subject.yearLevel, template);
    addToast(`Saved "${subject.code}" as template for Year ${subject.yearLevel}`, 'success');

    // Reset form
    setYearLevel('');
    setSubjectId('');
    setInstructorId('');
    setRoomId('');
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
      <div className="flex items-center gap-2 mb-5">
        <div className="p-2 bg-primary-100 rounded-lg">
          <Plus className="w-5 h-5 text-primary-600" />
        </div>
        <h2 className="text-lg font-semibold text-gray-800">Create Class Card</h2>
      </div>

      <div className="space-y-4">
        {/* Year Level Selection */}
        <div>
          <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1.5">
            <GraduationCap className="w-4 h-4" />
            Year Level
          </label>
          <select
            value={yearLevel}
            onChange={(e) => {
              setYearLevel(e.target.value);
              setSubjectId(''); // Reset subject when year changes
            }}
            className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 bg-white text-gray-800"
          >
            <option value="">Select Year Level</option>
            <option value="1">1st Year</option>
            <option value="2">2nd Year</option>
            <option value="3">3rd Year</option>
            <option value="4">4th Year</option>
          </select>
        </div>

        {/* Subject Selection */}
        <div>
          <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1.5">
            <BookOpen className="w-4 h-4" />
            Subject
          </label>
          <select
            value={subjectId}
            onChange={(e) => setSubjectId(e.target.value)}
            disabled={!yearLevel}
            className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 bg-white text-gray-800 disabled:bg-gray-100 disabled:cursor-not-allowed"
          >
            <option value="">{yearLevel ? 'Select Subject' : 'Select Year Level First'}</option>
            {filteredSubjects.map(subject => (
              <option key={subject.id} value={subject.id}>
                {subject.code} - {subject.name} ({subject.units} units)
              </option>
            ))}
          </select>
        </div>

        {/* Instructor Selection */}
        <div>
          <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1.5">
            <User className="w-4 h-4" />
            Instructor
          </label>
          <select
            value={instructorId}
            onChange={(e) => setInstructorId(e.target.value)}
            className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 bg-white text-gray-800"
          >
            <option value="">Select Instructor</option>
            {instructors.map(instructor => (
              <option key={instructor.id} value={instructor.id}>
                {instructor.name}
              </option>
            ))}
          </select>
        </div>

        {/* Room Selection */}
        <div>
          <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1.5">
            <Building className="w-4 h-4" />
            Room
          </label>
          <select
            value={roomId}
            onChange={(e) => setRoomId(e.target.value)}
            className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 bg-white text-gray-800"
          >
            <option value="">Select Room</option>
            {rooms.map(room => (
              <option key={room.id} value={room.id}>
                {room.name} ({room.type})
              </option>
            ))}
          </select>
        </div>

        {/* Add Button */}
        <button
          onClick={handleAddToStack}
          disabled={!subjectId || !instructorId || !roomId}
          className="w-full py-3 px-4 bg-primary-600 hover:bg-primary-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Add to Stack
        </button>

        {/* Save as Template Button */}
        <button
          onClick={handleSaveAsTemplate}
          disabled={!subjectId || !instructorId}
          className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
          title="Save as reusable template (room selected later)"
        >
          <Save className="w-5 h-5" />
          Save as Template
        </button>
        <p className="text-xs text-gray-500 text-center">
          Templates can be reused for all sections of the same year level
        </p>
      </div>
    </div>
  );
}
