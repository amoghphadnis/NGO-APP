import { RawFormat11PucApprovalStudent } from '@/api/approval/format11PucApprovalApi';
import { RawProfessionalFormat11ApprovalStudent } from '@/api/approval/professionalFormat11ApprovalApi';
import {
  RawPayanaApprovalStudent,
  RawPayanaImportedStudent,
  RawProfessionalApprovalStudent,
  RawSemiProfessionalApprovalStudent,
  RawSemiProfessionalImportedStudent,
} from '@/types/approval';
import { HouseVisitApprovalItem, HouseVisitApprovalProgram } from '@/types/houseVisitApproval';
import { PucApprovalStudent, PucImportedStudent } from '@/types/pucApproval';
import {
  RawRenewalPayanaImportedStudent,
  RawRenewalPayanaStudent,
  RawRenewalProfessionalStudent,
  RawRenewalPucImportedStudent,
  RawRenewalPucStudent,
} from '@/types/renewalApproval';
import { splitCommaPaths } from '@/components/approval/approvalCardUtils';

export type StudentDocumentKind = 'image' | 'pdf' | 'video' | 'link';

export interface StudentDocumentItem {
  key: string;
  label: string;
  kind: StudentDocumentKind;
  path: string | null;
  preferredFolders?: readonly string[];
}

function inferDocumentKind(path: string | null, fallback: StudentDocumentKind): StudentDocumentKind {
  if (!path) return fallback;
  const clean = path.split('?')[0].trim().toLowerCase();
  if (clean.endsWith('.pdf')) return 'pdf';
  if (/\.(mp4|mov|webm|mkv|avi|m4v)$/.test(clean)) return 'video';
  if (/\.(png|jpe?g|webp|gif|bmp)$/.test(clean)) return 'image';
  return fallback;
}

export function buildStudentDocuments(student: PucApprovalStudent): StudentDocumentItem[] {
  return [
    {
      key: 'photo',
      label: 'Student Recent Photo',
      kind: inferDocumentKind(student.StudentPhotoPath, 'image'),
      path: student.StudentPhotoPath,
    },
    {
      key: 'sslc',
      label: 'SSLC Marks Card',
      kind: inferDocumentKind(student.SSLCMarksCardPath, 'pdf'),
      path: student.SSLCMarksCardPath,
    },
    {
      key: 'bill',
      label: 'Electricity Bill',
      kind: inferDocumentKind(student.ElectricityBillPath, 'image'),
      path: student.ElectricityBillPath,
    },
    {
      key: 'ration',
      label: 'Ration Card',
      kind: inferDocumentKind(student.RationCardPath, 'pdf'),
      path: student.RationCardPath,
    },
    {
      key: 'income',
      label: 'Income Certificate',
      kind: inferDocumentKind(student.IncomeCertificatePath, 'pdf'),
      path: student.IncomeCertificatePath,
    },
    {
      key: 'family',
      label: 'Family Photo',
      kind: inferDocumentKind(student.FamilyPhotoPath, 'image'),
      path: student.FamilyPhotoPath,
    },
    {
      key: 'video',
      label: 'House Video',
      kind: inferDocumentKind(student.HouseVideoPath, 'video'),
      path: student.HouseVideoPath,
    },
    {
      key: 'link',
      label: 'House Visit Link',
      kind: 'link',
      path: student.HouseVisitLink,
    },
  ];
}

export function buildPucImportedDocuments(student: PucImportedStudent): StudentDocumentItem[] {
  return [
    {
      key: 'photo',
      label: 'Student Recent Photo',
      kind: inferDocumentKind(student.StudentPhotoPath, 'image'),
      path: student.StudentPhotoPath,
    },
    {
      key: 'sslc',
      label: 'SSLC Marks Card',
      kind: inferDocumentKind(student.SSLCMarksCardPath, 'pdf'),
      path: student.SSLCMarksCardPath,
    },
    {
      key: 'bill',
      label: 'Electricity Bill',
      kind: inferDocumentKind(student.ElectricityBillPath, 'image'),
      path: student.ElectricityBillPath,
    },
    {
      key: 'ration',
      label: 'Ration Card',
      kind: inferDocumentKind(student.RationCardPath, 'pdf'),
      path: student.RationCardPath,
    },
    {
      key: 'income',
      label: 'Income Certificate',
      kind: inferDocumentKind(student.IncomeCertificatePath, 'pdf'),
      path: student.IncomeCertificatePath,
    },
    {
      key: 'family',
      label: 'Family Photo',
      kind: inferDocumentKind(student.FamilyPhotoPath, 'image'),
      path: student.FamilyPhotoPath,
    },
    {
      key: 'video',
      label: 'House Video',
      kind: inferDocumentKind(student.HouseVideoPath, 'video'),
      path: student.HouseVideoPath,
    },
  ];
}

export function buildProfessionalDocuments(
  student: RawProfessionalApprovalStudent
): StudentDocumentItem[] {
  return [
    {
      key: 'selfie',
      label: 'Student Selfie',
      kind: inferDocumentKind(student.StudentSelfiePath ?? null, 'image'),
      path: student.StudentSelfiePath ?? null,
    },
    {
      key: 'ranksheet',
      label: 'CET / NEET Rank Sheet',
      kind: inferDocumentKind(student.CETNEETRankSheetPath ?? null, 'pdf'),
      path: student.CETNEETRankSheetPath ?? null,
    },
    {
      key: 'dwelling',
      label: 'Dwelling Unit Photo',
      kind: inferDocumentKind(student.DwellingUnitPhotoPath ?? null, 'image'),
      path: student.DwellingUnitPhotoPath ?? null,
    },
    {
      key: 'marks12',
      label: '12th Marks Sheet',
      kind: inferDocumentKind(student.MarksSheet12Path ?? null, 'pdf'),
      path: student.MarksSheet12Path ?? null,
    },
    {
      key: 'letter',
      label: 'Request Letter',
      kind: inferDocumentKind(student.RequestLetterPath ?? null, 'pdf'),
      path: student.RequestLetterPath ?? null,
    },
    {
      key: 'video',
      label: 'House Video',
      kind: inferDocumentKind(student.HouseVideoPath ?? null, 'video'),
      path: student.HouseVideoPath ?? null,
    },
    {
      key: 'bill',
      label: 'Electricity Bill',
      kind: inferDocumentKind(student.ElectricityBillPath ?? null, 'pdf'),
      path: student.ElectricityBillPath ?? null,
    },
    {
      key: 'income',
      label: 'Income Certificate',
      kind: inferDocumentKind(student.IncomeCertificatePath ?? null, 'pdf'),
      path: student.IncomeCertificatePath ?? null,
    },
    {
      key: 'ration',
      label: 'Ration Card',
      kind: inferDocumentKind(student.RationCardPath ?? null, 'pdf'),
      path: student.RationCardPath ?? null,
    },
    {
      key: 'maplink',
      label: 'Google Map Link',
      kind: 'link',
      path: student.GoogleMapLink ?? null,
    },
  ];
}

export function buildSemiProfessionalDocuments(
  student: RawSemiProfessionalApprovalStudent
): StudentDocumentItem[] {
  const cetSheetPath = student.CETRankSheetPath ?? student.CETNEETRankSheetPath ?? null;
  return [
    {
      key: 'selfie',
      label: 'Student Selfie',
      kind: inferDocumentKind(student.StudentSelfiePath ?? null, 'image'),
      path: student.StudentSelfiePath ?? null,
    },
    {
      key: 'cetrank',
      label: 'CET Rank Sheet',
      kind: inferDocumentKind(cetSheetPath, 'pdf'),
      path: cetSheetPath,
    },
    {
      key: 'ptrank',
      label: 'PT Rank Sheet',
      kind: inferDocumentKind(student.PTRankSheetPath ?? null, 'pdf'),
      path: student.PTRankSheetPath ?? null,
    },
    {
      key: 'dwelling',
      label: 'Dwelling Unit Photo',
      kind: inferDocumentKind(student.DwellingUnitPhotoPath ?? null, 'image'),
      path: student.DwellingUnitPhotoPath ?? null,
    },
    {
      key: 'marks12',
      label: '12th Marks Sheet',
      kind: inferDocumentKind(student.MarksSheet12Path ?? null, 'pdf'),
      path: student.MarksSheet12Path ?? null,
    },
    {
      key: 'letter',
      label: 'Hand Written Request Letter',
      kind: inferDocumentKind(student.RequestLetterPath ?? null, 'pdf'),
      path: student.RequestLetterPath ?? null,
    },
    {
      key: 'video',
      label: 'House Video',
      kind: inferDocumentKind(student.HouseVideoPath ?? null, 'video'),
      path: student.HouseVideoPath ?? null,
    },
    {
      key: 'bill',
      label: 'Electricity Bill',
      kind: inferDocumentKind(student.ElectricityBillPath ?? null, 'pdf'),
      path: student.ElectricityBillPath ?? null,
    },
    {
      key: 'income',
      label: 'Income Certificate',
      kind: inferDocumentKind(student.IncomeCertificatePath ?? null, 'pdf'),
      path: student.IncomeCertificatePath ?? null,
    },
    {
      key: 'ration',
      label: 'Ration Card',
      kind: inferDocumentKind(student.RationCardPath ?? null, 'pdf'),
      path: student.RationCardPath ?? null,
    },
    {
      key: 'maplink',
      label: 'Google Map Link',
      kind: 'link',
      path: student.GoogleMapLink ?? null,
    },
  ];
}

export function buildSemiProfessionalImportedDocuments(
  student: RawSemiProfessionalImportedStudent
): StudentDocumentItem[] {
  return [
    {
      key: 'selfie',
      label: 'Student Selfie',
      kind: inferDocumentKind(student.StudentSelfiePath ?? null, 'image'),
      path: student.StudentSelfiePath ?? null,
    },
    {
      key: 'cetrank',
      label: 'CET Rank Sheet',
      kind: inferDocumentKind(student.CETRankSheetPath ?? null, 'pdf'),
      path: student.CETRankSheetPath ?? null,
    },
    {
      key: 'dwelling',
      label: 'Dwelling Unit Photo',
      kind: inferDocumentKind(student.DwellingUnitPhotographPath ?? null, 'image'),
      path: student.DwellingUnitPhotographPath ?? null,
    },
    {
      key: 'marks12',
      label: '12th Marks Sheet',
      kind: inferDocumentKind(student.MarksSheet12thPath ?? null, 'pdf'),
      path: student.MarksSheet12thPath ?? null,
    },
    {
      key: 'video',
      label: 'House Video',
      kind: inferDocumentKind(student.HouseVideoPath ?? null, 'video'),
      path: student.HouseVideoPath ?? null,
    },
    {
      key: 'bill',
      label: 'Electricity Bill',
      kind: inferDocumentKind(student.ElectricityBillPath ?? null, 'pdf'),
      path: student.ElectricityBillPath ?? null,
    },
    {
      key: 'income',
      label: 'Income Certificate',
      kind: inferDocumentKind(student.IncomeCertificatePath ?? null, 'pdf'),
      path: student.IncomeCertificatePath ?? null,
    },
    {
      key: 'ration',
      label: 'Ration Card',
      kind: inferDocumentKind(student.RationCardPath ?? null, 'pdf'),
      path: student.RationCardPath ?? null,
    },
    {
      key: 'maplink',
      label: 'Google Map Link',
      kind: 'link',
      path: student.HomeAddressGoogleMapLink ?? null,
    },
  ];
}

export function buildPayanaDocuments(
  student: RawPayanaApprovalStudent
): StudentDocumentItem[] {
  return [
    {
      key: 'photo',
      label: 'Student Photo',
      kind: inferDocumentKind(student.StudentPhotoPath ?? null, 'image'),
      path: student.StudentPhotoPath ?? null,
    },
    {
      key: 'markscard',
      label: 'Latest Marks Card',
      kind: inferDocumentKind(student.MarksCardPath ?? null, 'pdf'),
      path: student.MarksCardPath ?? null,
    },
    {
      key: 'passbook',
      label: 'Bank Passbook Front Page',
      kind: inferDocumentKind(student.BankPassbookPath ?? null, 'pdf'),
      path: student.BankPassbookPath ?? null,
    },
    {
      key: 'aadhar',
      label: 'Aadhaar Card',
      kind: inferDocumentKind(student.AadharPath ?? null, 'pdf'),
      path: student.AadharPath ?? null,
    },
    {
      key: 'dwelling',
      label: 'Dwelling Unit Photo',
      kind: inferDocumentKind(student.HousePhotoPath ?? null, 'image'),
      path: student.HousePhotoPath ?? null,
    },
    {
      key: 'visitlink',
      label: 'House Visit Link',
      kind: 'link',
      path: student.HouseVisitLink ?? null,
    },
  ];
}

export function buildPayanaImportedDocuments(
  student: RawPayanaImportedStudent
): StudentDocumentItem[] {
  return [
    {
      key: 'photo',
      label: 'Student Selfie Photo',
      kind: inferDocumentKind(student.StudentSelfiePhotoPath ?? null, 'image'),
      path: student.StudentSelfiePhotoPath ?? null,
    },
    {
      key: 'markscard',
      label: 'Latest Marks Sheet',
      kind: inferDocumentKind(student.LatestMarkSheetPath ?? null, 'pdf'),
      path: student.LatestMarkSheetPath ?? null,
    },
    {
      key: 'passbook',
      label: 'Student Bank Passbook',
      kind: inferDocumentKind(student.StudentBankPassbookPath ?? null, 'pdf'),
      path: student.StudentBankPassbookPath ?? null,
    },
    {
      key: 'aadhar',
      label: 'Aadhaar Card',
      kind: inferDocumentKind(student.StudentAadharCardPath ?? null, 'pdf'),
      path: student.StudentAadharCardPath ?? null,
    },
    {
      key: 'dwelling',
      label: 'Dwelling Unit Photo',
      kind: inferDocumentKind(student.DwellingUnitPhotoPath ?? null, 'image'),
      path: student.DwellingUnitPhotoPath ?? null,
    },
    {
      key: 'feesreceipt',
      label: 'Fees Receipt',
      kind: inferDocumentKind(student.FeesReceiptPath ?? null, 'pdf'),
      path: student.FeesReceiptPath ?? null,
    },
  ];
}

export function buildFormat11PucDocuments(
  student: RawFormat11PucApprovalStudent
): StudentDocumentItem[] {
  return [
    {
      key: 'selfie',
      label: 'Student Selfie',
      kind: inferDocumentKind(student.StudentSelfiePath ?? null, 'image'),
      path: student.StudentSelfiePath ?? null,
    },
    {
      key: 'sslc',
      label: 'SSLC Marks Card',
      kind: inferDocumentKind(student.SSLCMarksCardPath ?? null, 'pdf'),
      path: student.SSLCMarksCardPath ?? null,
    },
    {
      key: 'feereceipt',
      label: 'Fee Receipt',
      kind: inferDocumentKind(student.FeeReceiptPath ?? null, 'pdf'),
      path: student.FeeReceiptPath ?? null,
    },
    {
      key: 'passbook',
      label: 'Bank Passbook',
      kind: inferDocumentKind(student.BankPassbookPath ?? null, 'pdf'),
      path: student.BankPassbookPath ?? null,
    },
    {
      key: 'aadhaar',
      label: 'Aadhaar Card',
      kind: inferDocumentKind(student.AadhaarCardPath ?? null, 'pdf'),
      path: student.AadhaarCardPath ?? null,
    },
  ];
}

export function buildFormat11ProfessionalDocuments(
  student: RawProfessionalFormat11ApprovalStudent
): StudentDocumentItem[] {
  return [
    {
      key: 'photo',
      label: 'Student Photo',
      kind: inferDocumentKind(student.StudentPhotoPath ?? null, 'image'),
      path: student.StudentPhotoPath ?? null,
    },
    {
      key: 'pucmarks',
      label: 'PUC Marks Card',
      kind: inferDocumentKind(student.PUCMarksCardPath ?? null, 'pdf'),
      path: student.PUCMarksCardPath ?? null,
    },
    {
      key: 'income',
      label: 'Income Certificate',
      kind: inferDocumentKind(student.IncomeCertificatePath ?? null, 'pdf'),
      path: student.IncomeCertificatePath ?? null,
    },
    {
      key: 'ration',
      label: 'Ration Card',
      kind: inferDocumentKind(student.RationCardPath ?? null, 'pdf'),
      path: student.RationCardPath ?? null,
    },
    {
      key: 'bill',
      label: 'Electricity Bill',
      kind: inferDocumentKind(student.ElectricityBillPath ?? null, 'pdf'),
      path: student.ElectricityBillPath ?? null,
    },
    {
      key: 'collegeid',
      label: 'College ID Card',
      kind: inferDocumentKind(student.CollegeIDPath ?? null, 'pdf'),
      path: student.CollegeIDPath ?? null,
    },
    {
      key: 'admission',
      label: 'Admission Proof',
      kind: inferDocumentKind(student.AdmissionProofPath ?? null, 'pdf'),
      path: student.AdmissionProofPath ?? null,
    },
    {
      key: 'feesreceipt',
      label: 'Fees Receipt',
      kind: inferDocumentKind(student.FeesReceiptPath ?? null, 'pdf'),
      path: student.FeesReceiptPath ?? null,
    },
    {
      key: 'expenditure',
      label: 'Expenditure Certificate',
      kind: inferDocumentKind(student.ExpenditureCertificatePath ?? null, 'pdf'),
      path: student.ExpenditureCertificatePath ?? null,
    },
    {
      key: 'collegephoto',
      label: 'Photo in Front of College',
      kind: inferDocumentKind(student.CollegePhotoPath ?? null, 'image'),
      path: student.CollegePhotoPath ?? null,
    },
    {
      key: 'dwelling',
      label: 'Dwelling Unit Photo',
      kind: inferDocumentKind(student.DwellingPhotoPath ?? null, 'image'),
      path: student.DwellingPhotoPath ?? null,
    },
    {
      key: 'ranksheet',
      label: 'CET / NEET Rank Sheet',
      kind: inferDocumentKind(student.CET_NEET_RankSheetPath ?? null, 'pdf'),
      path: student.CET_NEET_RankSheetPath ?? null,
    },
    {
      key: 'passbook',
      label: 'Bank Passbook',
      kind: inferDocumentKind(student.BankPassbookPath ?? null, 'pdf'),
      path: student.BankPassbookPath ?? null,
    },
    {
      key: 'bankstatement',
      label: 'Bank Statement',
      kind: inferDocumentKind(student.BankStatementPath ?? null, 'pdf'),
      path: student.BankStatementPath ?? null,
    },
    {
      key: 'aadhaar',
      label: 'Aadhaar Card',
      kind: inferDocumentKind(student.AadharCardPath ?? null, 'pdf'),
      path: student.AadharCardPath ?? null,
    },
    {
      key: 'declaration',
      label: 'Self Declaration Letter',
      kind: inferDocumentKind(student.DeclarationLetterPath ?? null, 'pdf'),
      path: student.DeclarationLetterPath ?? null,
    },
    {
      key: 'visitlink',
      label: 'House Visit Link',
      kind: 'link',
      path: student.HouseVisitLink ?? null,
    },
  ];
}

const HOUSE_VISIT_MEDIA_FOLDERS = ['HouseDocUploads', 'Uploads', 'VPUploads'] as const;

export function buildHouseVisitDocuments(
  item: HouseVisitApprovalItem,
  program?: HouseVisitApprovalProgram
): StudentDocumentItem[] {
  const rawUpload = item.raw?.Upload?.trim() || '';
  const uploadPaths = rawUpload
    ? rawUpload
        .split(',')
        .map((p) => p.trim())
        .filter(Boolean)
    : [];

  const docs: StudentDocumentItem[] =
    uploadPaths.length > 0
      ? uploadPaths.map((path, index) => ({
          key: `upload-${index}`,
          label: uploadPaths.length > 1 ? `Uploaded House File ${index + 1}` : 'Uploaded House Photo',
          kind: inferDocumentKind(path, 'image'),
          path,
          preferredFolders: HOUSE_VISIT_MEDIA_FOLDERS,
        }))
      : [
          {
            key: 'upload-empty',
            label: 'Uploaded House Photo',
            kind: 'image',
            path: null,
            preferredFolders: HOUSE_VISIT_MEDIA_FOLDERS,
          },
        ];

  const hasVisitLinkField =
    program === 'puc' || Boolean(item.raw && 'HouseVisitLink' in item.raw);

  if (hasVisitLinkField) {
    const visitLink =
      item.raw && 'HouseVisitLink' in item.raw ? item.raw.HouseVisitLink ?? null : null;
    docs.push({
      key: 'visitlink',
      label: 'House Visit Link',
      kind: 'link',
      path: visitLink,
    });
  }

  return docs;
}

const RENEWAL_PUC_MEDIA_FOLDERS = ['Uploads', 'VPUploads'] as const;
const RENEWAL_PROF_MEDIA_FOLDERS = ['PRUploads', 'Uploads'] as const;
const RENEWAL_PAYANA_MEDIA_FOLDERS = ['Uploads/Payana', 'Uploads'] as const;

function buildMultiPathItems(
  keyPrefix: string,
  baseLabel: string,
  rawPath: string | null | undefined,
  fallbackKind: StudentDocumentKind,
  preferredFolders: readonly string[]
): StudentDocumentItem[] {
  const paths = splitCommaPaths(rawPath);
  if (paths.length === 0) {
    return [
      {
        key: keyPrefix,
        label: baseLabel,
        kind: fallbackKind,
        path: null,
        preferredFolders,
      },
    ];
  }
  return paths.map((path, index) => ({
    key: paths.length > 1 ? `${keyPrefix}-${index}` : keyPrefix,
    label: paths.length > 1 ? `${baseLabel} ${index + 1}` : baseLabel,
    kind: inferDocumentKind(path, fallbackKind),
    path,
    preferredFolders,
  }));
}

export function buildRenewalPucDocuments(
  student: RawRenewalPucStudent
): StudentDocumentItem[] {
  return [
    {
      key: 'marksheet',
      label: 'Latest Marksheet / Result',
      kind: inferDocumentKind(student.MarksheetPath ?? null, 'pdf'),
      path: student.MarksheetPath ?? null,
      preferredFolders: RENEWAL_PUC_MEDIA_FOLDERS,
    },
    ...buildMultiPathItems(
      'donor-letter',
      'Thanking Letter to Donor',
      student.ThankingLetterPath,
      'pdf',
      RENEWAL_PUC_MEDIA_FOLDERS
    ),
    {
      key: 'volunteer-letter',
      label: 'Thanking Letter to Volunteer',
      kind: inferDocumentKind(student.ThankingVolunteerLetterPath ?? null, 'pdf'),
      path: student.ThankingVolunteerLetterPath ?? null,
      preferredFolders: RENEWAL_PUC_MEDIA_FOLDERS,
    },
    {
      key: 'passbook',
      label: 'Student Bank Passbook',
      kind: inferDocumentKind(student.PassbookPath ?? null, 'pdf'),
      path: student.PassbookPath ?? null,
      preferredFolders: RENEWAL_PUC_MEDIA_FOLDERS,
    },
    {
      key: 'photo',
      label: 'Student Latest Selfie / Photo',
      kind: inferDocumentKind(student.PhotoPath ?? null, 'image'),
      path: student.PhotoPath ?? null,
      preferredFolders: RENEWAL_PUC_MEDIA_FOLDERS,
    },
    {
      key: 'feesreceipt',
      label: 'Fee Receipt',
      kind: inferDocumentKind(student.FeesReceiptPath ?? null, 'pdf'),
      path: student.FeesReceiptPath ?? null,
      preferredFolders: RENEWAL_PUC_MEDIA_FOLDERS,
    },
    {
      key: 'video',
      label: 'Thanking Video for Donor',
      kind: inferDocumentKind(student.ThankingVideoPath ?? null, 'video'),
      path: student.ThankingVideoPath ?? null,
      preferredFolders: RENEWAL_PUC_MEDIA_FOLDERS,
    },
    ...(student.HouseVisitLink !== undefined
      ? [
          {
            key: 'visitlink',
            label: 'House Visit Link',
            kind: 'link' as const,
            path: student.HouseVisitLink ?? null,
          },
        ]
      : []),
  ];
}

export function buildRenewalPucImportedDocuments(
  student: RawRenewalPucImportedStudent
): StudentDocumentItem[] {
  return [
    {
      key: 'marksheet',
      label: 'Latest Marksheet',
      kind: inferDocumentKind(student.LatestMarksheetPath ?? null, 'pdf'),
      path: student.LatestMarksheetPath ?? null,
      preferredFolders: RENEWAL_PUC_MEDIA_FOLDERS,
    },
    ...buildMultiPathItems(
      'donor-letter',
      'Thanking Letter to Donor',
      student.ThankingLetterDonorPath,
      'pdf',
      RENEWAL_PUC_MEDIA_FOLDERS
    ),
    {
      key: 'volunteer-letter',
      label: 'Thanking Letter to Volunteer',
      kind: inferDocumentKind(student.ThankingLetterVolunteerPath ?? null, 'pdf'),
      path: student.ThankingLetterVolunteerPath ?? null,
      preferredFolders: RENEWAL_PUC_MEDIA_FOLDERS,
    },
    {
      key: 'passbook',
      label: 'Student Bank Passbook',
      kind: inferDocumentKind(student.StudentBankPassbookPath ?? null, 'pdf'),
      path: student.StudentBankPassbookPath ?? null,
      preferredFolders: RENEWAL_PUC_MEDIA_FOLDERS,
    },
  ];
}

export function buildRenewalProfessionalDocuments(
  student: RawRenewalProfessionalStudent
): StudentDocumentItem[] {
  return [
    {
      key: 'marksheet',
      label: 'Latest Marksheet',
      kind: inferDocumentKind(student.LatestMarksheetFilePath ?? null, 'pdf'),
      path: student.LatestMarksheetFilePath ?? null,
      preferredFolders: RENEWAL_PROF_MEDIA_FOLDERS,
    },
    {
      key: 'passbook',
      label: 'Student Bank Passbook',
      kind: inferDocumentKind(student.StudentPassbookFilePath ?? null, 'pdf'),
      path: student.StudentPassbookFilePath ?? null,
      preferredFolders: RENEWAL_PROF_MEDIA_FOLDERS,
    },
    {
      key: 'selfie',
      label: 'Student Selfie / Photo',
      kind: inferDocumentKind(student.StudentSelfieFilePath ?? null, 'image'),
      path: student.StudentSelfieFilePath ?? null,
      preferredFolders: RENEWAL_PROF_MEDIA_FOLDERS,
    },
    {
      key: 'college-photo',
      label: 'Photo in Front of College',
      kind: inferDocumentKind(student.CollegeFrontPhotoFilePath ?? null, 'image'),
      path: student.CollegeFrontPhotoFilePath ?? null,
      preferredFolders: RENEWAL_PROF_MEDIA_FOLDERS,
    },
    {
      key: 'feesreceipt',
      label: 'Fee Receipt',
      kind: inferDocumentKind(student.FeesReceiptPath ?? null, 'pdf'),
      path: student.FeesReceiptPath ?? null,
      preferredFolders: RENEWAL_PROF_MEDIA_FOLDERS,
    },
    {
      key: 'volunteer-letter',
      label: 'Thanking Letter to Volunteer',
      kind: inferDocumentKind(student.ThankingVolunteerLetterPath ?? null, 'pdf'),
      path: student.ThankingVolunteerLetterPath ?? null,
      preferredFolders: RENEWAL_PROF_MEDIA_FOLDERS,
    },
    ...buildMultiPathItems(
      'donor-letter',
      'Thanking Letter to Donor',
      student.ThankingDonarLetterPath,
      'pdf',
      RENEWAL_PROF_MEDIA_FOLDERS
    ),
    {
      key: 'parents-passbook',
      label: 'Parents Bank Passbook',
      kind: inferDocumentKind(student.ParentsPassbookFilePath ?? null, 'pdf'),
      path: student.ParentsPassbookFilePath ?? null,
      preferredFolders: RENEWAL_PROF_MEDIA_FOLDERS,
    },
    {
      key: 'video',
      label: 'Thanking Video',
      kind: inferDocumentKind(student.ThankingVideoFilePath ?? null, 'video'),
      path: student.ThankingVideoFilePath ?? null,
      preferredFolders: RENEWAL_PROF_MEDIA_FOLDERS,
    },
  ];
}

export function buildRenewalPayanaDocuments(
  student: RawRenewalPayanaStudent
): StudentDocumentItem[] {
  return [
    {
      key: 'marksheet',
      label: 'Latest Marksheet',
      kind: inferDocumentKind(student.MarksheetFile ?? null, 'pdf'),
      path: student.MarksheetFile ?? null,
      preferredFolders: RENEWAL_PAYANA_MEDIA_FOLDERS,
    },
    {
      key: 'feesreceipt',
      label: 'Fees Receipt',
      kind: inferDocumentKind(student.FeesReceiptFile ?? null, 'pdf'),
      path: student.FeesReceiptFile ?? null,
      preferredFolders: RENEWAL_PAYANA_MEDIA_FOLDERS,
    },
    {
      key: 'passbook',
      label: 'Student Bank Passbook',
      kind: inferDocumentKind(student.PassbookFile ?? null, 'pdf'),
      path: student.PassbookFile ?? null,
      preferredFolders: RENEWAL_PAYANA_MEDIA_FOLDERS,
    },
    {
      key: 'selfie',
      label: 'Student Latest Selfie',
      kind: inferDocumentKind(student.SelfieFile ?? null, 'image'),
      path: student.SelfieFile ?? null,
      preferredFolders: RENEWAL_PAYANA_MEDIA_FOLDERS,
    },
    {
      key: 'aadhaar',
      label: 'Aadhaar Card Photo',
      kind: inferDocumentKind(student.AadhaarFile ?? null, 'pdf'),
      path: student.AadhaarFile ?? null,
      preferredFolders: RENEWAL_PAYANA_MEDIA_FOLDERS,
    },
    ...buildMultiPathItems(
      'donor-letter',
      'Thanking Letter for Donor',
      student.ThankingLetter,
      'pdf',
      RENEWAL_PAYANA_MEDIA_FOLDERS
    ),
    {
      key: 'ranksheet',
      label: 'CET / NEET Rank Sheet',
      kind: inferDocumentKind(student.CET_NEET_RankSheetPath ?? null, 'pdf'),
      path: student.CET_NEET_RankSheetPath ?? null,
      preferredFolders: RENEWAL_PAYANA_MEDIA_FOLDERS,
    },
    ...(student.HouseVisitLink !== undefined
      ? [
          {
            key: 'visitlink',
            label: 'House Visit Link',
            kind: 'link' as const,
            path: student.HouseVisitLink ?? null,
          },
        ]
      : []),
  ];
}

export function buildRenewalPayanaImportedDocuments(
  student: RawRenewalPayanaImportedStudent
): StudentDocumentItem[] {
  return [
    {
      key: 'marksheet',
      label: 'Latest Marksheet',
      kind: inferDocumentKind(student.LatestMarkSheetSemesterResultPath ?? null, 'pdf'),
      path: student.LatestMarkSheetSemesterResultPath ?? null,
      preferredFolders: RENEWAL_PAYANA_MEDIA_FOLDERS,
    },
    {
      key: 'feesreceipt',
      label: 'Fees Receipt',
      kind: inferDocumentKind(student.FeesReceiptPath ?? null, 'pdf'),
      path: student.FeesReceiptPath ?? null,
      preferredFolders: RENEWAL_PAYANA_MEDIA_FOLDERS,
    },
    {
      key: 'passbook',
      label: 'Student Bank Passbook',
      kind: inferDocumentKind(student.StudentBankPassbookFirstPagePath ?? null, 'pdf'),
      path: student.StudentBankPassbookFirstPagePath ?? null,
      preferredFolders: RENEWAL_PAYANA_MEDIA_FOLDERS,
    },
    {
      key: 'selfie',
      label: 'Student Latest Selfie',
      kind: inferDocumentKind(student.StudentLatestSelfiePhotoPath ?? null, 'image'),
      path: student.StudentLatestSelfiePhotoPath ?? null,
      preferredFolders: RENEWAL_PAYANA_MEDIA_FOLDERS,
    },
    {
      key: 'aadhaar',
      label: 'Aadhaar Card Photo',
      kind: inferDocumentKind(student.StudentAadharCardPhotoPath ?? null, 'pdf'),
      path: student.StudentAadharCardPhotoPath ?? null,
      preferredFolders: RENEWAL_PAYANA_MEDIA_FOLDERS,
    },
  ];
}
