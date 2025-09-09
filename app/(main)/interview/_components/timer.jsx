"use client";

import { useState, useEffect } from "react";
import { Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function Timer({ timeLimit, onTimeUp, isActive = true }) {
  const [timeLeft, setTimeLeft] = useState(timeLimit * 60); // Convert minutes to seconds
  const [isWarning, setIsWarning] = useState(false);

  useEffect(() => {
    if (!isActive) return;

    const timer = setInterval(() => {
      setTimeLeft((prevTime) => {
        if (prevTime <= 1) {
          clearInterval(timer);
          onTimeUp();
          return 0;
        }
        
        // Show warning when 5 minutes or less remaining
        if (prevTime <= 300 && !isWarning) {
          setIsWarning(true);
        }
        
        return prevTime - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLimit, onTimeUp, isActive, isWarning]);

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const getTimeColor = () => {
    if (timeLeft <= 60) return "bg-red-500 text-white"; // Last minute - red
    if (timeLeft <= 300) return "bg-yellow-500 text-white"; // Last 5 minutes - yellow
    return "bg-blue-500 text-white"; // Normal - blue
  };

  return (
    <div className="fixed top-4 right-4 z-50">
      <Badge className={`${getTimeColor()} flex items-center space-x-2 px-3 py-2 text-sm font-mono`}>
        <Clock className="h-4 w-4" />
        <span>{formatTime(timeLeft)}</span>
      </Badge>
    </div>
  );
} 