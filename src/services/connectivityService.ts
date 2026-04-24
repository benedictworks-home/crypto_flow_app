import { db, handleFirestoreError } from "@/lib/firebase";
import { UserProfile } from "@/types";
import { doc, getDoc, setDoc, updateDoc, increment, serverTimestamp, runTransaction } from "firebase/firestore";

const MINING_RATE = 1; // 1 credit per pulse
const PULSE_INTERVAL = 60000; // 1 minute
const PRODUCER_TAX = 0.05;

export async function processPulse(userId: string) {
  const userRef = doc(db, "users", userId);
  const statsRef = doc(db, "globals", "stats");

  try {
    await runTransaction(db, async (transaction) => {
      const userDoc = await transaction.get(userRef);
      if (!userDoc.exists()) throw new Error("User not found");

      const statsDoc = await transaction.get(statsRef);
      const taxRate = statsDoc.exists() ? (statsDoc.data().taxRate || 5) : 5;

      const userData = userDoc.data() as UserProfile;
      const now = Date.now();
      
      // Calculate earnings from pulse with level multiplier & miningPower
      const baseMultiplier = (userData.level - 1) * 0.5 + 1;
      const powerMultiplier = userData.miningPower || 1;
      const amount = MINING_RATE * baseMultiplier * powerMultiplier;
      const tax = amount * (taxRate / 100);
      const finalAmount = amount - tax;

      transaction.update(userRef, {
        flowCredits: increment(finalAmount),
        lastPulse: now,
        isActive: true
      });

      transaction.set(statsRef, {
        totalTokensIssued: increment(finalAmount),
        totalProducerTokens: increment(tax),
        activeUsersCount: increment(0),
        taxRate: taxRate
      }, { merge: true });

      const logId = `pulse_${now}`;
      const logRef = doc(db, `users/${userId}/history`, logId);
      transaction.set(logRef, {
        userId,
        amount: finalAmount,
        type: 'connectivity',
        timestamp: now
      });
    });
  } catch (err) {
    console.error("Pulse error:", err);
  }
}
