import clsx from 'clsx';
import { format } from 'date-fns';

export default function ChatMessage({ message, isOwnMessage }) {
  if (message.isSystem) {
    return (
      <div className="flex justify-center my-4">
        <span className="bg-primary/10 text-primary px-3 py-1 rounded-full text-xs font-medium">
          {message.message}
        </span>
      </div>
    );
  }

  return (
    <div className={clsx(
      "flex w-full mt-2 space-x-3 max-w-xl",
      isOwnMessage ? "ml-auto justify-end" : ""
    )}>
      <div className={clsx(
        "flex flex-col gap-1",
        isOwnMessage ? "items-end" : "items-start"
      )}>
        <div className="flex items-baseline gap-2 px-1">
          <span className="text-xs font-medium text-muted-foreground">
            {isOwnMessage ? 'You' : message.username}
          </span>
          <span className="text-[10px] text-muted-foreground/60">
            {format(new Date(message.timestamp), 'HH:mm')}
          </span>
        </div>
        
        <div className={clsx(
          "px-4 py-2.5 rounded-2xl text-sm leading-relaxed",
          isOwnMessage 
            ? "bg-primary text-primary-foreground rounded-tr-sm" 
            : "bg-secondary text-secondary-foreground rounded-tl-sm"
        )}>
          {message.message}
        </div>
      </div>
    </div>
  );
}
