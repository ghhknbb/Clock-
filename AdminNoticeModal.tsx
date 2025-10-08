import React, { useContext, useState, useEffect } from 'react';
import { AppContext } from '../App';
import CloseIcon from './icons/CloseIcon';
import AuthModal from './AuthModal';

interface AdminNoticeModalProps {
    onClose: () => void;
}

const AdminNoticeModal: React.FC<AdminNoticeModalProps> = ({ onClose }) => {
    const { adminNotice } = useContext(AppContext);
    const [isAuthVisible, setIsAuthVisible] = useState(false);
    const [mediaError, setMediaError] = useState(false);
    
    const { text, media_url, media_type, date } = adminNotice;
    const formattedDate = date ? new Date(date).toLocaleString() : 'Not set';

    useEffect(() => {
        // Reset media error state if the URL changes
        setMediaError(false);
    }, [media_url]);

    const handleCopyToClipboard = () => {
        if(text) {
            navigator.clipboard.writeText(text);
            alert('Notice copied to clipboard!');
        }
    };
    
    const handleShare = () => {
        if (navigator.share && text) {
            navigator.share({
                title: 'Admin Notice',
                text: text,
            }).catch(error => console.log('Error sharing:', error));
        } else {
            alert('Share feature is not supported on your browser or there is no text to share.');
        }
    };

    return (
        <>
            <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4 transition-opacity duration-300" onClick={onClose}>
                <div 
                    className="relative bg-amber-50 dark:bg-slate-800 text-black dark:text-white rounded-lg shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto p-6 transform transition-transform duration-300 scale-100 border-8 border-stone-800/10 dark:border-stone-300/10 shadow-inner" 
                    onClick={e => e.stopPropagation()}
                    style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'100\' height=\'100\' viewBox=\'0 0 100 100\'%3E%3Cfilter id=\'noise\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.7\' numOctaves=\'3\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23noise)\' opacity=\'0.08\'/%3E%3C/svg%3E")' }}
                >
                    <button onClick={onClose} className="absolute top-2 right-2 p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700">
                        <CloseIcon className="w-6 h-6" />
                    </button>
                    
                    <div className="text-center mb-4">
                        <h2 className="text-2xl font-bold tracking-wider uppercase">Admin Notice</h2>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{formattedDate}</p>
                    </div>

                    {media_url && !mediaError && (
                        <div className="my-4 flex justify-center">
                            {media_type === 'image' ? (
                                <img src={media_url} alt="Notice banner" className="max-w-full max-h-60 rounded-md object-contain" onError={() => setMediaError(true)} />
                            ) : media_type === 'video' ? (
                                <video src={media_url} controls className="max-w-full max-h-60 rounded-md" onError={() => setMediaError(true)} />
                            ) : null}
                        </div>
                    )}
                    {mediaError && (
                        <div className="my-4 p-3 bg-red-500/20 text-red-500 text-sm rounded-md text-center">
                            Could not load media. The file might be missing or bucket permissions are incorrect (the bucket must be public).
                        </div>
                    )}
                    
                    <div className="whitespace-pre-wrap text-left my-6 p-4 bg-white/50 dark:bg-black/20 rounded-md">
                        {text || 'No notice has been set.'}
                    </div>

                    <div className="flex justify-center space-x-2 mt-6">
                        <button onClick={() => setIsAuthVisible(true)} className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">Edit</button>
                        <button onClick={handleCopyToClipboard} className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700">Copy</button>
                        <button onClick={handleShare} className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700">Share</button>
                        <button onClick={onClose} className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700">Close</button>
                    </div>
                </div>
            </div>
            {isAuthVisible && <AuthModal onClose={() => setIsAuthVisible(false)} />}
        </>
    );
};

export default AdminNoticeModal;