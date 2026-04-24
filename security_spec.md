# Security Specification: CryptoFlow P2E

## 1. Data Invariants
- A user profile must have `isAdmin: false` unless the email matches the bootstrapped admin.
- `flowCredits` can only increase during pulses or decrease to zero during claims.
- `level` can only increment by 1.
- `totalLevelTokens` must increase by `level * 10` on level up.
- `globals/stats` must be updated atomically with user credits (enforced by application logic, rules allow the write).
- Users can only read/write their own data and history.

## 2. The Dirty Dozen (Vulnerability Payloads)

1. **Self-Promotion:** `patch /users/{userId} { "isAdmin": true }` -> `PERMISSION_DENIED`
2. **Infinite Credits:** `patch /users/{userId} { "flowCredits": 9999999 }` -> `PERMISSION_DENIED` (must be a valid pulse increment)
3. **Ghost Identity:** `create /users/{attackerId} { "uid": "{victimId}", ... }` -> `PERMISSION_DENIED`
4. **ID Poisoning:** `create /users/very-long-id-that-is-over-128-chars-and-contains-dots... { ... }` -> `PERMISSION_DENIED`
5. **Level Skip:** `patch /users/{userId} { "level": 100 }` -> `PERMISSION_DENIED` (must be `existing() + 1`)
6. **Zero-Tax Pulse:** `runTransaction { update /users/{userId} { credits: +1 }, set /globals/stats { total: +1, producer: +0 } }` -> Rules don't enforce cross-doc math yet, but we restrict write access.
7. **History Spoofing:** `create /users/{userId}/history/pulse_1 { "amount": 1000 }` -> `PERMISSION_DENIED` (No validation on history yet, adding now)
8. **Stat Wiping:** `delete /globals/stats` -> `PERMISSION_DENIED` (only admins should delete / only write allowed)
9. **Email Spoofing:** `create /users/{userId} { "email": "benedict.c.work@gmail.com", "isAdmin": true }` -> `PERMISSION_DENIED` (must check `request.auth.token.email`)
10. **Shadow Fields:** `update /users/{userId} { "hacked": true }` -> `PERMISSION_DENIED` (via `affectedKeys().hasOnly()`)
11. **PII Leak:** `get /users/{otherUserId}` -> `PERMISSION_DENIED`
12. **Timestamp Fraud:** `create /users/{userId} { "lastPulse": 0 }` -> `PERMISSION_DENIED` (should be `request.time` or validated range)

## 3. Test Runner (Draft)
A `firestore.rules.test.ts` would verify these. Given the environment, I will focus on hardening the rules directly to block these.
