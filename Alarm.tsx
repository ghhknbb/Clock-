
import React, { useContext, useState } from 'react';
import { AppContext } from '../App';
import PlusIcon from './icons/PlusIcon';
import { Alarm } from '../types';
import AddEditAlarm from './AddEditAlarm';

const dayMap = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

const AlarmItem: React.FC<{ alarm: Alarm, onToggle: (id: string) => void, onSelect: () => void }> = ({ alarm, onToggle, onSelect }) => {
    const { time, label, repeat, enabled } = alarm;
    const timeParts = time.split(':');
    const displayTime = `${timeParts[0]}:${timeParts[1]}`;

    // Stop propagation to prevent selecting when toggling
    const handleToggleClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        onToggle(alarm.id);
    };

    return (
        <button onClick={onSelect} className={`w-full text-left p-4 flex justify-between items-center border-b border-gray-200 dark:border-gray-800 transition-opacity ${!enabled ? 'opacity-40' : ''}`}>
            <div>
                <p className="text-6xl font-light tracking-tight">{displayTime}</p>
                 <div className="flex items-center space-x-2 mt-1">
                    <p className="text-base text-gray-600 dark:text-gray-300">{label || 'Alarm'}</p>
                    {repeat.length > 0 && <span className="text-gray-400 dark:text-gray-500">&middot;</span>}
                    <div className="flex space-x-1.5">
                         {dayMap.map((day, index) => (
                            <span key={index} className={`text-sm font-medium ${repeat.includes(index) ? 'text-blue-500' : 'text-gray-400 dark:text-gray-500'}`}>{day}</span>
                        ))}
                    </div>
                </div>
            </div>
            <label onClick={handleToggleClick} className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" checked={enabled} onChange={() => { /* Handled by parent label onClick */ }} className="sr-only peer" />
                <div className="w-11 h-6 bg-gray-200 dark:bg-gray-700 rounded-full peer peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
            </label>
        </button>
    );
};


const AlarmScreen: React.FC = () => {
    const { alarms, setAlarms } = useContext(AppContext);
    const [editingAlarm, setEditingAlarm] = useState<Alarm | 'new' | null>(null);

    const toggleAlarm = (id: string) => {
        setAlarms(currentAlarms => 
            currentAlarms.map(alarm => 
                alarm.id === id ? { ...alarm, enabled: !alarm.enabled } : alarm
            )
        );
    };
    
    if (editingAlarm) {
        return <AddEditAlarm
            alarmToEdit={editingAlarm === 'new' ? undefined : editingAlarm}
            onClose={() => setEditingAlarm(null)} 
        />
    }

    return (
        <div className="p-4 relative h-full">
            {alarms.length === 0 ? (
                <div className="text-center text-gray-500 dark:text-gray-400 mt-20">
                    <p>No alarms set.</p>
                </div>
            ) : (
                <div>
                    {alarms.map(alarm => (
                        <AlarmItem 
                            key={alarm.id} 
                            alarm={alarm} 
                            onToggle={toggleAlarm}
                            onSelect={() => setEditingAlarm(alarm)}
                        />
                    ))}
                </div>
            )}
            <button onClick={() => setEditingAlarm('new')} className="absolute bottom-6 right-6 bg-blue-500 hover:bg-blue-600 text-white rounded-full p-4 shadow-lg">
                <PlusIcon className="w-8 h-8" />
            </button>
        </div>
    );
};

export default AlarmScreen;
