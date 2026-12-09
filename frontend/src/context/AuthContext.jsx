import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { initializeApp, getApps, getApp } from 'firebase/app';
import {
    getAuth,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
    sendPasswordResetEmail,
    GoogleAuthProvider,
    signInWithPopup,
    signInWithCredential,
    RecaptchaVerifier,
    signInWithPhoneNumber,
    linkWithPhoneNumber,
    linkWithPopup
} from 'firebase/auth';
import {
    doc,
    setDoc,
    getDoc,
    collection,
    query,
    where,
    limit,
    getDocs
} from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import { auth, db, functions, firebaseConfig } from '../firebase';
import { Intercom } from '@intercom/messenger-js-sdk';

const AuthContext = createContext();

export const useAuth = () => {
    return useContext(AuthContext);
};

export const isStaffEmail = (email) => {
    const normalized = (email || '').trim().toLowerCase();
    return (
        normalized.endsWith('@andes.co.in') ||
        normalized.endsWith('@riders.andes.co.in') ||
        normalized === 'andesnow1604@gmail.com'
    );
};

export const isSyntheticEmail = (email) => {
    return (email || '').trim().toLowerCase().endsWith('@laundry.app');
};

export const normalizeIndianPhone = (raw) => {
    const digits = String(raw || '').replace(/\D/g, '');
    const tenDigits = digits.length >= 10 ? digits.slice(-10) : digits;
    if (!/^[6-9]\d{9}$/.test(tenDigits)) {
        return null;
    }
    return `+91${tenDigits}`;
};

const clearRecaptcha = () => {
    if (window.__andesRecaptchaVerifier) {
        try {
            window.__andesRecaptchaVerifier.clear();
        } catch {
            // Ignore cleanup errors if DOM node already unmounted
        }
        window.__andesRecaptchaVerifier = null;
    }
};

const getOrCreateRecaptcha = (containerId = 'recaptcha-container') => {
    clearRecaptcha();
    const verifier = new RecaptchaVerifier(auth, containerId, {
        size: 'invisible',
    });
    window.__andesRecaptchaVerifier = verifier;
    return verifier;
};

export const AuthProvider = ({ children }) => {
    const [currentUser, setCurrentUser] = useState(null);
    const [loading, setLoading] = useState(true);

    const hydrateUser = useCallback(async (user) => {
        if (!user || user.isAnonymous) {
            setCurrentUser(null);
            return null;
        }

        const docRef = doc(db, 'users', user.uid);
        let directData = {};
        let directExists = false;
        try {
            const docSnap = await getDoc(docRef);
            if (docSnap.exists()) {
                directExists = true;
                directData = docSnap.data() || {};
            }
        } catch (err) {
            console.error('Failed to load direct user profile:', err);
        }

        // Older mobile profiles use an auto-ID doc with `uid` and/or `mobile` == verified phone.
        // Always check rule-compliant exact-match queries if direct doc is missing or lacks name/email.
        const directName = directData.name || directData.fullName || directData.userName || '';
        const directEmail =
            directData.email && !isSyntheticEmail(directData.email) ? directData.email : '';
        let legacyData = {};

        if (!directExists || !directName || !directEmail) {
            const legacyDocs = [];
            try {
                const byUidSnap = await getDocs(
                    query(collection(db, 'users'), where('uid', '==', user.uid), limit(5))
                );
                byUidSnap.forEach((d) => {
                    if (d.id !== user.uid) legacyDocs.push(d.data() || {});
                });
            } catch (err) {
                console.warn('Legacy uid lookup skipped:', err?.code || err);
            }

            if (user.phoneNumber) {
                try {
                    const byMobileSnap = await getDocs(
                        query(collection(db, 'users'), where('mobile', '==', user.phoneNumber), limit(5))
                    );
                    byMobileSnap.forEach((d) => {
                        if (d.id !== user.uid) legacyDocs.push(d.data() || {});
                    });
                } catch (err) {
                    console.warn('Legacy mobile lookup skipped:', err?.code || err);
                }
            }

            // Pick the richest legacy doc fields (non-empty name/email/createdAt)
            for (const candidate of legacyDocs) {
                if (!legacyData.name && (candidate.name || candidate.fullName || candidate.userName)) {
                    legacyData.name = candidate.name || candidate.fullName || candidate.userName;
                }
                if (!legacyData.email && candidate.email && !isSyntheticEmail(candidate.email)) {
                    legacyData.email = candidate.email;
                }
                if (!legacyData.mobile && (candidate.mobile || candidate.phone)) {
                    legacyData.mobile = candidate.mobile || candidate.phone;
                }
                if (!legacyData.createdAt && (candidate.createdAt || candidate.created_at)) {
                    legacyData.createdAt = candidate.createdAt || candidate.created_at;
                }
                legacyData = { ...candidate, ...legacyData };
            }

            // Self-heal direct users/{uid} doc if legacy doc had missing name/email
            const backfill = {};
            if (!directName && legacyData.name) {
                backfill.name = legacyData.name;
                backfill.fullName = legacyData.name;
            }
            if (!directEmail && legacyData.email) {
                backfill.email = legacyData.email;
            }
            if (Object.keys(backfill).length > 0) {
                setDoc(docRef, { ...backfill, updatedAt: new Date() }, { merge: true }).catch(() => {});
            }
        }

        const docData = { ...legacyData, ...directData };
        const providers = (user.providerData || []).map((p) => p.providerId);
        const googleProvider = (user.providerData || []).find((p) => p.providerId === 'google.com');
        const googleEmail = googleProvider?.email && !isSyntheticEmail(googleProvider.email) ? googleProvider.email : '';
        const authEmail = user.email && !isSyntheticEmail(user.email) ? user.email : '';
        const rawEmail = authEmail || googleEmail || directEmail || legacyData.email || '';
        const cleanEmail = isSyntheticEmail(rawEmail) ? '' : rawEmail;
        const staff = isStaffEmail(cleanEmail);
        const displayName =
            directName ||
            legacyData.name ||
            docData.displayName ||
            googleProvider?.displayName ||
            user.displayName ||
            '';
        const mobile = user.phoneNumber || directData.mobile || legacyData.mobile || docData.phone || '';
        const createdAt =
            legacyData.createdAt ||
            directData.createdAt ||
            docData.created_at ||
            user.metadata?.creationTime ||
            null;

        const hasEmailProvider = Boolean(authEmail || googleEmail);

        const hydrated = {
            ...docData,
            uid: user.uid,
            email: cleanEmail,
            name: displayName,
            fullName: displayName,
            displayName,
            mobile,
            phoneNumber: user.phoneNumber || '',
            createdAt,
            providers,
            hasPhoneProvider: Boolean(user.phoneNumber),
            hasEmailProvider,
            isStaff: staff,
            needsPhoneLink: !user.phoneNumber && !staff,
            needsEmailLink: !hasEmailProvider && !staff,
        };

        setCurrentUser(hydrated);

        // One-time auto-repair for accounts merged before google.com unlinking shipped (guarded so it runs at most once)
        const repairKey = `andes_google_repair_${user.uid}`;
        if (
            hydrated.hasPhoneProvider &&
            Array.isArray(hydrated.mergedFromUids) &&
            hydrated.mergedFromUids.length > 0 &&
            hydrated.googleProviderRepaired !== true &&
            !hydrated.providers.includes('google.com') &&
            !localStorage.getItem(repairKey)
        ) {
            localStorage.setItem(repairKey, '1');
            const repairFn = httpsCallable(functions, 'mergeWebAccountIntoMobile');
            repairFn({ repairMergedGoogle: true }).catch(() => {
                localStorage.removeItem(repairKey);
            });
        }

        return hydrated;
    }, []);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (user) => {
            await hydrateUser(user);
            setLoading(false);
        });

        return () => {
            clearRecaptcha();
            unsubscribe();
        };
    }, [hydrateUser]);

    const refreshCurrentUser = useCallback(async () => {
        if (!auth.currentUser) return null;
        await auth.currentUser.reload();
        return hydrateUser(auth.currentUser);
    }, [hydrateUser]);

    // Save/update unified users/{uid} profile (compatible with both mobile & web)
    const upsertUserProfile = useCallback(async (user, extra = {}) => {
        const docRef = doc(db, 'users', user.uid);
        let existing = {};
        let docExists = false;
        try {
            const existingSnap = await getDoc(docRef);
            docExists = existingSnap.exists();
            if (docExists) existing = existingSnap.data() || {};
        } catch (err) {
            console.warn('Could not read existing user doc before upsert:', err?.code || err);
        }

        const resolvedName =
            extra.name ||
            extra.fullName ||
            existing.name ||
            existing.fullName ||
            user.displayName ||
            '';
        const resolvedEmail =
            extra.email ||
            (user.email && !isSyntheticEmail(user.email) ? user.email : '') ||
            (existing.email && !isSyntheticEmail(existing.email) ? existing.email : '');
        const resolvedMobile =
            extra.mobile || user.phoneNumber || existing.mobile || '';

        const payload = {
            uid: user.uid,
            updatedAt: new Date(),
            ...(resolvedName ? { name: resolvedName, fullName: resolvedName } : {}),
            ...(resolvedEmail ? { email: resolvedEmail } : {}),
            ...(resolvedMobile ? { mobile: resolvedMobile } : {}),
            ...(!docExists ? { createdAt: new Date() } : {}),
            ...(extra.authProvider ? { authProvider: extra.authProvider } : {}),
        };

        // Only write if creating a new doc or explicitly adding fields
        if (!docExists || Object.keys(extra).length > 0) {
            try {
                await setDoc(docRef, payload, { merge: true });
            } catch (err) {
                console.warn('Profile upsert skipped:', err?.code || err);
            }
        }
        return hydrateUser(user);
    }, [hydrateUser]);

    // 1. Primary Phone OTP Sign-In (unified with mobile app)
    const sendPhoneOtp = async (rawPhone, recaptchaContainerId = 'recaptcha-container') => {
        const e164Phone = normalizeIndianPhone(rawPhone);
        if (!e164Phone) {
            throw new Error('Please enter a valid 10-digit Indian mobile number.');
        }
        const verifier = getOrCreateRecaptcha(recaptchaContainerId);
        try {
            const confirmationResult = await signInWithPhoneNumber(auth, e164Phone, verifier);
            return { confirmationResult, phone: e164Phone };
        } catch (error) {
            clearRecaptcha();
            throw error;
        }
    };

    const verifyPhoneOtp = async (confirmationResult, otpCode, profileExtras = {}) => {
        const result = await confirmationResult.confirm(String(otpCode || '').trim());
        clearRecaptcha();
        const user = result.user;
        const hydrated = await upsertUserProfile(user, profileExtras);
        return { user, hydrated };
    };

    const saveCustomerName = async (rawName) => {
        const clean = String(rawName || '').trim();
        if (clean.length < 2) {
            throw new Error('Please enter your full name.');
        }
        if (!auth.currentUser) {
            throw new Error('You must be signed in to update your name.');
        }
        return upsertUserProfile(auth.currentUser, { name: clean, fullName: clean });
    };

    // 2. Link +91 Phone to an existing signed-in Email/Google web account
    const sendLinkPhoneOtp = async (rawPhone, recaptchaContainerId = 'recaptcha-link-container') => {
        if (!auth.currentUser) {
            throw new Error('You must be signed in to link a phone number.');
        }
        const e164Phone = normalizeIndianPhone(rawPhone);
        if (!e164Phone) {
            throw new Error('Please enter a valid 10-digit Indian mobile number.');
        }
        const verifier = getOrCreateRecaptcha(recaptchaContainerId);
        try {
            const confirmationResult = await linkWithPhoneNumber(auth.currentUser, e164Phone, verifier);
            return { confirmationResult, phone: e164Phone };
        } catch (error) {
            clearRecaptcha();
            throw error;
        }
    };

    const confirmLinkPhoneOtp = async (confirmationResult, otpCode) => {
        if (!auth.currentUser) {
            throw new Error('You must be signed in to complete linking.');
        }
        try {
            const result = await confirmationResult.confirm(String(otpCode || '').trim());
            clearRecaptcha();
            await upsertUserProfile(result.user);
            return { status: 'linked', user: result.user };
        } catch (error) {
            clearRecaptcha();
            if (error?.code === 'auth/credential-already-in-use') {
                // Capture a fresh ID token from the current web account before switching to mobile
                const webIdToken = await auth.currentUser.getIdToken(true);
                return { status: 'collision', webIdToken };
            }
            throw error;
        }
    };

    // 3. Complete collision merge: sign into uid_mobile with OTP, then call server-side merge
    const completeMergeIntoMobile = async (confirmationResult, otpCode, webIdToken) => {
        const result = await confirmationResult.confirm(String(otpCode || '').trim());
        clearRecaptcha();
        const mergeFn = httpsCallable(functions, 'mergeWebAccountIntoMobile');
        const mergeRes = await mergeFn({ webIdToken });
        await result.user.reload();
        await hydrateUser(result.user);
        return mergeRes.data;
    };

    // 4. Link Google Email to a signed-in Phone-only account (auto-merges if email already has a web account)
    const linkGoogleAccount = async () => {
        if (!auth.currentUser) {
            throw new Error('You must be signed in to link Google.');
        }
        const provider = new GoogleAuthProvider();
        try {
            const result = await linkWithPopup(auth.currentUser, provider);
            await result.user.reload();
            const googleProvider = (result.user.providerData || []).find((p) => p.providerId === 'google.com');
            const googleEmail = googleProvider?.email || result.user.email || '';
            const googleName = googleProvider?.displayName || result.user.displayName || '';
            await upsertUserProfile(result.user, {
                ...(googleName ? { name: googleName, fullName: googleName } : {}),
                ...(googleEmail ? { email: googleEmail } : {}),
            });
            return { merged: false, user: result.user };
        } catch (err) {
            if (err?.code !== 'auth/credential-already-in-use') {
                throw err;
            }
            // Collision: verify ownership of the existing web account in an isolated helper Auth
            // without signing out the user's primary mobile session, then merge server-side.
            const pendingCred = GoogleAuthProvider.credentialFromError(err);
            const helperApp = getApps().some((a) => a.name === 'andes-merge-helper')
                ? getApp('andes-merge-helper')
                : initializeApp(firebaseConfig, 'andes-merge-helper');
            const helperAuth = getAuth(helperApp);

            let helperRes;
            try {
                helperRes = pendingCred
                    ? await signInWithCredential(helperAuth, pendingCred)
                    : await signInWithPopup(helperAuth, provider);
                const webIdToken = await helperRes.user.getIdToken(true);
                await signOut(helperAuth);

                const mergeFn = httpsCallable(functions, 'mergeWebAccountIntoMobile');
                const mergeRes = await mergeFn({ webIdToken });
                await auth.currentUser.reload();
                await hydrateUser(auth.currentUser);
                return { merged: true, mergeResult: mergeRes.data, user: auth.currentUser };
            } finally {
                await signOut(helperAuth).catch(() => {});
            }
        }
    };

    // 5. Legacy Email/Password Sign Up
    const signup = async (name, email, password) => {
        const result = await createUserWithEmailAndPassword(auth, email, password);
        const user = result.user;
        await upsertUserProfile(user, { name, fullName: name, email });
        return user;
    };

    // 6. Legacy Email/Password Login
    const login = async (email, password) => {
        const result = await signInWithEmailAndPassword(auth, email, password);
        return result;
    };

    // 7. Logout
    const logout = () => {
        clearRecaptcha();
        return signOut(auth).then(() => {
            try {
                Intercom({ app_id: 'p0z99uur' });
            } catch (e) {
                console.error('Intercom reset error', e);
            }
        });
    };

    // 8. Reset Password (verifies account exists + enforces rate limits)
    const resetPassword = async (email) => {
        const cleanEmail = String(email || '').trim().toLowerCase();
        const checkFn = httpsCallable(functions, 'checkPasswordResetEligibility');
        const checkRes = await checkFn({ email: cleanEmail });
        if (!checkRes?.data?.exists) {
            const notFoundErr = new Error(
                checkRes?.data?.message ||
                    'No account exists for this email. Please try again with the email linked to your account.'
            );
            notFoundErr.code = 'auth/user-not-found';
            throw notFoundErr;
        }
        await sendPasswordResetEmail(auth, cleanEmail);
        return checkRes.data;
    };

    // 9. Google Sign In
    const googleSignIn = async () => {
        const provider = new GoogleAuthProvider();
        const result = await signInWithPopup(auth, provider);
        const user = result.user;
        await upsertUserProfile(user, {
            name: user.displayName || '',
            email: user.email || '',
            authProvider: 'google',
        });
        return user;
    };

    const value = {
        currentUser,
        loading,
        refreshCurrentUser,
        saveCustomerName,
        sendPhoneOtp,
        verifyPhoneOtp,
        sendLinkPhoneOtp,
        confirmLinkPhoneOtp,
        completeMergeIntoMobile,
        linkGoogleAccount,
        signup,
        login,
        logout,
        resetPassword,
        googleSignIn,
    };

    return (
        <AuthContext.Provider value={value}>
            {!loading && children}
        </AuthContext.Provider>
    );
};
