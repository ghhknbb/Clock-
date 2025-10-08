import React, { useState, useEffect, useRef } from 'react';

const formatTime = (time: number): string => {
    const milliseconds = `0${Math.floor(time % 1000) / 10}`.slice(-2);
    const seconds = `0${Math.floor((time / 1000) % 60)}`.slice(-2);
    const minutes = `0${Math.floor((time / 60000) % 60)}`.slice(-2);
    return `${minutes}:${seconds}.${milliseconds}`;
};

const StopwatchScreen: React.FC = () => {
    const [time, setTime] = useState(0);
    const [isRunning, setIsRunning] = useState(false);
    const [laps, setLaps] = useState<number[]>([]);
    const timerRef = useRef<number | null>(null);

    useEffect(() => {
        if (isRunning) {
            const startTime = Date.now() - time;
            timerRef.current = window.setInterval(() => {
                setTime(Date.now() - startTime);
            }, 10);
        } else {
            if (timerRef.current) clearInterval(timerRef.current);
        }

        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
        };
    }, [isRunning, time]);

    const handleStartStop = () => {
        setIsRunning(!isRunning);
    };

    const handleLapReset = () => {
        if (isRunning) {
            setLaps([time, ...laps]);
        } else {
            setTime(0);
            setLaps([]);
        }
    };

    return (
        <div className="flex flex-col items-center justify-center h-full p-4">
            <div className="text-8xl font-mono tracking-tighter mb-10">{formatTime(time)}</div>
            <div className="flex justify-around w-full max-w-xs mb-8">
                <button
                    onClick={handleLapReset}
                    className="w-24 h-24 rounded-full flex items-center justify-center bg-gray-200 dark:bg-gray-800 text-xl disabled:opacity-50 disabled:cursor-not-allowed"
                    disabled={!isRunning && time === 0}
                >
                    {isRunning ? 'Lap' : 'Reset'}
                </button>
                <button
                    onClick={handleStartStop}
                    className={`w-24 h-24 rounded-full flex items-center justify-center text-xl font-medium ${isRunning ? 'bg-red-500/80 text-red-50' : 'bg-green-500/80 text-green-50'}`}
                >
                    {isRunning ? 'Stop' : 'Start'}
                </button>
            </div>
             <div className="w-full max-w-sm self-center">
                {laps.length > 0 && (
                    <div className="text-base font-mono w-full">
                        {/* Header */}
                        <div className="flex justify-between p-3 border-b-2 border-gray-300 dark:border-gray-700 text-gray-500 dark:text-gray-400 font-semibold uppercase text-sm">
                            <span>Lap</span>
                            <span>Lap Time</span>
                            <span>Total</span>
                        </div>
                        {/* Laps */}
                        <div className="max-h-60 overflow-y-auto">
                            {laps.map((lap, index) => {
                                const prevLap = laps[index + 1] || 0;
                                const lapDuration = lap - prevLap;
                                return (
                                    <div key={index} className="flex justify-between p-3 border-b border-gray-200 dark:border-gray-800">
                                        <span>{laps.length - index}</span>
                                        <span>{formatTime(lapDuration)}</span>
                                        <span>{formatTime(lap)}</span>
                                    </div>
                                )
                            })}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default StopwatchScreen;