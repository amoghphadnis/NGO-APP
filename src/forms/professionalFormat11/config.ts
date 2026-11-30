/**
 * Professional Format 1.1 Form Configuration (After Login)
 * Title: Format-1.1: New Professional Student Information Sheet - 2026-2027
 */

import { APP_TITLES } from '@/config/appContent';
import { FormConfig, FormStep, StepConfig } from '../shared/types';

export const professionalFormat11FormConfig: FormConfig = {
  type: 'professionalFormat11',
  title: APP_TITLES.professionalFormat11Application,
  description: 'Professional Format 1.1 Student Information Sheet',
  steps: [
    'guidelines',
    'personal',
    'family',
    'academic',
    'bank',
    'documents',
    'review',
    'success',
  ],
  totalSteps: 7,
  validation: {
    guidelines: 'professionalFormat11GuidelinesSchema',
    personal: 'professionalFormat11PersonalDetailsSchema',
    family: 'professionalFormat11FamilyDetailsSchema',
    academic: 'professionalFormat11AcademicDetailsSchema',
    bank: 'professionalFormat11BankDetailsSchema',
    documents: 'professionalFormat11DocumentDetailsSchema',
    review: null,
    success: null,
  },
};

export const professionalFormat11StepConfigs: StepConfig[] = [
  {
    id: 'guidelines' as FormStep,
    title: 'Guidelines & Instructions',
    subtitle: 'Instructions and documents checklist',
    component: 'GuidelinesSection',
    validation: 'professionalFormat11GuidelinesSchema',
    required: true,
    icon: 'document-text',
  },
  {
    id: 'personal' as FormStep,
    title: 'Personal Details',
    subtitle: 'Student information and contact details',
    component: 'PersonalSection',
    validation: 'professionalFormat11PersonalDetailsSchema',
    required: true,
    icon: 'person',
  },
  {
    id: 'family' as FormStep,
    title: 'Family Details',
    subtitle: 'Family background and financial details',
    component: 'FamilySection',
    validation: 'professionalFormat11FamilyDetailsSchema',
    required: true,
    icon: 'people',
  },
  {
    id: 'academic' as FormStep,
    title: 'Academic Details',
    subtitle: 'PUC-II score and college enrollment',
    component: 'AcademicSection',
    validation: 'professionalFormat11AcademicDetailsSchema',
    required: true,
    icon: 'school',
  },
  {
    id: 'bank' as FormStep,
    title: 'Bank Details',
    subtitle: 'Student savings bank account details',
    component: 'BankSection',
    validation: 'professionalFormat11BankDetailsSchema',
    required: true,
    icon: 'card',
  },
  {
    id: 'documents' as FormStep,
    title: 'Documents',
    subtitle: 'Required documents upload',
    component: 'DocumentSection',
    validation: 'professionalFormat11DocumentDetailsSchema',
    required: true,
    icon: 'attach',
  },
  {
    id: 'review' as FormStep,
    title: 'Review Application',
    subtitle: 'Review and terms acceptance',
    component: 'ReviewSection',
    validation: '',
    required: true,
    icon: 'checkmark-done-circle',
  },
];
