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
