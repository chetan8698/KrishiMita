import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { api } from '../utils/api';
import { motion } from 'framer-motion';
import { 
  CalendarDays, 
  CalendarRange, 
  CheckCircle2, 
  Circle, 
  ChevronLeft, 
  ChevronRight, 
  AlertCircle,
  Clock,
  Sprout,
  Droplet,
  Layers,
  Sparkles,
  Info
} from 'lucide-react';
import { Link } from 'react-router-dom';

export default function SmartCalendar() {
  const { t } = useLanguage();
  const [selectedCrop, setSelectedCrop] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('timeline'); // 'timeline' or 'calendar'
  
  // Calendar View Date States
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());

  useEffect(() => {
    fetchCalendarData();
  }, []);

  const fetchCalendarData = async () => {
    try {
      const res = await api.calendar.get();
      if (res.success) {
        setSelectedCrop(res.selectedCrop);
        setTasks(res.calendar || []);
      }
    } catch (e) {
      console.warn('Failed to fetch calendar:', e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleTask = async (taskId) => {
    try {
      const res = await api.calendar.toggleTask(taskId);
      if (res.success) {
        setTasks(tasks.map(t => t._id === taskId ? res.task : t));
      }
    } catch (e) {
      console.error(e);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-gray-500 dark:text-gray-400 font-semibold">{t('loading')}</span>
        </div>
      </div>
    );
  }

  if (!selectedCrop) {
    return (
      <div className="p-4 md:p-8 space-y-6 max-w-xl mx-auto text-center py-16">
        <div className="bg-primary-50 dark:bg-primary-950/20 p-4 rounded-full text-primary-500 inline-block mb-4">
          <CalendarDays size={40} />
        </div>
        <h2 className="text-2xl font-extrabold text-gray-900 dark:text-white">Calendar Empty</h2>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-2 max-w-sm mx-auto">
          You don't have an active crop calendar cycle. Calculate recommendations and select a crop to initialize your smart timeline.
        </p>
        <div className="pt-6">
          <Link 
            to="/recommend"
            className="px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-2xl text-sm transition-colors shadow-md animate-pulse"
          >
            Start Recommendations
          </Link>
        </div>
      </div>
    );
  }

  // Helper: Get tasks for a specific date in calendar
  const getTasksForDate = (date) => {
    return tasks.filter(task => {
      const d = new Date(task.dueDate);
      return d.getDate() === date.getDate() &&
             d.getMonth() === date.getMonth() &&
             d.getFullYear() === date.getFullYear();
    });
  };

  // Calendar calculations
  const getDaysInMonth = (year, month) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (year, month) => new Date(year, month, 1).getDay();

  const daysInMonth = getDaysInMonth(currentDate.getFullYear(), currentDate.getMonth());
  const firstDayIndex = getFirstDayOfMonth(currentDate.getFullYear(), currentDate.getMonth());

  const daysArray = Array.from({ length: daysInMonth }, (_, idx) => idx + 1);
  const paddingArray = Array.from({ length: firstDayIndex }, (_, idx) => null);

  const prevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const tasksOnSelectedDate = getTasksForDate(selectedDate);

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-5xl mx-auto">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 shrink-0">
        <div className="space-y-1">
          <h1 className="text-3xl font-black text-gray-900 dark:text-white font-sans">{t('calendarTitle')}</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm">
            Active Crop: <span className="font-bold text-primary-600 dark:text-primary-400">{selectedCrop.cropName}</span> (Sown: {new Date(selectedCrop.sowingDate).toLocaleDateString()})
          </p>
        </div>

        {/* View Mode Toggle */}
        <div className="flex bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 p-1.5 rounded-2xl shadow-sm self-start sm:self-auto">
          <button
            onClick={() => setViewMode('timeline')}
            className={`flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all duration-150
              ${viewMode === 'timeline' ? 'bg-primary-600 text-white shadow-sm glow-green' : 'text-gray-500 hover:text-primary-600 dark:hover:text-primary-400'}
            `}
          >
            <Clock size={14} />
            <span>{t('timelineView')}</span>
          </button>
          <button
            onClick={() => setViewMode('calendar')}
            className={`flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all duration-150
              ${viewMode === 'calendar' ? 'bg-primary-600 text-white shadow-sm glow-green' : 'text-gray-500 hover:text-primary-600 dark:hover:text-primary-400'}
            `}
          >
            <CalendarRange size={14} />
            <span>{t('calendarView')}</span>
          </button>
        </div>
      </div>

      {/* Main View Port */}
      {viewMode === 'timeline' ? (
        
        /* Timeline Layout */
        <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 p-6 md:p-8 rounded-3xl shadow-sm space-y-6">
          <div className="relative border-l-2 border-primary-100 dark:border-primary-900 ml-4 pl-6 space-y-8">
            {tasks.map((task) => {
              const isCompleted = task.status === 'Completed';
              const dueDateObj = new Date(task.dueDate);
              
              // Decide type colors
              let typeClass = 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300';
              if (task.taskType === 'Irrigation') typeClass = 'bg-blue-100 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300';
              if (task.taskType === 'Fertilizer') typeClass = 'bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300';
              if (task.taskType === 'Disease Inspection') typeClass = 'bg-purple-100 text-purple-700 dark:bg-purple-950/40 dark:text-purple-300';
              if (task.taskType === 'Harvest' || task.taskType === 'Sowing') typeClass = 'bg-green-100 text-green-700 dark:bg-green-950/40 dark:text-green-300';

              return (
                <div key={task._id} className="relative group">
                  
                  {/* Timeline circle marker */}
                  <button 
                    onClick={() => handleToggleTask(task._id)}
                    className="absolute top-1.5 left-[-35px] z-10 bg-white dark:bg-gray-900 rounded-full transition-transform transform group-hover:scale-110"
                  >
                    {isCompleted ? (
                      <CheckCircle2 className="text-primary-600 dark:text-primary-400" size={20} />
                    ) : (
                      <Circle className="text-gray-300 hover:text-primary-500" size={20} />
                    )}
                  </button>

                  {/* Task details block */}
                  <div className={`p-5 rounded-2xl border transition-all duration-150 text-xs
                    ${isCompleted 
                      ? 'bg-gray-50/50 dark:bg-gray-800/10 border-gray-100 dark:border-gray-850 opacity-65' 
                      : 'bg-white dark:bg-gray-900 border-gray-100 dark:border-gray-800 shadow-sm hover:border-primary-400'
                    }
                  `}>
                    <div className="flex justify-between items-start gap-4 mb-2">
                      <div className="flex items-center space-x-2">
                        <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider ${typeClass}`}>
                          {task.taskType}
                        </span>
                        <span className="font-bold text-[10px] text-gray-500">
                          {dueDateObj.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                        </span>
                      </div>
                      
                      <button
                        onClick={() => handleToggleTask(task._id)}
                        className={`font-semibold text-[10px] uppercase hover:underline
                          ${isCompleted ? 'text-gray-400' : 'text-primary-600 dark:text-primary-400'}
                        `}
                      >
                        {isCompleted ? 'Mark Pending' : 'Mark Done'}
                      </button>
                    </div>

                    <h4 className={`text-sm font-extrabold text-gray-900 dark:text-white ${isCompleted ? 'line-through' : ''}`}>
                      {task.taskName}
                    </h4>
                    <p className="text-gray-500 dark:text-gray-400 mt-1 leading-relaxed">{task.notes}</p>
                  </div>
                  
                </div>
              );
            })}
          </div>
        </div>

      ) : (

        /* Monthly Calendar Grid Layout */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Left: Monthly grid */}
          <div className="lg:col-span-2 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 p-6 rounded-3xl shadow-sm space-y-4">
            
            {/* Calendar controller */}
            <div className="flex justify-between items-center pb-2">
              <span className="font-extrabold text-base text-gray-800 dark:text-gray-200">
                {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
              </span>
              <div className="flex space-x-1">
                <button onClick={prevMonth} className="p-2 border border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-xl">
                  <ChevronLeft size={16} />
                </button>
                <button onClick={nextMonth} className="p-2 border border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-xl">
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>

            {/* Weekdays */}
            <div className="grid grid-cols-7 gap-1 text-center font-bold text-xs text-gray-400 py-1">
              <span>Su</span><span>Mo</span><span>Tu</span><span>We</span><span>Th</span><span>Fr</span><span>Sa</span>
            </div>

            {/* Days Grid */}
            <div className="grid grid-cols-7 gap-1">
              
              {/* Padding */}
              {paddingArray.map((_, i) => <div key={`pad-${i}`} className="aspect-square" />)}
              
              {/* Month dates */}
              {daysArray.map((day) => {
                const dateObj = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
                const hasTasks = getTasksForDate(dateObj).length > 0;
                
                const isSelected = selectedDate.getDate() === day &&
                                   selectedDate.getMonth() === currentDate.getMonth() &&
                                   selectedDate.getFullYear() === currentDate.getFullYear();
                                   
                const isToday = new Date().getDate() === day &&
                                new Date().getMonth() === currentDate.getMonth() &&
                                new Date().getFullYear() === currentDate.getFullYear();

                return (
                  <button
                    key={`day-${day}`}
                    onClick={() => setSelectedDate(dateObj)}
                    className={`aspect-square flex flex-col items-center justify-center rounded-xl text-xs relative font-medium
                      ${isSelected ? 'bg-primary-600 text-white shadow-sm glow-green font-bold' : 'hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300'}
                      ${isToday && !isSelected ? 'border border-primary-500 font-bold text-primary-600' : ''}
                    `}
                  >
                    <span>{day}</span>
                    
                    {/* Small dot indicator if date has tasks */}
                    {hasTasks && (
                      <span className={`absolute bottom-1.5 w-1 h-1 rounded-full 
                        ${isSelected ? 'bg-white' : 'bg-primary-500'}
                      `} />
                    )}
                  </button>
                );
              })}

            </div>

          </div>

          {/* Right: Selected Date Tasks info panel */}
          <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 p-6 rounded-3xl shadow-sm space-y-4">
            <div className="border-b border-gray-50 dark:border-gray-800/80 pb-2">
              <h3 className="font-extrabold text-sm text-gray-800 dark:text-gray-200">
                Tasks for: {selectedDate.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
              </h3>
            </div>

            {tasksOnSelectedDate.length === 0 ? (
              <p className="text-center text-xs text-gray-500 dark:text-gray-400 py-12">No scheduled tasks for this date.</p>
            ) : (
              <div className="space-y-3">
                {tasksOnSelectedDate.map((task) => {
                  const isCompleted = task.status === 'Completed';
                  return (
                    <div 
                      key={task._id} 
                      className="p-4 rounded-xl border border-gray-50 dark:border-gray-800 bg-gray-50/20 dark:bg-gray-800/10 text-xs space-y-2"
                    >
                      <div className="flex justify-between items-center">
                        <span className="font-bold uppercase text-[9px] tracking-wider text-primary-600 dark:text-primary-400">
                          {task.taskType}
                        </span>
                        <button
                          onClick={() => handleToggleTask(task._id)}
                          className="text-gray-400 hover:text-primary-600"
                        >
                          {isCompleted ? <CheckCircle2 size={16} className="text-primary-500" /> : <Circle size={16} />}
                        </button>
                      </div>
                      <h4 className={`font-bold text-gray-900 dark:text-white ${isCompleted ? 'line-through text-gray-400' : ''}`}>
                        {task.taskName}
                      </h4>
                      <p className="text-gray-500 dark:text-gray-400 leading-relaxed text-[11px]">{task.notes}</p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

        </div>

      )}

    </div>
  );
}
