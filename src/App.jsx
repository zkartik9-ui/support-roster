import React, { useState } from 'react';
import { Sun, CloudSun, Sunset, Moon, CalendarOff, Users, X, ChevronLeft, ChevronRight, Calendar } from 'lucide-react';

// Define the shifts with visual properties
const SHIFTS = {
  M: {
    id: 'M', name: 'Morning', time: '7 AM - 4 PM',
    color: 'bg-emerald-100 text-emerald-800 border-emerald-200 hover:bg-emerald-200',
    icon: <Sun size={14} className="mr-1" />
  },
  D: {
    id: 'D', name: 'Day', time: '10 AM - 7 PM',
    color: 'bg-amber-100 text-amber-800 border-amber-200 hover:bg-amber-200',
    icon: <CloudSun size={14} className="mr-1" />
  },
  E: {
    id: 'E', name: 'Evening', time: '2 PM - 11 PM',
    color: 'bg-orange-100 text-orange-800 border-orange-200 hover:bg-orange-200',
    icon: <Sunset size={14} className="mr-1" />
  },
  N: {
    id: 'N', name: 'Night', time: '10 PM - 7 AM',
    color: 'bg-indigo-100 text-indigo-800 border-indigo-200 hover:bg-indigo-200',
    icon: <Moon size={14} className="mr-1" />
  },
  WO: {
    id: 'WO', name: 'Weekly Off', time: 'Off Day',
    color: 'bg-slate-100 text-slate-500 border-slate-200 hover:bg-slate-200',
    icon: <CalendarOff size={14} className="mr-1" />
  }
};

// The core weekly pattern that acts as our base template
// Index maps perfectly to JavaScript's getDay() where 0 = Sunday, 1 = Monday, etc.
const WEEKLY_PATTERN = {
  Rajan: ['WO', 'M', 'M', 'M', 'M', 'M', 'WO'], // Off Sun, Sat
  Anand: ['WO', 'WO', 'D', 'D', 'D', 'D', 'D'], // Off Sun, Mon
  Kartik: ['M', 'WO', 'WO', 'E', 'E', 'N', 'N'], // Off Mon, Tue
  Rahul: ['N', 'N', 'WO', 'WO', 'N', 'N', 'E'], // Off Tue, Wed
  Shafkat: ['N', 'N', 'N', 'WO', 'WO', 'E', 'N'], // Off Wed, Thu
  Prachi: ['D', 'D', 'N', 'N', 'WO', 'WO', 'M'], // Off Thu, Fri
  Diya: ['E', 'E', 'E', 'N', 'N', 'WO', 'WO']  // Off Fri, Sat
};

export default function SupportRoster() {
  const teamMembers = Object.keys(WEEKLY_PATTERN);

  // State for currently viewed month (Default: Feb 2026)
  const [currentDate, setCurrentDate] = useState(new Date(2026, 1, 1));

  // State to hold schedules grouped by month key (e.g. "2026-1") so edits are remembered
  const [monthlySchedules, setMonthlySchedules] = useState({});

  const [highlightPerson, setHighlightPerson] = useState(null);
  const [editingCell, setEditingCell] = useState(null);

  // Date calculations for the active month
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const monthKey = `${year}-${month}`;

  // Get exact number of days in the current month
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  // Generate calendar columns based on the real calendar mapping
  const calendarDays = Array.from({ length: daysInMonth }, (_, i) => {
    const date = i + 1;
    const dayIndex = new Date(year, month, date).getDay();
    return { date, dayName: daysOfWeek[dayIndex], dayIndex };
  });

  // Generates a pristine base schedule for any given month based on the weekly pattern
  const generateInitialSchedule = () => {
    const initialSchedule = {};
    teamMembers.forEach(person => {
      initialSchedule[person] = Array.from({ length: daysInMonth }, (_, i) => {
        const dayIndex = new Date(year, month, i + 1).getDay();
        return WEEKLY_PATTERN[person][dayIndex];
      });
    });
    return initialSchedule;
  };

  // Get active schedule (either from our saved edits, or generated fresh)
  const currentSchedule = monthlySchedules[monthKey] || generateInitialSchedule();

  // Calculate active staff per day
  const getActiveStaffCount = (dateIndex) => {
    let count = 0;
    teamMembers.forEach(person => {
      if (currentSchedule[person][dateIndex] !== 'WO') {
        count++;
      }
    });
    return count;
  };

  // Update schedule cell and save it to the monthlySchedules state
  const handleShiftChange = (newShiftCode) => {
    if (!editingCell) return;

    setMonthlySchedules(prev => {
      const existingMonthData = prev[monthKey] || generateInitialSchedule();
      return {
        ...prev,
        [monthKey]: {
          ...existingMonthData,
          [editingCell.person]: existingMonthData[editingCell.person].map((shift, idx) =>
            idx === editingCell.dateIndex ? newShiftCode : shift
          )
        }
      };
    });

    setEditingCell(null);
  };

  // Month navigation handlers
  const handlePrevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const handleNextMonth = () => setCurrentDate(new Date(year, month + 1, 1));
  const jumpToToday = () => {
    const today = new Date();
    setCurrentDate(new Date(today.getFullYear(), today.getMonth(), 1));
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8 font-sans text-slate-800">

      {/* Shift Editing Modal Overlay */}
      {editingCell && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-sm overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center p-4 border-b border-slate-100 bg-slate-50">
              <h3 className="font-semibold text-slate-800">Edit Shift</h3>
              <button
                onClick={() => setEditingCell(null)}
                className="text-slate-400 hover:text-slate-600 transition-colors p-1"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-5 space-y-5">
              <p className="text-sm text-slate-600 bg-slate-50 p-3 rounded-lg border border-slate-100">
                Updating shift for <strong className="text-slate-900">{editingCell.person}</strong> on <br />
                <strong className="text-slate-900">
                  {editingCell.dayName}, {currentDate.toLocaleString('default', { month: 'long' })} {editingCell.date}
                </strong>
              </p>

              <div className="grid grid-cols-2 gap-2">
                {Object.values(SHIFTS).map(shift => {
                  const isSelected = editingCell.currentShift === shift.id;
                  return (
                    <button
                      key={shift.id}
                      onClick={() => handleShiftChange(shift.id)}
                      className={`flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all group
                        ${isSelected
                          ? 'border-indigo-500 bg-indigo-50 ring-2 ring-indigo-200/50'
                          : 'border-slate-100 hover:border-slate-300 hover:bg-slate-50'}`}
                    >
                      <div className={`flex items-center gap-1.5 font-bold ${isSelected ? 'text-indigo-700' : 'text-slate-700 group-hover:text-slate-900'}`}>
                        {shift.icon} {shift.id}
                      </div>
                      <span className={`text-[10px] mt-1 ${isSelected ? 'text-indigo-500' : 'text-slate-500'}`}>
                        {shift.time}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6">
            <div>
              <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                <Users className="text-indigo-600" /> Support Team Roster
              </h1>
              <p className="text-slate-500 mt-1">24/7 Coverage • Click any shift to edit</p>
            </div>

            {/* Month Navigation Control */}
            <div className="flex items-center gap-2 bg-slate-100 p-1.5 rounded-xl border border-slate-200 shadow-inner">
              <button
                onClick={handlePrevMonth}
                className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-white rounded-lg shadow-sm transition-all"
                title="Previous Month"
              >
                <ChevronLeft size={18} />
              </button>
              <div
                className="font-bold text-slate-700 min-w-[140px] text-center flex items-center justify-center gap-2 cursor-pointer hover:text-indigo-600 transition-colors"
                onClick={jumpToToday}
                title="Jump to Current Month"
              >
                <Calendar size={16} className="text-indigo-500" />
                {currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
              </div>
              <button
                onClick={handleNextMonth}
                className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-white rounded-lg shadow-sm transition-all"
                title="Next Month"
              >
                <ChevronRight size={18} />
              </button>
            </div>

            {/* Legend / Key */}
            <div className="hidden md:grid grid-cols-5 gap-2 text-sm">
              {Object.values(SHIFTS).map(shift => (
                <div key={shift.id} className={`flex flex-col p-2 rounded-lg border ${shift.color} transition-colors cursor-default`}>
                  <div className="flex items-center font-bold">
                    {shift.icon} {shift.id}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Main Schedule Table */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-4 border-b border-slate-200 bg-slate-50/50 flex justify-between items-center">
            <h2 className="font-semibold text-slate-700">Monthly Schedule</h2>
            <div className="text-xs text-slate-500 hidden sm:block">Hover a name to highlight • Click a shift to reassign</div>
          </div>

          <div className="overflow-x-auto pb-2">
            <table className="w-full text-sm text-left whitespace-nowrap">
              <thead>
                <tr className="bg-slate-100/50">
                  <th className="sticky left-0 z-10 bg-slate-100/90 backdrop-blur px-4 py-3 font-semibold text-slate-700 border-b border-slate-200 border-r w-32 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.1)]">
                    Team Member
                  </th>
                  {calendarDays.map((day) => (
                    <th key={day.date} className={`px-2 py-3 border-b border-slate-200 text-center min-w-[50px]
                      ${day.dayName === 'Sun' || day.dayName === 'Sat' ? 'bg-slate-100 font-bold text-slate-800' : 'font-medium text-slate-600'}`}>
                      <div className="flex flex-col items-center">
                        <span className="text-[10px] uppercase tracking-wider opacity-70">{day.dayName}</span>
                        <span>{day.date}</span>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {teamMembers.map((person) => (
                  <tr
                    key={person}
                    className={`border-b border-slate-100 transition-colors duration-200 
                      ${highlightPerson === person ? 'bg-indigo-50/50' : 'hover:bg-slate-50'}
                      ${highlightPerson && highlightPerson !== person ? 'opacity-40' : 'opacity-100'}`}
                    onMouseEnter={() => setHighlightPerson(person)}
                    onMouseLeave={() => setHighlightPerson(null)}
                  >
                    <td className="sticky left-0 z-10 px-4 py-2 font-medium text-slate-800 border-r border-slate-100 w-32 transition-colors duration-200"
                      style={{ backgroundColor: highlightPerson === person ? '#f5f3ff' : 'white' }}>
                      {person}
                    </td>
                    {calendarDays.map((day, idx) => {
                      const shiftCode = currentSchedule[person][idx];
                      const shiftData = SHIFTS[shiftCode];

                      return (
                        <td key={`${person}-${day.date}`} className="px-1 py-1 text-center border-r border-slate-50 last:border-0">
                          <button
                            onClick={() => setEditingCell({
                              person,
                              dateIndex: idx,
                              date: day.date,
                              dayName: day.dayName,
                              currentShift: shiftCode
                            })}
                            title={`Edit ${person}'s shift on ${day.dayName}, ${currentDate.toLocaleString('default', { month: 'short' })} ${day.date}`}
                            className={`w-full h-full py-2 px-1 rounded flex justify-center items-center font-bold text-xs border ${shiftData.color} shadow-sm cursor-pointer hover:ring-2 hover:ring-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all active:scale-95`}
                          >
                            {shiftCode}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}

                {/* Dynamic Total Staff Coverage Row */}
                <tr className="bg-slate-50 text-xs font-semibold text-slate-500 border-t-2 border-slate-200">
                  <td className="sticky left-0 z-10 bg-slate-50 px-4 py-3 border-r border-slate-200 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.1)]">
                    Active Staff
                  </td>
                  {calendarDays.map((day, idx) => {
                    const activeCount = getActiveStaffCount(idx);
                    return (
                      <td key={`coverage-${day.date}`} className={`px-2 py-3 text-center ${activeCount < 5 ? 'text-red-500 font-bold bg-red-50' : ''}`}>
                        {activeCount}
                      </td>
                    );
                  })}
                </tr>
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}