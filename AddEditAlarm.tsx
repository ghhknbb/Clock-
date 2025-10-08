
import React, { useState, useContext } from 'react';
import { AppContext } from '../App';
import { Alarm } from '../types';

interface AddEditAlarmProps {
    onClose: () => void;
    alarmToEdit?: Alarm;
}

const dayMap = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const soundOptions = ['Default', 'Chimes', 'Radar', 'Beacon', 'Circuit', 'Sunrise', 'Ocean Waves', 'Forest'];

const AddEditAlarm: React.FC<AddEditAlarmProps> = ({ onClose, alarmToEdit }) => {
    const { alarms, setAlarms } = useContext(AppContext);

    const [time, setTime] = useState(alarmToEdit?.time || '08:30');
    const [label, setLabel] = useState(alarmToEdit?.label || '');
    const [repeat, setRepeat] = useState<number[]>(alarmToEdit?.repeat || []);
    const [sound, setSound] = useState(alarmToEdit?.sound || 'Default');
    const [snooze, setSnooze] = useState(alarmToEdit?.snooze ?? true);
    const [vibration, setVibration] = useState(alarmToEdit?.vibration ?? true);

    const isEditing = !!alarmToEdit;

    const handleRepeatToggle = (dayIndex: number) => {
        setRepeat(prev => 
            prev.includes(dayIndex) ? prev.filter(d => d !== dayIndex) : [...prev, dayIndex]
        );
    };
    
    const handleSave = () => {
        if (isEditing) {
            const updatedAlarms = alarms.map(a => 
                a.id === alarmToEdit.id ? { ...a, time, label, repeat, sound, snooze, vibration } : a
            );
            setAlarms(updatedAlarms);
        } else {
            const newAlarm: Alarm = {
                id: crypto.randomUUID(),
                time,
                label,
                repeat,
                sound,
                snooze,
                vibration,
                enabled: true,
            };
            setAlarms([...alarms, newAlarm]);
        }
        onClose();
    };

    const handleDelete = () => {
        if (isEditing && window.confirm('Are you sure you want to delete this alarm?')) {
            setAlarms(alarms.filter(a => a.id !== alarmToEdit.id));
            onClose();
        }
    };

    return (
        <div className="p-4 h-full flex flex-col">
            <div className="flex justify-between items-center mb-6">
                <button onClick={onClose} className="text-blue-500">Cancel</button>
                <h1 className="text-xl font-bold">{isEditing ? 'Edit Alarm' : 'Add Alarm'}</h1>
                <button onClick={handleSave} className="text-blue-500 font-bold">Save</button>
            </div>
            
            <div className="flex-grow overflow-y-auto">
                <div className="flex justify-center mb-6">
                    <input 
                        type="time"
                        value={time}
                        onChange={e => setTime(e.target.value)}
                        className="bg-gray-200 dark:bg-gray-800 text-5xl font-mono p-4 rounded-lg border-none focus:ring-2 focus:ring-blue-500"
                    />
                </div>

                <div className="space-y-4">
                    {/* Label */}
                    <div className="p-3 bg-gray-200 dark:bg-gray-900 rounded-lg">
                        <label className="text-gray-500 dark:text-gray-400 text-sm">Label</label>
                        <input
                            type="text"
                            value={label}
                            onChange={e => setLabel(e.target.value)}
                            placeholder="Alarm"
                            className="w-full bg-transparent text-lg border-none focus:ring-0 p-0 mt-1"
                        />
                    </div>

                    {/* Repeat */}
                    <div className="p-3 bg-gray-200 dark:bg-gray-900 rounded-lg">
                        <label className="text-gray-500 dark:text-gray-400 text-sm mb-2 block">Repeat</label>
                        <div className="flex justify-around">
                            {dayMap.map((day, index) => (
                                <button
                                    key={index}
                                    onClick={() => handleRepeatToggle(index)}
                                    className={`w-9 h-9 rounded-full flex items-center justify-center font-bold transition-colors ${
                                        repeat.includes(index)
                                            ? 'bg-blue-500 text-white'
                                            : 'bg-gray-300 dark:bg-gray-700 text-black dark:text-white'
                                    }`}
                                >
                                    {day}
                                </button>
                            ))}
                        </div>
                    </div>
                    
                    {/* Sound */}
                     <div className="p-3 bg-gray-200 dark:bg-gray-900 rounded-lg flex justify-between items-center">
                        <label className="text-lg">Sound</label>
                        <select
                            value={sound}
                            onChange={e => setSound(e.target.value)}
                            className="bg-transparent text-blue-500 border-none focus:ring-0"
                        >
                            {soundOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                        </select>
                    </div>

                    {/* Snooze Toggle */}
                    <div className="p-3 bg-gray-200 dark:bg-gray-900 rounded-lg flex justify-between items-center">
                        <label className="text-lg">Snooze</label>
                         <label className="relative inline-flex items-center cursor-pointer">
                            <input type="checkbox" checked={snooze} onChange={() => setSnooze(!snooze)} className="sr-only peer" />
                            <div className="w-11 h-6 bg-gray-300 dark:bg-gray-700 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                        </label>
                    </div>

                    {/* Vibration Toggle */}
                    <div className="p-3 bg-gray-200 dark:bg-gray-900 rounded-lg flex justify-between items-center">
                        <label className="text-lg">Vibration</label>
                         <label className="relative inline-flex items-center cursor-pointer">
                            <input type="checkbox" checked={vibration} onChange={() => setVibration(!vibration)} className="sr-only peer" />
                            <div className="w-11 h-6 bg-gray-300 dark:bg-gray-700 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                        </label>
                    </div>

                </div>

                {isEditing && (
                    <div className="mt-8">
                        <button 
                            onClick={handleDelete}
                            className="w-full py-3 bg-red-500/20 text-red-500 rounded-lg hover:bg-red-500/30 font-semibold"
                        >
                            Delete Alarm
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AddEditAlarm;