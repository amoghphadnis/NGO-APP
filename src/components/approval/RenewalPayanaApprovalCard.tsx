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
  buildRenewalPayanaDocuments,
  buildRenewalPayanaImportedDocuments,
  StudentDocumentItem,
} from '@/components/approval/StudentDocumentsModal';
import {
  RawRenewalPayanaImportedStudent,
  RawRenewalPayanaStudent,
} from '@/types/renewalApproval';

export type RenewalPayanaCardRecord =
  | { mode: 'normal'; student: RawRenewalPayanaStudent }
  | { mode: 'imported'; student: RawRenewalPayanaImportedStudent };

interface RenewalPayanaApprovalCardProps {
  record: RenewalPayanaCardRecord;
  canApprove: boolean;
  isMutating?: boolean;
  onViewDocuments: (studentName: string, docs: StudentDocumentItem[]) => void;
  onApprove: (record: RenewalPayanaCardRecord) => void;
  onReject: (record: RenewalPayanaCardRecord) => void;
  onEdit?: (student: RawRenewalPayanaStudent) => void;
  onDelete?: (student: RawRenewalPayanaStudent) => void;
}

interface NormalizedPayanaRenewalView {
  name: string;
  payanaId: string | null;
  dob: string | null;
  email: string | null;
  primaryPhone: string | null;
  altPhone: string | null;
  district: string | null;
  otherDistrict: string | null;
  taluk: string | null;
  areaType: string | null;
  caste: string | null;
  rAddress: string | null;
  cAddress: string | null;
  fatherOcc: string | null;
  motherOcc: string | null;
  otherOcc: string | null;
  familyIncome: string | number | null;
  bankBalance: string | number | null;
  collegeName: string | null;
  collegeType: string | null;
  collegeContact: string | null;
  course: string | null;
  stream: string | null;
  annualFees: string | number | null;
  totalExpenses: string | number | null;
  scholarship: string | number | null;
  donorName: string | null;
  lettersWritten: string | number | null;
  achievement: string | null;
  percentage: string | number | null;
  rank: string | null;
  invitedToCamp: string | null;
  attendedCamp: string | null;
  campCount: string | number | null;
  campPlace: string | null;
  vdssAttended: string | null;
  vdssTopics: string | null;
  accountHolder: string | null;
  accountNumber: string | null;
  ifsc: string | null;
  bankName: string | null;
  branchName: string | null;
  timestamp: string | null;
  importedDate: string | null;
  approveStatus: string | null;
  remark: string | null;
  docs: StudentDocumentItem[];
}

function normalizeRecord(record: RenewalPayanaCardRecord): NormalizedPayanaRenewalView {
  if (record.mode === 'normal') {
    const s = record.student;
    return {
      name: s.StudentName || 'Unknown',
      payanaId: strOrNull(s.PayanaId),
      dob: strOrNull(s.DateOfBirth),
      email: strOrNull(s.EmailId),
      primaryPhone: strOrNull(s.PrimaryNumber),
      altPhone: strOrNull(s.AlternateNumber),
      district: strOrNull(s.DistrictName),
      otherDistrict: strOrNull(s.OtherDistrict),
      taluk: strOrNull(s.Taluk),
      areaType: strOrNull(s.AreaTypeName),
      caste: strOrNull(s.CategoryName),
      rAddress: strOrNull(s.ResidentialAddress),
      cAddress: strOrNull(s.CurrentAddress),
      fatherOcc: strOrNull(s.FatherOccupation),
      motherOcc: strOrNull(s.MotherOccupation),
      otherOcc: strOrNull(s.OtherOccupation),
      familyIncome: s.FamilyIncome ?? null,
      bankBalance: s.BankBalance ?? null,
      collegeName: strOrNull(s.CollegeName),
      collegeType: strOrNull(s.CollegeTypeName),
      collegeContact: strOrNull(s.CollegeContact),
      course: strOrNull(s.CourseS),
      stream: strOrNull(s.CourseStream),
      annualFees: s.AnnualFees ?? null,
      totalExpenses: s.TotalExpenses ?? null,
      scholarship: s.ScholarshipAmount ?? null,
      donorName: strOrNull(s.DonorName),
      lettersWritten: s.LettersWritten ?? null,
      achievement: strOrNull(s.Achievement),
      percentage: s.Percentage ?? null,
      rank: strOrNull(s.CET_NEET_Rank),
      invitedToCamp: strOrNull(s.InvitedToCamp),
      attendedCamp: strOrNull(s.AttendedCamp),
      campCount: s.CampCount ?? null,
      campPlace: strOrNull(s.CampPlace),
      vdssAttended: strOrNull(s.VDSSAttended),
      vdssTopics: strOrNull(s.VDSS_Topics),
      accountHolder: strOrNull(s.AccountHolder),
      accountNumber: strOrNull(s.AccountNumber),
      ifsc: strOrNull(s.IFSC),
      bankName: strOrNull(s.BankName),
      branchName: strOrNull(s.Branch),
      timestamp: null,
      importedDate: null,
      approveStatus: s.ApproveStatus ?? null,
      remark: strOrNull(s.Remark),
      docs: buildRenewalPayanaDocuments(s),
    };
  }

  const s = record.student;
  return {
    name: s.StudentName || 'Unknown',
    payanaId: strOrNull(s.PayanaIDNumber),
    dob: strOrNull(s.DateOfBirth),
    email: strOrNull(s.EmailId) || strOrNull(s.EmailAddress),
    primaryPhone: strOrNull(s.PrimaryWhatsAppNumber),
    altPhone: strOrNull(s.AlternateNumber),
    district: strOrNull(s.District),
    otherDistrict: null,
    taluk: strOrNull(s.Taluk),
    areaType: strOrNull(s.Place),
    caste: strOrNull(s.Caste),
    rAddress: strOrNull(s.ResidentialAddress),
    cAddress: strOrNull(s.CurrentAddress),
    fatherOcc: strOrNull(s.FathersOccupation),
    motherOcc: strOrNull(s.MothersOccupation),
    otherOcc: null,
    familyIncome: s.FamilyAnnualIncome ?? null,
    bankBalance: s.ParentsBankBalance ?? null,
    collegeName: strOrNull(s.CollegeName),
    collegeType: strOrNull(s.CollegeSchoolType),
    collegeContact: strOrNull(s.CollegeContactNumber),
    course: strOrNull(s.CourseStudying),
    stream: strOrNull(s.CourseStream),
    annualFees: s.AnnualCollegeSchoolFees ?? null,
    totalExpenses: s.TotalEducationalExpensesForTheYear ?? null,
    scholarship: s.TotalScholarshipAmountReceived202526 ?? null,
    donorName: strOrNull(s.DonorName),
    lettersWritten: s.HowManyLettersYouWroteToDonorInLastYear ?? null,
    achievement: strOrNull(s.StudentAchievement202526),
    percentage: s.SecuredPercentageAcademicYear202526 ?? null,
    rank: null,
    invitedToCamp: null,
    attendedCamp: null,
    campCount: null,
    campPlace: null,
    vdssAttended: null,
    vdssTopics: null,
    accountHolder: strOrNull(s.AccountHolderNameAsPerPassbook),
    accountNumber: strOrNull(s.BankAccountNumber),
    ifsc: strOrNull(s.IFSCCode),
    bankName: strOrNull(s.BankName),
    branchName: strOrNull(s.BankBranchName),
    timestamp: strOrNull(s.Timestamp),
    importedDate: strOrNull(s.ImportedDate),
    approveStatus: s.Approve ?? null,
    remark: strOrNull(s.Remarks),
    docs: buildRenewalPayanaImportedDocuments(s),
  };
}

/**
 * Mobile card for Payana Renewal Approval Grid (Normal & Imported).
 */
export default function RenewalPayanaApprovalCard({
  record,
  canApprove,
  isMutating = false,
  onViewDocuments,
  onApprove,
  onReject,
  onEdit,
  onDelete,
}: RenewalPayanaApprovalCardProps) {
  const v = normalizeRecord(record);
  const districtDisplay = v.otherDistrict || v.district;
  const locationText =
    [v.taluk, districtDisplay, v.areaType].filter(Boolean).join(' · ') || '—';
  const courseText = [v.course, v.stream].filter(Boolean).join(' · ') || '—';
  const collegeText =
    [
      v.collegeName,
      v.collegeType,
      v.annualFees !== null ? formatCurrency(v.annualFees) : null,
    ]
      .filter(Boolean)
      .join(' · ') || '—';
  const donorText = v.donorName
    ? `${v.donorName}${v.lettersWritten !== null ? ` · ${v.lettersWritten} letters` : ''}`
    : v.lettersWritten !== null
      ? `${v.lettersWritten} letters`
      : '—';

  const metaText = [
    v.payanaId ? `Payana ID ${v.payanaId}` : 'No Payana ID',
    v.dob ? `DOB ${formatDisplayDate(v.dob)}` : null,
  ]
    .filter(Boolean)
    .join(' · ');

  const detailSections: RenewalCardDetailSection[] = [
    {
      title: 'CONTACT & IDENTITY',
      fields: [
        { label: 'Payana ID', value: v.payanaId },
        { label: 'Email', value: v.email },
        { label: 'Alt Phone', value: v.altPhone },
        { label: 'Place / Area', value: v.areaType },
        { label: 'Caste', value: v.caste },
        { label: 'DOB', value: v.dob ? formatDisplayDate(v.dob) : null },
        { label: 'Timestamp', value: v.timestamp },
        { label: 'Imported Date', value: v.importedDate ? formatDisplayDate(v.importedDate) : null },
      ],
    },
    {
      title: 'ADDRESS',
      fields: [
        { label: 'Residential Address', value: v.rAddress },
        { label: 'Current Address', value: v.cAddress },
        { label: 'Taluk', value: v.taluk },
        { label: 'District', value: v.district },
        { label: 'Other District', value: v.otherDistrict },
      ],
    },
    {
      title: 'FAMILY & OCCUPATION',
      fields: [
        { label: 'Father Occupation', value: v.fatherOcc },
        { label: 'Mother Occupation', value: v.motherOcc },
        { label: 'Other Occupation', value: v.otherOcc },
        {
          label: 'Family Annual Income',
          value: v.familyIncome !== null ? formatCurrency(v.familyIncome) : null,
        },
        {
          label: 'Parents Bank Balance',
          value: v.bankBalance !== null ? formatCurrency(v.bankBalance) : null,
        },
      ],
    },
    {
      title: 'ACADEMICS, SCHOLARSHIP & COLLEGE',
      fields: [
        { label: 'Secured %', value: v.percentage !== null ? formatPercentage(v.percentage) : null },
        { label: 'CET / NEET Rank', value: v.rank },
        {
          label: 'Last Year Scholarship',
          value: v.scholarship !== null ? formatCurrency(v.scholarship) : null,
        },
        { label: 'Donor Name', value: v.donorName },
        { label: 'Letters Written', value: v.lettersWritten !== null ? String(v.lettersWritten) : null },
        { label: 'Achievement', value: v.achievement },
        { label: 'Course', value: v.course },
        { label: 'Stream', value: v.stream },
        { label: 'College Name', value: v.collegeName },
        { label: 'College Type', value: v.collegeType },
        { label: 'College Contact', value: v.collegeContact },
        {
          label: 'Annual Fees',
          value: v.annualFees !== null ? formatCurrency(v.annualFees) : null,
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
          label: 'RESULT % & RANK',
          value: formatPercentage(v.percentage),
          sub: v.rank ? `· Rank ${v.rank}` : null,
          primary: true,
        },
        {
          label: 'INCOME & SCH.',
          value: formatCurrency(v.familyIncome),
          sub: v.scholarship !== null ? `· Sch ${formatCurrency(v.scholarship)}` : null,
        },
      ]}
      summaryRows={[
        { label: 'Course & Stream', value: courseText },
        { label: 'College & Fees', value: collegeText },
        { label: 'Location', value: locationText },
        { label: 'Donor', value: donorText },
        { label: 'Contact', phone: v.primaryPhone || v.altPhone },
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
