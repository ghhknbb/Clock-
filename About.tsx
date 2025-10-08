import React, { useState, useRef, useContext, useCallback } from 'react';
import { AppContext } from '../App';

interface AboutProps {
    onBack: () => void;
}

// --- Secret Trigger Configuration ---
const SECRET_TAP_COUNT = 7; // Number of taps required
const SECRET_TAP_TIMEOUT = 3000; // Time window for taps in milliseconds (3 seconds)
const SECRET_LONG_PRESS_DURATION = 2000; // Duration for long press in milliseconds (2 seconds)
// --- End Configuration ---

const About: React.FC<AboutProps> = ({ onBack }) => {
    const { showAdminNotice } = useContext(AppContext);
    const [tapCount, setTapCount] = useState(0);
    const tapTimeoutRef = useRef<number | null>(null);
    const longPressTimeoutRef = useRef<number | null>(null);

    const triggerSecretFeature = useCallback(() => {
        showAdminNotice();
        // Reset state after triggering
        setTapCount(0);
        if (tapTimeoutRef.current) clearTimeout(tapTimeoutRef.current);
        if (longPressTimeoutRef.current) clearTimeout(longPressTimeoutRef.current);
    }, [showAdminNotice]);

    const handleTitleClick = () => {
        // Clear any existing timeout
        if (tapTimeoutRef.current) {
            clearTimeout(tapTimeoutRef.current);
        }

        const newTapCount = tapCount + 1;
        setTapCount(newTapCount);

        if (newTapCount >= SECRET_TAP_COUNT) {
            triggerSecretFeature();
        } else {
            // Set a new timeout to reset the count
            tapTimeoutRef.current = window.setTimeout(() => {
                setTapCount(0);
            }, SECRET_TAP_TIMEOUT);
        }
    };
    
    const handleMouseDown = () => {
        longPressTimeoutRef.current = window.setTimeout(() => {
            triggerSecretFeature();
        }, SECRET_LONG_PRESS_DURATION);
    };

    const handleMouseUp = () => {
        if (longPressTimeoutRef.current) {
            clearTimeout(longPressTimeoutRef.current);
        }
    };


    return (
        <div className="p-4">
            <button onClick={onBack} className="mb-4 text-blue-500">{'< Back'}</button>
            <div 
                className="text-center select-none"
                onClick={handleTitleClick}
                onMouseDown={handleMouseDown}
                onMouseUp={handleMouseUp}
                onTouchStart={handleMouseDown}
                onTouchEnd={handleMouseUp}
            >
                <h1 className="text-2xl font-bold">Clock</h1>
                <p className="text-gray-400">Version 1.0.0</p>
            </div>
            
            <div className="mt-8 text-center">
                <p>A simple clock app.</p>
                <p className="mt-2 text-sm text-gray-500">Developed by a World-Class AI Engineer.</p>
            </div>
        </div>
    );
};

export default About;