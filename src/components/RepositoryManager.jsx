import React, { useState } from 'react';
import { useSchedule } from '../context/ScheduleContext';
import { Plus, BookOpen, User, Building, X, ChevronDown, ChevronUp } from 'lucide-react';

export default function RepositoryManager() {
  const { 
    subjects, 
    instructors, 
    rooms, 
    addSubject, 
    addInstructor, 
    addRoom,
    addToast 
  } = useSchedule();

  const [isExpanded, setIsExpanded] = useState(false);
  const [activeTab, setActiveTab] = useState('subjects');
  
  // Form states
  const [newSubject, setNewSubject] = useState({ code: '', name: '', units: 3, yearLevel: 1 });
  const [newInstructor, setNewInstructor] = useState({ name: '' });
  const [newRoom, setNewRoom] = useState({ name: '', type: 'Lecture' });

  const handleAddSubject = (e) => {
    e.preventDefault();
    if (!newSubject.code || !newSubject.name) {
      addToast('Please fill in all subject fields', 'error');
      return;
    }
    addSubject(newSubject);
    addToast(`Subject "${newSubject.code}" added`, 'success');
    setNewSubject({ code: '', name: '', units: 3, yearLevel: 1 });
  };

  const handleAddInstructor = (e) => {
    e.preventDefault();
    if (!newInstructor.name) {
      addToast('Please enter instructor name', 'error');
      return;
    }
    addInstructor(newInstructor);
    addToast(`Instructor "${newInstructor.name}" added`, 'success');
    setNewInstructor({ name: '' });
  };

  const handleAddRoom = (e) => {
    e.preventDefault();
    if (!newRoom.name) {
      addToast('Please enter room name', 'error');
      return;
    }
    addRoom(newRoom);
    addToast(`Room "${newRoom.name}" added`, 'success');
    setNewRoom({ name: '', type: 'Lecture' });
  };

  const tabs = [
    { id: 'subjects', label: 'Subjects', icon: BookOpen, count: subjects.length },
    { id: 'instructors', label: 'Instructors', icon: User, count: instructors.length },
    { id: 'rooms', label: 'Rooms', icon: Building, count: rooms.length },
  ];

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      {/* Collapsible Header */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full px-5 py-4 flex items-center justify-between bg-gray-50 hover:bg-gray-100 transition-colors"
      >
        <div className="flex items-center gap-2">
          <div className="p-2 bg-emerald-100 rounded-lg">
            <BookOpen className="w-5 h-5 text-emerald-600" />
          </div>
          <span className="font-semibold text-gray-800">Repository Manager</span>
          <span className="text-sm text-gray-500 ml-2">
            ({subjects.length} subjects, {instructors.length} instructors, {rooms.length} rooms)
          </span>
        </div>
        {isExpanded ? (
          <ChevronUp className="w-5 h-5 text-gray-500" />
        ) : (
          <ChevronDown className="w-5 h-5 text-gray-500" />
        )}
      </button>

      {/* Expandable Content */}
      {isExpanded && (
        <div className="p-5">
          {/* Tabs */}
          <div className="flex gap-2 mb-4">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`
                  flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors
                  ${activeTab === tab.id 
                    ? 'bg-primary-100 text-primary-700' 
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }
                `}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
                <span className="text-xs bg-white/50 px-1.5 py-0.5 rounded-full">{tab.count}</span>
              </button>
            ))}
          </div>

          {/* Subjects Tab */}
          {activeTab === 'subjects' && (
            <div className="space-y-4">
              <form onSubmit={handleAddSubject} className="flex gap-2 flex-wrap">
                <input
                  type="text"
                  placeholder="Code (e.g., CC101)"
                  value={newSubject.code}
                  onChange={(e) => setNewSubject(prev => ({ ...prev, code: e.target.value }))}
                  className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                />
                <input
                  type="text"
                  placeholder="Subject Name"
                  value={newSubject.name}
                  onChange={(e) => setNewSubject(prev => ({ ...prev, name: e.target.value }))}
                  className="flex-1 min-w-[200px] px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                />
                <select
                  value={newSubject.units}
                  onChange={(e) => setNewSubject(prev => ({ ...prev, units: parseInt(e.target.value) }))}
                  className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                >
                  {[1, 2, 3, 4, 5, 6].map(u => (
                    <option key={u} value={u}>{u} units</option>
                  ))}
                </select>
                <select
                  value={newSubject.yearLevel}
                  onChange={(e) => setNewSubject(prev => ({ ...prev, yearLevel: parseInt(e.target.value) }))}
                  className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                >
                  {[1, 2, 3, 4].map(y => (
                    <option key={y} value={y}>Year {y}</option>
                  ))}
                </select>
                <button
                  type="submit"
                  className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg text-sm flex items-center gap-1"
                >
                  <Plus className="w-4 h-4" /> Add
                </button>
              </form>
              
              <div className="max-h-48 overflow-y-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 sticky top-0">
                    <tr>
                      <th className="text-left px-3 py-2 font-medium text-gray-600">Code</th>
                      <th className="text-left px-3 py-2 font-medium text-gray-600">Name</th>
                      <th className="text-center px-3 py-2 font-medium text-gray-600">Units</th>
                      <th className="text-center px-3 py-2 font-medium text-gray-600">Year</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {subjects.map(subject => (
                      <tr key={subject.id} className="hover:bg-gray-50">
                        <td className="px-3 py-2 font-medium">{subject.code}</td>
                        <td className="px-3 py-2 text-gray-600">{subject.name}</td>
                        <td className="px-3 py-2 text-center">{subject.units}</td>
                        <td className="px-3 py-2 text-center">{subject.yearLevel}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Instructors Tab */}
          {activeTab === 'instructors' && (
            <div className="space-y-4">
              <form onSubmit={handleAddInstructor} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Full Name (e.g., Dr. Juan Dela Cruz)"
                  value={newInstructor.name}
                  onChange={(e) => setNewInstructor({ name: e.target.value })}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg text-sm flex items-center gap-1"
                >
                  <Plus className="w-4 h-4" /> Add
                </button>
              </form>
              
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2 max-h-48 overflow-y-auto">
                {instructors.map(instructor => (
                  <div
                    key={instructor.id}
                    className="px-3 py-2 bg-gray-50 rounded-lg text-sm flex items-center gap-2"
                  >
                    <User className="w-4 h-4 text-gray-400" />
                    {instructor.name}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Rooms Tab */}
          {activeTab === 'rooms' && (
            <div className="space-y-4">
              <form onSubmit={handleAddRoom} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Room Name (e.g., Room 201)"
                  value={newRoom.name}
                  onChange={(e) => setNewRoom(prev => ({ ...prev, name: e.target.value }))}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                />
                <select
                  value={newRoom.type}
                  onChange={(e) => setNewRoom(prev => ({ ...prev, type: e.target.value }))}
                  className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                >
                  <option value="Lecture">Lecture</option>
                  <option value="Laboratory">Laboratory</option>
                  <option value="PE">PE</option>
                  <option value="AVR">AVR</option>
                </select>
                <button
                  type="submit"
                  className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg text-sm flex items-center gap-1"
                >
                  <Plus className="w-4 h-4" /> Add
                </button>
              </form>
              
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2 max-h-48 overflow-y-auto">
                {rooms.map(room => (
                  <div
                    key={room.id}
                    className="px-3 py-2 bg-gray-50 rounded-lg text-sm flex items-center gap-2"
                  >
                    <Building className="w-4 h-4 text-gray-400" />
                    <span>{room.name}</span>
                    <span className="text-xs text-gray-400">({room.type})</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
