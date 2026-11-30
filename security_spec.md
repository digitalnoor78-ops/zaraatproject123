# ZARAA Security Specification (Phase 0)

## 1. Data Invariants
1. **Identity & Privilege Isolation**: No user may set `role: "admin"` or `status: "suspended"` when creating or updating `/users/{userId}` or `/farmers/{farmerId}`. Only verified administrators (`/admins/{uid}` or verified bootstrap admin `digitalnoor78@gmail.com`) may grant admin access or manage farmer status.
2. **PII Isolation**: User and farmer records containing `email` and `phone` are strictly readable only by the owning user (`request.auth.uid == userId`) or an authorized administrator.
3. **Private Farmer Records**: `diseaseDetectionRecords`, `ai_chats`, `saved_crops`, and `farmingRequests` strictly enforce `userId == request.auth.uid` on creation and restrict reads to the owner or an administrator.
4. **Admin-Only CMS Writes**: All public agricultural content (`crops`, `cropCategories`, `cropImages`, `diseases`, `videos`, `farming_guides`, `knowledgeArticles`, `announcements`, `websiteSettings`, `media`, `seasonal_information`, `cropCalendar`, `waterManagement`, `fertilizerManagement`, `cropManagement`) and `adminSettings` reject all non-admin writes.
5. **Unpublished Draft Protection**: Unpublished crops, videos, guides, disease guides, and knowledge articles (`published == false`) are unreadable by non-admin users.
6. **Strict Schema & Volumetric Bounds**: All writes pass entity validation helpers enforcing required keys, allowlisted keys (`hasOnly`), string length bounds, and valid path IDs (`isValidId`).

## 2. Adversarial "Dirty Dozen" Payloads (All Must Return PERMISSION_DENIED)
1. **Privilege Escalation on Signup**: User creates `/users/{uid}` with `{ uid, fullName: "Attacker", email: "a@b.com", role: "admin", status: "active" }`.
2. **Shadow Field Injection**: User updates `/users/{uid}` adding `{ isAdmin: true }`.
3. **Unverified Admin Email Spoof**: Request with `email == "digitalnoor78@gmail.com"` and `email_verified == false` attempts admin write on `/crops/wheat-gandum`.
4. **Cross-Farmer PII Read**: Farmer A attempts `get` on `/farmers/{farmerB_uid}`.
5. **Blanket User List Scraping**: Farmer A attempts `list` on `/users`.
6. **Impersonated Farming Request**: Farmer A attempts `create` on `/farmingRequests/req1` with `userId: farmerB_uid`.
7. **Status Bypass on Farming Request**: Farmer A attempts `update` on `/farmingRequests/req1` to change `status: "Resolved"` or `adminResponse`.
8. **Terminal State Tampering**: Farmer attempts to edit a `Closed` farming request.
9. **ID Poisoning**: Attacker attempts write to `/crops/` with a 500-character invalid document ID containing `$` or `/`.
10. **Denial-of-Wallet Oversized String**: Attacker attempts write to `/feedback/f1` with a 50KB `comment`.
11. **Non-Admin CMS Overwrite**: Farmer attempts to overwrite `/websiteSettings/main` or `/announcements/a1`.
12. **Reading Another Farmer's AI Chat or Disease Scan**: Farmer A attempts `get` or `list` on `/ai_chats` or `/diseaseDetectionRecords` belonging to Farmer B.
