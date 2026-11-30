import { UploadedDocument } from '@/types/documents';
import { z } from 'zod';

const requiredDocument = z.custom<UploadedDocument>(
  (val) =>
    val != null &&
    typeof (val as UploadedDocument).file?.uri === 'string',
  { message: 'This document is required' }
);

export const renewalProfessionalGuidelinesSchema = z.object({});

export const renewalProfessionalPersonalSchema = z.object({
  applicantName: z.string().min(1, { message: 'Student name is required' }),
  vpidNumber: z.string().min(1, { message: 'VP ID number is required' }),
  whatsAppNumber: z.string().min(10, { message: 'WhatsApp number must be 10 digits' }).max(10),
  alternateNumber: z.string().max(10).optional().or(z.literal('')),
  emailID: z.string().email({ message: 'Valid email is required' }),
  district: z.string().min(1, { message: 'District is required' }),
  otherDistrict: z.string().optional().or(z.literal('')),
  taluk: z.string().min(1, { message: 'Taluk is required' }),
  residentialAddress: z.string().min(1, { message: 'Residential address is required' }),
  gender: z.string().min(1, { message: 'Gender is required' }),
});

export type RenewalProfessionalPersonalFormValues = z.infer<typeof renewalProfessionalPersonalSchema>;

export const renewalProfessionalAcademicSchema = z.object({
  studentAchievement: z.string().min(1, { message: 'Student achievement is required' }),
  latestResultPercentage: z.number().min(0, { message: 'Latest result is required' }),
  totalScholarshipAmount: z.number().min(0, { message: 'Scholarship amount must be a number' }),
  donorName: z.string().min(1, { message: 'Last year donor name is required' }),
  lettersWrittenToDonor: z.number().min(0, { message: 'Letters count is required' }),
  courseStudyingApplying: z.string().min(1, { message: 'Course is required' }),
  currentCourseYear: z.number().min(1).max(6),
  courseStream: z.string().min(1, { message: 'Course stream is required' }),
  collegeName: z.string().min(1, { message: 'College name is required' }),
  collegeContactNumber: z.string().min(1, { message: 'College contact number is required' }),
  collegeType: z.string().min(1, { message: 'College type is required' }),
  expectedCollegeFees: z.number().min(0, { message: 'College fees must be a number' }),
  totalEducationalExpenses: z.number().min(0, { message: 'Total expenses must be a number' }),
});

export type RenewalProfessionalAcademicFormValues = z.infer<typeof renewalProfessionalAcademicSchema>;

export const renewalProfessionalBankSchema = z.object({
  accountHolderName: z.string().min(1, { message: 'Account holder name is required' }),
  bankAccountNumber: z.string().min(1, { message: 'Account number is required' }),
  bankName: z.string().min(1, { message: 'Bank name is required' }),
  ifscCode: z.string().min(1, { message: 'IFSC code is required' }),
  bankBranchName: z.string().min(1, { message: 'Branch name is required' }),
  parentsBankBalance: z.number().min(0, { message: 'Parents bank balance is required' }),
});

export type RenewalProfessionalBankFormValues = z.infer<typeof renewalProfessionalBankSchema>;

export const renewalProfessionalDocumentSchema = z.object({
  latestMarksheetFile: requiredDocument,
  studentPassbookFile: requiredDocument,
  studentSelfieFile: requiredDocument,
  collegeFrontPhotoFile: requiredDocument,
  feesReceiptFile: requiredDocument,
  thankingVolunteerLetterFile: requiredDocument,
  thankingDonorLetterFile: requiredDocument,
  thankingVideoFile: z.custom<UploadedDocument>().optional(),
});

export type RenewalProfessionalDocumentFormValues = z.infer<typeof renewalProfessionalDocumentSchema>;

export const renewalProfessionalUnifiedFormSchema = z.object({
  personal: renewalProfessionalPersonalSchema,
  academic: renewalProfessionalAcademicSchema,
  bank: renewalProfessionalBankSchema,
  documents: renewalProfessionalDocumentSchema,
});

export type RenewalProfessionalUnifiedFormValues = z.infer<typeof renewalProfessionalUnifiedFormSchema>;

// Flat schema matching backend/legacy contract
export const renewalProfessionalSchema = z.object({
  // Section 1: Applicant Information
  applicantName: z.string().min(1, { message: 'Student name is required' }),
  vpidNumber: z.string().min(1, { message: 'VP ID is required' }),
  whatsAppNumber: z.string().min(10, { message: 'WhatsApp number must be 10 digits' }).max(10),
  alternateNumber: z.string().max(10).optional().or(z.literal('')),
  emailID: z.string().email({ message: 'Valid email is required' }),
  district: z.string().min(1, { message: 'District is required' }),
  otherDistrict: z.string().optional().or(z.literal('')),
  taluk: z.string().min(1, { message: 'Taluk is required' }),
  residentialAddress: z.string().min(1, { message: 'Residential address is required' }),
  gender: z.string().min(1, { message: 'Gender is required' }),

  // Section 2: Academic Details
  studentAchievement: z.string().min(1, { message: 'Student achievement is required' }),
  latestResultPercentage: z.number().min(0).max(100).optional(),
  totalScholarshipAmount: z.number().min(0).optional(),
  donorName: z.string().optional().or(z.literal('')),
  lettersWrittenToDonor: z.number().min(0).optional(),
  courseStudyingApplying: z.string().optional().or(z.literal('')),
  currentCourseYear: z.number().min(1).max(6).optional(),
  courseStream: z.string().optional().or(z.literal('')),
  collegeName: z.string().optional().or(z.literal('')),
  collegeContactNumber: z.string().max(10).optional().or(z.literal('')),
  collegeType: z.string().optional().or(z.literal('')),
  expectedCollegeFees: z.number().min(0).optional(),
  totalEducationalExpenses: z.number().min(0).optional(),

  // Section 3: Account Details
  accountHolderName: z.string().min(1, { message: 'Account holder name is required' }),
  bankAccountNumber: z.string().min(1, { message: 'Account number is required' }),
  bankName: z.string().min(1, { message: 'Bank name is required' }),
  ifscCode: z.string().min(1, { message: 'IFSC code is required' }),
  bankBranchName: z.string().min(1, { message: 'Branch name is required' }),
  parentsBankBalance: z.number().min(0).optional(),

  // Section 4: Documents (file fields)
  latestMarksheetFile: z.custom<UploadedDocument>().optional(),
  studentPassbookFile: z.custom<UploadedDocument>().optional(),
  studentSelfieFile: z.custom<UploadedDocument>().optional(),
  collegeFrontPhotoFile: z.custom<UploadedDocument>().optional(),
  thankingVideoFile: z.custom<UploadedDocument>().optional(),
  parentsPassbookFile: z.custom<UploadedDocument>().optional(),
  feesReceiptFile: z.custom<UploadedDocument>().optional(),
  thankingVolunteerLetterFile: z.custom<UploadedDocument>().optional(),
  thankingDonorLetterFile: z.custom<UploadedDocument>().optional(),

  // Terms Acceptance
  termsAccepted: z.boolean().optional(),
});

export type RenewalProfessionalFormValues = z.infer<typeof renewalProfessionalSchema>;
