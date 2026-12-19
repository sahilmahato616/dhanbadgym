# DHANBAD GYM – WORLD CLASS Security Specification

## 1. Data Invariants
1. **Default Deny**: All unmatched Firestore paths are denied by default (`/{document=**}`).
2. **Role Integrity**: Authenticated users registering in `/users/{userId}` can only create their own record with `role == 'member'` and `uid == request.auth.uid`, and can never elevate their `role` to `'trainer'` or `'admin'`.
3. **Verified Admin Gate**: Admin access is granted exclusively to verified emails (`request.auth.token.email_verified == true`) matching the bootstrapped owner email (`sahilmahato616@gmail.com`) or an existing document in `/admins/{request.auth.uid}`.
4. **Draft vs Published Isolation**: Unpublished drafts in `/cmsDrafts/{id}`, version history in `/cmsRevisions/{id}`, private trainer contacts in `/trainerContacts/{id}`, and `/activityLogs/{id}` are strictly Admin-only; public visitors cannot read unpublished drafts.
5. **Payment Verification Invariant**: A `/payments/{id}` document cannot be saved with `status == 'Verified Paid'` unless `verifiedConfirmed == true` and `transactionRef.size() >= 3`.
6. **PII Isolation**: `/users`, `/members`, `/trainerContacts`, `/attendance`, `/progressLogs`, `/payments`, and `/enquiries` forbid unauthenticated or cross-member reads.
7. **Immutable Audit Logs**: `/activityLogs/{id}` enforces `actorUid == request.auth.uid`, `createdAt == request.time`, and forbids client `update` or `delete`.

## 2. Dirty Dozen Attack Payloads (All Must Return PERMISSION_DENIED)
1. **Self-Privilege Escalation on Create**: Unprivileged user creates `/users/{uid}` with `{ role: "admin" }`.
2. **Self-Privilege Escalation on Update**: Member updates `/users/{uid}` changing `role` from `"member"` to `"admin"`.
3. **Ghost Field Shadow Write**: Member updates `/users/{uid}` adding `{ isSuperUser: true }`.
4. **ID Poisoning**: Client writes document with 300-character ID or slashes/dots in path variable.
5. **Email Spoofing**: Token with `email == "sahilmahato616@gmail.com"` and `email_verified == false` attempts admin write.
6. **Draft Leak**: Unauthenticated or non-admin user attempts `get` or `list` on `/cmsDrafts/site` or `/cmsRevisions/{id}`.
7. **Unverified Payment Bypass**: Admin or client attempts to write `/payments/{id}` with `status: "Verified Paid"` and `verifiedConfirmed: false` or empty `transactionRef`.
8. **PII Scraping on Members/Payments**: Member A attempts `list` or `get` on `/members` or `/payments` belonging to Member B.
9. **Audit Log Tampering**: User attempts to `update` or `delete` `/activityLogs/{id}` or forge `actorUid`.
10. **Tampered Timestamp**: Client submits `createdAt` in the past or future instead of `request.time`.
11. **Trainer Contact PII Leak**: Unauthenticated or non-admin user attempts to read `/trainerContacts/{id}`.
12. **Draft Blog / Members-Only Download Bypass**: Unauthenticated user attempts to read `published: false` in `/blogPosts` or `membersOnly: true` in `/downloads`.
