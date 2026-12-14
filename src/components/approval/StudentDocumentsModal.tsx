import { Ionicons } from '@expo/vector-icons';
import * as WebBrowser from 'expo-web-browser';
import { useVideoPlayer, VideoView } from 'expo-video';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Linking,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { resolveStudentMediaCandidates } from '@/api/pucApprovalApi';
import { colors } from '@/theme/colors';
import { withInterFontStyles } from '@/theme/interFont';
import { platform } from '@/theme/platform';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import { radius } from '@/theme/radius';
import { RawFormat11PucApprovalStudent } from '@/api/format11PucApprovalApi';
import { RawProfessionalFormat11ApprovalStudent } from '@/api/professionalFormat11ApprovalApi';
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

interface StudentDocumentsModalProps {
  visible: boolean;
  student?: PucApprovalStudent | null;
  studentName?: string;
  documents?: StudentDocumentItem[];
  onClose: () => void;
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

const KIND_BADGE: Record<
  StudentDocumentKind,
  { text: string; bg: string; fg: string; icon: React.ComponentProps<typeof Ionicons>['name'] }
> = {
  image: { text: 'IMG', bg: '#EEF2FF', fg: colors.primary, icon: 'image-outline' },
  pdf: { text: 'PDF', bg: '#FEE2E2', fg: '#B91C1C', icon: 'document-text-outline' },
  video: { text: 'VIDEO', bg: '#FEF3C7', fg: '#B45309', icon: 'videocam-outline' },
  link: { text: 'LINK', bg: '#E0F2FE', fg: '#0369A1', icon: 'link-outline' },
};

async function openExternalUrl(url: string) {
  try {
    if (Platform.OS === 'web') {
      await Linking.openURL(url);
      return;
    }
    await WebBrowser.openBrowserAsync(url);
  } catch {
    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert('Unable to open', 'Could not open this file or link on your device.');
    }
  }
}

function VideoPreviewModal({
  title,
  urls,
  onClose,
}: {
  title: string;
  urls: string[];
  onClose: () => void;
}) {
  const [attemptIndex, setAttemptIndex] = useState(0);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const currentUrl = urls[attemptIndex] ?? urls[0] ?? '';

  const player = useVideoPlayer(currentUrl, (p) => {
    p.loop = false;
    if (Platform.OS !== 'web') {
      p.play();
    }
  });

  useEffect(() => {
    setStatus('loading');
    setErrorMessage(null);

    const sub = player.addListener('statusChange', ({ status: nextStatus, error }) => {
      if (nextStatus === 'readyToPlay') {
        setStatus('ready');
      } else if (nextStatus === 'error') {
        if (attemptIndex + 1 < urls.length) {
          setAttemptIndex((idx) => idx + 1);
        } else {
          setStatus('error');
          setErrorMessage(error?.message || 'Could not load video.');
        }
      }
    });

    return () => {
      sub.remove();
    };
  }, [player, attemptIndex, urls.length]);

  return (
    <Modal visible transparent animationType="fade" statusBarTranslucent onRequestClose={onClose}>
      <View style={styles.previewBackdrop}>
        <View style={styles.previewCard}>
          <View style={styles.previewHeader}>
            <View style={styles.previewTitleRow}>
              <View style={[styles.kindBadge, { backgroundColor: KIND_BADGE.video.bg }]}>
                <Text style={[styles.kindBadgeText, { color: KIND_BADGE.video.fg }]}>VIDEO</Text>
              </View>
              <Text style={styles.previewTitle} numberOfLines={1}>
                {title}
              </Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn} accessibilityLabel="Close video">
              <Ionicons name="close" size={22} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <View style={styles.videoFrame}>
            {status === 'error' ? (
              <View style={styles.imageErrorBox}>
                <Ionicons name="alert-circle-outline" size={32} color={colors.textSubtitle} />
                <Text style={styles.imageErrorText}>
                  {errorMessage || 'Unable to play this video in-app.'}
                </Text>
                <Text style={styles.errorUrlText} numberOfLines={2}>
                  {currentUrl}
                </Text>
              </View>
            ) : (
              <>
                <VideoView player={player} style={styles.videoView} contentFit="contain" nativeControls />
                {status === 'loading' && (
                  <View style={styles.videoLoadingOverlay} pointerEvents="none">
                    <ActivityIndicator size="large" color={colors.card} />
                  </View>
                )}
              </>
            )}
          </View>

          <View style={styles.previewFooter}>
            <TouchableOpacity
              style={styles.secondaryFooterBtn}
              onPress={() => openExternalUrl(currentUrl)}
              activeOpacity={0.75}
            >
              <Ionicons name="open-outline" size={16} color={colors.primary} />
              <Text style={styles.secondaryFooterBtnText}>Open External</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.primaryFooterBtn} onPress={onClose} activeOpacity={0.75}>
              <Text style={styles.primaryFooterBtnText}>Done</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

function ImagePreviewModal({
  title,
  urls,
  onClose,
}: {
  title: string;
  urls: string[];
  onClose: () => void;
}) {
  const [attemptIndex, setAttemptIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);

  const currentUrl = urls[attemptIndex] ?? urls[0] ?? '';

  return (
    <Modal visible transparent animationType="fade" statusBarTranslucent onRequestClose={onClose}>
      <View style={styles.previewBackdrop}>
        <View style={styles.previewCard}>
          <View style={styles.previewHeader}>
            <View style={styles.previewTitleRow}>
              <View style={[styles.kindBadge, { backgroundColor: KIND_BADGE.image.bg }]}>
                <Text style={[styles.kindBadgeText, { color: KIND_BADGE.image.fg }]}>IMG</Text>
              </View>
              <Text style={styles.previewTitle} numberOfLines={1}>
                {title}
              </Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn} accessibilityLabel="Close image">
              <Ionicons name="close" size={22} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <View style={styles.imageFrame}>
            {loading && !loadFailed && (
              <ActivityIndicator size="large" color={colors.primary} style={styles.imageLoader} />
            )}
            {loadFailed ? (
              <View style={styles.imageErrorBox}>
                <Ionicons name="alert-circle-outline" size={32} color={colors.textSecondary} />
                <Text style={styles.imageErrorText}>Could not render image preview.</Text>
              </View>
            ) : (
              <Image
                source={{ uri: currentUrl }}
                style={styles.previewImage}
                resizeMode="contain"
                onLoadEnd={() => setLoading(false)}
                onError={() => {
                  if (attemptIndex + 1 < urls.length) {
                    setAttemptIndex((idx) => idx + 1);
                  } else {
                    setLoading(false);
                    setLoadFailed(true);
                  }
                }}
              />
            )}
          </View>

          <View style={styles.previewFooter}>
            <TouchableOpacity
              style={styles.secondaryFooterBtn}
              onPress={() => openExternalUrl(currentUrl)}
              activeOpacity={0.75}
            >
              <Ionicons name="open-outline" size={16} color={colors.primary} />
              <Text style={styles.secondaryFooterBtnText}>Open External</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.primaryFooterBtn} onPress={onClose} activeOpacity={0.75}>
              <Text style={styles.primaryFooterBtnText}>Done</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

/**
 * Displays all 8 student documents/links and opens Image, Video, PDF, or external Link previews on tap.
 */
export default function StudentDocumentsModal({
  visible,
  student,
  studentName,
  documents,
  onClose,
}: StudentDocumentsModalProps) {
  const [preview, setPreview] = useState<{
    title: string;
    kind: 'image' | 'video';
    urls: string[];
  } | null>(null);

  const docs = documents ?? (student ? buildStudentDocuments(student) : null);
  if (!visible || !docs) return null;

  const displayStudentName = studentName ?? student?.StudentName ?? 'Student';
  const uploadedCount = docs.filter((d) => Boolean(d.path)).length;

  const handleOpenDoc = (doc: StudentDocumentItem) => {
    if (doc.kind === 'image' || doc.kind === 'video') {
      const urls = resolveStudentMediaCandidates(doc.path, doc.preferredFolders);
      if (urls.length === 0) {
        Alert.alert('Not Available', `${doc.label} has not been uploaded.`);
        return;
      }
      setPreview({ title: doc.label, kind: doc.kind, urls });
      return;
    }

    const resolved =
      doc.kind === 'link'
        ? doc.path?.trim() || null
        : resolveStudentMediaCandidates(doc.path, doc.preferredFolders)[0] ?? null;

    if (!resolved) {
      Alert.alert('Not Available', `${doc.label} has not been uploaded.`);
      return;
    }

    if (doc.kind === 'link') {
      const linkUrl = /^https?:\/\//i.test(resolved)
        ? resolved
        : resolved.startsWith('/')
          ? `https://testserver.envisage-workflow.in${resolved}`
          : `https://${resolved}`;
      Linking.openURL(linkUrl).catch(() => openExternalUrl(linkUrl));
      return;
    }

    void openExternalUrl(resolved);
  };

  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent onRequestClose={onClose}>
      <TouchableOpacity style={styles.backdrop} activeOpacity={1} onPress={onClose}>
        <TouchableOpacity
          activeOpacity={1}
          style={styles.dialog}
          onPress={(e) => e.stopPropagation()}
        >
          <View style={styles.header}>
            <View style={styles.headerIdentity}>
              <Text style={styles.title}>Student Documents</Text>
              <Text style={styles.subtitle} numberOfLines={1}>
                {displayStudentName} · {uploadedCount}/{docs.length} available
              </Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              style={styles.closeBtn}
              accessibilityRole="button"
              accessibilityLabel="Close documents modal"
            >
              <Ionicons name="close" size={22} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.listScroll} contentContainerStyle={styles.listContent}>
            {docs.map((doc) => {
              const hasFile = Boolean(doc.path);
              const badge = KIND_BADGE[doc.kind];
              const fileLabel = doc.path
                ? doc.path.split('/').pop() || doc.path
                : 'Not uploaded';

              return (
                <TouchableOpacity
                  key={doc.key}
                  style={[styles.docRow, !hasFile && styles.docRowDisabled]}
                  onPress={() => handleOpenDoc(doc)}
                  disabled={!hasFile}
                  activeOpacity={0.75}
                >
                  <View style={[styles.kindBadge, { backgroundColor: badge.bg }]}>
                    <Text style={[styles.kindBadgeText, { color: badge.fg }]}>{badge.text}</Text>
                  </View>

                  <View style={styles.docTextCol}>
                    <Text style={styles.docLabel} numberOfLines={1}>
                      {doc.label}
                    </Text>
                    <Text style={styles.docPath} numberOfLines={1}>
                      {fileLabel}
                    </Text>
                  </View>

                  {hasFile ? (
                    <View style={styles.viewPill}>
                      <Text style={styles.viewPillText}>View</Text>
                      <Ionicons name="chevron-forward" size={14} color={colors.primary} />
                    </View>
                  ) : (
                    <Text style={styles.missingText}>Missing</Text>
                  )}
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </TouchableOpacity>
      </TouchableOpacity>

      {preview?.kind === 'image' && (
        <ImagePreviewModal
          title={preview.title}
          urls={preview.urls}
          onClose={() => setPreview(null)}
        />
      )}

      {preview?.kind === 'video' && (
        <VideoPreviewModal
          title={preview.title}
          urls={preview.urls}
          onClose={() => setPreview(null)}
        />
      )}
    </Modal>
  );
}

const styles = StyleSheet.create(
  withInterFontStyles({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.md,
  },
  dialog: {
    width: '100%',
    maxWidth: 460,
    maxHeight: '85%',
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    overflow: 'hidden',
    ...(platform.elevation.card as any),
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + spacing.xs,
    backgroundColor: colors.background,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerIdentity: {
    flex: 1,
    marginRight: spacing.sm,
  },
  title: {
    fontSize: platform.normalize.fontSize.h3,
    lineHeight: platform.normalize.lineHeight.h3,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  subtitle: {
    fontSize: platform.normalize.fontSize.small,
    lineHeight: platform.normalize.lineHeight.small,
    color: colors.textSecondary,
    marginTop: 2,
  },
  closeBtn: {
    minWidth: 36,
    minHeight: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listScroll: {
    maxHeight: 480,
  },
  listContent: {
    padding: spacing.md,
    gap: spacing.sm,
  },
  docRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.sm + spacing.xs,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  docRowDisabled: {
    backgroundColor: '#F9FAFB',
    opacity: 0.6,
  },
  kindBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radius.sm,
    minWidth: 50,
    alignItems: 'center',
  },
  kindBadgeText: {
    fontSize: typography.micro,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  docTextCol: {
    flex: 1,
    minWidth: 0,
  },
  docLabel: {
    fontSize: platform.normalize.fontSize.caption,
    lineHeight: platform.normalize.lineHeight.caption,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  docPath: {
    fontSize: platform.normalize.fontSize.small,
    lineHeight: platform.normalize.lineHeight.small,
    color: colors.textSecondary,
    marginTop: 1,
  },
  viewPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  viewPillText: {
    fontSize: platform.normalize.fontSize.small,
    fontWeight: '600',
    color: colors.primary,
  },
  missingText: {
    fontSize: platform.normalize.fontSize.small,
    color: colors.textSubtitle,
    fontWeight: '500',
  },
  previewBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.md,
  },
  previewCard: {
    width: '100%',
    maxWidth: 460,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    overflow: 'hidden',
  },
  previewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  previewTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flex: 1,
    minWidth: 0,
  },
  previewTitle: {
    fontSize: platform.normalize.fontSize.body,
    fontWeight: '700',
    color: colors.textPrimary,
    flex: 1,
  },
  imageFrame: {
    height: 320,
    backgroundColor: '#111827',
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageLoader: {
    position: 'absolute',
    zIndex: 1,
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  imageErrorBox: {
    alignItems: 'center',
    gap: spacing.xs,
    padding: spacing.md,
  },
  imageErrorText: {
    color: colors.textSubtitle,
    fontSize: platform.normalize.fontSize.caption,
    textAlign: 'center',
  },
  errorUrlText: {
    color: colors.textSubtitle,
    fontSize: typography.micro,
    textAlign: 'center',
    opacity: 0.8,
  },
  videoFrame: {
    height: 280,
    backgroundColor: '#000000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  videoView: {
    width: '100%',
    height: '100%',
  },
  videoLoadingOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  previewFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  secondaryFooterBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: platform.button.sm.minHeight,
    paddingHorizontal: platform.button.sm.paddingHorizontal,
    borderRadius: platform.button.sm.borderRadius,
    backgroundColor: '#EEF2FF',
  },
  secondaryFooterBtnText: {
    color: colors.primary,
    fontSize: platform.button.sm.fontSize,
    fontWeight: platform.button.sm.fontWeight,
  },
  primaryFooterBtn: {
    minHeight: platform.button.sm.minHeight,
    paddingHorizontal: platform.button.sm.paddingHorizontal,
    borderRadius: platform.button.sm.borderRadius,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryFooterBtnText: {
    color: colors.card,
    fontSize: platform.button.sm.fontSize,
    fontWeight: platform.button.sm.fontWeight,
  },
}));
