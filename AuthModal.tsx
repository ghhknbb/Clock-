
import React, { useState, useContext, useEffect, useRef } from 'react';
import { AppContext } from '../App';
import AdminPanelModal from './AdminPanelModal';
import CloseIcon from './icons/CloseIcon';

interface AuthModalProps {
    onClose: () => void;
}

const AuthModal: React.FC<AuthModalProps> = ({ onClose }) => {
    const { adminPin } = useContext(AppContext);
    const [pin, setPin] = useState('');
    const [error, setError] = useState('');
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [showAdminPanel, setShowAdminPanel] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        inputRef.current?.focus();
    }, []);

    const handleSubmit = () => {
        if (!adminPin) {
            // First time setup
            setIsAuthenticated(true);
            setShowAdminPanel(true);
        } else if (pin === adminPin) {
            setIsAuthenticated(true);
            setShowAdminPanel(true);
        } else {
            setError('Incorrect PIN. Please try again.');
            setPin('');
        }
    };

    const handlePinChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setError('');
        setPin(e.target.value.replace(/\D/g, '').slice(0, 6));
    };

    if (showAdminPanel) {
        return <AdminPanelModal onClose={() => {
            setShowAdminPanel(false);
            onClose();
        }} />;
    }

    return (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-[60] p-4">
            <div className="relative bg-white dark:bg-gray-900 rounded-lg shadow-xl w-full max-w-sm p-6">
                 <button onClick={onClose} className="absolute top-2 right-2 p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700">
                    <CloseIcon className="w-6 h-6" />
                </button>
                <h2 className="text-xl font-bold mb-2 text-center">{adminPin ? 'Enter PIN' : 'Setup Admin Access'}</h2>
                <p className="text-sm text-gray-500 text-center mb-4">
                    {adminPin ? 'Enter your PIN to access the admin panel.' : 'No PIN is set. Click continue to set one.'}
                </p>

                {adminPin && (
                    <input
                        ref={inputRef}
                        type="password"
                        value={pin}
                        onChange={handlePinChange}
                        maxLength={6}
                        className="w-full p-3 text-center text-2xl tracking-[.5em] border rounded-md bg-gray-100 dark:bg-gray-800 border-gray-300 dark:border-gray-600"
                    />
                )}
                
                {error && <p className="text-red-500 text-sm mt-2 text-center">{error}</p>}
                
                <div className="flex justify-center mt-4">
                     <button onClick={handleSubmit} className="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                        Continue
                    </button>
                </div>
            </div>
        </div>
    );
};

export default AuthModal;
