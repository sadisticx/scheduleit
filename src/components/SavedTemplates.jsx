import React, { useState } from 'react';
import { useSchedule } from '../context/ScheduleContext';
import { Archive, ChevronDown, ChevronUp, Edit2, Trash2, Plus, Building, X, Check } from 'lucide-react';

export default function SavedTemplates() {
  const {
    savedTemplates,
    rooms,
    activeSection,
    getYearFromSection,
    getTemplatesForCurrentSection,
    useTemplate,
    updateTemplate,
    deleteTemplate,
    subjects,
    instructors,
    addToast,
  } = useSchedule();

  const [isExpanded, setIsExpanded] = useState(true);
  const [editingTemplate, setEditingTemplate] = useState(null);
  const [selectedRoom, setSelectedRoom] = useState({});
  const [editForm, setEditForm] = useState({});

  const currentYear = getYearFromSection(activeSection);
  const templates = getTemplatesForCurrentSection();

  // Get subjects filtered by year level for editing
  const getSubjectsForYear = (year) => subjects.filter(s => s.yearLevel === year);

  const handleUseTemplate = (template) => {
    const roomId = selectedRoom[template.id];
    if (!roomId) {
      addToast('Please select a room first', 'error');
      return;
    }
    const room = rooms.find(r => r.id === roomId);
    if (!room) {
      addToast('Invalid room selection', 'error');
      return;
    }
    useTemplate(template, room.id, room.name, room.type);
    addToast(`Added ${template.subjectCode} to card stack`, 'success');
    setSelectedRoom(prev => ({ ...prev, [template.id]: '' }));
  };

  const handleStartEdit = (template) => {
    setEditingTemplate(template.id);
    setEditForm({
      subjectId: template.subjectId,
      instructorId: template.instructorId,
    });
  };

  const handleSaveEdit = (template) => {
    const subject = subjects.find(s => s.id === editForm.subjectId);
    const instructor = instructors.find(i => i.id === editForm.instructorId);

    if (!subject || !instructor) {
      addToast('Invalid selection', 'error');
      return;
    }

    const updatedTemplate = {
      subjectId: subject.id,
      subjectCode: subject.code,
      subjectName: subject.name,
      units: subject.units,
      yearLevel: subject.yearLevel,
      instructorId: instructor.id,
      instructorName: instructor.name,
    };

    updateTemplate(currentYear, template.id, updatedTemplate);
    setEditingTemplate(null);
    setEditForm({});
    addToast(`Template "${subject.code}" updated`, 'success');
  };

  const handleCancelEdit = () => {
    setEditingTemplate(null);
    setEditForm({});
  };

  const handleDelete = (template) => {
    if (confirm(`Delete template "${template.subjectCode}"?`)) {
      deleteTemplate(currentYear, template.id);
      addToast(`Template "${template.subjectCode}" deleted`, 'success');
    }
  };

  // Count templates for all years
  const totalTemplates = Object.values(savedTemplates).reduce((sum, arr) => sum + arr.length, 0);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      {/* Collapsible Header */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full px-5 py-4 flex items-center justify-between bg-gradient-to-r from-indigo-50 to-purple-50 hover:from-indigo-100 hover:to-purple-100 transition-colors"
      >
        <div className="flex items-center gap-2">
          <div className="p-2 bg-indigo-100 rounded-lg">
            <Archive className="w-5 h-5 text-indigo-600" />
          </div>
          <span className="font-semibold text-gray-800">Saved Templates</span>
          <span className="text-sm text-gray-500 ml-2">
            (Year {currentYear}: {templates.length} templates)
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
          {templates.length === 0 ? (
            <div className="text-center py-8 text-gray-400">
              <Archive className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p className="text-sm">No saved templates for Year {currentYear}.</p>
              <p className="text-xs mt-1">Save a class card as template to reuse across sections.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {templates.map(template => (
                <div
                  key={template.id}
                  className="border border-gray-200 rounded-lg p-4 bg-gray-50 hover:bg-gray-100 transition-colors"
                >
                  {editingTemplate === template.id ? (
                    // Edit Mode
                    <div className="space-y-3">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium text-gray-700">Edit Template</span>
                        <div className="flex gap-1">
                          <button
                            onClick={() => handleSaveEdit(template)}
                            className="p-1.5 text-green-600 hover:bg-green-100 rounded-lg transition-colors"
                            title="Save"
                          >
                            <Check className="w-4 h-4" />
                          </button>
                          <button
                            onClick={handleCancelEdit}
                            className="p-1.5 text-gray-500 hover:bg-gray-200 rounded-lg transition-colors"
                            title="Cancel"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      <select
                        value={editForm.subjectId}
                        onChange={(e) => setEditForm(prev => ({ ...prev, subjectId: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                      >
                        {getSubjectsForYear(currentYear).map(subject => (
                          <option key={subject.id} value={subject.id}>
                            {subject.code} - {subject.name}
                          </option>
                        ))}
                      </select>
                      <select
                        value={editForm.instructorId}
                        onChange={(e) => setEditForm(prev => ({ ...prev, instructorId: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                      >
                        {instructors.map(instructor => (
                          <option key={instructor.id} value={instructor.id}>
                            {instructor.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  ) : (
                    // View Mode
                    <>
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <span className="font-semibold text-primary-700">{template.subjectCode}</span>
                          <span className="text-xs bg-primary-100 text-primary-600 px-2 py-0.5 rounded-full ml-2">
                            {template.units} units
                          </span>
                        </div>
                        <div className="flex gap-1">
                          <button
                            onClick={() => handleStartEdit(template)}
                            className="p-1.5 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors"
                            title="Edit"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(template)}
                            className="p-1.5 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      <p className="text-sm text-gray-600 mb-1">{template.subjectName}</p>
                      <p className="text-xs text-gray-500 mb-3">{template.instructorName}</p>

                      {/* Room Selection & Use Button */}
                      <div className="flex gap-2 items-center pt-3 border-t border-gray-200">
                        <div className="flex items-center gap-1 text-gray-500">
                          <Building className="w-4 h-4" />
                        </div>
                        <select
                          value={selectedRoom[template.id] || ''}
                          onChange={(e) => setSelectedRoom(prev => ({ ...prev, [template.id]: e.target.value }))}
                          className="flex-1 px-2 py-1.5 border border-gray-300 rounded-lg text-sm"
                        >
                          <option value="">Select Room</option>
                          {rooms.map(room => (
                            <option key={room.id} value={room.id}>
                              {room.name} ({room.type})
                            </option>
                          ))}
                        </select>
                        <button
                          onClick={() => handleUseTemplate(template)}
                          disabled={!selectedRoom[template.id]}
                          className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white text-sm rounded-lg flex items-center gap-1 transition-colors"
                        >
                          <Plus className="w-4 h-4" />
                          Use
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Year Overview */}
          {totalTemplates > 0 && (
            <div className="mt-4 pt-4 border-t border-gray-200">
              <p className="text-xs text-gray-500 text-center mb-2">Templates by Year Level:</p>
              <div className="flex justify-center gap-2">
                {[1, 2, 3, 4].map(year => (
                  <span
                    key={year}
                    className={`
                      px-2 py-1 text-xs rounded-full
                      ${year === currentYear
                        ? 'bg-indigo-100 text-indigo-700 font-medium'
                        : 'bg-gray-100 text-gray-500'
                      }
                    `}
                  >
                    Y{year}: {savedTemplates[year]?.length || 0}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
