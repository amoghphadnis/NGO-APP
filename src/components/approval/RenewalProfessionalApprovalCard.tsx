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
  buildRenewalProfessionalDocuments,
  StudentDocumentItem,
} from '@/components/approval/StudentDocumentsModal';
import { RawRenewalProfessionalStudent } from '@/types/renewalApproval';

interface RenewalProfessionalApprovalCardProps {
  student: RawRenewalProfessionalStudent;
  canApprove: boolean;
  isMutating?: boolean;
  onViewDocuments: (studentName: string, docs: StudentDocumentItem[]) => void;
  onApprove: (student: RawRenewalProfessionalStudent) => void;
  onReject: (student: RawRenewalProfessionalStudent) => void;
  onEdit?: (student: RawRenewalProfessionalStudent) => void;
  onDelete?: (student: RawRenewalProfessionalStudent) => void;
}

/**
 * Mobile card for Professional Renewal Approval Grid.
 */
export default function RenewalProfessionalApprovalCard({
  student,
  canApprove,
  isMutating = false,
  onViewDocuments,
  onApprove,
  onReject,
  onEdit,
  onDelete,
}: RenewalProfessionalApprovalCardProps) {
  const docs = buildRenewalProfessionalDocuments(student);
  const displayName = student.ApplicantName || 'Unknown';
  const districtDisplay = strOrNull(student.OtherDistrict) || strOrNull(student.District);
  const locationText =
    [strOrNull(student.Taluk), districtDisplay].filter(Boolean).join(' · ') || '—';

  const yearLabel =
    student.CurrentCourseYear !== null && student.CurrentCourseYear !== undefined && String(student.CurrentCourseYear).trim() !== ''
      ? `Year ${student.CurrentCourseYear}`
      : null;
  const courseText =
    [strOrNull(student.CourseStudyingApplying), yearLabel, strOrNull(student.CourseStream)]
      .filter(Boolean)
      .join(' · ') || '—';
  const collegeText =
    [strOrNull(student.CollegeName), strOrNull(student.CollegeType)]
      .filter(Boolean)
      .join(' · ') || '—';
  const donorText = strOrNull(student.DonorName)
    ? `${student.DonorName}${student.LettersWrittenToDonor != null ? ` · ${student.LettersWrittenToDonor} letters` : ''}`
    : student.LettersWrittenToDonor != null
      ? `${student.LettersWrittenToDonor} letters`
      : '—';

  const metaText = [
    student.VPIDNumber ? `VPID ${student.VPIDNumber}` : 'No VPID',
    strOrNull(student.Gender),
    student.CreatedDate ? `Applied ${formatDisplayDate(student.CreatedDate)}` : null,
  ]
    .filter(Boolean)
    .join(' · ');

  const detailSections: RenewalCardDetailSection[] = [
    {
      title: 'CONTACT & IDENTITY',
      fields: [
        { label: 'VP ID', value: strOrNull(student.VPIDNumber) },
        { label: 'Email', value: strOrNull(student.EmailID) },
        { label: 'Alt Number', value: strOrNull(student.AlternateNumber) },
        { label: 'Gender', value: strOrNull(student.Gender) },
        {
          label: 'Created Date',
          value: student.CreatedDate ? formatDisplayDate(student.CreatedDate) : null,
        },
      ],
    },
    {
      title: 'ADDRESS',
      fields: [
        { label: 'Residential Address', value: strOrNull(student.ResidentialAddress) },
        { label: 'Taluk', value: strOrNull(student.Taluk) },
        { label: 'District', value: strOrNull(student.District) },
        { label: 'Other District', value: strOrNull(student.OtherDistrict) },
      ],
    },
    {
      title: 'ACADEMICS, SCHOLARSHIP & ACHIEVEMENTS',
      fields: [
        {
          label: 'Latest Result %',
          value:
            student.LatestResultPercentage != null
              ? formatPercentage(student.LatestResultPercentage)
              : null,
        },
        {
          label: 'Scholarship Amount',
          value:
            student.TotalScholarshipAmount != null
              ? formatCurrency(student.TotalScholarshipAmount)
              : null,
        },
        { label: 'Donor Name', value: strOrNull(student.DonorName) },
        {
          label: 'Letters Written',
          value:
            student.LettersWrittenToDonor != null
              ? String(student.LettersWrittenToDonor)
              : null,
        },
        { label: 'Achievement', value: strOrNull(student.StudentAchievement) },
      ],
    },
    {
      title: 'COLLEGE & FEES',
      fields: [
        { label: 'Course', value: strOrNull(student.CourseStudyingApplying) },
        { label: 'Course Year', value: yearLabel },
        { label: 'Stream', value: strOrNull(student.CourseStream) },
        { label: 'College Name', value: strOrNull(student.CollegeName) },
        { label: 'College Type', value: strOrNull(student.CollegeType) },
        { label: 'College Contact', value: strOrNull(student.CollegeContactNumber) },
        {
          label: 'Expected College Fees',
          value:
            student.ExpectedCollegeFees != null
              ? formatCurrency(student.ExpectedCollegeFees)
              : null,
        },
        {
          label: 'Total Expenses',
          value:
            student.TotalEducationalExpenses != null
              ? formatCurrency(student.TotalEducationalExpenses)
              : null,
        },
      ],
    },
    {
      title: 'BANK DETAILS',
      fields: [
        { label: 'Account Holder', value: strOrNull(student.AccountHolderName) },
        { label: 'Account Number', value: strOrNull(student.BankAccountNumber) },
        { label: 'IFSC Code', value: strOrNull(student.IFSCCode) },
        { label: 'Bank Name', value: strOrNull(student.BankName) },
        { label: 'Branch Name', value: strOrNull(student.BankBranchName) },
        {
          label: 'Parents Bank Balance',
          value:
            student.ParentsBankBalance != null
              ? formatCurrency(student.ParentsBankBalance)
              : null,
        },
      ],
    },
  ];

  return (
    <RenewalCardShell
      studentName={displayName}
      metaText={metaText}
      approveStatus={student.ApproveStatus}
      canApprove={canApprove}
      isMutating={isMutating}
      kpis={[
        {
          label: 'LATEST RESULT & SCH.',
          value: formatPercentage(student.LatestResultPercentage),
          sub:
            student.TotalScholarshipAmount != null
              ? `· ${formatCurrency(student.TotalScholarshipAmount)}`
              : null,
          primary: true,
        },
        {
          label: 'FEES & EXPENSES',
          value: formatCurrency(student.ExpectedCollegeFees),
          sub:
            student.TotalEducationalExpenses != null
              ? `· Exp ${formatCurrency(student.TotalEducationalExpenses)}`
              : null,
        },
      ]}
      summaryRows={[
        { label: 'Course', value: courseText },
        { label: 'College', value: collegeText },
        { label: 'Location', value: locationText },
        { label: 'Donor', value: donorText },
        {
          label: 'WhatsApp',
          phone: strOrNull(student.WhatsAppNumber) || strOrNull(student.AlternateNumber),
        },
      ]}
      remark={student.Remarks}
      detailSections={detailSections}
      documents={docs}
      onViewDocuments={() => onViewDocuments(displayName, docs)}
      onApprove={() => onApprove(student)}
      onReject={() => onReject(student)}
      onEdit={onEdit ? () => onEdit(student) : undefined}
      onDelete={onDelete ? () => onDelete(student) : undefined}
    />
  );
}
