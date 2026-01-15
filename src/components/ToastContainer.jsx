import React, { useEffect } from 'react';
import { useSchedule } from '../context/ScheduleContext';
import { AlertCircle, CheckCircle, Info, X } from 'lucide-react';

const iconMap = {
  success: CheckCircle,
  error: AlertCircle,
  info: Info,
};

const colorMap = {
  success: 'bg-green-50 border-green-200 text-green-800',
  error: 'bg-red-50 border-red-200 text-red-800',
  info: 'bg-blue-50 border-blue-200 text-blue-800',
};

const iconColorMap = {
  success: 'text-green-500',
  error: 'text-red-500',
  info: 'text-blue-500',
};

export default function ToastContainer() {
  const { toasts } = useSchedule();

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
      {toasts.map(toast => {
        const Icon = iconMap[toast.type] || Info;
        
        return (
          <div
            key={toast.id}
            className={`
              toast-enter flex items-center gap-3 px-4 py-3 rounded-lg border shadow-lg min-w-[300px] max-w-[400px]
              ${colorMap[toast.type] || colorMap.info}
            `}
          >
            <Icon className={`w-5 h-5 flex-shrink-0 ${iconColorMap[toast.type] || iconColorMap.info}`} />
            <span className="text-sm font-medium flex-1">{toast.message}</span>
          </div>
        );
      })}
    </div>
  );
}
