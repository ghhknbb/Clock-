import React, { useState, useContext, useRef } from 'react';
import { AppContext } from '../App';
import { supabase } from '../supabaseClient';
import CloseIcon from './icons/CloseIcon';

interface AdminPanelModalProps {
    onClose: () => void;
}

const BUCKET_NAME = 'notice_media';

const AdminPanelModal: React.FC<AdminPanelModalProps> = ({ onClose }) => {
    const { adminNotice, updateAdminNotice, adminPin, setAdminPin } = useContext(AppContext);
    
    const [noticeText, setNoticeText] = useState(adminNotice.text);
    const [noticeMediaUrl, setNoticeMediaUrl] = useState<string | null>(adminNotice.media_url);
    const [noticeMediaType, setNoticeMediaType] = useState<'image' | 'video' | null>(adminNotice.media_type);
    const [isUploading, setIsUploading] = useState(false);
    
    const [newPin, setNewPin] = useState('');
    const [confirmPin, setConfirmPin] = useState('');
    const [pinError, setPinError] = useState('');
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setIsUploading(true);
        const fileExt = file.name.split('.').pop();
        const filePath = `notice-${Date.now()}.${fileExt}`;

        try {
            const { error: uploadError } = await supabase.storage
                .from(BUCKET_NAME)
                .upload(filePath, file);

            if (uploadError) {
                console.error("Supabase upload error:", uploadError);
                throw uploadError;
            }

            const { data } = supabase.storage
                .from(BUCKET_NAME)
                .getPublicUrl(filePath);

            if (!data.publicUrl) {
                throw new Error("File uploaded, but could not get public URL. Please check your bucket permissions.");
            }
            
            setNoticeMediaUrl(data.publicUrl);
            if (file.type.startsWith('image/')) {
                setNoticeMediaType('image');
            } else if (file.type.startsWith('video/')) {
                setNoticeMediaType('video');
            } else {
                setNoticeMediaType(null);
            }
        } catch (error: any) {
            alert(`Failed to upload file: ${error.message}`);
            console.error("Full upload error details:", error);
        } finally {
            setIsUploading(false);
        }
    };

    const handleRemoveMedia = () => {
        setNoticeMediaUrl(null);
        setNoticeMediaType(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };
    
    const handleSave = async () => {
        // PIN validation
        if (newPin || confirmPin) {
            if (newPin.length < 4 || newPin.length > 6) {
                setPinError('PIN must be between 4 and 6 digits.');
                return;
            }
            if (newPin !== confirmPin) {
                setPinError('PINs do not match.');
                return;
            }
            setAdminPin(newPin);
        }

        // Clean up old media from storage if it has changed
        const oldUrl = adminNotice.media_url;
        const newUrl = noticeMediaUrl;
        if (oldUrl && oldUrl !== newUrl) {
            try {
                // Robustly find the file path after the bucket name in the URL
                const urlObject = new URL(oldUrl);
                const pathSegments = urlObject.pathname.split('/');
                const bucketIndex = pathSegments.indexOf(BUCKET_NAME);

                if (bucketIndex > -1 && bucketIndex < pathSegments.length - 1) {
                    const oldFilePath = pathSegments.slice(bucketIndex + 1).join('/');
                    console.log("Attempting to delete old media:", oldFilePath);
                    if (oldFilePath) {
                        await supabase.storage.from(BUCKET_NAME).remove([oldFilePath]);
                    }
                } else {
                    console.warn("Could not determine old file path from URL for deletion:", oldUrl);
                }
            } catch (err) {
                console.error("Failed to delete old media, but proceeding with save.", err);
            }
        }
        
        await updateAdminNotice({
            text: noticeText,
            media_url: noticeMediaUrl,
            media_type: noticeMediaType,
            date: new Date().toISOString(),
            views: [], // Clear view history on save
        });

        alert('Admin settings saved!');
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-[70] p-4">
            <div className="relative bg-white dark:bg-gray-900 rounded-lg shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6">
                <button onClick={onClose} className="absolute top-2 right-2 p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700">
                    <CloseIcon className="w-6 h-6" />
                </button>
                <h2 className="text-2xl font-bold mb-4 text-center">Admin Panel</h2>

                <div className="space-y-6">
                    {/* Notice Editor */}
                    <div>
                        <h3 className="text-lg font-semibold mb-2">Edit Notice</h3>
                        <textarea
                            value={noticeText}
                            onChange={(e) => setNoticeText(e.target.value)}
                            rows={5}
                            className="w-full p-2 border rounded-md bg-gray-100 dark:bg-gray-800 border-gray-300 dark:border-gray-600"
                            placeholder="Enter notice text..."
                        />
                         <div className="mt-2">
                             <input
                                type="file"
                                accept="image/*,video/*"
                                ref={fileInputRef}
                                onChange={handleFileUpload}
                                className="hidden"
                                disabled={isUploading}
                            />
                            <button onClick={() => fileInputRef.current?.click()} className="text-sm px-3 py-1 bg-gray-200 dark:bg-gray-700 rounded-md disabled:opacity-50" disabled={isUploading}>
                                {isUploading ? 'Uploading...' : 'Upload Media'}
                            </button>
                            {noticeMediaUrl && (
                                <div className="mt-2 flex items-center">
                                    {noticeMediaType === 'image' && <img src={noticeMediaUrl} alt="Preview" className="w-16 h-16 object-cover rounded-md mr-2"/>}
                                    {noticeMediaType === 'video' && <video src={noticeMediaUrl} controls className="w-24 h-16 bg-black rounded-md mr-2"/>}
                                    <button onClick={handleRemoveMedia} className="text-sm text-red-500">Remove</button>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* PIN Management */}
                    <div>
                        <h3 className="text-lg font-semibold mb-2">{adminPin ? 'Change PIN' : 'Set PIN'}</h3>
                        <p className="text-xs text-gray-500 mb-2">Enter a 4-6 digit PIN. Leave blank to keep the current PIN.</p>
                        <div className="flex space-x-2">
                            <input
                                type="password"
                                placeholder="New PIN"
                                value={newPin}
                                onChange={(e) => {
                                    setPinError('');
                                    setNewPin(e.target.value.replace(/\D/g, '').slice(0, 6));
                                }}
                                maxLength={6}
                                className="w-full p-2 border rounded-md bg-gray-100 dark:bg-gray-800 border-gray-300 dark:border-gray-600"
                            />
                            <input
                                type="password"
                                placeholder="Confirm PIN"
                                value={confirmPin}
                                onChange={(e) => {
                                    setPinError('');
                                    setConfirmPin(e.target.value.replace(/\D/g, '').slice(0, 6));
                                }}
                                maxLength={6}
                                className="w-full p-2 border rounded-md bg-gray-100 dark:bg-gray-800 border-gray-300 dark:border-gray-600"
                            />
                        </div>
                        {pinError && <p className="text-red-500 text-sm mt-1">{pinError}</p>}
                    </div>

                    {/* View History */}
                    <div>
                        <h3 className="text-lg font-semibold mb-2">View History</h3>
                        <div className="max-h-40 overflow-y-auto border rounded-md bg-gray-100 dark:bg-gray-800 border-gray-300 dark:border-gray-600 p-2">
                            {adminNotice.views && adminNotice.views.length > 0 ? (
                                <ul className="space-y-2">
                                    {adminNotice.views.map((view, index) => (
                                        <li key={index} className="text-sm text-gray-700 dark:text-gray-300 flex justify-between items-center">
                                            <span className="font-mono bg-gray-200 dark:bg-gray-700 px-1 rounded text-xs">
                                                User: {view.userId.substring(0, 8)}...
                                            </span>
                                            <span className="text-xs">
                                                {new Date(view.timestamp).toLocaleString()}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <p className="text-sm text-gray-500 text-center py-4">No views yet.</p>
                            )}
                        </div>
                    </div>
                </div>

                <div className="flex justify-end mt-6">
                    <button onClick={handleSave} className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700" disabled={isUploading}>
                        Save Changes
                    </button>
                </div>
            </div>
        </div>
    );
};

export default AdminPanelModal;