import { FormType } from '@/forms/shared/types';
import { NewStudentFormValues, PayanaFormValues, ProfessionalFormValues, PucFormValues, SemiProfessionalFormValues } from '@/types/forms';
import { newStudentFormSchema } from '@/validation/newStudentSchemas';
import { payanaFormSchema, payanaUnifiedFormSchema } from '@/validation/payanaSchemas';
import { professionalFormSchema } from '@/validation/professionalSchemas';
import { pucFormat11FormSchema } from '@/validation/pucFormat11Schemas';
import { renewalPucSchema, renewalPucUnifiedFormSchema } from '@/validation/renewalPucSchemas';
import { renewalProfessionalSchema, renewalProfessionalUnifiedFormSchema } from '@/validation/renewalProfessionalSchemas';
import { renewalPayanaSchema, renewalPayanaUnifiedFormSchema } from '@/validation/renewalPayanaSchemas';
import { semiProfessionalFormSchema } from '@/validation/semiProfessionalSchemas';

export interface ValidationResult {
  success: boolean;
  errors?: string[];
}

export function validatePayload(
  formType: FormType,
  formData: ProfessionalFormValues | PucFormValues | SemiProfessionalFormValues | PayanaFormValues | NewStudentFormValues
): ValidationResult {
  console.log(`[validatePayload] Validating ${formType} form data`);
  
  if (formType === 'professional') {
    const result = professionalFormSchema.safeParse(formData);
    console.log(`[validatePayload] Professional validation:`, result.success ? 'passed' : 'failed');
    if (result.success) {
      return { success: true };
    }

    return {
      success: false,
      errors: result.error.issues.map((issue) => issue.message),
    };
  }

  if (formType === 'semiProfessional') {
    const result = semiProfessionalFormSchema.safeParse(formData);
    console.log(`[validatePayload] SemiProfessional validation:`, result.success ? 'passed' : 'failed');
    if (result.success) {
      return { success: true };
    }

    return {
      success: false,
      errors: result.error.issues.map((issue) => issue.message),
    };
  }

  if (formType === 'newStudent') {
    const result = newStudentFormSchema.safeParse(formData);
    console.log(`[validatePayload] NewStudent validation:`, result.success ? 'passed' : 'failed');
    if (result.success) {
      return { success: true };
    }

    return {
      success: false,
      errors: result.error.issues.map((issue) => issue.message),
    };
  }

  if (formType === 'payana') {
    const isLegacy = formData && 'contact' in formData && 'address' in formData;
    const result = isLegacy
      ? payanaFormSchema.safeParse(formData)
      : payanaUnifiedFormSchema.safeParse(formData);
    console.log(`[validatePayload] Payana validation:`, result.success ? 'passed' : 'failed');
    if (result.success) {
      return { success: true };
    }

    return {
      success: false,
      errors: result.error.issues.map((issue) => issue.message),
    };
  }

  if (formType === 'renewalPuc') {
    const anyData = formData as any;
    const isUnified = Boolean(anyData && (anyData.personal || anyData.academic || anyData.camp || anyData.bank || anyData.documents));
    const result = isUnified
      ? renewalPucUnifiedFormSchema.safeParse(formData)
      : renewalPucSchema.safeParse(formData);
    console.log(`[validatePayload] Renewal PUC validation:`, result.success ? 'passed' : 'failed');
    if (result.success) {
      return { success: true };
    }

    return {
      success: false,
      errors: result.error.issues.map((issue) => issue.message),
    };
  }

  if (formType === 'renewalProfessional') {
    const anyData = formData as any;
    const isUnified = Boolean(anyData && (anyData.personal || anyData.academic || anyData.bank || anyData.documents));
    const result = isUnified
      ? renewalProfessionalUnifiedFormSchema.safeParse(formData)
      : renewalProfessionalSchema.safeParse(formData);
    console.log(`[validatePayload] Renewal Professional validation:`, result.success ? 'passed' : 'failed');
    if (result.success) {
      return { success: true };
    }

    return {
      success: false,
      errors: result.error.issues.map((issue) => issue.message),
    };
  }

  if (formType === 'renewalPayana') {
    const anyData = formData as any;
    const isUnified = Boolean(anyData && (anyData.personal || anyData.academic || anyData.bank || anyData.documents));
    const result = isUnified
      ? renewalPayanaUnifiedFormSchema.safeParse(formData)
      : renewalPayanaSchema.safeParse(formData);
    console.log(`[validatePayload] Renewal Payana validation:`, result.success ? 'passed' : 'failed');
    if (result.success) {
      return { success: true };
    }

    return {
      success: false,
      errors: result.error.issues.map((issue) => issue.message),
    };
  }

  const result = pucFormat11FormSchema.safeParse(formData);
  console.log(`[validatePayload] PUC validation:`, result.success ? 'passed' : 'failed');
  if (result.success) {
    return { success: true };
  }

  return {
    success: false,
    errors: result.error.issues.map((issue) => issue.message),
  };
}
