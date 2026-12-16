import { Alert, Platform } from 'react-native';
import { DocumentFile } from '@/types/documents';
import { VolunteerApprovalStatus } from '@/types/houseVisit';

export function createInitialHouseVisitFormData(
  defaultStudentName = '',
  clearDates = false
) {
  return {
    studentName: defaultStudentName,
    courseInstitution: '',
    address: '',
    visitDate: clearDates ? '' : new Date().toISOString(),
    fieldSupervisor: '',
    personsInteracted: '',

    // Section B (single-select arrays keep string[] shape for payload serialization)
    houseType: [] as string[],
    ownership: [] as string[],
    rooms: [] as string[],
    floor: [] as string[],

    // Social Data
    rationCard: '',
    digitalAccess: [] as string[],
    livingCondition: [] as string[],
    latestElecBill: '',
    elecUnitsCons: '',
    internetBillCharges: '',
    remarkLivingCondition: '',

    // Section C: Family
    familyMembers: [{ name: '', relation: '', age: '', education: '', occupation: '', income: '' }],
    totalFamily: '',

    // Section D: Income
    primaryIncome: [] as string[],
    natureOfIncome: [] as string[],
    primaryEarningPerson: '',
    averageIncome: '',
    incomeShocks: [] as string[],

    // Section E: Land
    agriculturalLand: [] as string[],
    waterSource: [] as string[],
    cropPattern: [] as string[],
    otherLandHoldings: '',

    // Section F: Education
    totalChildrenStudying: '',
    annualEducationExpense: '',
    scholarshipSupport: '',
    governmentSchemes: '',

    // Section G: Debt
    educationalLoanAmount: '',
    outstandingLoans: [] as string[],
    outstandingLoanAmount: '',
    monthlyEMI: '',

    // Section H: Health
    vulnerability: '',
    healthRemarks: '',

    // Section I: Assets
    assets: [] as string[],

    // Section J: Student Development
    extracurricular: [] as string[],
    studentAspiration: '',
    consentParticipation: '',
    studentDevRemarks: '',

    // Section K: Assessment
    vulnerabilityLevel: [] as string[],
    studentMotivation: '',
    recommendation: [] as string[],
    justification: '',

    // Section L: Declaration
    declaration: '',
    declarationDate: clearDates ? '' : new Date().toISOString().split('T')[0],
    uploadedFiles: [] as DocumentFile[],

    // House Photo & Approval
    housePhoto: undefined as DocumentFile | undefined,
    volunteerApprovalStatus: '' as VolunteerApprovalStatus | '',

    // Edit mode: FamilyIDs for existing family members
    familyMemberIds: [] as number[],
  };
}

export function showAlert(title: string, message: string, onOk?: () => void) {
  if (Platform.OS === 'web' && typeof window !== 'undefined' && typeof window.alert === 'function') {
    window.alert(`${title}\n\n${message}`);
    onOk?.();
    return;
  }
  Alert.alert(title, message, onOk ? [{ text: 'OK', onPress: onOk }] : undefined);
}
