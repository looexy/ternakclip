// Helper functions for Firebase Functions
import admin from 'firebase-admin';

const db = admin.firestore();

// Calculate wallet balance from transactions
export const calculateWalletBalance = async (userId) => {
  let availableBalance = 0;
  let pendingBalance = 0;
  let lockedBalance = 0;
  let lifetimeEarned = 0;
  let lifetimeWithdrawn = 0;

  const transactionsSnapshot = await db.collection('transactions')
    .where('userId', '==', userId)
    .get();

  transactionsSnapshot.forEach(doc => {
    const t = doc.data();
    const amount = t.amount;

    switch (t.type) {
      case 'SUBMISSION_REWARD_PENDING':
        pendingBalance += amount;
        break;
      case 'SUBMISSION_REWARD_APPROVED':
        pendingBalance -= amount;
        availableBalance += amount;
        lifetimeEarned += amount;
        break;
      case 'SUBMISSION_REWARD_REVERSED':
        if (pendingBalance >= amount) {
          pendingBalance -= amount;
        } else {
          availableBalance -= (amount - pendingBalance);
          pendingBalance = 0;
        }
        break;
      case 'WITHDRAW_REQUEST':
        availableBalance -= amount;
        lockedBalance += amount;
        break;
      case 'WITHDRAW_APPROVED':
        lockedBalance -= amount;
        lifetimeWithdrawn += amount;
        break;
      case 'WITHDRAW_REJECTED':
        lockedBalance -= amount;
        availableBalance += amount;
        break;
      case 'CAMPAIGN_FUNDING':
        availableBalance -= amount;
        break;
      case 'ADMIN_ADJUSTMENT':
        if (amount > 0) {
          availableBalance += amount;
        } else {
          availableBalance -= Math.abs(amount);
        }
        break;
    }
  });

  return {
    availableBalance,
    pendingBalance,
    lockedBalance,
    lifetimeEarned,
    lifetimeWithdrawn
  };
};

// Get user from Firestore
export const getUser = async (userId) => {
  const userDoc = await db.collection('users').doc(userId).get();
  if (!userDoc.exists) return null;
  return { id: userDoc.id, ...userDoc.data() };
};

// Audit log
export const logAudit = async (adminId, action, details) => {
  await db.collection('auditLogs').add({
    adminId,
    action,
    details,
    timestamp: admin.firestore.FieldValue.serverTimestamp()
  });
};

// Convert Firestore timestamp to ISO string
export const toISOString = (timestamp) => {
  if (!timestamp) return null;
  if (timestamp.toDate) return timestamp.toDate().toISOString();
  if (timestamp instanceof Date) return timestamp.toISOString();
  return timestamp;
};

// Get platform domain
export const getPlatformDomain = (platform) => {
  const domains = {
    'YOUTUBE': ['youtube.com', 'youtu.be'],
    'TIKTOK': ['tiktok.com'],
    'INSTAGRAM': ['instagram.com'],
    'FACEBOOK': ['facebook.com']
  };
  return domains[platform] || [];
};


