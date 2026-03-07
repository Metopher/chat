import clsx from 'clsx';
import { Clock } from 'lucide-react';

export default function Timer({ remainingSeconds, className }) {
  const isEmergency = remainingSeconds <= 60; // less than 1 min

  const minutes = Math.floor(Math.max(remainingSeconds, 0) / 60);
  const seconds = Math.floor(Math.max(remainingSeconds, 0) % 60);
  
  const paddedMinutes = String(minutes).padStart(2, '0');
  const paddedSeconds = String(seconds).padStart(2, '0');

  return (
    <div className={clsx(
      "flex items-center gap-1.5 font-mono text-sm sm:text-base font-semibold transition-colors duration-300",
      isEmergency ? "text-red-400 animate-pulse" : "text-blue-300",
      className
    )}>
      <Clock className="w-4 h-4" />
      <span>{paddedMinutes}:{paddedSeconds}</span>
    </div>
  );
}
