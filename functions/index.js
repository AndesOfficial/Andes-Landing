const { onDocumentCreated, onDocumentUpdated, onDocumentWritten } = require("firebase-functions/v2/firestore");
const { initializeApp } = require("firebase-admin/app");
const { getAuth } = require("firebase-admin/auth");
const { getFirestore, FieldValue } = require("firebase-admin/firestore"); // <-- ADDED for Custom Actions

const { defineSecret } = require("firebase-functions/params");
const { onCall, onRequest, HttpsError } = require("firebase-functions/v2/https"); // <-- ADDED onRequest
const jwt = require("jsonwebtoken");

initializeApp();

// Define all secret parameters

const whatsappAccessToken = defineSecret("WHATSAPP_ACCESS_TOKEN");
const whatsappPhoneId = defineSecret("WHATSAPP_PHONE_ID");
const whatsappBusinessAccountId = defineSecret("WHATSAPP_BUSINESS_ACCOUNT_ID");
const intercomSecretKey = defineSecret("INTERCOM_SECRET_KEY");

// ==========================================
// 2. WHATSAPP ORDER CONFIRMATION FUNCTION
// ==========================================
exports.sendOrderConfirmationWhatsApp = onDocumentCreated(
    {
        document: "orders/{orderId}",
        secrets: [whatsappAccessToken, whatsappPhoneId],
        region: "us-central1",
    },
    async (event) => {
        const snapshot = event.data;
        if (!snapshot) return;

        const orderData = snapshot.data();
        const orderId = orderData.orderId || event.params.orderId;

        const customerName = orderData.userName || "Customer";
        let phoneNumber = orderData.userPhone || orderData.userMobile;

        if (!phoneNumber) return;

        phoneNumber = String(phoneNumber).replace(/\D/g, "");

        if (phoneNumber.length === 10) {
            phoneNumber = "91" + phoneNumber;
        } else if (phoneNumber.length !== 12 || !phoneNumber.startsWith("91")) {
            return;
        }

        const token = whatsappAccessToken.value();
        const phoneId = whatsappPhoneId.value();

        // Extract Pickup Date and Slot
        const createdAt = orderData.createdAt ? orderData.createdAt.toDate() : new Date();
        const pickupDate = createdAt.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
        const pickupSlot = orderData.deliverySlot || "6:00 PM - 9:00 PM"; // Default fallback

        const META_API_VERSION = "v19.0";
        const url = `https://graph.facebook.com/${META_API_VERSION}/${phoneId}/messages`;

        const payload = {
            messaging_product: "whatsapp",
            to: phoneNumber,
            type: "template",
            template: {
                name: "order_placed",
                language: { code: "en" },
                components: [
                    {
                        type: "body",
                        parameters: [
                            { type: "text", text: customerName },
                            { type: "text", text: pickupDate },
                        ],
                    },
                ],
            },
        };

        console.log(`Sending WhatsApp to ${phoneNumber} using PhoneID ${phoneId} and Version ${META_API_VERSION}`);

        try {
            const response = await fetch(url, {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(payload),
            });

            const result = await response.json();
            console.log("WhatsApp API Response:", JSON.stringify(result));

            if (!response.ok) {
                await snapshot.ref.update({
                    whatsappConfirmationSent: false,
                    whatsappError: JSON.stringify(result),
                });
            } else {
                await snapshot.ref.update({ whatsappConfirmationSent: true });
            }
        } catch (error) {
            await snapshot.ref.update({
                whatsappConfirmationSent: false,
                whatsappError: error.message,
            });
        }
    },
);

// ==========================================
// 3. INTERCOM IDENTITY VERIFICATION
// ==========================================
exports.generateIntercomHash = onCall(
    { secrets: [intercomSecretKey] },
    (request) => {
        if (!request.auth || !request.auth.uid) {
            throw new HttpsError("unauthenticated", "The function must be called while authenticated.");
        }

        const uid = request.auth.uid;
        const secret = intercomSecretKey.value();

        if (!secret) {
            throw new HttpsError("internal", "Server misconfiguration.");
        }

        const payload = {
            user_id: uid,
            email: request.auth.token ? request.auth.token.email : "",
        };
        const token = jwt.sign(payload, secret, { expiresIn: '1h' });

        return { intercom_user_jwt: token };
    }
);

// ==========================================
// 3.5 SEND CUSTOM WHATSAPP MESSAGE (ON CALL)
// ==========================================
exports.sendWhatsAppMessage = onCall(
    { secrets: [whatsappAccessToken, whatsappPhoneId] },
    async (request) => {
        // Auth check (Admin only recommended)
        if (!request.auth) {
            throw new HttpsError("unauthenticated", "The function must be called while authenticated.");
        }

        const { to, type, body, templateName, languageCode, parameters } = request.data;

        if (!to || !type) {
            throw new HttpsError("invalid-argument", "Missing recipient (to) or message type.");
        }

        const phoneId = whatsappPhoneId.value();
        const token = whatsappAccessToken.value();
        const META_API_VERSION = "v19.0";
        const url = `https://graph.facebook.com/${META_API_VERSION}/${phoneId}/messages`;

        let payload = {
            messaging_product: "whatsapp",
            to: to.replace(/\D/g, ""), // Sanitize number
        };

        if (type === "template") {
            if (!templateName) {
                throw new HttpsError("invalid-argument", "Missing templateName for template message.");
            }
            payload.type = "template";
            payload.template = {
                name: templateName,
                language: { code: languageCode || "en" },
                components: parameters ? [{
                    type: "body",
                    parameters: parameters.map(p => ({ type: "text", text: String(p) }))
                }] : []
            };
        } else {
            // Default to text message (Custom)
            if (!body) {
                throw new HttpsError("invalid-argument", "Missing body for text message.");
            }
            payload.type = "text";
            payload.text = { body: body };
        }

        try {
            const response = await fetch(url, {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(payload),
            });

            const result = await response.json();

            if (!response.ok) {
                console.error("WhatsApp API Error:", result);
                return { success: false, error: result };
            }

            return { success: true, messageId: result.messages?.[0]?.id };
        } catch (error) {
            console.error("WhatsApp Function Error:", error);
            throw new HttpsError("internal", error.message);
        }
    }
);

// ==========================================
// 4. INTERCOM CUSTOM ACTION: SCHEDULE ORDER
// ==========================================
exports.scheduleAndesOrder = onRequest(
    { region: "us-central1" }, // Optional: keeps it in the same region
    async (req, res) => {
        // Intercom Custom Actions send POST requests
        if (req.method !== "POST") {
            res.status(405).send({ error: "Method Not Allowed" });
            return;
        }

        try {
            const { email, phone, pickup_date, pickup_time, address, service_type } = req.body
            // 1. Check if all required fields are present
            if (!email || !pickup_date || !pickup_time || !address) {
                res.status(400).send({
                    error: "Missing details.",
                    message: "Please provide email, pickup date, pickup time, and address."
                });
                return;
            }

            // 2. Validate Pune Address
            const addressLower = address.toLowerCase();
            // Checks for the word "pune" or PIN codes starting with 411
            const isPune = addressLower.includes("pune") || addressLower.match(/\b411\d{3}\b/);

            if (!isPune) {
                res.status(400).send({
                    error: "Out of service area.",
                    message: "We currently only offer laundry services within Pune, Maharashtra. We cannot schedule an order for this location."
                });
                return;
            }

            // 3. Save the order to Firestore
            const db = getFirestore();
            const orderRef = db.collection("orders").doc();
            const timestamp = FieldValue.serverTimestamp();

            await orderRef.set({
                orderId: orderRef.id,
                customerEmail: email,
                userName: email ? email.split('@')[0] : "Customer",
                userPhone: phone,
                pickupDate: pickup_date,
                pickupTime: pickup_time,
                address: address,
                serviceType: service_type || "Standard Laundry",
                status: "Scheduled",
                createdAt: timestamp,
                source: "Fin AI Assistant"
            });

            // 4. Save to cartdetails for the Rider App
            const serviceKey = `${service_type || "Standard Laundry"}_regular`;
            const cartDetailsData = {
                address: address,
                convenienceFee: 0,
                createdAt: timestamp,
                deliveryCharge: 0,
                dropTime: "Not specified",
                freeDeliveryApplied: false,
                hasFreeCadbury: false,
                location: {
                    accuracyMeters: null,
                    address: address,
                    isManual: true,
                    latitude: 0.0,
                    longitude: 0.0,
                    pincode: "",
                    selectionSource: "fin_ai",
                    timestamp: new Date().toISOString(),
                    userEnteredAddress: address
                },
                orderNumber: Math.floor(100000 + Math.random() * 900000),
                orderTimestamp: Date.now(),
                originalTotalCost: 0,
                otherCharges: 0,
                paperBag: false,
                paymentData: {
                    convenienceFee: 0,
                    originalAmount: 0,
                    totalWithFee: 0
                },
                paymentId: null,
                paymentMethod: "cod",
                paymentStatus: "pending",
                pickupTime: pickup_time,
                serviceUnits: { [serviceKey]: "regular" },
                services: { [serviceKey]: 1 },
                status: "Pending",
                totalCost: 0,
                totalItems: 1,
                ultraFastDelivery: false,
                updatedAt: timestamp,
                userId: "fin_ai_assistant",
                userMobile: phone || "",
                userName: email ? email.split('@')[0] : "Customer",
                walletAmountUsed: 0
            };

            await db.collection("cartdetails").doc(orderRef.id).set(cartDetailsData);

            // 5. Send success response back to Intercom
            res.status(200).send({
                success: true,
                message: `Order successfully scheduled for ${pickup_date} at ${pickup_time} in Pune.`,
                order_id: orderRef.id
            });

        } catch (error) {
            console.error("Error scheduling order:", error);
            res.status(500).send({ error: "Internal Server Error" });
        }
    }
);

// ==========================================
// 5. ORDER STATUS UPDATES WHATSAPP MESSAGES
// ==========================================
exports.notifyWhatsAppOrderStatus = onDocumentWritten(
    {
        document: "cartdetails/{orderId}",
        secrets: [whatsappAccessToken, whatsappPhoneId],
        region: "us-central1",
    },
    async (event) => {
        const beforeData = event.data.before.data();
        const afterData = event.data.after.data();

        if (!beforeData || !afterData) return;

        const beforeStatus = (beforeData.status || "").toLowerCase();
        const afterStatus = (afterData.status || "").toLowerCase();

        // Only proceed if status actually changed
        if (beforeStatus === afterStatus) return;

        const orderId = event.params.orderId;
        const customerName = afterData.userName || "Customer";
        let phoneNumber = afterData.userMobile || afterData.userPhone || "";

        if (!phoneNumber) return;

        phoneNumber = String(phoneNumber).replace(/\D/g, "");
        if (phoneNumber.length === 10) {
            phoneNumber = "91" + phoneNumber;
        } else if (phoneNumber.length !== 12 || !phoneNumber.startsWith("91")) {
            return;
        }

        const token = whatsappAccessToken.value();
        const phoneId = whatsappPhoneId.value();
        const META_API_VERSION = "v19.0";
        const url = `https://graph.facebook.com/${META_API_VERSION}/${phoneId}/messages`;

        let templateName = "";
        let parameters = [];

        // Check for specific status transitions
        if (["on the way", "partner"].some(kw => afterStatus.includes(kw)) && !["on the way", "partner"].some(kw => beforeStatus.includes(kw))) {
            templateName = "pickup_partner_on_way_v1";
            parameters = [{ type: "text", text: customerName }];
        } 
        else if (["picked up", "pickup completed", "reached laundry facility"].some(kw => afterStatus.includes(kw)) && !["picked up", "pickup completed", "reached laundry facility"].some(kw => beforeStatus.includes(kw))) {
            templateName = "pickup_completed_v1";
            
            // Try to fetch order data for more details (like weight if exists)
            const db = getFirestore();
            let totalWeight = "N/A";
            let deliveryDate = afterData.dropTime || "within 48 hours";
            
            try {
                const orderDoc = await db.collection("orders").doc(orderId).get();
                if (orderDoc.exists) {
                    const oData = orderDoc.data();
                    if (oData.totalWeight) totalWeight = String(oData.totalWeight);
                    if (oData.deliverySlot) deliveryDate = String(oData.deliverySlot);
                    if (oData.deliveryDate) deliveryDate = String(oData.deliveryDate);
                }
            } catch (e) {
                console.warn("Failed to fetch order doc for additional details:", e);
            }

            const totalItems = String(afterData.totalItems || "0");
            const estimatedTotal = String(afterData.totalCost || "0");
            
            // Build services breakdown
            let breakdown = "Standard Laundry Service";
            if (afterData.services && Object.keys(afterData.services).length > 0) {
                breakdown = Object.entries(afterData.services)
                    .map(([serviceName, count]) => `- ${serviceName.replace("_regular", "")}: ${count}`)
                    .join("\n");
            }

            parameters = [
                { type: "text", text: customerName },
                { type: "text", text: totalWeight },
                { type: "text", text: totalItems },
                { type: "text", text: breakdown },
                { type: "text", text: estimatedTotal },
                { type: "text", text: deliveryDate }
            ];
        } 
        else if (["out for delivery"].some(kw => afterStatus.includes(kw)) && !["out for delivery"].some(kw => beforeStatus.includes(kw))) {
            templateName = "out_for_delivery";
            
            const db = getFirestore();
            let deliveryDate = afterData.dropTime || "today";
            try {
                const orderDoc = await db.collection("orders").doc(orderId).get();
                if (orderDoc.exists && orderDoc.data().deliverySlot) {
                    deliveryDate = orderDoc.data().deliverySlot;
                }
            } catch (e) {}

            parameters = [
                { type: "text", text: customerName },
                { type: "text", text: deliveryDate }
            ];
        } 
        else if (["deliver", "completed"].some(kw => afterStatus.includes(kw)) && !["deliver", "completed"].some(kw => beforeStatus.includes(kw))) {
            templateName = "order_delivered";
            parameters = [{ type: "text", text: customerName }];
        }

        // If no matching template for the status change, do nothing
        if (!templateName) return;

        const payload = {
            messaging_product: "whatsapp",
            to: phoneNumber,
            type: "template",
            template: {
                name: templateName,
                language: { code: "en" },
                components: [
                    {
                        type: "body",
                        parameters: parameters,
                    },
                ],
            },
        };

        console.log(`Sending WhatsApp Template '${templateName}' to ${phoneNumber} for status update to '${afterStatus}'`);

        try {
            const response = await fetch(url, {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(payload),
            });

            const result = await response.json();
            
            // Log outcome to the cartdetails document
            if (!response.ok) {
                console.error("WhatsApp API Error:", JSON.stringify(result));
                await event.data.after.ref.update({
                    whatsappStatusError: JSON.stringify(result),
                    whatsappStatusSent: false
                });
            } else {
                console.log("WhatsApp Status message sent successfully.");
                await event.data.after.ref.update({ whatsappStatusSent: true });
            }
        } catch (error) {
            console.error("WhatsApp Function Exception:", error);
            await event.data.after.ref.update({
                whatsappStatusError: error.message,
                whatsappStatusSent: false
            });
        }
    }
);

// ==========================================
// 6. PROCESS HOSTEL WHATSAPP QUEUE
// ==========================================
exports.processHostelWhatsAppQueue = onDocumentCreated(
    {
        document: "hostel_messages/{messageId}",
        secrets: [whatsappAccessToken, whatsappPhoneId],
        region: "us-central1",
    },
    async (event) => {
        const snapshot = event.data;
        if (!snapshot) return;

        const data = snapshot.data();
        const { to, type, templateName, parameters } = data;

        if (!to || !type) {
            await snapshot.ref.update({ status: "failed", error: "Missing recipient (to) or type" });
            return;
        }

        const phoneId = whatsappPhoneId.value();
        const token = whatsappAccessToken.value();
        const META_API_VERSION = "v19.0";
        const url = `https://graph.facebook.com/${META_API_VERSION}/${phoneId}/messages`;

        let payload = {
            messaging_product: "whatsapp",
            to: to.replace(/\D/g, ""), // Sanitize number
        };

        if (type === "template") {
            if (!templateName) {
                await snapshot.ref.update({ status: "failed", error: "Missing templateName for template message" });
                return;
            }
            payload.type = "template";
            payload.template = {
                name: templateName,
                language: { code: "en" },
                components: parameters ? [{
                    type: "body",
                    parameters: parameters.map(p => ({ type: "text", text: String(p) }))
                }] : []
            };
        } else {
            // Text message (fallback)
            if (!data.body) {
                await snapshot.ref.update({ status: "failed", error: "Missing body for text message" });
                return;
            }
            payload.type = "text";
            payload.text = { body: data.body };
        }

        console.log(`Processing WhatsApp Queue for message ${event.params.messageId} to ${to}`);

        try {
            const response = await fetch(url, {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(payload),
            });

            const result = await response.json();

            if (!response.ok) {
                console.error("WhatsApp Queue API Error:", result);
                await snapshot.ref.update({
                    status: "failed",
                    error: result,
                    updatedAt: FieldValue.serverTimestamp()
                });
            } else {
                console.log("WhatsApp Queue message sent successfully.");
                await snapshot.ref.update({
                    status: "sent",
                    messageId: result.messages?.[0]?.id,
                    updatedAt: FieldValue.serverTimestamp()
                });
            }
        } catch (error) {
            console.error("WhatsApp Queue Exception:", error);
            await snapshot.ref.update({
                status: "failed",
                error: error.message,
                updatedAt: FieldValue.serverTimestamp()
            });
        }
    }
);

// ==========================================
// 7. MERGE LEGACY WEB ACCOUNT INTO MOBILE ACCOUNT
// ==========================================
const isProtectedStaffOrSynthetic = (email) => {
    const normalized = String(email || "").trim().toLowerCase();
    return (
        normalized.endsWith("@andes.co.in") ||
        normalized.endsWith("@riders.andes.co.in") ||
        normalized === "andesnow1604@gmail.com" ||
        normalized.endsWith("@laundry.app")
    );
};

exports.mergeWebAccountIntoMobile = onCall(
    { region: "us-central1", maxInstances: 5, memory: "256MiB", timeoutSeconds: 30 },
    async (request) => {
        if (!request.auth || !request.auth.uid) {
            throw new HttpsError("unauthenticated", "Sign in to your mobile account first.");
        }

        const { webIdToken, repairMergedGoogle } = request.data || {};
        const adminAuth = getAuth();
        const db = getFirestore();
        const mobileUid = request.auth.uid;

        // One-time repair path for accounts merged before google.com unlinking was added
        if (repairMergedGoogle === true) {
            const mobileUser = await adminAuth.getUser(mobileUid);
            const mobileHasGoogle = mobileUser.providerData.some((p) => p.providerId === "google.com");
            if (mobileHasGoogle) {
                return { success: true, repaired: false, alreadyLinked: true };
            }
            const mobileDocSnap = await db.collection("users").doc(mobileUid).get();
            const mergedFromUids = mobileDocSnap.exists ? (mobileDocSnap.data()?.mergedFromUids || []) : [];
            let repaired = false;
            for (const archivedUid of mergedFromUids) {
                try {
                    const archivedUser = await adminAuth.getUser(archivedUid);
                    const gProv = archivedUser.providerData.find((p) => p.providerId === "google.com");
                    if (archivedUser.disabled && gProv) {
                        await adminAuth.updateUser(archivedUid, {
                            providersToUnlink: ["google.com"],
                        });
                        await adminAuth.updateUser(mobileUid, {
                            providerToLink: {
                                uid: gProv.uid,
                                email: gProv.email || mobileUser.email,
                                displayName: gProv.displayName || mobileUser.displayName,
                                photoURL: gProv.photoURL || undefined,
                                providerId: "google.com",
                            },
                        });
                        repaired = true;
                        break;
                    }
                } catch (err) {
                    console.warn("repairMergedGoogle skipped uid:", archivedUid, err?.message);
                }
            }
            await db.collection("users").doc(mobileUid).set(
                { googleProviderRepaired: true, updatedAt: FieldValue.serverTimestamp() },
                { merge: true }
            );
            return { success: true, repaired };
        }

        if (!webIdToken || typeof webIdToken !== "string") {
            throw new HttpsError("invalid-argument", "Missing web account verification token.");
        }

        let decodedWeb;
        try {
            decodedWeb = await adminAuth.verifyIdToken(webIdToken, true);
        } catch (err) {
            throw new HttpsError("unauthenticated", "Web account session expired. Please sign in and retry.");
        }

        const webUid = decodedWeb.uid;
        if (webUid === mobileUid) {
            return { success: true, alreadyUnified: true, mobileUid };
        }

        const [mobileUser, webUser] = await Promise.all([
            adminAuth.getUser(mobileUid),
            adminAuth.getUser(webUid),
        ]);

        if (!mobileUser.phoneNumber) {
            throw new HttpsError("failed-precondition", "Target account must have a verified phone number.");
        }
        if (isProtectedStaffOrSynthetic(webUser.email)) {
            throw new HttpsError("permission-denied", "Staff, partner, and synthetic accounts cannot be auto-merged.");
        }
        if (webUser.phoneNumber && webUser.phoneNumber !== mobileUser.phoneNumber) {
            throw new HttpsError("failed-precondition", "Web account is already linked to a different phone number.");
        }

        // 1. Reassign orders and cartdetails in batches
        const reassignCollection = async (collectionName) => {
            const snap = await db.collection(collectionName).where("userId", "==", webUid).get();
            if (snap.empty) return 0;

            let moved = 0;
            const docs = snap.docs;
            for (let i = 0; i < docs.length; i += 400) {
                const batch = db.batch();
                for (const d of docs.slice(i, i + 400)) {
                    batch.update(d.ref, {
                        userId: mobileUid,
                        mergedFromUid: webUid,
                        updatedAt: FieldValue.serverTimestamp(),
                    });
                    moved++;
                }
                await batch.commit();
            }
            return moved;
        };

        const [movedOrders, movedCartDetails] = await Promise.all([
            reassignCollection("orders"),
            reassignCollection("cartdetails"),
        ]);

        // 2. Copy saved addresses subcollection if present
        let movedAddresses = 0;
        const webAddrSnap = await db.collection("users").doc(webUid).collection("addresses").get();
        if (!webAddrSnap.empty) {
            const batch = db.batch();
            for (const addrDoc of webAddrSnap.docs) {
                const targetRef = db.collection("users").doc(mobileUid).collection("addresses").doc(addrDoc.id);
                batch.set(targetRef, {
                    ...addrDoc.data(),
                    mergedFromUid: webUid,
                }, { merge: true });
                movedAddresses++;
            }
            await batch.commit();
        }

        // 3. Atomically merge wallet balance if web wallet has funds
        let mergedWalletAmount = 0;
        const webWalletRef = db.collection("wallets").doc(webUid);
        const mobileWalletRef = db.collection("wallets").doc(mobileUid);
        await db.runTransaction(async (tx) => {
            const [webWalletSnap, mobileWalletSnap] = await Promise.all([
                tx.get(webWalletRef),
                tx.get(mobileWalletRef),
            ]);
            if (!webWalletSnap.exists) return;

            const webBalance = Number(webWalletSnap.data()?.balance || 0);
            if (webBalance <= 0) return;

            const mobileBalance = mobileWalletSnap.exists
                ? Number(mobileWalletSnap.data()?.balance || 0)
                : 0;

            mergedWalletAmount = webBalance;
            tx.set(mobileWalletRef, {
                balance: mobileBalance + webBalance,
                updatedAt: FieldValue.serverTimestamp(),
            }, { merge: true });

            tx.set(mobileWalletRef.collection("transactions").doc(), {
                type: "account_merge_credit",
                amount: webBalance,
                fromUid: webUid,
                createdAt: FieldValue.serverTimestamp(),
            });

            tx.update(webWalletRef, {
                balance: 0,
                mergedInto: mobileUid,
                mergedAt: FieldValue.serverTimestamp(),
            });
        });

        // 4. Merge missing profile fields into users/{mobileUid} and archive users/{webUid}
        const webUserRef = db.collection("users").doc(webUid);
        const mobileUserRef = db.collection("users").doc(mobileUid);
        const [webDocSnap, mobileDocSnap] = await Promise.all([
            webUserRef.get(),
            mobileUserRef.get(),
        ]);
        const webDoc = webDocSnap.exists ? webDocSnap.data() : {};
        const mobileDoc = mobileDocSnap.exists ? mobileDocSnap.data() : {};

        const mergedName =
            mobileDoc.name ||
            mobileDoc.fullName ||
            webDoc.name ||
            webDoc.fullName ||
            webUser.displayName ||
            "";
        const mergedEmail =
            (mobileDoc.email && !isProtectedStaffOrSynthetic(mobileDoc.email) ? mobileDoc.email : "") ||
            webUser.email ||
            webDoc.email ||
            "";

        await mobileUserRef.set({
            uid: mobileUid,
            name: mergedName,
            fullName: mergedName,
            mobile: mobileUser.phoneNumber,
            email: mergedEmail,
            role: mobileDoc.role || "user",
            mergedFromUids: FieldValue.arrayUnion(webUid),
            updatedAt: FieldValue.serverTimestamp(),
        }, { merge: true });

        await webUserRef.set({
            mergedInto: mobileUid,
            mergedAt: FieldValue.serverTimestamp(),
        }, { merge: true });

        // 5. Free email & Google provider on legacy web Auth account, disable it, and attach to mobile Auth account
        const webGoogleProvider = (webUser.providerData || []).find((p) => p.providerId === "google.com");
        const mobileHasGoogle = (mobileUser.providerData || []).some((p) => p.providerId === "google.com");

        const webDisableUpdate = {
            disabled: true,
            ...(webGoogleProvider ? { providersToUnlink: ["google.com"] } : {}),
            ...(webUser.email
                ? {
                    email: `merged+${webUid}@archived.andes.local`,
                    emailVerified: false,
                }
                : {}),
        };
        await adminAuth.updateUser(webUid, webDisableUpdate);

        const mobileAuthUpdate = {};
        if (webUser.email && (!mobileUser.email || isProtectedStaffOrSynthetic(mobileUser.email))) {
            mobileAuthUpdate.email = webUser.email;
            mobileAuthUpdate.emailVerified = Boolean(webUser.emailVerified);
        }
        if (mergedName && !mobileUser.displayName) {
            mobileAuthUpdate.displayName = mergedName;
        }
        if (webGoogleProvider && !mobileHasGoogle) {
            mobileAuthUpdate.providerToLink = {
                uid: webGoogleProvider.uid,
                email: webGoogleProvider.email || webUser.email,
                displayName: webGoogleProvider.displayName || mergedName || undefined,
                photoURL: webGoogleProvider.photoURL || undefined,
                providerId: "google.com",
            };
        }
        if (Object.keys(mobileAuthUpdate).length > 0) {
            await adminAuth.updateUser(mobileUid, mobileAuthUpdate);
        }

        return {
            success: true,
            mobileUid,
            mergedFromUid: webUid,
            movedOrders,
            movedCartDetails,
            movedAddresses,
            mergedWalletAmount,
        };
    }
);

// ==========================================
// 8. PASSWORD RESET EXISTENCE CHECK + RATE LIMIT
// ==========================================
exports.checkPasswordResetEligibility = onCall(
    { region: "us-central1", maxInstances: 5, memory: "256MiB", timeoutSeconds: 15 },
    async (request) => {
        const rawEmail = request.data?.email;
        const normalizedEmail = String(rawEmail || "").trim().toLowerCase();

        if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
            throw new HttpsError("invalid-argument", "Please enter a valid email address.");
        }

        if (normalizedEmail.endsWith("@laundry.app") || normalizedEmail.endsWith("@archived.andes.local")) {
            return {
                exists: false,
                message: "No account exists for this email. Please try again with the email linked to your account.",
            };
        }

        const db = getFirestore();
        const adminAuth = getAuth();
        const nowMs = Date.now();
        const COOLDOWN_MS = 60 * 1000;
        const WINDOW_MS = 60 * 60 * 1000;
        const MAX_PER_EMAIL_HOUR = 3;
        const MAX_PER_IP_HOUR = 10;

        const emailKey = Buffer.from(normalizedEmail).toString("base64url").slice(0, 120);
        const rawIp =
            request.rawRequest?.headers?.["x-forwarded-for"]?.split(",")[0]?.trim() ||
            request.rawRequest?.ip ||
            "unknown";
        const ipKey = Buffer.from(String(rawIp)).toString("base64url").slice(0, 80);

        const emailRateRef = db.collection("password_reset_rate_limits").doc(`email_${emailKey}`);
        const ipRateRef = db.collection("password_reset_rate_limits").doc(`ip_${ipKey}`);

        await db.runTransaction(async (tx) => {
            const [emailSnap, ipSnap] = await Promise.all([tx.get(emailRateRef), tx.get(ipRateRef)]);

            const emailData = emailSnap.exists ? emailSnap.data() : {};
            const emailLastAt = Number(emailData.lastAttemptAt || 0);
            if (emailLastAt && nowMs - emailLastAt < COOLDOWN_MS) {
                const waitSec = Math.ceil((COOLDOWN_MS - (nowMs - emailLastAt)) / 1000);
                throw new HttpsError(
                    "resource-exhausted",
                    `Please wait ${waitSec}s before requesting another password reset.`
                );
            }

            const emailWindowStart = Number(emailData.windowStart || 0);
            const emailCount = nowMs - emailWindowStart < WINDOW_MS ? Number(emailData.count || 0) : 0;
            if (emailCount >= MAX_PER_EMAIL_HOUR) {
                throw new HttpsError(
                    "resource-exhausted",
                    "Too many password reset requests for this email. Please try again in an hour."
                );
            }

            const ipData = ipSnap.exists ? ipSnap.data() : {};
            const ipWindowStart = Number(ipData.windowStart || 0);
            const ipCount = nowMs - ipWindowStart < WINDOW_MS ? Number(ipData.count || 0) : 0;
            if (ipCount >= MAX_PER_IP_HOUR) {
                throw new HttpsError(
                    "resource-exhausted",
                    "Too many password reset requests from this network. Please try again later."
                );
            }

            tx.set(emailRateRef, {
                windowStart: emailCount === 0 ? nowMs : emailWindowStart,
                count: emailCount + 1,
                lastAttemptAt: nowMs,
                updatedAt: FieldValue.serverTimestamp(),
            });

            tx.set(ipRateRef, {
                windowStart: ipCount === 0 ? nowMs : ipWindowStart,
                count: ipCount + 1,
                lastAttemptAt: nowMs,
                updatedAt: FieldValue.serverTimestamp(),
            });
        });

        try {
            const userRecord = await adminAuth.getUserByEmail(normalizedEmail);
            if (userRecord.disabled) {
                return {
                    exists: false,
                    message: "No account exists for this email. Please try again with the email linked to your account.",
                };
            }
            const providers = (userRecord.providerData || []).map((p) => p.providerId);
            return {
                exists: true,
                hasPassword: providers.includes("password"),
                hasGoogle: providers.includes("google.com"),
            };
        } catch (err) {
            if (err?.code === "auth/user-not-found") {
                return {
                    exists: false,
                    message: "No account exists for this email. Please try again with the email linked to your account.",
                };
            }
            throw new HttpsError("internal", "Could not verify email right now. Please try again.");
        }
    }
);