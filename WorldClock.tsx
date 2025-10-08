
import React, { useState, useEffect } from 'react';

interface Clock {
    city: string;
    timezone: string;
    time: string;
    offset: string;
}

const timezones = [
    { city: 'New York', timezone: 'America/New_York' },
    { city: 'London', timezone: 'Europe/London' },
    { city: 'Tokyo', timezone: 'Asia/Tokyo' },
    { city: 'Sydney', timezone: 'Australia/Sydney' },
    { city: 'Kolkata', timezone: 'Asia/Kolkata' },
];

const WorldClockScreen: React.FC = () => {
    const [clocks, setClocks] = useState<Clock[]>([]);
    
    useEffect(() => {
        const updateClocks = () => {
            const now = new Date();
            const newClocks = timezones.map(({ city, timezone }) => {
                const time = now.toLocaleTimeString('en-US', { timeZone: timezone, hour: '2-digit', minute: '2-digit', hour12: false });

                // --- Calculate user-friendly offset description ---
                
                // 1. Determine day difference (Today, Tomorrow, Yesterday)
                const localDateStr = now.toLocaleDateString('en-CA'); // YYYY-MM-DD format
                const targetDateStr = now.toLocaleDateString('en-CA', { timeZone: timezone });

                let dayDescription = 'Today';
                if (targetDateStr > localDateStr) {
                    dayDescription = 'Tomorrow';
                } else if (targetDateStr < localDateStr) {
                    dayDescription = 'Yesterday';
                }

                // 2. Calculate precise time difference in minutes
                const utcTotalMinutes = now.getUTCHours() * 60 + now.getUTCMinutes();
                
                const targetHour = parseInt(now.toLocaleString('en-CA', { timeZone: timezone, hour: '2-digit', hourCycle: 'h23' }));
                const targetMinute = parseInt(now.toLocaleString('en-CA', { timeZone: timezone, minute: '2-digit' }));
                const targetTotalMinutes = targetHour * 60 + targetMinute;

                const utcDateForOffset = now.toLocaleDateString('en-CA', { timeZone: 'UTC' });
                let targetOffsetFromUtc = targetTotalMinutes - utcTotalMinutes;
                
                // Account for day wrapping relative to UTC
                if (targetDateStr > utcDateForOffset) {
                    targetOffsetFromUtc += 1440; // 24 * 60
                } else if (targetDateStr < utcDateForOffset) {
                    targetOffsetFromUtc -= 1440;
                }

                const userOffsetFromUtc = -now.getTimezoneOffset();
                const totalDiffMinutes = targetOffsetFromUtc - userOffsetFromUtc;
                
                // 3. Format the final offset string
                let diffStr;
                if (totalDiffMinutes === 0) {
                    dayDescription = 'Today'; // Enforce for clarity
                    diffStr = 'Same as local time';
                } else {
                    const sign = totalDiffMinutes > 0 ? 'ahead' : 'behind';
                    const absDiffMinutes = Math.abs(totalDiffMinutes);
                    const diffH = Math.floor(absDiffMinutes / 60);
                    const diffM = absDiffMinutes % 60;
            
                    const parts = [];
                    if (diffH > 0) parts.push(`${diffH} ${diffH === 1 ? 'hour' : 'hours'}`);
                    if (diffM > 0) parts.push(`${diffM} ${diffM === 1 ? 'min' : 'mins'}`);
                    
                    diffStr = `${parts.join(' ')} ${sign}`;
                }

                const offset = `${dayDescription}, ${diffStr}`;
                // --- End of offset calculation ---

                return { city, timezone, time, offset };
            });
            setClocks(newClocks);
        };

        updateClocks();
        const intervalId = setInterval(updateClocks, 1000);

        return () => clearInterval(intervalId);
    }, []);

    return (
        <div className="p-4">
            <div className="space-y-6">
                {clocks.map(clock => (
                    <div key={clock.city} className="flex justify-between items-center border-b border-gray-200 dark:border-gray-800 pb-4">
                        <div>
                            <p className="text-3xl font-semibold">{clock.city}</p>
                            <p className="text-sm text-gray-500 dark:text-gray-400">{clock.offset}</p>
                        </div>
                        <p className="text-5xl font-light tracking-tight">{clock.time}</p>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default WorldClockScreen;
