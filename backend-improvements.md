# Backend Improvements

## 1. Volunteer Student List Endpoints Ignore `districtId` Query Parameter

### Summary
When a **Volunteer** user filters the student list by selecting a district in the app, the mobile/web client sends `?districtId=<id>` to the `/list` endpoint. The backend returns HTTP `200`, but ignores the `districtId` parameter and returns the exact same unfiltered list of students assigned to the volunteer (e.g., all `Dharwad` students even when `districtId=3` (`Belagavi`) is requested).

> **Temporary Frontend Safeguard**: `src/screens/volunteer/StudentListScreen.tsx` currently applies a temporary case-insensitive client-side filter on `student.district` matching the selected `districtName` so tab counts (`Pending`, `Revisit`, `Visited`) and the student list update properly in the UI until the backend fix is deployed.

---

### Affected Endpoints
All four Volunteer / Student List endpoints follow the same pattern:

1. **PUC**:
   - `GET /api/puc-students/list?districtId=<id>&search=<term>`
   - `GET /api/puc-students/districts`
2. **Payana**:
   - `GET /api/payana-students/list?districtId=<id>&search=<term>`
   - `GET /api/payana-students/districts`
3. **New Professional**:
   - `GET /api/professional-students/list?districtId=<id>&search=<term>`
   - `GET /api/professional-students/districts`
4. **Semi Professional**:
   - `GET /api/semi-professional-students/list?districtId=<id>&search=<term>`
   - `GET /api/semi-professional-students/districts`

---

### Observed Behavior (Verified Against Live API)

Logged in as Volunteer (`sham@gmail.com`, assigned district: `Dharwad`):

1. **PUC (`/api/puc-students/list`)**
   - `GET /api/puc-students/list` → `200 OK`, `count: 23` (all records have `"DistrictName": "Dharwad"`).
   - `GET /api/puc-students/list?districtId=3` (`Belagavi`) → `200 OK`, **identical `count: 23` payload** with `"DistrictName": "Dharwad"` records.
2. **Semi Professional (`/api/semi-professional-students/list`)**
   - `GET /api/semi-professional-students/list` → `200 OK`, `count: 4` (all records have `"DistrictName": "Dharwad"`).
   - `GET /api/semi-professional-students/list?districtId=3` (`Belagavi`) → `200 OK`, **identical `count: 4` payload** with `"DistrictName": "Dharwad"` records.

Meanwhile, `GET /api/puc-students/districts` and `GET /api/semi-professional-students/districts` return `11` districts (e.g., `Belagavi`, `Dharwad`, etc.).

---

### Expected Backend Behavior

1. **Apply `districtId` filter in `/list` for all roles (including `Volunteer`)**:
   - When `districtId` is provided as a query parameter (and is a valid integer/ID), filter the result set by `DistrictID = @districtId` **in addition to** the volunteer assignment filter (`VolunteerID = @userId`) and optional `search` filter.
   - If the volunteer has no assigned students in the requested `districtId` (e.g., a Dharwad volunteer selecting `Belagavi` `districtId=3`), the endpoint should return:
     ```json
     {
       "success": true,
       "count": 0,
       "data": []
     }
     ```
   - Ensure `search` + `districtId` can be combined (`AND`ed together) without overriding one another.

2. **Check `/districts` scoping for Volunteers (Recommended)**:
   - Currently `/districts` returns all `11` districts regardless of whether the logged-in Volunteer has any assigned students in those districts.
   - Consider scoping `/districts` for `Volunteer` users to only the districts where they have assigned students (or their assigned district), while returning all districts for `Admin` / `Admin(CEO)` / `Branch Executives`.

3. **Include `DistrictID` on student items if missing (Recommended)**:
   - Student rows in `/list` currently return `DistrictName` (string) without `DistrictID` (number). Returning `DistrictID` alongside `DistrictName` makes any client-side reconciliation exact rather than name-based.

---

### Verification Checklist for Backend
- [ ] `GET /api/puc-students/list?districtId=<other_district_id>` as a Volunteer returns `count: 0, data: []` when the volunteer has no students in that district.
- [ ] `GET /api/puc-students/list?districtId=<assigned_district_id>` returns only students in that district.
- [ ] Same behavior verified for `/api/payana-students/list`, `/api/professional-students/list`, and `/api/semi-professional-students/list`.
- [ ] Combining `?districtId=<id>&search=<name>` applies both filters simultaneously.
- [ ] Admin users continue to see and filter all students across all districts.
- [ ] Once deployed and verified, the temporary client-side filter in `src/screens/volunteer/StudentListScreen.tsx` can be removed.

---

## 2. Dashboard Pending Approval Counts Do Not Match Approval Grid `/list` Endpoints

### Summary
For **Program Manager** (and other global-view roles), the pending counts returned by `GET /api/welcome-dashboard/admin-notifications` do not match the actual pending records returned by the corresponding approval grid `/list` endpoints.

### Affected Endpoints
1. **Dashboard:** `GET /api/welcome-dashboard/admin-notifications` (`notifications.pendingPUC`, `notifications.pendingSemiProfessional`, etc.)
2. **PUC Approval Grid:**
   - `GET /api/student-approval-grid/list`
   - `GET /api/student-approval-grid/import-grid`
3. **Semi Professional Approval Grid:**
   - `GET /api/semi-professional-student-approval/list`
   - `GET /api/semi-professional-student-approval/import-grid`

### Observed Behavior (Verified Against Live API)
Logged in as Program Manager (`sudha@gmail.com`):

| Program | Dashboard (`admin-notifications`) | Approval List (`.../list`) | Imported Grid (`.../import-grid`) |
| :--- | :--- | :--- | :--- |
| **PUC** | `pendingPUC`: **6** | **5** pending (`''`), 9 Approved, 2 Rejected (16 total) | **380** pending (`''`), 5 Approved (385 total) |
| **Semi Professional** | `pendingSemiProfessional`: **19** | **10** pending (`null`), 4 Approved (14 total) | **27** pending (`null`), 2 Rejected (29 total) |

* The frontend renders `notifications.pendingPUC` (`6`) and `notifications.pendingSemiProfessional` (`19`) verbatim on the dashboard (`PublicDashboardScreen.tsx`), and renders the `/list` rows verbatim on the approval screens (`PucApprovalListScreen.tsx`, `SemiProfessionalApprovalScreen.tsx`) with no extra client-side filtering on initial load.
* The dashboard count query is including records (e.g., inactive/deleted rows, a different academic year, or a mismatched `WHERE` condition) that the `/list` endpoints exclude.

### Expected Backend Behavior
1. Align the `pendingPUC`, `pendingSemiProfessional` (and any sibling program counts) in `GET /api/welcome-dashboard/admin-notifications` (and `/api/welcome-dashboard/notifications` if applicable) with the exact `WHERE` clause / active-record filters used by each program's `/list` endpoint.

### Verification Checklist for Backend
- [ ] `notifications.pendingPUC` from `GET /api/welcome-dashboard/admin-notifications` equals the count of pending records in `GET /api/student-approval-grid/list`.
- [ ] `notifications.pendingSemiProfessional` from `GET /api/welcome-dashboard/admin-notifications` equals the count of pending records in `GET /api/semi-professional-student-approval/list`.
- [ ] Same parity verified for Payana, New Professional, House Visit, and Renewal pending counts.
