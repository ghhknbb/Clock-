import React, { useState, useEffect, useRef, useMemo } from 'react';

// --- Icons ---
const PauseIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 5.25v13.5m-7.5-13.5v13.5" />
    </svg>
);

const PlayIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M5.25 5.25l13.5 6.75-13.5 6.75V5.25z" />
    </svg>
);

const ResetIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.992 0l3.181 3.183a8.25 8.25 0 0011.666 0M21.015 4.356v4.992m0 0h-4.992m4.992 0l-3.182-3.182a8.25 8.25 0 00-11.665 0" />
    </svg>
);


// Helper to format time for HH:MM:SS display
const formatTime = (totalSeconds: number) => {
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = totalSeconds % 60;
    return [h, m, s].map(v => v.toString().padStart(2, '0')).join(':');
};

// --- Time Picker Column Component ---
const TimePickerColumn: React.FC<{
    values: number[];
    currentValue: number;
    onValueChange: (value: number) => void;
    label: string;
}> = ({ values, currentValue, onValueChange, label }) => {
    const scrollRef = useRef<HTMLDivElement>(null);
    const itemHeight = 48; // h-12 in tailwind
    const scrollDebounceRef = useRef<number>();

    useEffect(() => {
        if (scrollRef.current) {
            const targetScrollTop = values.indexOf(currentValue) * itemHeight;
            if(Math.abs(scrollRef.current.scrollTop - targetScrollTop) > 1) {
                 scrollRef.current.scrollTo({ top: targetScrollTop, behavior: 'smooth' });
            }
        }
    }, [currentValue, values]);

    const handleScroll = () => {
        if (scrollRef.current) {
            clearTimeout(scrollDebounceRef.current);
            scrollDebounceRef.current = window.setTimeout(() => {
                const { scrollTop } = scrollRef.current!;
                const index = Math.round(scrollTop / itemHeight);
                const newValue = values[index];
                if (newValue !== undefined && newValue !== currentValue) {
                    onValueChange(newValue);
                }
            }, 150);
        }
    };

    return (
        <div className="relative h-48 w-20 flex flex-col items-center">
            <div
                ref={scrollRef}
                onScroll={handleScroll}
                className="w-full h-full overflow-y-scroll snap-y snap-mandatory no-scrollbar"
            >
                <div style={{ height: `calc(50% - ${itemHeight/2}px)` }}></div>
                {values.map(val => (
                    <div
                        key={val}
                        className="h-12 flex items-center justify-center snap-center transition-opacity text-4xl"
                        style={{ opacity: val === currentValue ? 1 : 0.3 }}
                    >
                        {val.toString().padStart(2, '0')}
                    </div>
                ))}
                <div style={{ height: `calc(50% - ${itemHeight/2}px)` }}></div>
            </div>
            <span className="absolute top-1/2 -translate-y-1/2 right-0 text-lg font-medium text-gray-500 dark:text-gray-400">{label}</span>
            <div className="absolute top-0 left-0 right-0 h-1/3 bg-gradient-to-b from-white dark:from-black to-transparent pointer-events-none"></div>
            <div className="absolute bottom-0 left-0 right-0 h-1/3 bg-gradient-to-t from-white dark:from-black to-transparent pointer-events-none"></div>
            <div className="absolute top-1/2 -translate-y-1/2 left-0 right-0 h-12 border-y-2 border-blue-500/50 pointer-events-none rounded-lg"></div>
        </div>
    );
};

// --- Main Timer Screen Component ---
const TimerScreen: React.FC = () => {
    const [hours, setHours] = useState(0);
    const [minutes, setMinutes] = useState(1);
    const [seconds, setSeconds] = useState(0);

    const duration = useMemo(() => hours * 3600 + minutes * 60 + seconds, [hours, minutes, seconds]);
    
    const [timeLeft, setTimeLeft] = useState(duration);
    const [isRunning, setIsRunning] = useState(false);
    const timerRef = useRef<number | null>(null);

    const hourValues = useMemo(() => Array.from({ length: 24 }, (_, i) => i), []);
    const minuteSecondValues = useMemo(() => Array.from({ length: 60 }, (_, i) => i), []);

    useEffect(() => {
        if (isRunning && timeLeft > 0) {
            timerRef.current = window.setInterval(() => {
                setTimeLeft(prev => Math.max(0, prev - 1));
            }, 1000);
        } else if (timeLeft <= 0 && isRunning) {
            setIsRunning(false);
            setTimeout(() => alert("Time's up!"), 10);
        }
        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
        };
    }, [isRunning, timeLeft]);
    
    useEffect(() => {
        if (!isRunning) {
            setTimeLeft(duration);
        }
    }, [duration, isRunning]);

    const handleStart = () => {
        if (duration > 0) {
            setTimeLeft(duration);
            setIsRunning(true);
        }
    };
    
    const handlePauseResume = () => {
        setIsRunning(!isRunning);
    };

    const handleCancel = () => {
        setIsRunning(false);
        setTimeLeft(duration);
    };
    
    const progress = duration > 0 ? (timeLeft / duration) : 0;
    const isSetting = !isRunning && timeLeft === duration;

    // SVG circle properties
    const radius = 120;
    const circumference = 2 * Math.PI * radius;
    const strokeOffset = circumference * (1 - progress);

    return (
        <div className="flex flex-col items-center h-full relative overflow-hidden bg-white dark:bg-black">
            {/* Main Content Area */}
            <div className="w-full flex-grow flex flex-col items-center justify-center p-4">
                 {/* Time Picker UI */}
                <div className={`w-full flex justify-center items-center my-8 transition-all duration-500 ease-in-out ${isSetting ? 'opacity-100 scale-100' : 'opacity-0 scale-90 absolute pointer-events-none'}`}>
                     <TimePickerColumn values={hourValues} currentValue={hours} onValueChange={setHours} label="h" />
                    <span className="text-5xl font-light mx-1 text-gray-400 dark:text-gray-600">:</span>
                    <TimePickerColumn values={minuteSecondValues} currentValue={minutes} onValueChange={setMinutes} label="m" />
                    <span className="text-5xl font-light mx-1 text-gray-400 dark:text-gray-600">:</span>
                    <TimePickerColumn values={minuteSecondValues} currentValue={seconds} onValueChange={setSeconds} label="s" />
                </div>
                
                {/* Countdown UI */}
                <div className={`w-full flex flex-col items-center justify-center transition-all duration-500 ease-in-out ${!isSetting ? 'opacity-100 scale-100' : 'opacity-0 scale-110 absolute pointer-events-none'}`}>
                    <div className="relative w-72 h-72 md:w-80 md:h-80 flex items-center justify-center">
                        <svg className="absolute w-full h-full" viewBox="0 0 260 260">
                            {/* Background track */}
                            <circle cx="130" cy="130" r={radius} className="stroke-gray-200 dark:stroke-gray-800" strokeWidth="10" fill="none" />
                            {/* Progress arc */}
                            <circle 
                                cx="130" 
                                cy="130" 
                                r={radius} 
                                className="stroke-cyan-500"
                                strokeWidth="10" 
                                fill="none"
                                strokeDasharray={circumference}
                                strokeDashoffset={strokeOffset}
                                strokeLinecap="round"
                                style={{ transform: 'rotate(-90deg)', transformOrigin: 'center', transition: 'stroke-dashoffset 1s linear'}}
                            />
                            {/* Start indicator */}
                            <rect x="127" y="0" width="6" height="12" rx="3" fill="#666" />
                        </svg>
                        <div className="text-6xl md:text-7xl font-mono tracking-tighter">
                            {formatTime(timeLeft)}
                        </div>
                    </div>
                </div>
            </div>

            {/* Buttons */}
            <div className="flex justify-around w-full max-w-xs mb-8">
                {isSetting ? (
                    <div className="w-full flex justify-center">
                        <button
                            onClick={handleStart}
                            className="w-24 h-24 rounded-full flex items-center justify-center bg-green-500/80 text-green-50 text-xl font-medium disabled:opacity-50"
                            disabled={duration === 0}
                            aria-label="Start timer"
                        >
                            Start
                        </button>
                    </div>
                ) : (
                    <>
                        <button
                            onClick={handleCancel}
                            className="w-20 h-20 rounded-full flex items-center justify-center bg-gray-200 dark:bg-gray-700/50 text-gray-500 dark:text-gray-400"
                            aria-label="Cancel timer"
                        >
                           <ResetIcon className="w-8 h-8"/>
                        </button>
                        <button
                            onClick={handlePauseResume}
                            className="w-20 h-20 rounded-full flex items-center justify-center bg-cyan-500 text-white"
                            aria-label={isRunning ? "Pause timer" : "Resume timer"}
                        >
                            {isRunning ? <PauseIcon className="w-8 h-8" /> : <PlayIcon className="w-8 h-8 pl-1" />}
                        </button>
                    </>
                )}
            </div>
        </div>
    );
};

export default TimerScreen;
