# Firestore Security Specification (`AlgoPath`)

## 1. Data Invariants
1. **Owner-Only Profile & PII Isolation**: A `users/{userId}` document contains PII (`email`). Only the authenticated, email-verified user whose `request.auth.uid == userId` may `get`, `create`, or `update` their own document. `allow list` is strictly denied (`false`).
2. **Master Gate on Subcollections**: Every `submissions`, `roadmapProgress`, and `snapshots` document under `users/{userId}` requires the parent `users/{userId}` document to exist on `create` and enforces `ownerId == userId && ownerId == request.auth.uid`.
3. **Immutable Ownership & Temporal Integrity**: `uid`, `ownerId`, and `createdAt` are immutable after creation. `createdAt` must equal `request.time` on `create`, and `updatedAt` must equal `request.time` on `create` and `update`.
4. **Strict Payload Blueprints & Bounded Lists**: Shadow fields are rejected via `keys().hasAll(...) && keys().hasOnly(...)` on `create` and `affectedKeys().hasOnly(...)` on `update`. All strings enforce `.size()` bounds and `completedProblems` is capped at `<= 20` items.
5. **Verified Identity**: All writes require `request.auth != null && request.auth.token.email_verified == true`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Cross-Tenant Profile Read**: User B attempts `get /users/userA` -> `PERMISSION_DENIED`.
2. **User Directory Enumeration**: Authenticated user attempts `list /users` -> `PERMISSION_DENIED`.
3. **Shadow Field Injection on Profile**: User A creates `/users/userA` with extra `isAdmin: true` -> `PERMISSION_DENIED`.
4. **Unverified Email Write**: User with `email_verified: false` attempts write -> `PERMISSION_DENIED`.
5. **Owner Spoofing in Submission**: User B creates `/users/userA/submissions/sub1` with `ownerId: "userA"` -> `PERMISSION_DENIED`.
6. **Orphaned Submission (No Parent User)**: User A creates `/users/userA/submissions/sub1` when `/users/userA` does not exist -> `PERMISSION_DENIED`.
7. **Timestamp Forgery**: User A creates submission with `createdAt` set to past date instead of server timestamp -> `PERMISSION_DENIED`.
8. **ID Poisoning**: User A writes to `/users/userA/submissions/bad$id..with..chars` -> `PERMISSION_DENIED`.
9. **Unbounded Array Exhaustion**: User A sets `completedProblems` with 25 items in `roadmapProgress` -> `PERMISSION_DENIED`.
10. **Immutable Field Mutation**: User A updates `ownerId` or `createdAt` on `roadmapProgress` -> `PERMISSION_DENIED`.
11. **Value Poisoning on Update**: User A updates `roadmapProgress.status` to `"hacked_status"` -> `PERMISSION_DENIED`.
12. **Cross-Tenant List Query**: User B lists `/users/userA/submissions` -> `PERMISSION_DENIED`.
