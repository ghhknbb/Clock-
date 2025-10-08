

import React, { useContext, useState } from 'react';
import { AppContext } from '../App';
import About from './About';
import SunIcon from './icons/SunIcon';
import MoonIcon from './icons/MoonIcon';

const SettingsScreen: React.FC = () => {
    const { theme, toggleTheme } = useContext(AppContext);
    const [showAbout, setShowAbout] = useState(false);

    if (showAbout) {
        return <About onBack={() => setShowAbout(false)} />;
    }

    return (
        <div className="p-4">
            <div className="space-y-4">
                <div className="p-4 bg-gray-200 dark:bg-gray-900 rounded-lg">
                    <div className="flex justify-between items-center">
                        <span className="font-medium">Theme</span>
                        <button onClick={toggleTheme} className="p-2 rounded-full bg-gray-300 dark:bg-gray-700">
                            {theme === 'dark' ? <SunIcon className="w-6 h-6 text-yellow-400" /> : <MoonIcon className="w-6 h-6 text-blue-500" />}
                        </button>
                    </div>
                </div>

                <div className="p-4 bg-gray-200 dark:bg-gray-900 rounded-lg cursor-pointer hover:bg-gray-300 dark:hover:bg-gray-800" onClick={() => setShowAbout(true)}>
                    <div className="flex justify-between items-center">
                        <span className="font-medium">About</span>
                        <span className="text-gray-500">{'>'}</span>
                    </div>
                </div>
            </div>
             <p className="text-center text-xs text-gray-400 mt-10">This is a demo app. Alarms will not fire if the app is not open.</p>
        </div>
    );
};

export default SettingsScreen;
