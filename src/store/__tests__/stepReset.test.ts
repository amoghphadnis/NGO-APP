import { platform } from '@/theme/platform';
import { useFormEngineStore } from '@/store/useFormEngineStore';

jest.mock('@/services/draftStorage', () => ({
  saveDraft: jest.fn(),
  clearDraft: jest.fn(),
}));

describe('useFormEngineStore.resetCurrentStep', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    useFormEngineStore.getState().resetForm();
  });

  afterEach(() => {
    jest.runOnlyPendingTimers();
    jest.useRealTimers();
  });

  it('clears only the active step data and increments stepResetCount', () => {
    const store = useFormEngineStore.getState();
    store.initializeForm('professional');
    store.updateSectionData('personal', { StudentName: 'Asha', Email: 'asha@example.com' });
    store.markStepComplete(1);
    store.setCurrentStep(3); // academic step for professional
    store.updateSectionData('academic', {
      PUPercentage: 92.5,
      CourseApplying: 'B.E.',
      CourseStream: 'CS',
    });
    store.updateValidationState('academic', { isValid: true });
    store.markStepComplete(3);

    const beforeResetCount = useFormEngineStore.getState().stepResetCount;
    useFormEngineStore.getState().resetCurrentStep();

    const after = useFormEngineStore.getState();
    expect(after.stepResetCount).toBe(beforeResetCount + 1);
    expect((after.formData as any).personal.StudentName).toBe('Asha');
    expect((after.formData as any).academic).toEqual({
      PUPercentage: undefined,
      CETRank: undefined,
      NEETRank: undefined,
      CourseApplying: '',
      CourseStream: '',
    });
    expect(after.completedSteps[1]).toBe(true);
    expect(after.completedSteps[3]).toBeUndefined();
    expect(after.validationState.academic).toBeUndefined();
  });

  it('clears all section keys owned by multi-section steps (payana personal & family)', () => {
    const store = useFormEngineStore.getState();
    store.initializeForm('payana');

    // Step 1 is personal (writes to personal, contact, address)
    store.setCurrentStep(1);
    store.updateSectionData('personal', { studentName: 'Kiran' });
    store.updateSectionData('contact', { contactNumber: '9876543210', email: 'kiran@example.com' });
    store.updateSectionData('address', { taluka: 'Hubli', pincode: '580023' });
    store.updateSectionData('academic', { collegeName: 'Keep This College' });

    useFormEngineStore.getState().resetCurrentStep();

    let after = useFormEngineStore.getState() as any;
    expect(after.formData.personal.studentName).toBe('');
    expect(after.formData.contact.contactNumber).toBe('');
    expect(after.formData.address.taluka).toBe('');
    expect(after.formData.academic.collegeName).toBe('Keep This College');

    // Step 2 is family (writes to family and category)
    store.setCurrentStep(2);
    store.updateSectionData('family', { fatherName: 'Ramesh' });
    store.updateSectionData('category', { casteCategoryID: 2, houseTypeID: 1 });

    useFormEngineStore.getState().resetCurrentStep();

    after = useFormEngineStore.getState();
    expect(after.formData.family.fatherName).toBe('');
    expect(after.formData.category).toEqual({ casteCategoryID: 0, houseTypeID: 0 });
    expect(after.formData.academic.collegeName).toBe('Keep This College');
  });

  it('clears puc personal, contact, and address keys when resetting puc personal step', () => {
    const store = useFormEngineStore.getState();
    store.initializeForm('puc');
    store.setCurrentStep(1); // personal
    store.updateSectionData('personal', { StudentName: 'Meera' });
    store.updateSectionData('contact', { ContactNumber: '9988776655' });
    store.updateSectionData('address', { Taluk: 'Dharwad' });
    store.updateSectionData('family', { TotalFamilyMembers: 4 });

    useFormEngineStore.getState().resetCurrentStep();

    const after = useFormEngineStore.getState() as any;
    expect(after.formData.personal.StudentName).toBe('');
    expect(after.formData.contact.ContactNumber).toBe('');
    expect(after.formData.address.Taluk).toBe('');
    expect(after.formData.family.TotalFamilyMembers).toBe(4);
  });

  it('resets documents and uploadState when clearing the documents step', () => {
    const store = useFormEngineStore.getState();
    store.initializeForm('professional');
    store.updateSectionData('personal', { StudentName: 'Ravi' });
    store.setCurrentStep(4); // documents step for professional
    store.updateSectionData('documents', {
      StudentSelfie: { uri: 'file://selfie.jpg', name: 'selfie.jpg', type: 'image/jpeg' },
    });
    store.updateUploadState('StudentSelfie', { uploaded: true, progress: 100 });

    useFormEngineStore.getState().resetCurrentStep();

    const after = useFormEngineStore.getState() as any;
    expect(after.formData.documents.StudentSelfie).toBeUndefined();
    expect(after.uploadState.StudentSelfie).toEqual({
      isUploading: false,
      uploaded: false,
      error: undefined,
      progress: 0,
    });
    expect(after.formData.personal.StudentName).toBe('Ravi');
  });

  it('does not reset on review/success screens or when no form is active', () => {
    const store = useFormEngineStore.getState();
    store.resetCurrentStep();
    expect(useFormEngineStore.getState().stepResetCount).toBe(0);

    store.initializeForm('puc');
    store.updateSectionData('personal', { StudentName: 'Deepa' });
    store.setCurrentStep(5); // review
    store.resetCurrentStep();

    const after = useFormEngineStore.getState() as any;
    expect(after.stepResetCount).toBe(0);
    expect(after.formData.personal.StudentName).toBe('Deepa');
  });
});

describe('useFormEngineStore.resetActiveForm', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    useFormEngineStore.getState().resetForm();
  });

  afterEach(() => {
    jest.runOnlyPendingTimers();
    jest.useRealTimers();
  });

  it('clears the entire active form, returns to step 0, and clears its draft', () => {
    const { clearDraft } = require('@/services/draftStorage');
    const store = useFormEngineStore.getState();
    store.initializeForm('puc');
    store.updateSectionData('personal', { StudentName: 'Suresh' });
    store.updateSectionData('family', { FatherName: 'Mahesh', TotalFamilyMembers: 4 });
    store.markStepComplete(0);
    store.markStepComplete(1);
    store.setCurrentStep(2);

    const beforeResetCount = useFormEngineStore.getState().stepResetCount;
    useFormEngineStore.getState().resetActiveForm();

    const after = useFormEngineStore.getState() as any;
    expect(after.currentFormType).toBe('puc');
    expect(after.currentStep).toBe(0);
    expect(after.completedSteps).toEqual({});
    expect(after.validationState).toEqual({});
    expect(after.formData.personal.StudentName).toBe('');
    expect(after.formData.family.TotalFamilyMembers).toBeUndefined();
    expect(after.stepResetCount).toBe(beforeResetCount + 1);
    expect(clearDraft).toHaveBeenCalledWith('puc');
  });
});

describe('platform button size normalization', () => {
  it('uses normalized 44px button height tokens', () => {
    expect(platform.touchTarget.buttonHeight).toBe(44);
    expect(platform.touchTarget.minSize).toBe(44);
    expect(platform.touchTarget.iconButtonSize).toBe(44);
  });
});
