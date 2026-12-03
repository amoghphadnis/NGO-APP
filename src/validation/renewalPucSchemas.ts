import { UploadedDocument } from '@/types/documents';
import { requiredBankAccountSchema, requiredIfscSchema } from '@/utils/bankInput';
import {
  addDistinctAlternatePhoneCheck,
  optionalMobileSchema,
  optionalPhone10Schema,
  requiredMobileSchema,
  requiredPhone10Schema,
} from '@/utils/phoneInput';
import { z } from 'zod';

const requiredDocument = z.custom<UploadedDocument>(
  (val) =>
    val != null &&
    typeof (val as UploadedDocument).file?.uri === 'string',
  { message: 'This document is required' }
);

export const renewalPucGuidelinesSchema = z.object({});

export const renewalPucStudentSchema = z.object({
  email: z.string().email({ message: 'Valid email is required' }),
  applicantName: z.string().min(1, { message: 'Student name is required' }),
  vpid: z.string().min(1, { message: 'VP ID number is required' }),
  whatsApp: requiredMobileSchema('Enter a valid 10-digit WhatsApp number'),
  alternateNumber: optionalMobileSchema('Enter a valid 10-digit alternate number'),
  district: z.number().min(1, { message: 'District is required' }),
  taluk: z.string().min(1, { message: 'Taluk is required' }),
  address: z.string().min(1, { message: 'Residential address is required' }),
  currentAddress: z.string().min(1, { message: 'Current address is required' }),
  otherDistrict: z.string().optional().or(z.literal('')),
  gender: z.string().min(1, { message: 'Gender is required' }),
  dob: z.string().min(1, { message: 'Date of birth is required' }),
}).refine(
  (data) => data.district !== 99 || (!!data.otherDistrict && data.otherDistrict.trim().length > 0),
  {
    message: 'Other district name is required',
    path: ['otherDistrict'],
  }
).superRefine(addDistinctAlternatePhoneCheck('whatsApp', 'alternateNumber'));

export type RenewalPucStudentFormValues = z.infer<typeof renewalPucStudentSchema>;

export const renewalPucAcademicSchema = z.object({
  latestResult: z.string().min(1, { message: 'Latest result is required' }),
  scholarshipAmount: z.number({ message: 'Scholarship amount is required' }).min(0, { message: 'Scholarship amount must be a number' }),
  donorName: z.string().min(1, { message: 'Last year donor name is required' }),
  lettersCount: z.number().min(0).nullish(),
  course: z.string().min(1, { message: 'Course is required' }),
  courseYear: z.string().min(1, { message: 'Course year is required' }),
  courseStream: z.string().min(1, { message: 'Course stream is required' }),
  collegeName: z.string().min(1, { message: 'College name is required' }),
  collegeContact: requiredPhone10Schema('Enter a valid 10-digit college contact number'),
  collegeType: z.string().min(1, { message: 'College type is required' }),
  collegeFees: z.number({ message: 'College fees is required' }).min(0, { message: 'College fees must be a number' }),
  totalExpenses: z.number({ message: 'Total expenses is required' }).min(0, { message: 'Total expenses must be a number' }),
  achievements: z.string().min(1, { message: 'Achievements is required' }),
});

export type RenewalPucAcademicFormValues = z.infer<typeof renewalPucAcademicSchema>;

export const renewalPucCampSchema = z.object({
  invitedToCamp: z.string().min(1, { message: 'This field is required' }),
  attendedCamp: z.string().min(1, { message: 'This field is required' }),
  campCount: z.number().min(0).nullish(),
  campPlace: z.string().optional().or(z.literal('')),
  campDate: z.string().optional().or(z.literal('')),
  vdssAttended: z.string().optional().or(z.literal('')),
  vdss_Topics: z.string().optional().or(z.literal('')),
});

export type RenewalPucCampFormValues = z.infer<typeof renewalPucCampSchema>;

export const renewalPucBankSchema = z.object({
  accountHolderName: z.string().min(1, { message: 'Account holder name is required' }),
  accountNumber: requiredBankAccountSchema(),
  ifsc: requiredIfscSchema(),
  bankName: z.string().min(1, { message: 'Bank name is required' }),
  branchName: z.string().min(1, { message: 'Branch name is required' }),
  parentBankBalance: z.number({ message: 'Parent bank balance is required' }).min(0, { message: 'Parent bank balance is required' }),
});

export type RenewalPucBankFormValues = z.infer<typeof renewalPucBankSchema>;

export const renewalPucDocumentSchema = z.object({
  marksheet: requiredDocument,
  thankingLetter: z.custom<UploadedDocument>().optional(),
  thankingLetters: z.array(z.custom<UploadedDocument>()).optional(),
  passbook: z.custom<UploadedDocument>().optional(),
  photo: z.custom<UploadedDocument>().optional(),
  thankingVideo: z.custom<UploadedDocument>().optional(),
  feesReceipt: z.custom<UploadedDocument>().optional(),
  thankingVolunteerLetter: z.custom<UploadedDocument>().optional(),
});

export type RenewalPucDocumentFormValues = z.infer<typeof renewalPucDocumentSchema>;

export const renewalPucUnifiedFormSchema = z.object({
  personal: renewalPucStudentSchema,
  academic: renewalPucAcademicSchema,
  camp: renewalPucCampSchema,
  bank: renewalPucBankSchema,
  documents: renewalPucDocumentSchema,
});

export type RenewalPucUnifiedFormValues = z.infer<typeof renewalPucUnifiedFormSchema>;

// Flat schema matching backend/legacy contract
export const renewalPucSchema = z.object({
  // Section 1: Student's Information
  email: z.string().email({ message: 'Valid email is required' }),
  applicantName: z.string().min(1, { message: 'Student name is required' }),
  vpid: z.string().min(1, { message: 'VP ID number is required' }),
  whatsApp: requiredMobileSchema('Enter a valid 10-digit WhatsApp number'),
  alternateNumber: optionalMobileSchema('Enter a valid 10-digit alternate number'),
  district: z.number().min(1, { message: 'District is required' }),
  taluk: z.string().min(1, { message: 'Taluk is required' }),
  address: z.string().min(1, { message: 'Residential address is required' }),
  currentAddress: z.string().min(1, { message: 'Current address is required' }),
  otherDistrict: z.string().optional().or(z.literal('')),
  gender: z.string().min(1, { message: 'Gender is required' }),
  dob: z.string().min(1, { message: 'Date of birth is required' }),

  // Section 2: Academic Details
  latestResult: z.string().min(1, { message: 'Latest result is required' }),
  scholarshipAmount: z.number().min(0, { message: 'Scholarship amount must be a number' }),
  donorName: z.string().min(1, { message: 'Last year donor name is required' }),
  lettersCount: z.number().min(0).optional(),
  course: z.string().min(1, { message: 'Course is required' }),
  courseYear: z.string().min(1, { message: 'Course year is required' }),
  courseStream: z.string().min(1, { message: 'Course stream is required' }),
  collegeName: z.string().min(1, { message: 'College name is required' }),
  collegeContact: requiredPhone10Schema('Enter a valid 10-digit college contact number'),
  collegeType: z.string().min(1, { message: 'College type is required' }),
  collegeFees: z.number().min(0, { message: 'College fees must be a number' }),
  totalExpenses: z.number().min(0, { message: 'Total expenses must be a number' }),
  achievements: z.string().min(1, { message: 'Achievements is required' }),

  // Section 3: Residential Bridge Camp Details
  invitedToCamp: z.string().min(1, { message: 'This field is required' }),
  attendedCamp: z.string().min(1, { message: 'This field is required' }),
  campCount: z.number().min(0).optional(),
  campPlace: z.string().optional().or(z.literal('')),
  campDate: z.string().optional().or(z.literal('')),
  vdssAttended: z.string().optional().or(z.literal('')),
  vdss_Topics: z.string().optional().or(z.literal('')),

  // Section 4: Account Details
  accountHolderName: z.string().min(1, { message: 'Account holder name is required' }),
  accountNumber: requiredBankAccountSchema(),
  ifsc: requiredIfscSchema(),
  bankName: z.string().min(1, { message: 'Bank name is required' }),
  branchName: z.string().min(1, { message: 'Branch name is required' }),
  parentBankBalance: z.number().min(0, { message: 'Parent bank balance is required' }),

  // Section 5: Documents
  marksheet: requiredDocument,
  thankingLetter: z.custom<UploadedDocument>().optional(),
  thankingLetters: z.array(z.custom<UploadedDocument>()).optional(),
  passbook: z.custom<UploadedDocument>().optional(),
  photo: z.custom<UploadedDocument>().optional(),
  thankingVideo: z.custom<UploadedDocument>().optional(),
  feesReceipt: z.custom<UploadedDocument>().optional(),
  thankingVolunteerLetter: z.custom<UploadedDocument>().optional(),

  // Terms Acceptance
  termsAccepted: z.boolean().refine((val) => val === true, {
    message: 'You must read and agree to the Terms & Conditions',
  }),

  // Additional Info
  houseVisitLink: z.string().optional().or(z.literal('')),
  renewalPreviousVPID: z.string().optional().or(z.literal('')),
}).superRefine(addDistinctAlternatePhoneCheck('whatsApp', 'alternateNumber'));

export type RenewalPucFormValues = z.infer<typeof renewalPucSchema>;
