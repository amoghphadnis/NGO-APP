import { getFormConfig } from '@/forms/shared/registry';
import { FormType } from '@/forms/shared/types';
import { clearDraft, FormDraft, saveDraft } from '@/services/draftStorage';
import {
  buildInitialFormState,
  InitialDocumentsMetaItem,
} from '@/store/initialFormState';
import {
  FormDataUnion,
  FormEngineState,
  PayanaFormValues,
  ProfessionalFormValues,
  PucFormValues,
  SemiProfessionalFormValues,
} from '@/types/forms';
import { create } from 'zustand';

// Document interfaces for upload tracking
export interface DocumentFile {
  uri: string;
  name: string;
  type: string;
  size?: number;
}

export type DocumentsMetaItem = InitialDocumentsMetaItem;

export interface DocumentsMeta {
  [key: string]: DocumentsMetaItem;
}

const STEP_SECTION_OVERRIDES: Partial<Record<FormType, Record<string, string[]>>> = {
  payana: {
    personal: ['personal', 'contact', 'address'],
    family: ['family', 'category'],
  },
  puc: {
    personal: ['personal', 'contact', 'address'],
  },
};

function getStepResetSectionKeys(formType: FormType, stepId: string): string[] {
  return STEP_SECTION_OVERRIDES[formType]?.[stepId] ?? [stepId];
}

const createInitialSubmissionState = () => ({
  isSubmitting: false,
  isSubmitted: false,
  error: undefined,
  applicationId: undefined,
});

// Debounced draft persistence — coalesces rapid section/step updates
// into a single AsyncStorage write.
let draftSaveTimer: ReturnType<typeof setTimeout> | null = null;

function scheduleDraftSave(get: () => FormEngineStore) {
  if (draftSaveTimer) clearTimeout(draftSaveTimer);
  draftSaveTimer = setTimeout(() => {
    const { currentFormType, formData, currentStep, completedSteps } = get();
    if (currentFormType) {
      saveDraft({
        formType: currentFormType,
        formData,
        currentStep,
        completedSteps,
      });
    }
  }, 500);
}

interface FormEngineStore extends FormEngineState {
  stepResetCount: number;
  // Actions
  initializeForm: (formType: FormType) => void;
  restoreDraft: (draft: Pick<FormDraft, 'formData' | 'currentStep' | 'completedSteps'>) => void;
  setCurrentStep: (step: number) => void;
  markStepComplete: (step: number) => void;
  updateSectionData: (
    section:
      | keyof FormDataUnion
      | 'contact'
      | 'address'
      | 'academic'
      | 'category'
      | 'bank'
      | 'camp'
      | 'documents',
    data: unknown
  ) => void;
  updateValidationState: (
    step: string,
    validation: { isValid: boolean; errors?: Record<string, string>; data?: unknown }
  ) => void;
  updateUploadState: (documentKey: string, meta: Partial<DocumentsMetaItem>) => void;
  setSubmissionLoading: (loading: boolean) => void;
  setSubmissionError: (error: string | undefined) => void;
  setSubmissionSuccess: (success: boolean, applicationId?: string) => void;
  resetCurrentStep: () => void;
  resetActiveForm: () => void;
  resetForm: () => void;

  // Getters
  getCurrentStepConfig: () => unknown;
  getFormProgress: () => number;
}

const DEFAULT_INITIAL_STATE = buildInitialFormState('professional');

export const useFormEngineStore = create<FormEngineStore>((set, get) => ({
  // Current form state
  currentFormType: null,
  currentStep: 0,
  completedSteps: {},
  stepResetCount: 0,

  // Form data - initialized with safe defaults matching Zod schemas
  formData: DEFAULT_INITIAL_STATE.formData,

  // Validation state
  validationState: {},

  // Upload state
  uploadState: DEFAULT_INITIAL_STATE.uploadState,

  // Submission state
  submissionState: createInitialSubmissionState(),

  // Actions
  initializeForm: (formType) => {
    const initial = buildInitialFormState(formType);
    set({
      currentFormType: formType,
      formData: initial.formData,
      currentStep: 0,
      completedSteps: {},
      validationState: {},
      uploadState: initial.uploadState,
      submissionState: createInitialSubmissionState(),
      stepResetCount: 0,
    });
  },

  restoreDraft: (draft) =>
    set({
      formData: draft.formData as FormDataUnion,
      currentStep: draft.currentStep,
      completedSteps: draft.completedSteps,
    }),

  setCurrentStep: (step) => {
    set({ currentStep: step });
    scheduleDraftSave(get);
  },

  markStepComplete: (step) => {
    set((state) => ({
      completedSteps: { ...state.completedSteps, [step]: true },
    }));
    scheduleDraftSave(get);
  },

  updateSectionData: (section, data) => {
    set((state) => {
      // Handle form-specific sections that don't exist in all forms
      if (section === 'contact') {
        // Contact section exists in puc, payana but NOT professional (merged into personal) or semiProfessional
        if (state.currentFormType === 'semiProfessional' || state.currentFormType === 'professional') {
          return state;
        }
        return {
          formData: {
            ...state.formData,
            [section]: { ...state.formData[section as keyof FormDataUnion], ...(data as object) },
          } as FormDataUnion,
        };
      }
      if (section === 'academic' || section === 'category' || section === 'bank') {
        if (state.currentFormType === 'professional' && section !== 'bank') {
          return {
            formData: {
              ...state.formData,
              [section]: {
                ...(state.formData as ProfessionalFormValues)[section as keyof ProfessionalFormValues],
                ...(data as object),
              },
            } as FormDataUnion,
          };
        }
        if (state.currentFormType === 'payana') {
          return {
            formData: {
              ...state.formData,
              [section]: {
                ...(state.formData as PayanaFormValues)[section as keyof PayanaFormValues],
                ...(data as object),
              },
            } as FormDataUnion,
          };
        }
        if (state.currentFormType === 'semiProfessional') {
          if (section === 'academic') {
            return {
              formData: {
                ...state.formData,
                [section]: {
                  ...(state.formData as SemiProfessionalFormValues)[
                    section as keyof SemiProfessionalFormValues
                  ],
                  ...(data as object),
                },
              } as FormDataUnion,
            };
          }
          return state;
        }
        // PUC form handling (Format 1.1 — has bank section)
        if (section === 'bank') {
          return {
            formData: {
              ...state.formData,
              bank: { ...(state.formData as PucFormValues).bank, ...(data as object) },
            } as FormDataUnion,
          };
        }
        return {
          formData: {
            ...state.formData,
            [section]: {
              ...(state.formData as PucFormValues)[section as keyof PucFormValues],
              ...(data as object),
            },
          } as FormDataUnion,
        };
      }
      if (section === 'documents') {
        return {
          formData: {
            ...state.formData,
            documents: { ...state.formData.documents, ...(data as object) },
          } as FormDataUnion,
        };
      }
      return {
        formData: {
          ...state.formData,
          [section]: { ...state.formData[section as keyof FormDataUnion], ...(data as object) },
        } as FormDataUnion,
      };
    });
    scheduleDraftSave(get);
  },

  updateValidationState: (step, validation) =>
    set((state) => ({
      validationState: { ...state.validationState, [step]: validation },
    })),

  updateUploadState: (documentKey, meta) =>
    set((state) => ({
      uploadState: {
        ...state.uploadState,
        [documentKey]: { ...state.uploadState[documentKey], ...meta },
      },
    })),

  setSubmissionLoading: (loading) =>
    set((state) => ({
      submissionState: { ...state.submissionState, isSubmitting: loading },
    })),

  setSubmissionError: (error) =>
    set((state) => ({
      submissionState: { ...state.submissionState, error, isSubmitting: false },
    })),

  setSubmissionSuccess: (success, applicationId) => {
    set((state) => ({
      submissionState: {
        ...state.submissionState,
        isSubmitted: success,
        applicationId,
        isSubmitting: false,
        error: undefined,
      },
    }));
    const { currentFormType } = get();
    if (success && currentFormType) {
      clearDraft(currentFormType);
    }
  },

  resetCurrentStep: () => {
    const { currentFormType } = get();
    if (!currentFormType) return;

    const config = getFormConfig(currentFormType);
    const {
      currentStep,
      formData,
      completedSteps,
      validationState,
      uploadState,
      stepResetCount,
    } = get();
    const stepId = config.steps[currentStep];
    if (!stepId || stepId === 'review' || stepId === 'success') return;

    const initial = buildInitialFormState(currentFormType);
    const initialRecord = initial.formData as unknown as Record<string, unknown>;
    const nextFormData = { ...(formData as unknown as Record<string, unknown>) };

    for (const key of getStepResetSectionKeys(currentFormType, stepId)) {
      if (key in initialRecord) {
        nextFormData[key] = initialRecord[key];
      }
    }

    const nextCompletedSteps = { ...completedSteps };
    delete nextCompletedSteps[currentStep];

    const nextValidationState = { ...validationState };
    delete nextValidationState[stepId];

    set({
      formData: nextFormData as unknown as FormDataUnion,
      completedSteps: nextCompletedSteps,
      validationState: nextValidationState,
      uploadState: stepId === 'documents' ? initial.uploadState : uploadState,
      stepResetCount: stepResetCount + 1,
    });
    scheduleDraftSave(get);
  },

  resetActiveForm: () => {
    const { currentFormType, stepResetCount } = get();
    if (!currentFormType) return;
    clearDraft(currentFormType);
    const initial = buildInitialFormState(currentFormType);
    set({
      formData: initial.formData,
      currentStep: 0,
      completedSteps: {},
      validationState: {},
      uploadState: initial.uploadState,
      submissionState: createInitialSubmissionState(),
      stepResetCount: stepResetCount + 1,
    });
  },

  resetForm: () => {
    const { currentFormType } = get();
    if (currentFormType) clearDraft(currentFormType);
    const fallback = buildInitialFormState('professional');
    set({
      currentFormType: null,
      currentStep: 0,
      completedSteps: {},
      formData: fallback.formData,
      validationState: {},
      uploadState: fallback.uploadState,
      submissionState: createInitialSubmissionState(),
      stepResetCount: 0,
    });
  },

  // Getters
  getCurrentStepConfig: () => {
    const { currentFormType } = get();
    if (!currentFormType) return null;
    const config = getFormConfig(currentFormType);
    const { currentStep } = get();
    return config.validation[config.steps[currentStep]];
  },

  getFormProgress: () => {
    const { completedSteps, currentFormType } = get();
    if (!currentFormType) return 0;
    const config = getFormConfig(currentFormType);
    // `review` and `success` are meta screens, not data-entry pages.
    const pageIndexes = config.steps
      .map((stepId, index) => ({ stepId, index }))
      .filter(({ stepId }) => stepId !== 'review' && stepId !== 'success')
      .map(({ index }) => index);
    const completedCount = pageIndexes.filter((index) => completedSteps[index]).length;
    return Math.min(100, Math.round((completedCount / pageIndexes.length) * 100));
  },
}));
