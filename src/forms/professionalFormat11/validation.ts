/**
 * Professional Format 1.1 Validation Schemas
 * Step-by-step Zod schemas matching the website form and /api/students/professional/create.
 */

import { UploadedDocument } from '@/types/documents';
import { z } from 'zod';

export const professionalFormat11GuidelinesSchema = z.object({
  guidelinesAccepted: z.boolean().refine((val) => val === true, {
    message: 'You must accept the instructions and terms to proceed',
  }),
});

export const professionalFormat11PersonalDetailsSchema = z.object({
  StudentName: z
    .string()
    .min(1, { message: 'Student full name is required' }),
  Email: z
    .string()
    .min(1, { message: 'Email address is required' })
    .email({ message: 'Please enter a valid email address' }),
  DateOfBirth: z
    .string()
    .min(1, { message: 'Date of birth is required' })
    .refine((val) => !isNaN(Date.parse(val)), { message: 'Invalid date' })
    .refine((val) => new Date(val) <= new Date(), {
      message: 'Date cannot be in the future',
    }),
  ContactNumber: z
    .string()
    .min(10, { message: 'Please enter a valid 10-digit WhatsApp number' })
    .max(10, { message: 'Please enter a valid 10-digit WhatsApp number' })
    .regex(/^[0-9]{10}$/, 'Please enter a valid 10-digit WhatsApp number'),
  AlternateNumber: z
    .string()
    .optional()
    .refine((val) => !val || /^[0-9]{10}$/.test(val), {
      message: 'Please enter a valid 10-digit alternate number',
    }),
  Gender: z
    .number()
    .min(1, { message: 'Gender is required' }),
  Caste: z
    .number()
    .min(1, { message: 'Caste is required' }),
  District: z
    .number()
    .min(1, { message: 'District is required' }),
  Taluk: z
    .string()
    .min(1, { message: 'Taluk is required' }),
  Place: z
    .number()
    .min(1, { message: 'Place / Area type is required' }),
  Pincode: z
    .string()
    .min(6, { message: 'Please enter a valid 6-digit PIN code' })
    .max(6, { message: 'Please enter a valid 6-digit PIN code' })
    .regex(/^[0-9]{6}$/, 'Please enter a valid 6-digit PIN code'),
  ResidentialAddress: z
    .string()
    .min(5, { message: 'Detailed residential address is required' }),
});

export const professionalFormat11FamilyDetailsSchema = z.object({
  FatherOccupation: z
    .number()
    .min(1, { message: 'Father/Guardian occupation is required' }),
  MotherOccupation: z
    .number()
    .min(1, { message: 'Mother/Guardian occupation is required' }),
  TotalFamilyMembers: z
    .number({ message: 'Total number of family members is required' })
    .min(1, { message: 'Must be at least 1 member' }),
  FamilyAnnualIncome: z
    .number({ message: 'Family annual income is required' })
    .positive({ message: 'Income must be greater than 0' }),
  ParentsBankBalance: z
    .number({ message: 'Parents bank balance is required' })
    .min(0, { message: 'Bank balance must be at least 0' }),
});

export const professionalFormat11AcademicDetailsSchema = z.object({
  SecuredPercentage: z
    .number({ message: 'Secured percentage in PUC II is required' })
    .min(1, { message: 'Percentage must be greater than 0' })
    .max(100, { message: 'Percentage cannot exceed 100' }),
  CetNeetRank: z
    .string()
    .optional(),
  CourseJoined: z
    .number()
    .min(1, { message: 'Course joined is required' }),
  CourseStream: z
    .string()
    .min(1, { message: 'Course stream is required (e.g. Computer Science, MBBS)' }),
  CollegeName: z
    .string()
    .min(1, { message: 'College name is required' }),
  CollegeType: z
    .number()
    .min(1, { message: 'College type is required' }),
  CollegeFees: z
    .number({ message: 'College fees is required' })
    .min(0, { message: 'Fees must be at least 0' }),
  CollegeContactNumber: z
    .string()
    .min(10, { message: 'Please enter a valid 10-digit college contact number' })
    .max(10, { message: 'Please enter a valid 10-digit college contact number' })
    .regex(/^[0-9]{10}$/, 'Please enter a valid 10-digit college contact number'),
});

export const professionalFormat11BankDetailsSchema = z.object({
  AccountHolderName: z
    .string()
    .min(1, { message: 'Bank account holder name is required' }),
  AccountNumber: z
    .string()
    .min(1, { message: 'Bank account number is required' }),
  IFSCCode: z
    .string()
    .min(1, { message: 'IFSC code is required' })
    .regex(/^[A-Z]{4}0[A-Z0-9]{6}$/, { message: 'Please enter a valid 11-character IFSC code (e.g. SBIN0001234)' }),
  BankName: z
    .string()
    .min(1, { message: 'Bank name is required' }),
  BranchName: z
    .string()
    .min(1, { message: 'Bank branch name is required' }),
});

export const professionalFormat11DocumentDetailsSchema = z.object({
  PucMarksCard: z.custom<UploadedDocument>().optional(),
  IncomeCertificate: z.custom<UploadedDocument>().optional(),
  RationCard: z.custom<UploadedDocument>().optional(),
  ElectricityBill: z.custom<UploadedDocument>().optional(),
  CollegeID: z.custom<UploadedDocument>().optional(),
  AdmissionProof: z.custom<UploadedDocument>().optional(),
  FeeReceipts: z.custom<UploadedDocument>().optional(),
  ExpenditureCertificate: z.custom<UploadedDocument>().optional(),
  StudentPhoto: z.custom<UploadedDocument>().optional(),
  PhotoInFrontOfCollege: z.custom<UploadedDocument>().optional(),
  DwellingUnitPhoto: z.custom<UploadedDocument>().optional(),
  CetNeetRankSheet: z.custom<UploadedDocument>().optional(),
  BankPassbook: z.custom<UploadedDocument>().optional(),
  AadhaarCard: z.custom<UploadedDocument>().optional(),
  SelfDeclarationLetter: z.custom<UploadedDocument>().optional(),
});

export type ProfessionalFormat11Guidelines = z.infer<typeof professionalFormat11GuidelinesSchema>;
export type ProfessionalFormat11PersonalDetails = z.infer<typeof professionalFormat11PersonalDetailsSchema>;
export type ProfessionalFormat11FamilyDetails = z.infer<typeof professionalFormat11FamilyDetailsSchema>;
export type ProfessionalFormat11AcademicDetails = z.infer<typeof professionalFormat11AcademicDetailsSchema>;
export type ProfessionalFormat11BankDetails = z.infer<typeof professionalFormat11BankDetailsSchema>;
export type ProfessionalFormat11DocumentDetails = z.infer<typeof professionalFormat11DocumentDetailsSchema>;
