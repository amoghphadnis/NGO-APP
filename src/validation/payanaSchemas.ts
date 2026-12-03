import { requiredBankAccountSchema, requiredIfscSchema } from '@/utils/bankInput';
import {
  addDistinctAlternatePhoneCheck,
  optionalPhone10Schema,
  requiredMobileSchema,
} from '@/utils/phoneInput';
import { z } from 'zod';

// Payana-specific field validation
export const payanaGenderSchema = z.number().min(1, { message: 'Gender is required' });

export const payanaDistrictSchema = z.number().min(1, { message: 'District is required' });

export const payanaPlaceSchema = z.number().min(1, { message: 'Place is required' });

export const payanaCasteCategorySchema = z.number().min(1, { message: 'Caste category is required' });

export const payanaHouseTypeSchema = z.number().min(1, { message: 'House type is required' });

export const payanaOccupationSchema = z.number().optional();

export const payanaFamilyMembersSchema = z.number().min(1, { message: 'At least 1 family member required' });

export const payanaIncomeSchema = z.string().min(1, { message: 'Income is required' });

export const payanaParentBankSchema = z.string().min(1, { message: 'Parent bank balance is required' });

export const payanaCourseSchema = z.number().min(1, { message: 'Course is required' });

export const payanaCollegeTypeSchema = z.number().min(1, { message: 'College type is required' });

export const payanaFeesSchema = z.string().min(1, { message: 'Fees are required' });

export const payanaExpensesSchema = z.string().min(1, { message: 'Total expenses are required' });

export const payanaSecuredPercentageSchema = z.string().min(1, { message: 'Secured percentage is required' });

export const payanaBankAccountSchema = requiredBankAccountSchema(8);

export const payanaIfscSchema = requiredIfscSchema();

export const payanaBankNameSchema = z.string().min(1, { message: 'Bank name is required' });

export const payanaBranchNameSchema = z.string().min(1, { message: 'Branch name is required' });

export const payanaAccountHolderSchema = z.string().min(1, { message: 'Account holder name is required' });

export const payanaIsAgreedSchema = z.boolean().refine((val) => val === true, {
  message: 'You must agree to the terms',
});

// Payana Personal schema
export const payanaPersonalSchema = z.object({
  studentName: z.string().min(1, { message: 'Student name is required' }),
  dateOfBirth: z.string().min(1, { message: 'Date of birth is required' }),
  genderID: payanaGenderSchema,
  casteCategoryID: z.number().optional(),
});

// Payana Contact schema
export const payanaContactSchema = z.object({
  contactNumber: requiredMobileSchema('Enter a valid 10-digit mobile number'),
  alternateNumber: requiredMobileSchema('Enter a valid 10-digit alternate number'),
  email: z.string().email({ message: 'Valid email required' }),
}).superRefine(addDistinctAlternatePhoneCheck('contactNumber', 'alternateNumber'));

// Payana Address schema with conditional OtherDistrict
export const payanaAddressSchema = z.object({
  residentialAddress: z.string().min(1, { message: 'Residential address is required' }),
  currentAddress: z.string().min(1, { message: 'Current address is required' }),
  taluka: z.string().min(1, { message: 'Taluka is required' }),
  districtID: payanaDistrictSchema,
  otherDistrict: z.string().optional(),
  pincode: z.string().optional().refine((v) => !v || v.length === 6, { message: 'Valid 6-digit pincode required' }),
  placeID: payanaPlaceSchema,
}).refine(
  (data) => {
    if (data.districtID === 11) { // Assuming 11 is 'Other'
      return !!data.otherDistrict && data.otherDistrict.trim().length > 0;
    }
    return true;
  },
  {
    message: 'Other district name is required when "Other" is selected',
    path: ['otherDistrict'],
  }
);

// Payana Category schema
export const payanaCategorySchema = z.object({
  casteCategoryID: payanaCasteCategorySchema,
  houseTypeID: z.number().optional(),
});

// Payana Family schema
export const payanaFamilySchema = z.object({
  fatherName: z.string().min(1, { message: 'Father name is required' }),
  motherName: z.string().min(1, { message: 'Mother name is required' }),
  fatherOccupationID: z.number().min(1, { message: 'Father occupation is required' }),
  motherOccupationID: z.number().min(1, { message: 'Mother occupation is required' }),
  familyMembers: payanaFamilyMembersSchema,
  familyIncome: payanaIncomeSchema,
  parentBank: payanaParentBankSchema,
});

// Payana Academic schema
export const payanaAcademicSchema = z.object({
  courseID: z.number().optional(),
  collegeName: z.string().optional(),
  collegeTypeID: z.number().optional(),
  collegeCNumber: optionalPhone10Schema('Enter a valid 10-digit college contact number'),
  courseSA: z.string().min(1, { message: 'Course specialization is required' }),
  courseStream: z.string().optional(),
  annualFees: payanaFeesSchema,
  totalExpenses: payanaExpensesSchema,
  reference: z.string().min(1, { message: 'Reference is required' }),
  studentAchievements: z.string().min(1, { message: 'Student achievements are required' }),
  securedPercentage: payanaSecuredPercentageSchema,
});

// Payana Bank schema
export const payanaBankSchema = z.object({
  accountHolderName: payanaAccountHolderSchema,
  bankAccountNo: payanaBankAccountSchema,
  ifscCode: payanaIfscSchema,
  bankName: payanaBankNameSchema,
  branchName: payanaBranchNameSchema,
});

// Payana Document schema
export const payanaDocumentSchema = z.object({
  latestMarksCard: z.any().optional(),
  studentPassbookFP: z.any().optional(),
  studentPhoto: z.any().optional(),
  dwellingUnit: z.any().optional(),
  aadhaarCard: z.any().optional(),
  houseVisitLink: z.string().min(1, { message: 'House visit link is required' }).url('Enter a valid URL'),
});

// Payana Agreement schema
export const payanaAgreementSchema = z.object({
  isAgreed: payanaIsAgreedSchema,
});

// Payana Guidelines schema
export const payanaGuidelinesSchema = z.object({
  guidelinesAccepted: z.boolean().refine((val) => val === true, {
    message: 'You must read and agree to the Terms & Conditions',
  }),
});

// Payana Unified Step Schemas (Matching 2026-2027 Website Form Structure)
export const payanaUnifiedPersonalSchema = z.object({
  studentName: z.string().min(1, { message: 'Student name is required' }),
  dateOfBirth: z.string().min(1, { message: 'Date of birth is required' }),
  contactNumber: requiredMobileSchema('Enter a valid 10-digit mobile number'),
  alternateNumber: requiredMobileSchema('Enter a valid 10-digit alternate number'),
  email: z.string().email({ message: 'Enter a valid email address' }),
  placeID: z.number().min(1, { message: 'Place is required' }),
  residentialAddress: z.string().min(1, { message: 'Residential address is required' }),
  currentAddress: z.string().min(1, { message: 'Current address is required' }),
  districtID: z.number().min(1, { message: 'District is required' }),
  taluka: z.string().min(1, { message: 'Taluka is required' }),
  pincode: z.string().regex(/^\d{6}$/, { message: 'Enter a valid 6-digit pincode' }),
}).superRefine(addDistinctAlternatePhoneCheck('contactNumber', 'alternateNumber'));

export const payanaUnifiedFamilySchema = z.object({
  fatherName: z.string().min(1, { message: 'Father name is required' }),
  motherName: z.string().min(1, { message: 'Mother name is required' }),
  fatherOccupationID: z.number().optional(),
  motherOccupationID: z.number().min(1, { message: 'Mother occupation is required' }),
  familyIncome: z.string().min(1, { message: 'Family annual income is required' }),
  parentBank: z.string().min(1, { message: 'Parents bank balance is required' }),
  familyMembers: z.union([z.string().min(1, { message: 'Total family members required' }), z.number().min(1)]),
  casteCategoryID: z.number().min(1, { message: 'Caste category is required' }),
});

export const payanaUnifiedAcademicSchema = z.object({
  collegeName: z.string().min(1, { message: 'College/School name is required' }),
  collegeTypeID: z.number().optional(),
  collegeCNumber: optionalPhone10Schema('Enter a valid 10-digit college contact number'),
  courseSA: z.string().min(1, { message: 'Course studying/applying is required' }),
  courseStream: z.string().optional(),
  annualFees: z.string().min(1, { message: 'Annual fees is required' }),
  totalExpenses: z.string().min(1, { message: 'Total educational expenses is required' }),
  reference: z.string().optional(),
  studentAchievements: z.string().optional(),
  securedPercentage: z.string().min(1, { message: 'Secured percentage is required' }).refine((v) => {
    const num = parseFloat(v);
    return !isNaN(num) && num >= 0 && num <= 100;
  }, { message: 'Enter a valid percentage between 0 and 100' }),
});

export const payanaUnifiedBankSchema = z.object({
  accountHolderName: z.string().min(1, { message: 'Account holder name is required' }),
  bankAccountNo: requiredBankAccountSchema(8),
  ifscCode: requiredIfscSchema(),
  bankName: z.string().min(1, { message: 'Bank name is required' }),
  branchName: z.string().min(1, { message: 'Branch name is required' }),
});

export const payanaUnifiedDocumentSchema = z.object({
  latestMarksCard: z.any().optional(),
  studentPassbookFP: z.any().optional(),
  studentPhoto: z.any().optional(),
  dwellingUnit: z.any().optional(),
  aadhaarCard: z.any().optional(),
  houseVisitLink: z.string().optional(),
});

// Legacy complete form schema (11 steps)
export const payanaLegacyFormSchema = z.object({
  personal: payanaPersonalSchema,
  contact: payanaContactSchema,
  address: payanaAddressSchema,
  family: payanaFamilySchema,
  category: payanaCategorySchema,
  academic: payanaAcademicSchema,
  bank: payanaBankSchema,
  documents: payanaDocumentSchema,
  agreement: payanaAgreementSchema,
});

// Unified complete form schema (7 steps matching Format 1.1 structure)
export const payanaUnifiedFormSchema = z.object({
  guidelines: payanaGuidelinesSchema.optional(),
  personal: payanaUnifiedPersonalSchema,
  family: payanaUnifiedFamilySchema,
  academic: payanaUnifiedAcademicSchema,
  bank: payanaUnifiedBankSchema,
  documents: payanaUnifiedDocumentSchema.optional(),
  agreement: payanaAgreementSchema.optional(),
});

// Complete Payana form schema (legacy 11-step form schema maintained for type stability)
export const payanaFormSchema = payanaLegacyFormSchema;

// Type exports
export type PayanaGuidelinesFormValues = z.infer<typeof payanaGuidelinesSchema>;
export type PayanaUnifiedPersonalFormValues = z.infer<typeof payanaUnifiedPersonalSchema>;
export type PayanaUnifiedFamilyFormValues = z.infer<typeof payanaUnifiedFamilySchema>;
export type PayanaUnifiedAcademicFormValues = z.infer<typeof payanaUnifiedAcademicSchema>;
export type PayanaUnifiedBankFormValues = z.infer<typeof payanaUnifiedBankSchema>;
export type PayanaUnifiedDocumentFormValues = z.infer<typeof payanaUnifiedDocumentSchema>;
export type PayanaUnifiedFormValues = z.infer<typeof payanaUnifiedFormSchema>;
export type PayanaPersonalFormValues = z.infer<typeof payanaPersonalSchema>;
export type PayanaContactFormValues = z.infer<typeof payanaContactSchema>;
export type PayanaAddressFormValues = z.infer<typeof payanaAddressSchema>;
export type PayanaFamilyFormValues = z.infer<typeof payanaFamilySchema>;
export type PayanaCategoryFormValues = z.infer<typeof payanaCategorySchema>;
export type PayanaAcademicFormValues = z.infer<typeof payanaAcademicSchema>;
export type PayanaBankFormValues = z.infer<typeof payanaBankSchema>;
export type PayanaDocumentFormValues = z.infer<typeof payanaDocumentSchema>;
export type PayanaFormValues = z.infer<typeof payanaFormSchema>;
