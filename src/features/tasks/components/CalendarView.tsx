import { useState } from "react";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths } from "date-fns";
import { CaretLeft, CaretRight } from "@phosphor-icons/react";
import { Task } from "../types";
import { useTasks } from "../hooks/useTasks";
import { cn } from "../../../lib/utils";

export function CalendarView({ onOpenTask }: { onOpenTask: (task: Task) => void }) {
  const { data: tasks = [], isLoading } = useTasks();
  const [currentMonth, setCurrentMonth] = useState(new Date());

  if (isLoading) {
    return <div className="animate-pulse bg-black/5 h-[60vh] rounded-[2rem]"></div>;
  }

  const days = eachDayOfInterval({
    start: startOfMonth(currentMonth),
    end: endOfMonth(currentMonth)
  });

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-primary">
          {format(currentMonth, "MMMM yyyy")}
        </h2>
        <div className="flex gap-2">
          <button 
            onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
            className="w-10 h-10 rounded-full bg-black/5 flex items-center justify-center hover:bg-black/10 transition-colors"
          >
            <CaretLeft weight="bold" />
          </button>
          <button 
            onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
            className="w-10 h-10 rounded-full bg-black/5 flex items-center justify-center hover:bg-black/10 transition-colors"
          >
            <CaretRight weight="bold" />
          </button>
        </div>
      </div>

      <div className="bezel-outer">
        <div className="bezel-inner overflow-hidden p-1">
          <div className="grid grid-cols-7 gap-1 bg-black/5 border border-black/5 rounded-[calc(2rem-0.5rem)]">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(day => (
              <div key={day} className="p-4 bg-bg-card text-center text-xs font-bold uppercase tracking-widest text-secondary">
                {day}
              </div>
            ))}
            
            {/* Offset for first day */}
            {Array.from({ length: startOfMonth(currentMonth).getDay() }).map((_, i) => (
              <div key={`empty-${i}`} className="bg-bg-card p-4 min-h-[120px]"></div>
            ))}

            {days.map(day => {
              const dayTasks = tasks.filter(t => t.deadline && isSameDay(new Date(t.deadline), day));
              return (
                <div 
                  key={day.toISOString()} 
                  className={cn(
                    "bg-bg-card p-2 flex flex-col gap-1 min-h-[120px] transition-colors",
                    !isSameMonth(day, currentMonth) && "opacity-50"
                  )}
                >
                  <span className="text-xs font-bold text-secondary mb-2 px-2 pt-2">{format(day, "d")}</span>
                  <div className="flex flex-col gap-1">
                    {dayTasks.map(task => (
                      <button
                        key={task.id}
                        onClick={() => onOpenTask(task)}
                        className={cn(
                          "text-left px-2 py-1.5 rounded text-[10px] font-bold truncate transition-transform hover:scale-[1.02]",
                          task.status === "DONE" ? "bg-black/5 text-secondary line-through" :
                          task.priority === "HIGH" ? "bg-rose-100 text-rose-700" :
                          task.priority === "MEDIUM" ? "bg-amber-100 text-amber-700" :
                          "bg-blue-100 text-blue-700"
                        )}
                      >
                        {task.title}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
            
            {/* Offset for last day */}
            {Array.from({ length: 6 - endOfMonth(currentMonth).getDay() }).map((_, i) => (
              <div key={`empty-end-${i}`} className="bg-bg-card p-4 min-h-[120px]"></div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
