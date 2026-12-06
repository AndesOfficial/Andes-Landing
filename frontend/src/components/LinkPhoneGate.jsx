import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import Button from './common/Button';
import Input from './common/Input';

const LinkPhoneGate = () => {
    const {
        currentUser,
        sendLinkPhoneOtp,
        confirmLinkPhoneOtp,
        sendPhoneOtp,
        completeMergeIntoMobile,
        logout
    } = useAuth();

    const [phone, setPhone] = useState('');
    const [otp, setOtp] = useState('');
    const [step, setStep] = useState('enter-phone'); // 'enter-phone' | 'verify-link' | 'confirm-merge'
    const [confirmationResult, setConfirmationResult] = useState(null);
    const [webIdToken, setWebIdToken] = useState('');
    const [formattedPhone, setFormattedPhone] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [info, setInfo] = useState('');

    const handleSendLinkOtp = async (e) => {
        e.preventDefault();
        setError('');
        setInfo('');
        setLoading(true);
        try {
            const res = await sendLinkPhoneOtp(phone, 'recaptcha-link-container');
            setConfirmationResult(res.confirmationResult);
            setFormattedPhone(res.phone);
            setOtp('');
            setStep('verify-link');
            setInfo(`OTP sent to ${res.phone}`);
        } catch (err) {
            setError(err?.message || 'Failed to send OTP. Check the number and try again.');
        }
        setLoading(false);
    };

    const handleConfirmLink = async (e) => {
        e.preventDefault();
        setError('');
        setInfo('');
        if (!otp || otp.trim().length < 6) {
            return setError('Please enter the 6-digit OTP.');
        }
        setLoading(true);
        try {
            const res = await confirmLinkPhoneOtp(confirmationResult, otp);
            if (res.status === 'collision') {
                setWebIdToken(res.webIdToken);
                setOtp('');
                // Automatically send a fresh sign-in OTP to uid_mobile so the user can merge cleanly
                const mergeOtp = await sendPhoneOtp(formattedPhone, 'recaptcha-link-container');
                setConfirmationResult(mergeOtp.confirmationResult);
                setStep('confirm-merge');
                setInfo(
                    `We found your existing Andes mobile account for ${formattedPhone}. Enter the new OTP we just sent to merge your web account into it.`
                );
            }
        } catch (err) {
            setError(err?.message || 'Invalid or expired OTP. Please try again.');
        }
        setLoading(false);
    };

    const handleCompleteMerge = async (e) => {
        e.preventDefault();
        setError('');
        setInfo('');
        if (!otp || otp.trim().length < 6) {
            return setError('Please enter the 6-digit OTP.');
        }
        setLoading(true);
        try {
            await completeMergeIntoMobile(confirmationResult, otp, webIdToken);
        } catch (err) {
            setError(err?.message || 'Could not complete account merge. Please try again.');
        }
        setLoading(false);
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4 py-12">
            <div className="max-w-md w-full bg-white p-8 rounded-2xl shadow-soft border border-slate-100 space-y-6">
                <div className="text-center">
                    <h2 className="text-2xl font-extrabold text-slate-900">
                        {step === 'confirm-merge' ? 'Merge Your Andes Accounts' : 'Verify Your Mobile Number'}
                    </h2>
                    <p className="mt-2 text-sm text-slate-600">
                        {step === 'confirm-merge'
                            ? `Linking ${currentUser?.email || 'your web account'} with your mobile account (${formattedPhone}) so your orders, wallet, and addresses stay in one place.`
                            : 'Add your +91 mobile number once so your web and mobile app orders stay synced.'}
                    </p>
                </div>

                {error && (
                    <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm text-center">
                        {error}
                    </div>
                )}
                {info && (
                    <div className="bg-blue-50 text-blue-700 p-3 rounded-lg text-sm text-center">
                        {info}
                    </div>
                )}

                {step === 'enter-phone' && (
                    <form onSubmit={handleSendLinkOtp} className="space-y-4">
                        <Input
                            label="Mobile Number (+91)"
                            type="tel"
                            placeholder="10-digit mobile number"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                        />
                        <Button type="submit" className="w-full" isLoading={loading} variant="primary">
                            Send OTP
                        </Button>
                    </form>
                )}

                {step === 'verify-link' && (
                    <form onSubmit={handleConfirmLink} className="space-y-4">
                        <Input
                            label={`Enter 6-digit OTP sent to ${formattedPhone}`}
                            type="text"
                            inputMode="numeric"
                            placeholder="123456"
                            value={otp}
                            onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        />
                        <Button type="submit" className="w-full" isLoading={loading} variant="primary">
                            Verify &amp; Continue
                        </Button>
                        <button
                            type="button"
                            onClick={() => {
                                setStep('enter-phone');
                                setError('');
                                setInfo('');
                            }}
                            className="w-full text-sm text-slate-500 hover:text-slate-700"
                        >
                            Change mobile number
                        </button>
                    </form>
                )}

                {step === 'confirm-merge' && (
                    <form onSubmit={handleCompleteMerge} className="space-y-4">
                        <Input
                            label={`Confirmation OTP sent to ${formattedPhone}`}
                            type="text"
                            inputMode="numeric"
                            placeholder="123456"
                            value={otp}
                            onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        />
                        <Button type="submit" className="w-full" isLoading={loading} variant="primary">
                            Merge &amp; Sign In
                        </Button>
                    </form>
                )}

                <div className="pt-4 border-t border-slate-100 text-center">
                    <button
                        type="button"
                        onClick={logout}
                        className="text-xs font-medium text-slate-500 hover:text-slate-700"
                    >
                        Sign out ({currentUser?.email || currentUser?.uid?.slice(0, 8)})
                    </button>
                </div>

                <div id="recaptcha-link-container" />
            </div>
        </div>
    );
};

export default LinkPhoneGate;
