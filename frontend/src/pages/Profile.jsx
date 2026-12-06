import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import AddressList from '../components/AddressList';
import { FcGoogle } from 'react-icons/fc';

const Profile = () => {
    const { currentUser, linkGoogleAccount } = useAuth();
    const [linkStatus, setLinkStatus] = useState('');
    const [linkError, setLinkError] = useState('');
    const [linking, setLinking] = useState(false);

    const displayName = currentUser?.name || currentUser?.fullName || 'User';

    const formatDate = (date) => {
        if (!date) return 'N/A';
        try {
            const d = date.toDate ? date.toDate() : new Date(date);
            return d.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
        } catch {
            return 'Invalid Date';
        }
    };

    const handleLinkGoogle = async () => {
        setLinkError('');
        setLinkStatus('');
        setLinking(true);
        try {
            await linkGoogleAccount();
            setLinkStatus('Google account linked successfully.');
        } catch (err) {
            if (err?.code === 'auth/credential-already-in-use') {
                setLinkError(
                    'This Google email already has a separate Andes web account. Sign in with that Google account once and enter your mobile number to merge them.'
                );
            } else {
                setLinkError(err?.message || 'Could not link Google account.');
            }
        }
        setLinking(false);
    };

    return (
        <div className="animate-fade-in-up md:max-w-2xl">
            <h1 className="text-3xl font-extrabold text-gray-900 mb-8">My Profile</h1>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="bg-gradient-to-r from-brand to-brand-dark p-8 text-white">
                    <div className="flex items-center space-x-6">
                        <div className="h-24 w-24 bg-white rounded-full flex items-center justify-center text-brand text-3xl font-bold shadow-lg">
                            {displayName?.[0]?.toUpperCase() || 'U'}
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold">{displayName}</h2>
                            <p className="text-white/80">{currentUser?.mobile || currentUser?.email || 'No contact set'}</p>
                            <span className="inline-block mt-2 px-3 py-1 bg-brand-dark bg-opacity-50 rounded-full text-xs font-medium tracking-wide">Standard Member</span>
                        </div>
                    </div>
                </div>

                <div className="p-8 space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-500 mb-1">Full Name</label>
                        <div className="p-3 bg-gray-50 rounded-lg text-gray-800 font-medium">
                            {displayName !== 'User' ? displayName : 'Not set'}
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-500 mb-1">Mobile Number</label>
                        <div className="p-3 bg-gray-50 rounded-lg text-gray-800 font-medium flex items-center justify-between">
                            <span>{currentUser?.mobile || 'Not linked'}</span>
                            {currentUser?.hasPhoneProvider && (
                                <span className="text-xs font-semibold text-green-700 bg-green-100 px-2.5 py-0.5 rounded-full">Verified</span>
                            )}
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-500 mb-1">Email Address</label>
                        <div className="p-3 bg-gray-50 rounded-lg text-gray-800 font-medium flex items-center justify-between">
                            <span>{currentUser?.email || 'Not linked'}</span>
                            {currentUser?.hasEmailProvider && (
                                <span className="text-xs font-semibold text-green-700 bg-green-100 px-2.5 py-0.5 rounded-full">Linked</span>
                            )}
                        </div>
                    </div>

                    {currentUser?.needsEmailLink && (
                        <div className="p-4 bg-blue-50 border border-blue-100 rounded-xl space-y-3">
                            <p className="text-sm text-slate-700">
                                Link your Google account so you can also sign in with email and receive order updates.
                            </p>
                            {linkStatus && <p className="text-xs font-medium text-green-700">{linkStatus}</p>}
                            {linkError && <p className="text-xs font-medium text-red-600">{linkError}</p>}
                            <button
                                type="button"
                                onClick={handleLinkGoogle}
                                disabled={linking}
                                className="w-full flex items-center justify-center gap-2 bg-white border border-slate-200 text-slate-800 px-4 py-2.5 rounded-lg font-medium hover:bg-slate-50 transition-colors disabled:opacity-60"
                            >
                                <FcGoogle className="text-lg" />
                                {linking ? 'Linking...' : 'Link Google Email'}
                            </button>
                        </div>
                    )}

                    <div>
                        <label className="block text-sm font-medium text-gray-500 mb-1">Account Created</label>
                        <div className="p-3 bg-gray-50 rounded-lg text-gray-800 font-medium">
                            {formatDate(currentUser?.createdAt)}
                        </div>
                    </div>
                </div>
            </div>

            {/* Address Management Section */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mt-8">
                <div className="p-8">
                    <h2 className="text-xl font-bold text-gray-900 mb-6">Saved Addresses</h2>
                    <AddressList
                        onSelectAddress={() => { }}
                        selectedAddressId={null}
                        onClose={() => { }}
                    />
                </div>
            </div>
        </div>
    );
};

export default Profile;
