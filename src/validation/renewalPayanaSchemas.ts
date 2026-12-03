import { UploadedDocument } from '@/types/documents';
import { requiredBankAccountSchema, requiredIfscSchema } from '@/utils/bankInput';
import {
  addDistinctAlternatePhoneCheck,
  optionalMobileSchema,
  optionalPhone10Schema,
  requiredMobileSchema,
} from '@/utils/phoneInput';
import { z } from 'zod';

const requiredDocument = z.custom<UploadedDocument>(
  (val) =>
    val != null &&
    typeof (val as UploadedDocument).file?.uri === 'string',
  { message: 'This document is required' }
);

export const renewalPayanaGuidelinesSchema = z.object({});

export const renewalPayanaPersonalSchema = z.object({
  emailId: z.string().email({ message: 'Valid email is required' }),
  district: z.string().min(1, { message: 'District is required' }),
  otherDistrict: z.string().optional().or(z.literal('')),
  taluk: z.string().min(1, { message: 'Taluk is required' }),
  payanaId: z.string().min(1, { message: 'Payana ID is required' }),
  studentName: z.string().min(1, { message: 'Student name is required' }),
  dateOfBirth: z.string().min(1, { message: 'Date of birth is required' }),
  residentialAddress: z.string().min(1, { message: 'Residential address is required' }),
  currentAddress: z.string().min(1, { message: 'Current address is required' }),
  primaryNumber: requiredMobileSchema('Enter a valid 10-digit WhatsApp number'),
  alternateNumber: optionalMobileSchema('Enter a valid 10-digit alternate number'),
  place: z.string().min(1, { message: 'Place is required' }),
  caste: z.string().min(1, { message: 'Caste is required' }),
}).refine(
  (data) => data.district !== '11' || (!!data.otherDistrict && data.otherDistrict.trim().length > 0),
  {
    message: 'Other district name is required',
    path: ['otherDistrict'],
  }
).superRefine(addDistinctAlternatePhoneCheck('primaryNumber', 'alternateNumber'));

export type RenewalPayanaPersonalFormValues = z.infer<typeof renewalPayanaPersonalSchema>;

export const renewalPayanaFamilySchema = z.object({
  fatherOccupation: z.string().min(1, { message: 'Father occupation is required' }),
  motherOccupation: z.string().min(1, { message: 'Mother occupation is required' }),
  otherOccupation: z.string().optional().or(z.literal('')),
  familyIncome: z.number({ message: 'Family annual income is required' }).min(0, { message: 'Family income must be a number' }),
  bankBalance: z.number().min(0).nullish(),
  collegeName: z.string().min(1, { message: 'College/School name is required' }),
  collegeType: z.string().min(1, { message: 'College/School type is required' }),
  collegeContact: optionalPhone10Schema('Enter a valid 10-digit college contact number'),
}).refine(
  (data) => data.motherOccupation !== '7' || (!!data.otherOccupation && data.otherOccupation.trim().length > 0),
  {
    message: "Please specify mother's occupation",
    path: ['otherOccupation'],
  }
);

export type RenewalPayanaFamilyFormValues = z.infer<typeof renewalPayanaFamilySchema>;

export const renewalPayanaAcademicSchema = z.object({
  courseS: z.string().min(1, { message: 'Course is required' }),
  courseStream: z.string().min(1, { message: 'Course stream is required' }),
  annualFees: z.number({ message: 'Annual fees is required' }).min(0, { message: 'Annual fees must be a number' }),
  totalExpenses: z.number({ message: 'Total expenses is required' }).min(0, { message: 'Total expenses must be a number' }),
  scholarshipAmount: z.number({ message: 'Scholarship amount is required' }).min(0, { message: 'Scholarship amount must be a number' }),
  donorName: z.string().min(1, { message: 'Donor name is required' }),
  lettersWritten: z.number().min(0).nullish(),
  achievement: z.string().optional().or(z.literal('')),
  percentage: z.number({ message: 'Secured percentage is required' }).min(0, { message: 'Secured percentage is required' }).max(100, { message: 'Percentage cannot exceed 100' }),
  cetNeetRank: z.number().min(0).nullish(),
});

export type RenewalPayanaAcademicFormValues = z.infer<typeof renewalPayanaAcademicSchema>;

export const renewalPayanaCampSchema = z.object({
  invitedToCamp: z.string().min(1, { message: 'This field is required' }),
  attendedCamp: z.string().min(1, { message: 'This field is required' }),
  campCount: z.number().min(0).nullish(),
  campPlace: z.string().optional().or(z.literal('')),
  vdssAttended: z.string().optional().or(z.literal('')),
  vdss_Topics: z.string().optional().or(z.literal('')),
}).superRefine((data, ctx) => {
  if (data.attendedCamp === 'Yes') {
    if (!data.campCount || data.campCount < 1) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Please select how many camps you attended',
        path: ['campCount'],
      });
    }
    if (!data.campPlace || data.campPlace.trim().length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Camp place is required',
        path: ['campPlace'],
      });
    }
  }
  if (data.vdssAttended === 'Yes' && (!data.vdss_Topics || data.vdss_Topics.trim().length === 0)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Please list topics covered in VDSS sessions',
      path: ['vdss_Topics'],
    });
  }
});

export type RenewalPayanaCampFormValues = z.infer<typeof renewalPayanaCampSchema>;

export const renewalPayanaBankSchema = z.object({
  accountHolder: z.string().min(1, { message: 'Account holder name is required' }),
  accountNumber: requiredBankAccountSchema(),
  ifsc: requiredIfscSchema(),
  bankName: z.string().min(1, { message: 'Bank name is required' }),
  branch: z.string().min(1, { message: 'Branch name is required' }),
});

export type RenewalPayanaBankFormValues = z.infer<typeof renewalPayanaBankSchema>;

export const renewalPayanaDocumentSchema = z.object({
  marksheetFile: requiredDocument,
  feesReceiptFile: requiredDocument,
  passbookFile: requiredDocument,
  selfieFile: requiredDocument,
  aadhaarFile: requiredDocument,
  thankingLetterFile: requiredDocument,
  cetNeetRankSheetFile: z.custom<UploadedDocument>().optional(),
});

export type RenewalPayanaDocumentFormValues = z.infer<typeof renewalPayanaDocumentSchema>;

export const renewalPayanaUnifiedFormSchema = z.object({
  personal: renewalPayanaPersonalSchema,
  family: renewalPayanaFamilySchema,
  academic: renewalPayanaAcademicSchema,
  camp: renewalPayanaCampSchema,
  bank: renewalPayanaBankSchema,
  documents: renewalPayanaDocumentSchema,
});

export type RenewalPayanaUnifiedFormValues = z.infer<typeof renewalPayanaUnifiedFormSchema>;

// Flat schema matching backend/legacy contract
export const renewalPayanaSchema = z.object({
  // Required fields
  emailId: z.string().email({ message: 'Valid email is required' }),
  studentName: z.string().min(1, { message: 'Student name is required' }),

  // Basic info
  district: z.string().optional().or(z.literal('')),
  otherDistrict: z.string().optional().or(z.literal('')),
  taluk: z.string().optional().or(z.literal('')),
  payanaId: z.string().min(1, { message: 'Payana ID is required' }),
  dateOfBirth: z.string().optional().or(z.literal('')),
  residentialAddress: z.string().optional().or(z.literal('')),
  currentAddress: z.string().optional().or(z.literal('')),
  primaryNumber: optionalMobileSchema('Enter a valid 10-digit WhatsApp number'),
  alternateNumber: optionalMobileSchema('Enter a valid 10-digit alternate number'),
  place: z.string().optional().or(z.literal('')),
  caste: z.string().optional().or(z.literal('')),

  // Family
  fatherOccupation: z.string().optional().or(z.literal('')),
  motherOccupation: z.string().optional().or(z.literal('')),
  otherOccupation: z.string().optional().or(z.literal('')),
  familyIncome: z.number().min(0).optional(),
  bankBalance: z.number().min(0).optional(),

  // College
  collegeName: z.string().optional().or(z.literal('')),
  collegeType: z.string().optional().or(z.literal('')),
  collegeContact: optionalPhone10Schema('Enter a valid 10-digit college contact number'),

  // Current year (2026-27)
  courseS: z.string().optional().or(z.literal('')),
  courseStream: z.string().optional().or(z.literal('')),
  annualFees: z.number().min(0).optional(),
  totalExpenses: z.number().min(0).optional(),

  // Previous year (2025-26)
  scholarshipAmount: z.number().min(0).optional(),
  donorName: z.string().optional().or(z.literal('')),
  lettersWritten: z.number().min(0).optional(),
  achievement: z.string().optional().or(z.literal('')),
  percentage: z.union([z.number(), z.string()]).optional(),
  cetNeetRank: z.number().optional(),

  // Camp
  invitedToCamp: z.string().optional().or(z.literal('')),
  attendedCamp: z.string().optional().or(z.literal('')),
  campCount: z.number().optional(),
  campPlace: z.string().optional().or(z.literal('')),
  vdssAttended: z.string().optional().or(z.literal('')),
  vdss_Topics: z.string().optional().or(z.literal('')),

  // Bank details
  accountHolder: z.string().min(1, { message: 'Account holder name is required' }),
  accountNumber: requiredBankAccountSchema(),
  ifsc: requiredIfscSchema(),
  bankName: z.string().min(1, { message: 'Bank name is required' }),
  branch: z.string().min(1, { message: 'Branch name is required' }),

  // Documents
  marksheetFile: z.custom<UploadedDocument>().optional(),
  feesReceiptFile: z.custom<UploadedDocument>().optional(),
  passbookFile: z.custom<UploadedDocument>().optional(),
  selfieFile: z.custom<UploadedDocument>().optional(),
  aadhaarFile: z.custom<UploadedDocument>().optional(),
  thankingLetterFile: z.custom<UploadedDocument>().optional(),
  cetNeetRankSheetFile: z.custom<UploadedDocument>().optional(),

  // Terms Acceptance
  termsAccepted: z.boolean().optional(),
}).superRefine(addDistinctAlternatePhoneCheck('primaryNumber', 'alternateNumber'));

export type RenewalPayanaFormValues = z.infer<typeof renewalPayanaSchema>;
