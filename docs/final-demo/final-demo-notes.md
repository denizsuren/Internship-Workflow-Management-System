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

### Final Scope Decision

The current implementation uses a focused company-registration field set for the final demo.

No additional company-registration fields will be added before the final demo.

Reason:

- The implemented fields are enough to demonstrate the documented core UC9 flow.
- The approval workflow is already covered by backend unit tests and Playwright E2E tests.
- Adding new fields shortly before the final demo would require coordinated backend DTO, entity, mapper, frontend form, validation, and test updates.
- This would introduce unnecessary regression risk for a medium-priority scope-alignment issue.

### Final Demo Explanation

> The prototype implements a simplified but complete company registration flow. It captures company identity, domain, supervisor contact, qualified engineer declaration, and approval decision data. Additional non-critical registration metadata is treated as outside the current prototype scope.

### Verification Result

Status: Reviewed and documented.

