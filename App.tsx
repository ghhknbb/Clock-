
import React, { useState, useEffect, createContext } from 'react';
import { useLocalStorage } from './hooks/useLocalStorage';
import { Alarm, AdminNotice } from './types';
import { supabase } from './supabaseClient';
import AlarmScreen from './components/Alarm';
import WorldClockScreen from './components/WorldClock';
import StopwatchScreen from './components/Stopwatch';
import TimerScreen from './components/Timer';
import SettingsScreen from './components/Settings';
import AlarmIcon from './components/icons/AlarmIcon';
import WorldClockIcon from './components/icons/WorldClockIcon';
import StopwatchIcon from './components/icons/StopwatchIcon';
import TimerIcon from './components/icons/TimerIcon';
import KebabMenuIcon from './components/icons/KebabMenuIcon';
import AdminNoticeModal from './components/AdminNoticeModal';
import SupabaseSetupInfo from './components/SupabaseSetupInfo';

export interface AppContextType {
    alarms: Alarm[];
    setAlarms: React.Dispatch<React.SetStateAction<Alarm[]>>;
    theme: 'light' | 'dark';
    toggleTheme: () => void;
    adminNotice: AdminNotice;
    updateAdminNotice: (notice: Partial<Omit<AdminNotice, 'id'>>) => Promise<void>;
    adminPin: string;
    setAdminPin: React.Dispatch<React.SetStateAction<string>>;
    showAdminNotice: () => void;
}

export const AppContext = createContext<AppContextType>(null!);

const App: React.FC = () => {
    // These states remain in local storage as they are device-specific
    const [alarms, setAlarms] = useLocalStorage<Alarm[]>('alarms', []);
    const [theme, setTheme] = useLocalStorage<'light' | 'dark'>('theme', 'dark');
    const [userId] = useLocalStorage<string>('clock-app-userId', () => crypto.randomUUID());
    const [adminPin, setAdminPin] = useLocalStorage<string>('adminPin', '2007');
    
    // AdminNotice is now managed by Supabase
    const [adminNotice, setAdminNotice] = useState<AdminNotice>({
        id: 1,
        text: 'Connecting to real-time notice...',
        media_url: null,
        media_type: null,
        date: new Date().toISOString(),
        views: [],
    });
    
    const [isAdminNoticeVisible, setIsAdminNoticeVisible] = useState(false);
    const [activeTab, setActiveTab] = useState('alarm');
    const [supabaseError, setSupabaseError] = useState(false);

    // Effect to fetch initial data and subscribe to real-time updates
    useEffect(() => {
        const fetchNotice = async () => {
            const { data, error } = await supabase
              .from('admin_notice')
              .select('*')
              .eq('id', 1)
              .single();

            if (error) {
              // Log a more descriptive error message. The app correctly handles this by showing setup instructions.
              console.error('Error fetching notice:', error.message);
              setSupabaseError(true);
            } else if (data) {
              setAdminNotice(data);
            }
        };
        fetchNotice();

        const channel = supabase.channel('realtime notice')
            .on('postgres_changes', {
              event: 'UPDATE',
              schema: 'public',
              table: 'admin_notice',
              filter: 'id=eq.1'
            }, (payload) => {
              setAdminNotice(payload.new as AdminNotice);
            })
            .subscribe();

          return () => {
            supabase.removeChannel(channel);
          };
    }, []);


    useEffect(() => {
        if (theme === 'dark') {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
    }, [theme]);

    const toggleTheme = () => {
        setTheme(prevTheme => (prevTheme === 'light' ? 'dark' : 'light'));
    };

    const updateAdminNotice = async (noticeUpdate: Partial<Omit<AdminNotice, 'id'>>) => {
        const { error } = await supabase
            .from('admin_notice')
            .update(noticeUpdate)
            .eq('id', 1);

        if (error) {
            console.error("Error updating notice", error.message);
            alert("Failed to save notice. See console for details.");
        }
    };
    
    const showAdminNotice = async () => {
        const newView = { userId, timestamp: new Date().toISOString() };
        const updatedViews = [...(adminNotice.views || []), newView];
        
        // Optimistically update the UI
        setAdminNotice(prev => ({...prev, views: updatedViews}));
        setIsAdminNoticeVisible(true);

        // Update the database
        await updateAdminNotice({ views: updatedViews });
    };
    
    const contextValue = {
        alarms,
        setAlarms,
        theme,
        toggleTheme,
        adminNotice,
        updateAdminNotice,
        adminPin,
        setAdminPin,
        showAdminNotice,
    };
    
    const navItems = [
        { id: 'alarm', label: 'Alarm', icon: AlarmIcon, component: <AlarmScreen /> },
        { id: 'world-clock', label: 'World Clock', icon: WorldClockIcon, component: <WorldClockScreen /> },
        { id: 'stopwatch', label: 'Stopwatch', icon: StopwatchIcon, component: <StopwatchScreen /> },
        { id: 'timer', label: 'Timer', icon: TimerIcon, component: <TimerScreen /> },
    ];
    
    const settingsItem = { id: 'settings', label: 'Settings', component: <SettingsScreen /> };
    const allItems = [...navItems, settingsItem];

    const ActiveComponent = allItems.find(item => item.id === activeTab)?.component;
    const activeLabel = allItems.find(item => item.id === activeTab)?.label || 'Clock';


    if (supabaseError) {
        return <SupabaseSetupInfo />;
    }

    return (
        <AppContext.Provider value={contextValue}>
            <div className="bg-white dark:bg-black text-black dark:text-white h-screen w-screen flex flex-col font-sans">
                <header className="p-4 flex justify-between items-center shrink-0">
                    <h1 className="text-3xl font-bold">{activeLabel}</h1>
                    {activeTab !== 'settings' && (
                        <button 
                            onClick={() => setActiveTab('settings')}
                            className="p-2 rounded-full text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-800"
                            aria-label="Open settings"
                        >
                            <KebabMenuIcon className="w-6 h-6" />
                        </button>
                    )}
                </header>
                <main className="flex-grow overflow-y-auto">
                    {ActiveComponent}
                </main>
                <nav className="flex justify-around items-center p-2 border-t border-gray-200 dark:border-gray-800 bg-gray-100 dark:bg-gray-900">
                    {navItems.map(item => (
                        <button
                            key={item.id}
                            onClick={() => setActiveTab(item.id)}
                            className={`flex flex-col items-center justify-center w-16 h-16 rounded-lg transition-colors ${activeTab === item.id ? 'bg-blue-500/10 dark:bg-blue-500/20 text-blue-500' : 'text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-800'}`}
                        >
                            <item.icon className="w-6 h-6 mb-1" />
                            <span className="text-xs">{item.label}</span>
                        </button>
                    ))}
                </nav>
                {isAdminNoticeVisible && <AdminNoticeModal onClose={() => setIsAdminNoticeVisible(false)} />}
            </div>
        </AppContext.Provider>
    );
};

export default App;