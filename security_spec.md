# Guru Kripa Firestore Security Specification

## 1. Data Invariants
1. **PII Isolation**: `/leads/{leadId}` and `/bookings/{bookingId}` contain parent phone numbers (`whatsapp`) and names. Neither collection may EVER be read, listed, updated, or deleted by unauthenticated or non-staff users.
2. **Exact-ID Non-PII Keepsakes**: `/reports/{reportId}` contains zero phone numbers or emails. Public `get` requires a valid unguessable ID (`size >= 16`); public `list` is strictly forbidden. Only authenticated staff may create `tier == 'mini_report'` cards.
3. **Strict Public Opt-In Boundaries**: Public visitors scanning the carnival QR may create a `leads` document ONLY with `source == 'qr_self_serve'`, `stage == 'free_check'`, `paymentStatus == 'free'`, `amountPaid == 0`, and server timestamp `request.time`. Public visitors may create a `bookings` document ONLY with `status == 'pending'` and server timestamp `request.time`.
4. **Verified Staff RBAC**: Admin/staff privileges require `request.auth != null && request.auth.token.email_verified == true` AND either bootstrapped owner email (`garvgkamblae@gmail.com`) or an existing `/admins/{uid}` document.
5. **Temporal & Structural Integrity**: All `createdAt` / `updatedAt` timestamps must match `request.time`; `createdAt` is immutable on update; every string and array has strict `.size()` bounds; every document enforces `hasAll` and `hasOnly` to block shadow fields.

## 2. The "Dirty Dozen" Adversarial Payloads (Must All Return PERMISSION_DENIED)
1. **Unauthenticated Lead Scraping**: `LIST /leads` as anonymous visitor.
2. **Unauthenticated Booking Scraping**: `LIST /bookings` as anonymous visitor.
3. **Non-Staff Authenticated PII Read**: `GET /leads/lead_01` as signed-in non-admin Google user.
4. **Email Spoofing (Unverified Email)**: `LIST /leads` with `email: "garvgkamblae@gmail.com"` and `email_verified: false`.
5. **Public Paid Lead Forgery**: Anonymous `CREATE /leads/l1` with `stage: "mini_report"`, `paymentStatus: "paid_upi"`, `amountPaid: 149`.
6. **Public Shadow Field Injection**: Anonymous `CREATE /leads/l1` adding ghost key `isAdmin: true`.
7. **Public Paid Mini-Report Forgery**: Anonymous `CREATE /reports/<uuid>` with `tier: "mini_report"`.
8. **Report Collection Enumeration**: Anonymous `LIST /reports`.
9. **Short Guessable Report ID**: Anonymous `GET /reports/123` (ID length < 16).
10. **Booking Status Shortcutting**: Anonymous `CREATE /bookings/b1` with `status: "confirmed"`.
11. **Timestamp Forgery / Backdating**: `CREATE /leads/l1` with client-supplied `createdAt` != `request.time`, or staff `UPDATE` modifying immutable `createdAt`.
12. **Resource Poisoning / Denial of Wallet**: `CREATE /leads/l1` with 2,000-character `parentName` or malformed 200-character document ID containing special characters.
