import React, { createContext, useContext, useEffect, useState } from 'react';
import { GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged, User } from 'firebase/auth';
import { auth, db } from '@/lib/firebase';
import { doc, getDoc, setDoc, onSnapshot } from 'firebase/firestore';
import { UserProfile } from '@/types';

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  login: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

import { handleFirestoreError } from '@/lib/firebase';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let unsubscribeProfile: (() => void) | null = null;

    const unsubscribeAuth = onAuthStateChanged(auth, async (u) => {
      // Clean up previous profile listener
      if (unsubscribeProfile) {
        unsubscribeProfile();
        unsubscribeProfile = null;
      }

      setUser(u);
      
      if (u) {
        try {
          const userRef = doc(db, 'users', u.uid);
          const docSnap = await getDoc(userRef).catch(e => handleFirestoreError(e, 'get', `users/${u.uid}`));
          
          if (!docSnap.exists()) {
            const newProfile: UserProfile = {
              uid: u.uid,
              email: u.email || '',
              displayName: u.displayName || '',
              flowCredits: 0,
              level: 1,
              totalLevelTokens: 0,
              lastPulse: Date.now(),
              isActive: true,
              isAdmin: u.email === 'benedict.c.work@gmail.com',
              miningPower: 1.0
            };
            await setDoc(userRef, newProfile).catch(e => handleFirestoreError(e, 'create', `users/${u.uid}`));
            setProfile(newProfile);

            if (newProfile.isAdmin) {
               const statsRef = doc(db, 'globals', 'stats');
               try {
                 const statsSnap = await getDoc(statsRef);
                 if (!statsSnap.exists()) {
                    const isAdminEmail = auth.currentUser?.email === 'benedict.c.work@gmail.com';
                    await setDoc(statsRef, {
                      totalTokensIssued: 0,
                      totalProducerTokens: 0,
                      activeUsersCount: 0,
                      taxRate: 5
                    }).catch(e => handleFirestoreError(e, 'create', 'globals/stats'));

                    if (auth.currentUser?.uid) {
                       await setDoc(doc(db, 'users', auth.currentUser.uid), {
                         uid: auth.currentUser.uid,
                         email: auth.currentUser.email,
                         displayName: auth.currentUser.displayName,
                         photoURL: auth.currentUser.photoURL,
                         flowCredits: 0,
                         totalLevelTokens: 0,
                         level: 1,
                         isAdmin: isAdminEmail,
                         miningPower: 1.0,
                         createdAt: Date.now()
                       }, { merge: true });
                    }
                 }
               } catch (e) {
                 handleFirestoreError(e, 'get', 'globals/stats');
               }
            }
          }

          // Set up live listener
          unsubscribeProfile = onSnapshot(userRef, (snapshot) => {
            if (snapshot.exists()) {
              setProfile(snapshot.data() as UserProfile);
            }
          }, (e) => handleFirestoreError(e, 'list', `users/${u.uid}`));
        } catch (e) {
          console.error("Auth initialization error:", e);
        }
      } else {
        setProfile(null);
      }
      setLoading(false);
    });

    return () => {
      unsubscribeAuth();
      if (unsubscribeProfile) unsubscribeProfile();
    };
  }, []);

  const login = async () => {
    const provider = new GoogleAuthProvider();
    await signInWithPopup(auth, provider);
  };

  const logout = () => signOut(auth);

  return (
    <AuthContext.Provider value={{ user, profile, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
