# Final Demo Notes

## UC2 / UC9 - Admin Audit Logging Gap Review

### Scope

This review checks whether separate audit logging exists for:

- UC2 User Management
- UC9 Company Registration Approval

Related test cases:

- TC-MANAGE-01
- TC-REGISTER-01

### UC2 User Management Logging Status

User management currently supports the main administrative CRUD operations:

- List users
- Create user
- Update user
- Toggle active status
- Delete user

The current implementation does not include a separate audit log table, audit log entity, or explicit logger-based audit trail for user management actions.

Final demo explanation:

> User management actions are implemented and validated, but separate audit logging for admin user-management actions is outside the current prototype scope.

### UC9 Company Approval Logging Status

Company registration approval/rejection does not use a separate audit log table.

However, the approval flow stores lightweight review trace information directly on the company registration record:

- `reviewedBy`
- `reviewedAt`
- `decisionNote`

This means the system records who reviewed the company registration, when it was reviewed, and the decision note. This is not a full audit logging subsystem, but it is enough to explain approval traceability in the prototype.

Final demo explanation:

> Company approval includes reviewer, review timestamp, and decision note fields. A separate audit log subsystem is not implemented in the current prototype.

### Final Scope Decision

No new audit logging subsystem is added before the final demo.

Reason:

- Core UC2 and UC9 flows are already implemented and tested.
- Company approval already has basic review traceability.
- Adding a full audit log table/subsystem shortly before the demo would introduce unnecessary regression risk.
- The limitation is documented explicitly for final demo explanation.

### Verification Result

Status: Reviewed and documented.


## UC9 - Company Registration Field Scope Review

### Scope

This review checks whether the current company registration flow covers the fields expected for the final demo and whether any documented fields remain outside the implemented prototype scope.

Related test cases:

- TC-REGISTER-01
- TC-REGISTER-02

### Implemented Company Registration Fields

The current prototype supports the following company registration fields:

- Company name
- Official company domain
- Company address
- City
- Website
- Supervisor name
- Supervisor corporate email
- Phone number
- Qualified engineer declaration

The admin/coordinator review flow additionally supports:

- Registration status
- Decision note
- Reviewed by
- Reviewed at
- Created at

### Implemented Validation and Review Behavior

The current prototype validates:

- Required company identity fields
- Required supervisor name and supervisor email
- Required qualified engineer declaration
- Public email/domain rejection
- Supervisor email domain matching the company domain
- Duplicate company domain handling
- Re-submission behavior for rejected registrations
- Approval and rejection of pending registrations

### Field Gap Resolution

The test case notes identified two fields that were not implemented in the earlier prototype:

- Company sector
- Internship availability

These fields were added as optional company-registration metadata.

They are now included in:

- Public company registration form
- Backend request/response DTOs
- Company registration entity
- Admin/coordinator company review detail view
- Backend company registration unit tests
- Playwright company registration E2E flows

### Final Demo Explanation

> The company registration flow now captures company identity, official domain, address, city, website, company sector, internship availability, supervisor contact information, phone number, qualified engineer declaration, and approval decision data.

### Verification Result

Status: Reviewed, implemented, and tested.


## UC7 - Student ID Cross-check and Invalid-entry Review Flow

### Scope

This update closes the semester-management student ID review gap.

Related test case:

- TC-SEMESTER-03

### Implemented Behavior

The semester management flow now includes a student ID review feature.

Coordinators/admins can paste student IDs separated by comma, whitespace, semicolon, or newline. The backend cross-checks the entries against system users and returns:

- Valid student IDs
- Invalid student IDs
- Malformed entries
- Total entry count

An ID is considered valid only if it belongs to an active user with the STUDENT role.

The review is intentionally implemented as a validation/review step rather than direct enrollment mutation. This avoids accidental semester data changes and supports the documented invalid-entry review behavior.

### Final Demo Explanation

> Semester management now supports student ID list review. The system checks pasted IDs against active STUDENT users and clearly lists invalid or malformed entries before any enrollment decision is made.

### Verification Result

Status: Implemented and tested.


## UC1 / UC8 - Logging and Notification Gap Review

### Scope

This review checks the final demo status for:

- UC1 login logging and failed-attempt logging
- UC8 assessment notification behavior

Related test cases:

- TC-LOGIN-01
- TC-LOGIN-02
- TC-ASSESS-01

### UC1 Login Logging Status

The login flow supports:

- Login with seeded demo accounts
- JWT token generation after successful authentication
- Inactive account rejection
- Invalid credential rejection with a generic error message

The current prototype does not include:

- A separate login audit log table
- Persistent failed-attempt logging
- Failed-attempt counter or lockout behavior
- A real password recovery flow

Password recovery is visible in the UI as a prototype placeholder.

### UC8 Assessment Notification Status

The internship assessment flow supports:

- Coordinator/admin assessment decision
- Coordinator feedback
- Assessed-by email tracking
- Assessment timestamp tracking
- Report status history update
- Frontend success/error feedback after assessment submission

The current prototype does not include:

- Email notification delivery after assessment
- In-app notification records for students or supervisors
- Notification retry or delivery status tracking

### Final Scope Decision

No new login audit subsystem or assessment notification subsystem is added before the final demo.

Reason:

- Core UC1 and UC8 behavior is already implemented and tested.
- Assessment traceability exists through assessedByEmail, assessedAt, coordinatorFeedback, and statusHistory.
- Adding notification delivery or persistent login audit infrastructure shortly before final demo would introduce unnecessary regression risk.
- The limitation is documented explicitly for final demo explanation.

### Final Demo Explanation

> Login supports seeded demo accounts, JWT authentication, inactive account rejection, and invalid credential handling. Persistent login audit logging, failed-attempt lockout, and password recovery are outside the current prototype scope.

> Assessment decisions are saved with coordinator feedback, assessor email, timestamp, and status history. Real email or in-app notification delivery is outside the current prototype scope.

### Verification Result

Status: Reviewed and documented.


## UC5 - Token and OTP Access Logging Review

### Scope

This review checks token and OTP access traceability for the supervisor access flow.

Related test cases:

- TC-TOKEN-01
- TC-TOKEN-04

### Implemented Behavior

The supervisor request flow keeps request-level traceability through `statusHistory` and dedicated access fields.

The current implementation tracks:

- Supervisor request creation
- Coordinator approval and token issuance
- Access token value
- OTP code value
- Token expiration timestamp
- Successful token + OTP verification
- Verification timestamp
- Access used flag
- Access used timestamp
- Certification completion
- Token expiration before certification
- Failed OTP verification attempts

The failed OTP path now records a `Failed OTP verification attempt` entry in the supervisor request history while keeping the request in APPROVED state.

### Prototype Scope Note

The current prototype does not include a separate audit log table for token/OTP access events.

Instead, token/OTP traceability is recorded directly on the supervisor request through:

- `statusHistory`
- `verified`
- `verifiedAt`
- `accessUsed`
- `accessUsedAt`
- `tokenExpiresAt`

The coordinator UI still exposes demo/debug credentials after approval so the final demo can complete the supervisor portal flow without a real email delivery service.

### Final Demo Explanation

> Token and OTP lifecycle events are tracked at the supervisor-request level. The prototype records issuance, successful verification, failed OTP attempts, expiry, and completion through request history and access-state fields. A separate audit logging subsystem and real email delivery are outside the current prototype scope.

### Verification Result

Status: Reviewed, improved, and tested.


## UC5 - OTP Attempt Counter and Lockout Policy

### Scope

This update implements the missing OTP retry-limit behavior in the supervisor access flow.

Related test case:

- TC-TOKEN-04

### Implemented Policy

The supervisor OTP verification flow now enforces:

- Maximum failed OTP attempts: 3
- Lockout duration: 15 minutes
- Failed attempts are tracked on the supervisor request
- Lockout timestamp is stored on the supervisor request
- The request remains in APPROVED state during OTP lockout
- Successful verification resets failed OTP attempts and clears lockout
- Expired lockout is cleared automatically before the next verification attempt

### User Feedback

The frontend already displays backend verification errors in the supervisor access portal.

Examples:

- `Invalid OTP code. Remaining attempts: 2`
- `Invalid OTP code. OTP verification is temporarily locked after too many failed attempts.`
- `OTP verification is temporarily locked. Try again later.`

### Traceability

OTP retry behavior is recorded through supervisor request fields and history:

- `failedOtpAttempts`
- `otpLockedUntil`
- `statusHistory`

### Final Demo Explanation

> The supervisor access flow now enforces a retry limit for OTP verification. After three failed attempts, OTP verification is temporarily locked for 15 minutes. Failed attempts and lockout state are recorded on the supervisor request.

### Verification Result

Status: Implemented and tested.


## UC7 - CSV Student List Upload Validation Flow

### Scope

This update replaces the previous CSV upload placeholder with a functional validation flow.

Related test cases:

- TC-SEMESTER-01
- TC-SEMESTER-03

### Implemented Behavior

The semester management page now supports CSV-based student list validation.

Coordinators/admins can:

- Open the student list review modal from a semester card
- Upload a `.csv` file
- Parse student IDs from common header names such as `studentId`, `student_id`, `student id`, `id`, `student number`, or `student_number`
- Use headerless CSV files, where all non-empty cells are treated as ID candidates
- Review the parsed IDs before validation
- Manually edit or paste IDs before submitting validation
- Send the parsed IDs to the backend validation endpoint
- See valid student IDs, invalid student IDs, malformed entries, and total entry count

### Validation Behavior

The backend validation classifies each entry as:

- Valid: active user with STUDENT role
- Invalid: unknown ID, inactive user, or non-student user
- Malformed: non-numeric or non-positive entry

The flow is intentionally validation/review-only. It does not automatically mutate semester enrollment records.

### Final Demo Explanation

> Semester management now includes a functional CSV student list validation flow. The uploaded CSV is parsed, previewed, and validated against active STUDENT users. Invalid and malformed entries are clearly shown before any enrollment decision.

### Verification Result

Status: Implemented and tested through existing UC7 backend validation tests and frontend regression checks.

