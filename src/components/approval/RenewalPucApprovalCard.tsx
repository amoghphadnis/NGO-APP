import React from 'react';

import {
  formatCurrency,
  formatDisplayDate,
  formatPercentage,
  strOrNull,
} from '@/components/approval/approvalCardUtils';
import RenewalCardShell, {
  RenewalCardDetailSection,
} from '@/components/approval/RenewalApprovalPrimitives';
import {
  buildRenewalPucDocuments,
  buildRenewalPucImportedDocuments,
  StudentDocumentItem,
} from '@/components/approval/StudentDocumentsModal';
import {
  RawRenewalPucImportedStudent,
  RawRenewalPucStudent,
} from '@/types/renewalApproval';

export type RenewalPucCardRecord =
  | { mode: 'normal'; student: RawRenewalPucStudent }
  | { mode: 'imported'; student: RawRenewalPucImportedStudent };

interface RenewalPucApprovalCardProps {
  record: RenewalPucCardRecord;
  canApprove: boolean;
  isMutating?: boolean;
  onViewDocuments: (studentName: string, docs: StudentDocumentItem[]) => void;
  onApprove: (record: RenewalPucCardRecord) => void;
  onReject: (record: RenewalPucCardRecord) => void;
  onEdit?: (student: RawRenewalPucStudent) => void;
  onDelete?: (student: RawRenewalPucStudent) => void;
}

interface NormalizedPucView {
  name: string;
  vpid: string | null;
  gender: string | null;
  dob: string | null;
  email: string | null;
  whatsapp: string | null;
  altNumber: string | null;
  district: string | null;
  otherDistrict: string | null;
  taluk: string | null;
  address: string | null;
  currentAddress: string | null;
  latestResult: string | null;
  scholarship: string | number | null;
  donorName: string | null;
  lettersCount: string | number | null;
  course: string | null;
  courseYear: string | null;
  courseStream: string | null;
  collegeName: string | null;
  collegeType: string | null;
  collegeContact: string | null;
  collegeFees: string | number | null;
  totalExpenses: string | number | null;
  achievements: string | null;
  invitedToCamp: string | null;
  attendedCamp: string | null;
  campCount: string | number | null;
  campPlace: string | null;
  campDate: string | null;
  vdssAttended: string | null;
  vdssTopics: string | null;
  accountHolder: string | null;
  accountNumber: string | null;
  ifsc: string | null;
  bankName: string | null;
  branchName: string | null;
  parentBankBalance: string | number | null;
  timestamp: string | null;
  importedDate: string | null;
  approveStatus: string | null;
  remark: string | null;
  docs: StudentDocumentItem[];
}

function normalizeRecord(record: RenewalPucCardRecord): NormalizedPucView {
  if (record.mode === 'normal') {
    const s = record.student;
    return {
      name: s.ApplicantName || 'Unknown',
      vpid: strOrNull(s.VPID),
      gender: strOrNull(s.Gender),
      dob: strOrNull(s.DOB),
      email: strOrNull(s.Email),
      whatsapp: strOrNull(s.WhatsApp),
      altNumber: strOrNull(s.AlternateNumber),
      district: strOrNull(s.DistrictName),
      otherDistrict: strOrNull(s.OtherDistrict),
      taluk: strOrNull(s.Taluk),
      address: strOrNull(s.Address),
      currentAddress: strOrNull(s.CurrentAddress),
      latestResult: strOrNull(s.LatestResult),
      scholarship: s.ScholarshipAmount ?? null,
      donorName: strOrNull(s.DonorName),
      lettersCount: s.LettersCount ?? null,
      course: strOrNull(s.Course),
      courseYear: strOrNull(s.CourseYear),
      courseStream: strOrNull(s.CourseStream),
      collegeName: strOrNull(s.CollegeName),
      collegeType: strOrNull(s.CollegeType),
      collegeContact: strOrNull(s.CollegeContact),
      collegeFees: s.CollegeFees ?? null,
      totalExpenses: s.TotalExpenses ?? null,
      achievements: strOrNull(s.Achievements),
      invitedToCamp: strOrNull(s.InvitedToCamp),
      attendedCamp: strOrNull(s.AttendedCamp),
      campCount: s.CampCount ?? null,
      campPlace: strOrNull(s.CampPlace),
      campDate: strOrNull(s.CampDate),
      vdssAttended: strOrNull(s.VDSSAttended),
      vdssTopics: strOrNull(s.VDSS_Topics),
      accountHolder: strOrNull(s.AccountHolderName),
      accountNumber: strOrNull(s.AccountNumber),
      ifsc: strOrNull(s.IFSC),
      bankName: strOrNull(s.BankName),
      branchName: strOrNull(s.BranchName),
      parentBankBalance: s.ParentBankBalance ?? null,
      timestamp: null,
      importedDate: null,
      approveStatus: s.ApproveStatus ?? null,
      remark: strOrNull(s.Remark),
      docs: buildRenewalPucDocuments(s),
    };
  }

  const s = record.student;
  return {
    name: s.ApplicantName || 'Unknown',
    vpid: strOrNull(s.VPIDNumber),
    gender: strOrNull(s.Gender),
    dob: strOrNull(s.DateOfBirth),
    email: strOrNull(s.EmailAddress),
    whatsapp: strOrNull(s.WhatsAppNumber),
    altNumber: strOrNull(s.AlternateNumber),
    district: strOrNull(s.District),
    otherDistrict: null,
    taluk: strOrNull(s.Taluk),
    address: strOrNull(s.ResidentialAddress),
    currentAddress: null,
    latestResult: strOrNull(s.LatestResultSemesterResult),
    scholarship: s.TotalScholarshipReceivedLastYear ?? null,
    donorName: strOrNull(s.LastYearDonorName),
    lettersCount: s.LettersWrittenToDonorLastYear ?? null,
    course: strOrNull(s.CourseStudyingApplying),
    courseYear: strOrNull(s.CurrentCourseYear),
    courseStream: strOrNull(s.CourseStream),
    collegeName: strOrNull(s.CollegeName),
    collegeType: strOrNull(s.CollegeType),
    collegeContact: strOrNull(s.CollegeContactNumber),
    collegeFees: s.ExpectedCollegeFees ?? null,
    totalExpenses: s.TotalEducationalExpenses ?? null,
    achievements: strOrNull(s.Achievements),
    invitedToCamp: strOrNull(s.InvitedToCamp),
    attendedCamp: strOrNull(s.AttendedCamp),
    campCount: s.NumberOfCampsAttended ?? null,
    campPlace: strOrNull(s.CampPlace),
    campDate: strOrNull(s.CampDate),
    vdssAttended: strOrNull(s.AttendedVDSSSession),
    vdssTopics: strOrNull(s.VDSSSessionTopics),
    accountHolder: strOrNull(s.AccountHolderName),
    accountNumber: strOrNull(s.BankAccountNumber),
    ifsc: strOrNull(s.IFSCCode),
    bankName: strOrNull(s.BankName),
    branchName: strOrNull(s.BranchName),
    parentBankBalance: s.ParentsBankBalance ?? null,
    timestamp: strOrNull(s.Timestamp),
    importedDate: strOrNull(s.ImportedDate),
    approveStatus: s.Approve ?? null,
    remark: strOrNull(s.Remarks),
    docs: buildRenewalPucImportedDocuments(s),
  };
}

/**
 * Mobile card for Renewal PUC Approval Grid (Normal & Imported).
 */
export default function RenewalPucApprovalCard({
  record,
  canApprove,
  isMutating = false,
  onViewDocuments,
  onApprove,
  onReject,
  onEdit,
  onDelete,
}: RenewalPucApprovalCardProps) {
  const v = normalizeRecord(record);
  const districtDisplay = v.otherDistrict || v.district;
  const locationText = [v.taluk, districtDisplay].filter(Boolean).join(' · ') || '—';
  const courseText = [v.course, v.courseYear, v.courseStream].filter(Boolean).join(' · ') || '—';
  const collegeText = [v.collegeName, v.collegeType].filter(Boolean).join(' · ') || '—';
  const donorText = v.donorName
    ? `${v.donorName}${v.lettersCount !== null ? ` · ${v.lettersCount} letters` : ''}`
    : v.lettersCount !== null
      ? `${v.lettersCount} letters`
      : '—';

  const metaText = [
    v.vpid ? `VPID ${v.vpid}` : 'No VPID',
    v.gender,
    v.dob ? `DOB ${formatDisplayDate(v.dob)}` : null,
  ]
    .filter(Boolean)
    .join(' · ');

  const detailSections: RenewalCardDetailSection[] = [
    {
      title: 'CONTACT & IDENTITY',
      fields: [
        { label: 'VP ID', value: v.vpid },
        { label: 'Email', value: v.email },
        { label: 'Alt Phone', value: v.altNumber },
        { label: 'Gender', value: v.gender },
        { label: 'DOB', value: v.dob ? formatDisplayDate(v.dob) : null },
        { label: 'Timestamp', value: v.timestamp },
        { label: 'Imported Date', value: v.importedDate ? formatDisplayDate(v.importedDate) : null },
      ],
    },
    {
      title: 'ADDRESS',
      fields: [
        { label: 'Residential Address', value: v.address },
        { label: 'Current Address', value: v.currentAddress },
        { label: 'Taluk', value: v.taluk },
        { label: 'District', value: v.district },
        { label: 'Other District', value: v.otherDistrict },
      ],
    },
    {
      title: 'ACADEMICS, SCHOLARSHIP & COLLEGE',
      fields: [
        { label: 'Latest Result', value: v.latestResult ? formatPercentage(v.latestResult) : null },
        {
          label: 'Last Year Scholarship',
          value: v.scholarship !== null ? formatCurrency(v.scholarship) : null,
        },
        { label: 'Last Year Donor', value: v.donorName },
        { label: 'Letters Written', value: v.lettersCount !== null ? String(v.lettersCount) : null },
        { label: 'Achievements', value: v.achievements },
        { label: 'Course', value: v.course },
        { label: 'Course Year', value: v.courseYear },
        { label: 'Course Stream', value: v.courseStream },
        { label: 'College Name', value: v.collegeName },
        { label: 'College Type', value: v.collegeType },
        { label: 'College Contact', value: v.collegeContact },
        {
          label: 'Expected College Fees',
          value: v.collegeFees !== null ? formatCurrency(v.collegeFees) : null,
        },
        {
          label: 'Total Expenses',
          value: v.totalExpenses !== null ? formatCurrency(v.totalExpenses) : null,
        },
      ],
    },
    {
      title: 'CAMP & VDSS DETAILS',
      fields: [
        { label: 'Invited to Camp', value: v.invitedToCamp },
        { label: 'Attended Camp', value: v.attendedCamp },
        { label: 'Camp Count', value: v.campCount !== null ? String(v.campCount) : null },
        { label: 'Camp Place', value: v.campPlace },
        { label: 'Camp Date', value: v.campDate ? formatDisplayDate(v.campDate) : null },
        { label: 'VDSS Attended', value: v.vdssAttended },
        { label: 'VDSS Topics', value: v.vdssTopics },
      ],
    },
    {
      title: 'BANK DETAILS',
      fields: [
        { label: 'Account Holder', value: v.accountHolder },
        { label: 'Account Number', value: v.accountNumber },
        { label: 'IFSC Code', value: v.ifsc },
        { label: 'Bank Name', value: v.bankName },
        { label: 'Branch Name', value: v.branchName },
        {
          label: 'Parents Bank Balance',
          value: v.parentBankBalance !== null ? formatCurrency(v.parentBankBalance) : null,
        },
      ],
    },
  ];

  return (
    <RenewalCardShell
      studentName={v.name}
      metaText={metaText}
      approveStatus={v.approveStatus}
      canApprove={canApprove}
      isMutating={isMutating}
      kpis={[
        {
          label: 'LATEST RESULT & SCH.',
          value: formatPercentage(v.latestResult),
          sub: v.scholarship !== null ? `· ${formatCurrency(v.scholarship)}` : null,
          primary: true,
        },
        {
          label: 'FEES & EXPENSES',
          value: formatCurrency(v.collegeFees),
          sub: v.totalExpenses !== null ? `· Exp ${formatCurrency(v.totalExpenses)}` : null,
        },
      ]}
      summaryRows={[
        { label: 'Course', value: courseText },
        { label: 'College', value: collegeText },
        { label: 'Location', value: locationText },
        { label: 'Donor', value: donorText },
        { label: 'WhatsApp', phone: v.whatsapp || v.altNumber },
      ]}
      remark={v.remark}
      detailSections={detailSections}
      documents={v.docs}
      onViewDocuments={() => onViewDocuments(v.name, v.docs)}
      onApprove={() => onApprove(record)}
      onReject={() => onReject(record)}
      onEdit={record.mode === 'normal' && onEdit ? () => onEdit(record.student) : undefined}
      onDelete={record.mode === 'normal' && onDelete ? () => onDelete(record.student) : undefined}
    />
  );
}
