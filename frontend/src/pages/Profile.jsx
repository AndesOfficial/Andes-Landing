import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import { db } from '../firebase';
import AddressList from '../components/AddressList';
import { FcGoogle } from 'react-icons/fc';
import { FaCheckCircle, FaEdit, FaSave, FaTimes } from 'react-icons/fa';

const Profile = () => {
  const { currentUser, linkGoogleAccount, refreshCurrentUser } = useAuth();

  const displayName = currentUser?.name || currentUser?.fullName || '';
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(displayName);
  const [savingName, setSavingName] = useState(false);

  const [linkStatus, setLinkStatus] = useState('');
  const [linkError, setLinkError] = useState('');
  const [linking, setLinking] = useState(false);

  useEffect(() => {
    setNameInput(displayName);
  }, [displayName]);

  const formatDate = (date) => {
    if (!date) return 'N/A';
    try {
      const d = date.toDate ? date.toDate() : new Date(date);
      if (Number.isNaN(d.getTime())) return 'N/A';
      return d.toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
    } catch {
      return 'N/A';
    }
  };

  const handleSaveName = async (e) => {
    e.preventDefault();
    const cleaned = nameInput.trim();
    if (!cleaned || cleaned.length < 2) {
      toast.error('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!currentUser?.uid) return;

    setSavingName(true);
    try {
      // Strictly writes only non-protected profile fields (`name`, `fullName`, `updatedAt`)
      await setDoc(
        doc(db, 'users', currentUser.uid),
        {
          name: cleaned,
          fullName: cleaned,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
      await refreshCurrentUser?.();
      setEditingName(false);
      toast.success('Profile updated!');
    } catch (err) {
      console.error('Failed to update profile name:', err);
      toast.error(err?.message || 'Could not update profile name.');
    } finally {
      setSavingName(false);
    }
  };

  const handleLinkGoogle = async () => {
    setLinkError('');
    setLinkStatus('');
    setLinking(true);
    try {
      const res = await linkGoogleAccount();
      const msg = res?.merged
        ? 'Existing web account merged and Google email linked.'
        : 'Google account linked successfully.';
      setLinkStatus(msg);
      toast.success(msg);
    } catch (err) {
      const msg = err?.message || 'Could not link Google account.';
      setLinkError(msg);
      toast.error(msg);
    } finally {
      setLinking(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <Helmet>
        <title>Profile & Addresses | Andes Laundry</title>
      </Helmet>

      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A]">
          Profile & addresses
        </h1>
        <p className="text-sm text-[#475569] mt-0.5">
          Manage your account details, linked sign-in methods, and Pune pickup addresses.
        </p>
      </div>

      {/* Account Card */}
      <section className="bg-white rounded-2xl border border-[#E2E8F0] shadow-soft overflow-hidden">
        <div className="p-6 border-b border-[#E2E8F0] bg-[#F8FAFC] flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-brand text-white font-display font-bold text-xl flex items-center justify-center shrink-0">
              {(displayName || 'U').charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-[#0F172A]">
                {displayName || 'Andes Customer'}
              </h2>
              <p className="text-sm text-[#475569]">
                {currentUser?.mobile || currentUser?.email || 'Account active'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {currentUser?.subscriptionActive && (
              <span className="text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-1 rounded-full">
                Active Plan
              </span>
            )}
            {currentUser?.isMitwpu && (
              <span className="text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200 px-3 py-1 rounded-full">
                Hostel Resident
              </span>
            )}
          </div>
        </div>

        <div className="p-6 space-y-5">
          {/* Editable Full Name */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-[#475569]">Full name</label>
              {!editingName && (
                <button
                  type="button"
                  onClick={() => {
                    setNameInput(displayName);
                    setEditingName(true);
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand hover:underline"
                >
                  <FaEdit size={11} />
                  <span>Edit name</span>
                </button>
              )}
            </div>

            {editingName ? (
              <form onSubmit={handleSaveName} className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={80}
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder="Enter your full name"
                  className="input-field flex-1"
                  autoFocus
                />
                <div className="flex gap-2">
                  <button
                    type="submit"
                    disabled={savingName}
                    className="btn-primary px-4 py-2.5 text-xs"
                  >
                    <FaSave size={11} />
                    <span>{savingName ? 'Saving...' : 'Save'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingName(false);
                      setNameInput(displayName);
                    }}
                    className="btn-secondary px-3.5 py-2.5 text-xs"
                  >
                    <FaTimes size={11} />
                  </button>
                </div>
              </form>
            ) : (
              <div className="px-4 py-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-sm font-medium text-[#0F172A]">
                {displayName || 'Not set'}
              </div>
            )}
          </div>

          {/* Mobile Number */}
          <div>
            <label className="block text-xs font-semibold text-[#475569] mb-1.5">
              Mobile number
            </label>
            <div className="px-4 py-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-sm font-medium text-[#0F172A] flex items-center justify-between gap-2">
              <span>{currentUser?.mobile || 'Not linked'}</span>
              {currentUser?.hasPhoneProvider && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                  <FaCheckCircle size={10} /> Verified
                </span>
              )}
            </div>
          </div>

          {/* Email */}
          <div>
            <label className="block text-xs font-semibold text-[#475569] mb-1.5">
              Email address
            </label>
            <div className="px-4 py-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-sm font-medium text-[#0F172A] flex items-center justify-between gap-2">
              <span className="truncate">{currentUser?.email || 'Not linked'}</span>
              {currentUser?.hasEmailProvider && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full shrink-0">
                  <FaCheckCircle size={10} /> Linked
                </span>
              )}
            </div>
          </div>

          {/* Unified Auth: Google Account Linking */}
          {currentUser?.needsEmailLink && (
            <div className="p-4 bg-brand-light/60 border border-brand/20 rounded-xl space-y-3">
              <p className="text-xs sm:text-sm text-[#0F172A]">
                Link your Google account so you can also sign in with email and keep your web & mobile history unified.
              </p>
              {linkStatus && <p className="text-xs font-semibold text-emerald-700">{linkStatus}</p>}
              {linkError && <p className="text-xs font-semibold text-red-600">{linkError}</p>}
              <button
                type="button"
                onClick={handleLinkGoogle}
                disabled={linking}
                className="btn-secondary w-full"
              >
                <FcGoogle className="text-lg" />
                <span>{linking ? 'Linking...' : 'Link Google email'}</span>
              </button>
            </div>
          )}

          {/* Member Since */}
          <div>
            <label className="block text-xs font-semibold text-[#475569] mb-1.5">
              Member since
            </label>
            <div className="px-4 py-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-sm font-medium text-[#0F172A]">
              {formatDate(currentUser?.createdAt)}
            </div>
          </div>
        </div>
      </section>

      {/* Saved Addresses Section */}
      <section className="bg-white rounded-2xl border border-[#E2E8F0] shadow-soft p-6">
        <div className="mb-5">
          <h2 className="font-display text-lg font-bold text-[#0F172A]">Saved Pune addresses</h2>
          <p className="text-xs text-[#475569] mt-0.5">
            Synced directly with your Andes mobile app address book.
          </p>
        </div>
        <AddressList selectable={false} />
      </section>
    </div>
  );
};

export default Profile;
