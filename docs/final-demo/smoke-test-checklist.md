# Final Demo Smoke Test Checklist

## Purpose

This checklist is used for the final pre-demo regression pass.

It verifies that the main IWMS demo flows work end-to-end before presentation.

## Environment Checklist

| Check | Expected Result | Status |
|---|---|---|
| Docker Desktop is running | Docker is available | ☐ |
| PostgreSQL container is running | `docker ps` shows `iwms-postgres` | ☐ |
| Backend starts successfully | Backend runs on `http://localhost:8080` | ☐ |
| Frontend starts successfully | Frontend runs on `http://localhost:5173` | ☐ |
| Seeded users are available | Student, Coordinator, Admin login works | ☐ |

## Automated Verification

Run these before demo.

### Backend Tests

```bash
cd iwmsBackend
mvn test
```

Expected result:

```text
BUILD SUCCESS
```

Status: ☐

### Frontend E2E Tests

Backend must be running before this command.

```bash
cd iwmsFrontend
npm run e2e
```

Expected result:

```text
All Playwright tests pass
```

Status: ☐

### Frontend Unit / Component Tests

```bash
cd iwmsFrontend
npm run test
```

Expected result:

```text
All Vitest tests pass
```

Status: ☐

### Frontend Production Build

```bash
cd iwmsFrontend
npm run build
```

Expected result:

```text
built successfully
```

Status: ☐

## Manual Demo Flow Checklist

### 1. Login and Role-based Access

| Step | Expected Result | Status |
|---|---|---|
| Open login page | Login page loads | ☐ |
| Login as student | Student dashboard/routes are accessible | ☐ |
| Login as coordinator | Coordinator/admin workflow pages are accessible | ☐ |
| Login as admin | Admin workflow pages are accessible | ☐ |
| Try protected page while logged out | Redirected to login | ☐ |

### 2. Company Registration and Approval

| Step | Expected Result | Status |
|---|---|---|
| Open public company registration page | Form is visible | ☐ |
| Submit valid company registration | Registration becomes pending | ☐ |
| Include company sector and internship availability | Values are accepted | ☐ |
| Login as admin/coordinator | Company management page is accessible | ☐ |
| Approve pending company | Company moves to APPROVED | ☐ |
| Check review details | reviewedBy, reviewedAt, and decision note are visible/available | ☐ |

### 3. Internship Report Submission

| Step | Expected Result | Status |
|---|---|---|
| Login as student | Report page is accessible | ☐ |
| Fill internship report form | Form accepts report data | ☐ |
| Upload PDF report | Selected PDF name is shown | ☐ |
| Submit report | Report status becomes PENDING | ☐ |
| Try submit without PDF | Clear validation error is shown | ☐ |

### 4. Supervisor Request and Token / OTP

| Step | Expected Result | Status |
|---|---|---|
| Student creates supervisor request | Request becomes PENDING | ☐ |
| Coordinator approves request | Token and OTP are generated | ☐ |
| Debug credentials are visible for prototype demo | Token, OTP, and portal link are shown | ☐ |
| Public email domain is rejected | Clear validation error is shown | ☐ |

### 5. Supervisor Certification

| Step | Expected Result | Status |
|---|---|---|
| Open supervisor access portal with token | Token step loads | ☐ |
| Enter OTP | Verification succeeds | ☐ |
| Submit certification form | Certification is submitted successfully | ☐ |
| Report becomes ready for assessment | Coordinator can see certified report | ☐ |

### 6. Coordinator Assessment

| Step | Expected Result | Status |
|---|---|---|
| Open assessment page as coordinator | Certified reports are listed | ☐ |
| Select certified report | Assessment details are visible | ☐ |
| Submit APPROVED decision | Report moves to APPROVED | ☐ |
| Submit feedback | Coordinator feedback is saved | ☐ |

### 7. Semester Management

| Step | Expected Result | Status |
|---|---|---|
| Create valid semester | Semester is created | ☐ |
| Try invalid date range | Clear validation error is shown | ☐ |
| Try overlapping active semester | Backend rejects overlap | ☐ |
| Deactivate semester | Status changes to INACTIVE | ☐ |
| Review student IDs | Valid, invalid, and malformed entries are listed | ☐ |

### 8. Content / FAQ Announcement

| Step | Expected Result | Status |
|---|---|---|
| Coordinator/admin opens content management | Page loads | ☐ |
| Create FAQ or announcement | Content is saved | ☐ |
| Student content page displays published content | Content is visible | ☐ |

## Known Prototype Scope Notes

| Area | Final Demo Explanation |
|---|---|
| Audit logging | Some flows have lightweight traceability, but a full audit logging subsystem is not implemented. |
| Company approval traceability | Company approval stores reviewer, review timestamp, and decision note. |
| Supervisor token delivery | Token/OTP delivery uses visible demo/debug credentials in the prototype. |
| Password recovery | Password recovery is a placeholder and not implemented as a real flow. |
| Student ID review | Student IDs are reviewed and classified, but the feature does not mutate enrollment records automatically. |

## Final Result

| Item | Status |
|---|---|
| Backend tests passed | ☐ |
| Frontend E2E tests passed | ☐ |
| Frontend unit/component tests passed | ☐ |
| Frontend build passed | ☐ |
| Manual smoke checklist completed | ☐ |
| Failures converted into issues if needed | ☐ |

Final smoke result:

```text
PASS / FAIL:
Reviewer:
Date:
Notes:
```
