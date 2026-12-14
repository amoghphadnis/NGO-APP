/**
 * House Visit Form Screen — 6-Step Assessment Wizard
 * Sections A-M divided into 6 manageable steps with single/multi-select enforcement.
 */

import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useQueryClient } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActionSheetIOS,
  ActivityIndicator,
  Alert,
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { houseVisitApi, normalizeHouseVisitSource } from '@/api/houseVisitApi';
import { HouseVisitEditApi, houseVisitEditApis } from '@/api/houseVisitEditApi';
import AppFooter from '@/components/common/AppFooter';
import BrandLogo from '@/components/common/BrandLogo';
import ConfirmActionButton from '@/components/common/ConfirmActionButton';
import ModalSelectField from '@/components/common/ModalSelectField';
import StickyActionFooter from '@/components/common/StickyActionFooter';
import AppTopBar from '@/components/layout/AppTopBar';
import ProgressHeader from '@/components/layout/ProgressHeader';
import { generateSubmissionId, error as logError, info as logInfo, truncateStack } from '@/diagnostics';
import { MAX_MESSAGE_LENGTH } from '@/diagnostics/diagnosticTypes';
import { FormType } from '@/forms/shared/types';
import { colors } from '@/theme/colors';
import { platform } from '@/theme/platform';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import { radius } from '@/theme/radius';
import { DocumentFile } from '@/types/documents';
import { VOLUNTEER_APPROVAL_OPTIONS, VolunteerApprovalStatus } from '@/types/houseVisit';
import { HouseVisitProgram } from '@/types/houseVisitEdit';
import {
  applyExtracurricularToggle,
  applySingleArrayValue,
  HOUSE_VISIT_STEPS,
} from '@/utils/houseVisitFormHelpers';
import { pickDocument, pickFromGallery, takePhoto } from '@/utils/imagePicker';
import { exitFormToDashboard } from '@/utils/navigateToDashboard';
import { withInterFontStyles } from '@/theme/interFont';

const TOTAL_STEPS = HOUSE_VISIT_STEPS.length;

// ============================================================================
// Reusable Form Components (defined outside main component to prevent re-renders)
// ============================================================================

interface InputFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  multiline?: boolean;
}

const InputField = React.memo(function InputField({
  label,
  value,
  onChange,
  placeholder,
  multiline,
}: InputFieldProps) {
  return (
    <View style={styles.formGroup}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={[styles.input, multiline && styles.inputMultiline]}
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={colors.textSecondary}
        multiline={multiline}
        numberOfLines={multiline ? 3 : 1}
      />
    </View>
  );
});

interface CheckboxGroupProps {
  label: string;
  options: string[];
  values: string[];
  onToggle: (value: string) => void;
}

const CheckboxGroup = React.memo(function CheckboxGroup({
  label,
  options,
  values,
  onToggle,
}: CheckboxGroupProps) {
  return (
    <View style={styles.formGroup}>
      <View style={styles.groupLabelRow}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.groupHint}>Select all that apply</Text>
      </View>
      <View style={styles.checkboxRow}>
        {options.map((opt) => {
          const checked = values.includes(opt);
          return (
            <TouchableOpacity
              key={opt}
              style={[styles.checkbox, checked && styles.checkboxSelected]}
              onPress={() => onToggle(opt)}
              activeOpacity={0.7}
              accessibilityRole="checkbox"
              accessibilityState={{ checked }}
            >
              <Ionicons
                name={checked ? 'checkbox' : 'square-outline'}
                size={15}
                color={checked ? '#FFFFFF' : colors.textSecondary}
              />
              <Text style={[styles.checkboxText, checked && styles.checkboxTextSelected]}>
                {opt}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
});

interface RadioGroupProps {
  label: string;
  options: string[];
  value: string;
  onSelect: (value: string) => void;
}

const RadioGroup = React.memo(function RadioGroup({
  label,
  options,
  value,
  onSelect,
}: RadioGroupProps) {
  return (
    <View style={styles.formGroup}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.checkboxRow}>
        {options.map((opt) => {
          const selected = value === opt;
          return (
            <TouchableOpacity
              key={opt}
              style={[styles.checkbox, selected && styles.checkboxSelected]}
              onPress={() => onSelect(opt)}
              activeOpacity={0.7}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
            >
              <Ionicons
                name={selected ? 'radio-button-on' : 'radio-button-off'}
                size={15}
                color={selected ? '#FFFFFF' : colors.textSecondary}
              />
              <Text style={[styles.checkboxText, selected && styles.checkboxTextSelected]}>
                {opt}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
});

export function createInitialHouseVisitFormData(
  defaultStudentName = '',
  clearDates = false
) {
  return {
    // Section A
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

function showAlert(title: string, message: string, onOk?: () => void) {
  if (Platform.OS === 'web' && typeof window !== 'undefined' && typeof window.alert === 'function') {
    window.alert(`${title}\n\n${message}`);
    onOk?.();
    return;
  }
  Alert.alert(title, message, onOk ? [{ text: 'OK', onPress: onOk }] : undefined);
}

export default function HouseVisitFormScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const params = useLocalSearchParams<{
    studentId: string;
    source: string;
    studentName?: string;
    houseVisitId?: string;
    program?: string;
    revisit?: string;
    address?: string;
    courseInstitution?: string;
  }>();
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submitLock = useRef(false);
  const [isPhotoLoading, setIsPhotoLoading] = useState(false);
  const [isLoadingEdit, setIsLoadingEdit] = useState(false);
  const [existingFiles, setExistingFiles] = useState<string[]>([]);

  const studentId = parseInt(params.studentId || '0', 10);
  const source = params.source || 'puc';
  const initialStudentName = params.studentName ? decodeURIComponent(params.studentName) : '';
  const initialAddress = params.address ? decodeURIComponent(params.address) : '';
  const initialCourseInstitution = params.courseInstitution
    ? decodeURIComponent(params.courseInstitution)
    : '';

  const revisitMode = params.revisit === '1';
  const houseVisitId = params.houseVisitId ? parseInt(params.houseVisitId, 10) : 0;
  const editMode = houseVisitId > 0 && !revisitMode;
  const editProgram = (params.program || source) as HouseVisitProgram;
  const editApi: HouseVisitEditApi | null =
    houseVisitId > 0 ? houseVisitEditApis[editProgram] ?? null : null;
  const shouldPrefillFromServer = (editMode || revisitMode) && Boolean(editApi) && houseVisitId > 0;

  const normalizedSource = normalizeHouseVisitSource(source);

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showDeclarationDatePicker, setShowDeclarationDatePicker] = useState(false);

  const [formData, setFormData] = useState(() => ({
    ...createInitialHouseVisitFormData(initialStudentName),
    address: initialAddress,
    courseInstitution: initialCourseInstitution,
  }));

  useEffect(() => {
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  }, [step]);

  const handleResetForm = () => {
    setShowDatePicker(false);
    setShowDeclarationDatePicker(false);
    setStep(1);
    setFormData((prev) => ({
      ...createInitialHouseVisitFormData('', true),
      familyMemberIds: editMode ? prev.familyMemberIds : [],
    }));
  };

  const handleCancelForm = () => {
    setShowDatePicker(false);
    setShowDeclarationDatePicker(false);
    setFormData(createInitialHouseVisitFormData('', true));
    exitFormToDashboard();
  };

  // ── Create mode: load student details from /create GET endpoint ─────────
  useEffect(() => {
    if (editMode || studentId <= 0) return;
    let active = true;
    houseVisitApi
      .getStudent(studentId, normalizedSource)
      .then((details) => {
        if (!active || !details?.StudentName) return;
        setFormData((prev) => ({
          ...prev,
          studentName: details.StudentName || prev.studentName,
        }));
      })
      .catch(() => {
        // Keep initialStudentName from route params if GET fails
      });
    return () => {
      active = false;
    };
  }, [editMode, studentId, normalizedSource]);

  // ── Edit / Revisit mode: load previous house visit data ─────────────────
  useEffect(() => {
    if (!shouldPrefillFromServer || !editApi || houseVisitId <= 0) return;

    setIsLoadingEdit(true);
    editApi
      .get(houseVisitId)
      .then((res) => {
        if (!res.success || !res.data) return;
        const d = res.data;

        const csvToArray = (v: string | null): string[] =>
          v ? v.split(',').map((s) => s.trim()).filter(Boolean) : [];
        const csvToSingle = (v: string | null): string[] => {
          const items = csvToArray(v);
          return items.length > 0 ? [items[0]] : [];
        };

        setFormData((prev) => ({
          ...prev,
          studentName: d.StudentName ?? prev.studentName,
          courseInstitution: d.CourseInstitution ?? prev.courseInstitution,
          address: d.Address ?? prev.address,
          visitDate: d.VisitDate || prev.visitDate,
          fieldSupervisor: d.FieldSupervisorName ?? '',
          personsInteracted: d.PersonsInteracted ?? '',
          houseType: csvToSingle(d.HouseType),
          ownership: csvToSingle(d.Ownership),
          rooms: csvToSingle(d.Rooms),
          floor: csvToSingle(d.Floor),
          rationCard: d.RationCardType ?? '',
          digitalAccess: csvToArray(d.DigitalAccess),
          livingCondition: csvToSingle(d.LivingCondition),
          latestElecBill: d.LatestElecBill ?? '',
          elecUnitsCons: d.ElecUnitsCons ?? '',
          internetBillCharges: d.InternetBillCharges ?? '',
          remarkLivingCondition: d.RemarkGeneralLivingCondition ?? '',
          familyMembers:
            d.FamilyMembers && d.FamilyMembers.length > 0
              ? d.FamilyMembers.map((m) => ({
                  name: m.Name ?? '',
                  relation: m.Relation ?? '',
                  age: m.Age ?? '',
                  education: m.Education ?? '',
                  occupation: m.Occupation ?? '',
                  income: m.MonthlyIncome ?? '',
                }))
              : prev.familyMembers,
          familyMemberIds: (d.FamilyMembers || []).map((m) => m.FamilyID),
          totalFamily: d.Totalfamily ?? '',
          primaryIncome: csvToSingle(d.PrimaryIncomeSource),
          natureOfIncome: csvToSingle(d.NatureofIncome),
          primaryEarningPerson: d.PrimaryEarning ?? '',
          averageIncome: d.AverageIncome ?? '',
          incomeShocks: csvToArray(d.IncomeShocks),
          agriculturalLand: csvToSingle(d.AgriculturalLand),
          waterSource: csvToSingle(d.WaterSource),
          cropPattern: csvToSingle(d.CropPattern),
          otherLandHoldings: d.OtherLandHoldings ?? '',
          totalChildrenStudying: d.TotalChildrenStudying ?? '',
          annualEducationExpense: d.AnnualEducationExpense ?? '',
          scholarshipSupport: d.ScholarshipSupport ?? '',
          governmentSchemes: d.GovernmentSchemes ?? '',
          educationalLoanAmount: d.EducationalLoanAmount ?? '',
          outstandingLoans: csvToArray(d.AnyOutstandingLoans),
          outstandingLoanAmount: d.OutstandingLoanAmount ?? '',
          monthlyEMI: d.MonthlyEMI ?? '',
          vulnerability: d.HealthVulnerability ?? '',
          healthRemarks: d.HealthVulnerabilityRemarks ?? '',
          assets: csvToArray(d.Assets),
          extracurricular: csvToArray(d.Extracurricular),
          studentAspiration: d.StudentAspiration ?? '',
          consentParticipation: d.ConsentParticipation ?? '',
          studentDevRemarks: d.Remarks ?? '',
          vulnerabilityLevel: csvToSingle(d.HouseholdVulnerabilityLevel),
          studentMotivation: d.StudentMotivation ?? '',
          recommendation: csvToSingle(d.Recommendation),
          justification: d.SupervisorJustification ?? '',
          declaration: d.DeclarationConfirmation ?? '',
          declarationDate: d.DeclarationDate || prev.declarationDate,
          volunteerApprovalStatus:
            (d.VolunteerApprovalStatus as VolunteerApprovalStatus) || prev.volunteerApprovalStatus,
        }));

        setExistingFiles(
          d.Upload ? d.Upload.split(',').map((s) => s.trim()).filter(Boolean) : []
        );
      })
      .catch((err) => {
        console.error('[HouseVisit] Edit/Revisit load error:', err);
        if (editMode) {
          showAlert('Error', 'Failed to load house visit data');
        }
      })
      .finally(() => setIsLoadingEdit(false));
  }, [shouldPrefillFromServer, editMode, editApi, houseVisitId]);

  const updateField = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const toggleScalarRadio = (field: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: (prev as any)[field] === value ? '' : value,
    }));
  };

  const setSingleArrayValue = (field: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: applySingleArrayValue((prev as any)[field] as string[], value),
    }));
  };

  const toggleArrayValue = (field: string, value: string) => {
    setFormData((prev) => {
      const current = (prev as any)[field] as string[];
      const updated = current.includes(value)
        ? current.filter((v) => v !== value)
        : [...current, value];
      return { ...prev, [field]: updated };
    });
  };

  const toggleExtracurricular = (value: string) => {
    setFormData((prev) => ({
      ...prev,
      extracurricular: applyExtracurricularToggle(prev.extracurricular, value),
    }));
  };

  const updateFamilyMember = (index: number, field: string, value: string) => {
    setFormData((prev) => {
      const updated = [...prev.familyMembers];
      updated[index] = { ...updated[index], [field]: value };
      return { ...prev, familyMembers: updated };
    });
  };

  const addFamilyMember = () => {
    setFormData((prev) => ({
      ...prev,
      familyMembers: [
        ...prev.familyMembers,
        { name: '', relation: '', age: '', education: '', occupation: '', income: '' },
      ],
    }));
  };

  const removeFamilyMember = (index: number) => {
    const performRemove = () => {
      setFormData((prev) => {
        if (prev.familyMembers.length <= 1) return prev;
        return {
          ...prev,
          familyMembers: prev.familyMembers.filter((_, i) => i !== index),
          familyMemberIds: prev.familyMemberIds.filter((_, i) => i !== index),
        };
      });
    };

    if (Platform.OS === 'web' && typeof window !== 'undefined' && typeof window.confirm === 'function') {
      if (window.confirm(`Remove Family Member ${index + 1}?`)) {
        performRemove();
      }
      return;
    }

    Alert.alert(
      'Remove Family Member',
      `Are you sure you want to remove Family Member ${index + 1}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Remove', style: 'destructive', onPress: performRemove },
      ]
    );
  };

  const handleFilePick = async () => {
    const file = await pickDocument();
    if (file) {
      setFormData((prev) => ({
        ...prev,
        uploadedFiles: [...prev.uploadedFiles, file],
      }));
      showAlert('Success', `File "${file.name}" selected successfully`);
    }
  };

  const removeFile = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      uploadedFiles: prev.uploadedFiles.filter((_, i) => i !== index),
    }));
  };

  const isImageFile = (file: DocumentFile): boolean => {
    const ext = file.name.split('.').pop()?.toLowerCase() || '';
    if (['jpg', 'jpeg', 'png'].includes(ext)) return true;
    return ['image/jpeg', 'image/png'].includes(file.type);
  };

  const handlePhotoSelected = (file: DocumentFile) => {
    if (!isImageFile(file)) {
      showAlert('Invalid file', 'House Photo must be JPG, JPEG or PNG.');
      return;
    }
    setFormData((prev) => ({ ...prev, housePhoto: file }));
  };

  const removeHousePhoto = () => {
    setFormData((prev) => ({ ...prev, housePhoto: undefined }));
  };

  const showPhotoSourceSheet = () => {
    if (Platform.OS === 'web') {
      setIsPhotoLoading(true);
      pickDocument()
        .then((file) => {
          if (file) handlePhotoSelected(file);
        })
        .finally(() => setIsPhotoLoading(false));
      return;
    }

    const options = ['Take Photo', 'Choose from Gallery', 'Choose File', 'Cancel'];
    const cancelIndex = 3;

    if (Platform.OS === 'ios') {
      ActionSheetIOS.showActionSheetWithOptions(
        { options, cancelButtonIndex: cancelIndex, title: 'Upload House Photo' },
        (buttonIndex) => {
          if (buttonIndex === 0) {
            setIsPhotoLoading(true);
            takePhoto()
              .then((photo) => {
                if (photo) handlePhotoSelected(photo);
              })
              .finally(() => setIsPhotoLoading(false));
          } else if (buttonIndex === 1) {
            setIsPhotoLoading(true);
            pickFromGallery()
              .then((photo) => {
                if (photo) handlePhotoSelected(photo);
              })
              .finally(() => setIsPhotoLoading(false));
          } else if (buttonIndex === 2) {
            setIsPhotoLoading(true);
            pickDocument()
              .then((file) => {
                if (file) handlePhotoSelected(file);
              })
              .finally(() => setIsPhotoLoading(false));
          }
        }
      );
    } else {
      Alert.alert('Upload House Photo', 'Select a photo source', [
        {
          text: 'Take Photo',
          onPress: () => {
            setIsPhotoLoading(true);
            takePhoto()
              .then((photo) => {
                if (photo) handlePhotoSelected(photo);
              })
              .finally(() => setIsPhotoLoading(false));
          },
        },
        {
          text: 'Choose from Gallery',
          onPress: () => {
            setIsPhotoLoading(true);
            pickFromGallery()
              .then((photo) => {
                if (photo) handlePhotoSelected(photo);
              })
              .finally(() => setIsPhotoLoading(false));
          },
        },
        {
          text: 'Choose File',
          onPress: () => {
            setIsPhotoLoading(true);
            pickDocument()
              .then((file) => {
                if (file) handlePhotoSelected(file);
              })
              .finally(() => setIsPhotoLoading(false));
          },
        },
        { text: 'Cancel', style: 'cancel' },
      ]);
    }
  };

  const invalidateAfterSubmit = () => {
    queryClient.invalidateQueries({ queryKey: ['pucStudents'] });
    queryClient.invalidateQueries({ queryKey: ['payanaStudents'] });
    queryClient.invalidateQueries({ queryKey: ['professionalStudents'] });
    queryClient.invalidateQueries({ queryKey: ['semiProfessionalStudents'] });
    queryClient.invalidateQueries({ queryKey: ['houseVisit'] });
    queryClient.invalidateQueries({ queryKey: ['houseVisitApproval'] });
    queryClient.invalidateQueries({ queryKey: ['dashboard'] });
  };

  const handleNextStep = () => {
    if (step === 1) {
      if (!formData.studentName?.trim() || !formData.address?.trim()) {
        showAlert('Missing details', 'Please fill in Student Name and Address before continuing.');
        return;
      }
    }
    setStep((s) => Math.min(TOTAL_STEPS, s + 1));
  };

  const handleBackStep = () => {
    setStep((s) => Math.max(1, s - 1));
  };

  const onSubmit = async () => {
    if (submitLock.current) return;

    if (!formData.studentName?.trim() || !formData.address?.trim()) {
      showAlert('Missing details', 'Please fill in Student Name and Address on Step 1.');
      setStep(1);
      return;
    }

    if (!formData.declaration?.trim() || !formData.volunteerApprovalStatus) {
      showAlert(
        'Missing details',
        'Please fill in Declaration Confirmation and Student Approval Status.'
      );
      return;
    }

    submitLock.current = true;

    const formType: FormType | undefined =
      source === 'puc'
        ? 'puc'
        : source === 'professional'
          ? 'professional'
          : source === 'payana'
            ? 'payana'
            : source === 'semiProfessional'
              ? 'semiProfessional'
              : undefined;

    const submissionId = generateSubmissionId();
    logInfo('submission', 'submission_started', {
      submissionId,
      formType,
      screen: 'HouseVisitForm',
    });

    setIsSubmitting(true);
    try {
      if (editMode && editApi) {
        const fields: Record<string, string> = {
          StudentName: formData.studentName,
          CourseInstitution: formData.courseInstitution,
          Address: formData.address,
          VisitDate: formData.visitDate,
          FieldSupervisorName: formData.fieldSupervisor,
          PersonsInteracted: formData.personsInteracted,
          HouseType: formData.houseType.join(','),
          Ownership: formData.ownership.join(','),
          Rooms: formData.rooms.join(','),
          Floor: formData.floor.join(','),
          RationCardType: formData.rationCard,
          DigitalAccess: formData.digitalAccess.join(','),
          LivingCondition: formData.livingCondition.join(','),
          LatestElecBill: formData.latestElecBill,
          ElecUnitsCons: formData.elecUnitsCons,
          InternetBillCharges: formData.internetBillCharges,
          RemarkGeneralLivingCondition: formData.remarkLivingCondition,
          Totalfamily: formData.totalFamily,
          PrimaryIncomeSource: formData.primaryIncome.join(','),
          NatureofIncome: formData.natureOfIncome.join(','),
          PrimaryEarning: formData.primaryEarningPerson,
          AverageIncome: formData.averageIncome,
          IncomeShocks: formData.incomeShocks.join(','),
          AgriculturalLand: formData.agriculturalLand.join(','),
          WaterSource: formData.waterSource.join(','),
          CropPattern: formData.cropPattern.join(','),
          OtherLandHoldings: formData.otherLandHoldings,
          TotalChildrenStudying: formData.totalChildrenStudying,
          AnnualEducationExpense: formData.annualEducationExpense,
          ScholarshipSupport: formData.scholarshipSupport,
          GovernmentSchemes: formData.governmentSchemes,
          EducationalLoanAmount: formData.educationalLoanAmount,
          AnyOutstandingLoans: formData.outstandingLoans.join(','),
          OutstandingLoanAmount: formData.outstandingLoanAmount,
          MonthlyEMI: formData.monthlyEMI,
          HealthVulnerability: formData.vulnerability,
          HealthVulnerabilityRemarks: formData.healthRemarks,
          Assets: formData.assets.join(','),
          Extracurricular: formData.extracurricular.join(','),
          StudentAspiration: formData.studentAspiration,
          ConsentParticipation: formData.consentParticipation,
          Remarks: formData.studentDevRemarks,
          HouseholdVulnerabilityLevel: formData.vulnerabilityLevel.join(','),
          StudentMotivation: formData.studentMotivation,
          Recommendation: formData.recommendation.join(','),
          SupervisorJustification: formData.justification,
          DeclarationConfirmation: formData.declaration,
          DeclarationDate: formData.declarationDate,
        };

        if (formData.volunteerApprovalStatus) {
          fields.VolunteerApprovalStatus = formData.volunteerApprovalStatus;
        }

        const familyMembers = formData.familyMembers
          .map((m, idx) => ({
            FamilyID: formData.familyMemberIds[idx] || 0,
            Name: m.name,
            Relation: m.relation,
            Age: m.age,
            Education: m.education,
            Occupation: m.occupation,
            MonthlyIncome: m.income,
          }))
          .filter((m) => m.FamilyID > 0);

        const response = await editApi.update(houseVisitId, {
          fields,
          familyMembers: familyMembers.length > 0 ? familyMembers : undefined,
          uploadedFiles: formData.uploadedFiles.length > 0 ? formData.uploadedFiles : undefined,
        });

        if (response.success) {
          logInfo('submission', 'submission_succeeded', {
            submissionId,
            formType,
            screen: 'HouseVisitForm',
          });
          invalidateAfterSubmit();
          showAlert('Success', 'House visit updated successfully!', () => router.back());
        } else {
          logError('submission', 'submission_failed', {
            submissionId,
            formType,
            errorCode: 'UPDATE_FAILED',
            message: response.message?.slice(0, 200),
            screen: 'HouseVisitForm',
          });
          showAlert('Error', response.message || 'Failed to update house visit');
        }
      } else {
        const payload = {
          StudentID: studentId,
          Source: normalizedSource,
          StudentName: formData.studentName,
          CourseInstitution: formData.courseInstitution,
          Address: formData.address,
          VisitDate: formData.visitDate,
          FieldSupervisorName: formData.fieldSupervisor,
          PersonsInteracted: formData.personsInteracted,
          HouseType: formData.houseType.join(','),
          Ownership: formData.ownership.join(','),
          Rooms: formData.rooms.join(','),
          Floor: formData.floor.join(','),
          RationCardType: formData.rationCard,
          DigitalAccess: formData.digitalAccess.join(','),
          LivingCondition: formData.livingCondition.join(','),
          LatestElecBill: formData.latestElecBill,
          ElecUnitsCons: formData.elecUnitsCons,
          InternetBillCharges: formData.internetBillCharges,
          RemarkGeneralLivingCondition: formData.remarkLivingCondition,
          FamilyMembers: formData.familyMembers.map((m) => ({
            Name: m.name,
            Relation: m.relation,
            Age: m.age,
            Education: m.education,
            Occupation: m.occupation,
            MonthlyIncome: m.income,
          })),
          Totalfamily: formData.totalFamily,
          PrimaryIncomeSource: formData.primaryIncome.join(','),
          NatureofIncome: formData.natureOfIncome.join(','),
          PrimaryEarning: formData.primaryEarningPerson,
          AverageIncome: formData.averageIncome,
          IncomeShocks: formData.incomeShocks.join(','),
          AgriculturalLand: formData.agriculturalLand.join(','),
          WaterSource: formData.waterSource.join(','),
          CropPattern: formData.cropPattern.join(','),
          OtherLandHoldings: formData.otherLandHoldings,
          TotalChildrenStudying: formData.totalChildrenStudying,
          AnnualEducationExpense: formData.annualEducationExpense,
          ScholarshipSupport: formData.scholarshipSupport,
          GovernmentSchemes: formData.governmentSchemes,
          EducationalLoanAmount: formData.educationalLoanAmount,
          AnyOutstandingLoans: formData.outstandingLoans.join(','),
          OutstandingLoanAmount: formData.outstandingLoanAmount,
          MonthlyEMI: formData.monthlyEMI,
          HealthVulnerability: formData.vulnerability,
          HealthVulnerabilityRemarks: formData.healthRemarks,
          Assets: formData.assets.join(','),
          Extracurricular: formData.extracurricular.join(','),
          StudentAspiration: formData.studentAspiration,
          ConsentParticipation: formData.consentParticipation,
          Remarks: formData.studentDevRemarks,
          HouseholdVulnerabilityLevel: formData.vulnerabilityLevel.join(','),
          StudentMotivation: formData.studentMotivation,
          Recommendation: formData.recommendation.join(','),
          SupervisorJustification: formData.justification,
          DeclarationConfirmation: formData.declaration,
          DeclarationDate: formData.declarationDate,
          VolunteerApprovalStatus: formData.volunteerApprovalStatus || undefined,
          HousePhoto: formData.housePhoto,
          UploadedFiles: formData.uploadedFiles,
        };

        const response = await houseVisitApi.create(payload);

        if (response.success) {
          logInfo('submission', 'submission_succeeded', {
            submissionId,
            formType,
            screen: 'HouseVisitForm',
          });
          invalidateAfterSubmit();
          showAlert(
            'Success',
            revisitMode
              ? 'Revisit house visit submitted successfully!'
              : 'House visit form submitted successfully!',
            () => router.back()
          );
        } else {
          logError('submission', 'submission_failed', {
            submissionId,
            formType,
            errorCode: 'CREATE_FAILED',
            message: response.message?.slice(0, 200),
            screen: 'HouseVisitForm',
          });
          showAlert('Error', response.message || 'Failed to submit form');
        }
      }
    } catch (error: any) {
      console.error('[HouseVisit] Submit error:', error);
      const errorCode = error?.code || 'UNKNOWN_ERROR';
      const isNetworkError =
        !error?.response?.status &&
        (errorCode === 'ECONNABORTED' ||
          errorCode === 'NETWORK_ERROR' ||
          errorCode === 'UNKNOWN_ERROR');
      logError('submission', 'submission_failed', {
        submissionId,
        formType,
        errorCode,
        message: error?.message?.slice(0, MAX_MESSAGE_LENGTH),
        stack: truncateStack(error?.stack),
        screen: 'HouseVisitForm',
      });
      if (isNetworkError) {
        showAlert(
          'Submission Status Unknown',
          `We could not confirm whether your house visit was submitted.\n\nReference: ${submissionId}\n\nPlease check before submitting again.`
        );
      } else {
        showAlert('Error', error?.message || 'An unexpected error occurred. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
      submitLock.current = false;
    }
  };

  const currentStepMeta = HOUSE_VISIT_STEPS[step - 1];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <AppTopBar />

      <View style={styles.watermarkWrap} pointerEvents="none">
        <BrandLogo variant="watermark" size={280} />
      </View>

      <ScrollView ref={scrollRef} style={styles.scrollView} contentContainerStyle={styles.content}>
        {isLoadingEdit && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={styles.loadingText}>Loading house visit data...</Text>
          </View>
        )}

        {!isLoadingEdit && (
          <>
            <View style={styles.infoBanner}>
              <View style={styles.infoBannerMain}>
                <Ionicons name="information-circle" size={20} color={colors.primary} />
                <Text style={styles.infoText}>
                  {editMode
                    ? `House Visit #${houseVisitId} | ${editProgram}`
                    : `${revisitMode ? 'Revisit | ' : ''}Student ID: ${studentId} | ${normalizedSource}`}
                </Text>
              </View>
              <View style={styles.infoBannerActions}>
                <ConfirmActionButton
                  label="Reset"
                  icon="refresh-outline"
                  variant="warning"
                  title="Reset Form?"
                  message="All fields in this house visit form will be cleared."
                  confirmLabel="Reset Form"
                  onConfirm={handleResetForm}
                />
                <ConfirmActionButton
                  label="Cancel"
                  icon="close-outline"
                  variant="danger"
                  title="Cancel House Visit?"
                  message="All entered details will be cleared and you will return to the dashboard."
                  confirmLabel="Yes, Cancel"
                  onConfirm={handleCancelForm}
                />
              </View>
            </View>

            <View style={styles.progressWrap}>
              <ProgressHeader
                step={step}
                total={TOTAL_STEPS}
                remainingSteps={TOTAL_STEPS - step}
              />
              <Text style={styles.stepTitle}>{currentStepMeta.title}</Text>
            </View>

            {step === 1 && (
              <View style={styles.sectionCard}>
                <Text style={styles.sectionTitle}>A. Basic Details</Text>
                <InputField
                  label="Student Name *"
                  value={formData.studentName}
                  onChange={(v: string) => updateField('studentName', v)}
                  placeholder="Enter student name"
                />
                <InputField
                  label="Course & Institution"
                  value={formData.courseInstitution}
                  onChange={(v: string) => updateField('courseInstitution', v)}
                  placeholder="Enter course and institution"
                />
                <InputField
                  label="Address *"
                  value={formData.address}
                  onChange={(v: string) => updateField('address', v)}
                  placeholder="Enter address"
                  multiline
                />

                <View style={styles.formGroup}>
                  <Text style={styles.label}>Date & Time of Visit *</Text>
                  <TouchableOpacity
                    style={styles.dateTimeButton}
                    onPress={() => {
                      if (Platform.OS === 'android') {
                        setShowDatePicker(true);
                      } else {
                        setShowDatePicker(!showDatePicker);
                      }
                    }}
                  >
                    <Ionicons name="calendar" size={20} color={colors.primary} />
                    <Text style={styles.dateTimeText}>
                      {formData.visitDate
                        ? new Date(formData.visitDate).toLocaleString()
                        : 'Tap to select Date & Time'}
                    </Text>
                  </TouchableOpacity>
                </View>

                <InputField
                  label="Field Supervisor Name"
                  value={formData.fieldSupervisor}
                  onChange={(v: string) => updateField('fieldSupervisor', v)}
                  placeholder="Enter supervisor name"
                />
                <InputField
                  label="Person(s) Interacted Onsite"
                  value={formData.personsInteracted}
                  onChange={(v: string) => updateField('personsInteracted', v)}
                  placeholder="Enter names of persons interacted"
                />
              </View>
            )}

            {step === 2 && (
              <View style={styles.sectionCard}>
                <Text style={styles.sectionTitle}>B. Housing & Living Conditions</Text>
                <RadioGroup
                  label="Type of House"
                  options={['Kutcha', 'Semi-Pucca', 'Pucca']}
                  value={formData.houseType[0] ?? ''}
                  onSelect={(v) => setSingleArrayValue('houseType', v)}
                />
                <RadioGroup
                  label="Ownership"
                  options={['Own', 'Rented', "Relative's", 'Government Housing']}
                  value={formData.ownership[0] ?? ''}
                  onSelect={(v) => setSingleArrayValue('ownership', v)}
                />
                <RadioGroup
                  label="Rooms"
                  options={['1', '2', 'More than 3']}
                  value={formData.rooms[0] ?? ''}
                  onSelect={(v) => setSingleArrayValue('rooms', v)}
                />
                <RadioGroup
                  label="Floor"
                  options={['Ground', '1', '2', '3+']}
                  value={formData.floor[0] ?? ''}
                  onSelect={(v) => setSingleArrayValue('floor', v)}
                />

                <Text style={[styles.sectionTitle, styles.subsectionTitle]}>Social Data</Text>
                <RadioGroup
                  label="Ration Card Type"
                  options={['BPL', 'PHH', 'NPHH', 'APL']}
                  value={formData.rationCard}
                  onSelect={(v) => toggleScalarRadio('rationCard', v)}
                />
                <CheckboxGroup
                  label="Digital & Learning Access"
                  options={['Smartphone', 'Keypad', 'iPhone', 'Laptop / Tablet']}
                  values={formData.digitalAccess}
                  onToggle={(v) => toggleArrayValue('digitalAccess', v)}
                />
                <RadioGroup
                  label="General Living Condition"
                  options={['Poor', 'Average', 'Satisfactory']}
                  value={formData.livingCondition[0] ?? ''}
                  onSelect={(v) => setSingleArrayValue('livingCondition', v)}
                />
                <InputField
                  label="Latest Electricity Bill Amount"
                  value={formData.latestElecBill}
                  onChange={(v: string) => updateField('latestElecBill', v)}
                  placeholder="Enter amount"
                />
                <InputField
                  label="Electricity Units Consumed"
                  value={formData.elecUnitsCons}
                  onChange={(v: string) => updateField('elecUnitsCons', v)}
                  placeholder="Enter units"
                />
                <InputField
                  label="Internet Bill Charges"
                  value={formData.internetBillCharges}
                  onChange={(v: string) => updateField('internetBillCharges', v)}
                  placeholder="Enter amount"
                />
                <InputField
                  label="Remarks on General Living Condition"
                  value={formData.remarkLivingCondition}
                  onChange={(v: string) => updateField('remarkLivingCondition', v)}
                  placeholder="Enter remarks"
                  multiline
                />
              </View>
            )}

            {step === 3 && (
              <>
                <View style={styles.sectionCard}>
                  <Text style={styles.sectionTitle}>C. Family Composition</Text>
                  {formData.familyMembers.map((member, idx) => (
                    <View key={idx} style={styles.familyRow}>
                      <View style={styles.familyHeaderRow}>
                        <Text style={styles.familyLabel}>Member {idx + 1}</Text>
                        {formData.familyMembers.length > 1 && (
                          <TouchableOpacity
                            onPress={() => removeFamilyMember(idx)}
                            style={styles.removeMemberBtn}
                            activeOpacity={0.7}
                            hitSlop={platform.button.sm.hitSlop}
                          >
                            <Ionicons name="trash-outline" size={16} color={colors.error} />
                            <Text style={styles.removeMemberText}>Remove</Text>
                          </TouchableOpacity>
                        )}
                      </View>
                      <InputField
                        label="Name"
                        value={member.name}
                        onChange={(v: string) => updateFamilyMember(idx, 'name', v)}
                        placeholder="Enter name"
                      />
                      <InputField
                        label="Relation"
                        value={member.relation}
                        onChange={(v: string) => updateFamilyMember(idx, 'relation', v)}
                        placeholder="Enter relation"
                      />
                      <InputField
                        label="Age"
                        value={member.age}
                        onChange={(v: string) => updateFamilyMember(idx, 'age', v)}
                        placeholder="Enter age"
                      />
                      <InputField
                        label="Education"
                        value={member.education}
                        onChange={(v: string) => updateFamilyMember(idx, 'education', v)}
                        placeholder="Enter education"
                      />
                      <InputField
                        label="Occupation"
                        value={member.occupation}
                        onChange={(v: string) => updateFamilyMember(idx, 'occupation', v)}
                        placeholder="Enter occupation"
                      />
                      <InputField
                        label="Monthly Income"
                        value={member.income}
                        onChange={(v: string) => updateFamilyMember(idx, 'income', v)}
                        placeholder="Enter income"
                      />
                    </View>
                  ))}
                  <TouchableOpacity style={styles.addButton} onPress={addFamilyMember}>
                    <Ionicons name="add" size={20} color="#FFFFFF" />
                    <Text style={styles.addButtonText}>Add Family Member</Text>
                  </TouchableOpacity>
                  <View style={{ marginTop: spacing.md }}>
                    <InputField
                      label="Total Family Members"
                      value={formData.totalFamily}
                      onChange={(v: string) => updateField('totalFamily', v)}
                      placeholder="Enter total family count"
                    />
                  </View>
                </View>

                <View style={styles.sectionCard}>
                  <Text style={styles.sectionTitle}>D. Income Stability & Livelihood</Text>
                  <RadioGroup
                    label="Primary Income Source"
                    options={['Daily Wage', 'Agriculture', 'Private Job', 'Self-Employed', 'Pension']}
                    value={formData.primaryIncome[0] ?? ''}
                    onSelect={(v) => setSingleArrayValue('primaryIncome', v)}
                  />
                  <RadioGroup
                    label="Nature of Income"
                    options={['Regular', 'Irregular', 'Seasonal']}
                    value={formData.natureOfIncome[0] ?? ''}
                    onSelect={(v) => setSingleArrayValue('natureOfIncome', v)}
                  />
                  <InputField
                    label="Primary Earning Person"
                    value={formData.primaryEarningPerson}
                    onChange={(v: string) => updateField('primaryEarningPerson', v)}
                    placeholder="Enter name of primary earner"
                  />
                  <InputField
                    label="Average Monthly Income"
                    value={formData.averageIncome}
                    onChange={(v: string) => updateField('averageIncome', v)}
                    placeholder="Enter average income"
                  />
                  <CheckboxGroup
                    label="Income Shocks Experienced"
                    options={['Job Loss', 'Crop Failure', 'Health Emergency']}
                    values={formData.incomeShocks}
                    onToggle={(v) => toggleArrayValue('incomeShocks', v)}
                  />
                </View>
              </>
            )}

            {step === 4 && (
              <>
                <View style={styles.sectionCard}>
                  <Text style={styles.sectionTitle}>E. Land & Other Holdings</Text>
                  <RadioGroup
                    label="Agricultural Land"
                    options={['Dry Land', 'Irrigated Land', 'Farm']}
                    value={formData.agriculturalLand[0] ?? ''}
                    onSelect={(v) => setSingleArrayValue('agriculturalLand', v)}
                  />
                  <RadioGroup
                    label="Water Source"
                    options={['Rainwater', 'Borewell', 'Canal', 'Other']}
                    value={formData.waterSource[0] ?? ''}
                    onSelect={(v) => setSingleArrayValue('waterSource', v)}
                  />
                  <RadioGroup
                    label="Crop Pattern"
                    options={['Rabi', 'Kharif', 'Summer']}
                    value={formData.cropPattern[0] ?? ''}
                    onSelect={(v) => setSingleArrayValue('cropPattern', v)}
                  />
                  <InputField
                    label="Other Land Holdings"
                    value={formData.otherLandHoldings}
                    onChange={(v: string) => updateField('otherLandHoldings', v)}
                    placeholder="Enter other land holdings"
                  />
                </View>

                <View style={styles.sectionCard}>
                  <Text style={styles.sectionTitle}>F. Educational Expenses</Text>
                  <InputField
                    label="Total Children Studying"
                    value={formData.totalChildrenStudying}
                    onChange={(v: string) => updateField('totalChildrenStudying', v)}
                    placeholder="Enter number of children"
                  />
                  <InputField
                    label="Annual Education Expense"
                    value={formData.annualEducationExpense}
                    onChange={(v: string) => updateField('annualEducationExpense', v)}
                    placeholder="Enter annual expense"
                  />
                  <RadioGroup
                    label="Scholarship Support"
                    options={['Yes', 'No']}
                    value={formData.scholarshipSupport}
                    onSelect={(v) => toggleScalarRadio('scholarshipSupport', v)}
                  />
                  <InputField
                    label="Government Schemes"
                    value={formData.governmentSchemes}
                    onChange={(v: string) => updateField('governmentSchemes', v)}
                    placeholder="Enter government schemes if any"
                  />
                </View>

                <View style={styles.sectionCard}>
                  <Text style={styles.sectionTitle}>G. Debt & Financial Stress</Text>
                  <InputField
                    label="Educational Loan Amount"
                    value={formData.educationalLoanAmount}
                    onChange={(v: string) => updateField('educationalLoanAmount', v)}
                    placeholder="Enter loan amount"
                  />
                  <CheckboxGroup
                    label="Any Outstanding Loans"
                    options={['Bank', 'SHG', 'Private', 'Moneylender']}
                    values={formData.outstandingLoans}
                    onToggle={(v) => toggleArrayValue('outstandingLoans', v)}
                  />
                  <InputField
                    label="Outstanding Loan Amount"
                    value={formData.outstandingLoanAmount}
                    onChange={(v: string) => updateField('outstandingLoanAmount', v)}
                    placeholder="Enter outstanding amount"
                  />
                  <InputField
                    label="Monthly EMI"
                    value={formData.monthlyEMI}
                    onChange={(v: string) => updateField('monthlyEMI', v)}
                    placeholder="Enter monthly EMI"
                  />
                </View>
              </>
            )}

            {step === 5 && (
              <>
                <View style={styles.sectionCard}>
                  <Text style={styles.sectionTitle}>H. Health & Social Vulnerability</Text>
                  <RadioGroup
                    label="Vulnerability Type"
                    options={[
                      'Chronic Illness',
                      'Disability',
                      'Single Parent',
                      'Orphan/Guardian',
                      'Elderly Dependents',
                    ]}
                    value={formData.vulnerability}
                    onSelect={(v) => toggleScalarRadio('vulnerability', v)}
                  />
                  <InputField
                    label="Remarks"
                    value={formData.healthRemarks}
                    onChange={(v: string) => updateField('healthRemarks', v)}
                    placeholder="Enter remarks on health vulnerability"
                    multiline
                  />
                </View>

                <View style={styles.sectionCard}>
                  <Text style={styles.sectionTitle}>I. Assets & Digital Learning Access</Text>
                  <CheckboxGroup
                    label="Assets"
                    options={['Tractor', 'Car', 'Livestock', 'Two-wheeler', 'Other']}
                    values={formData.assets}
                    onToggle={(v) => toggleArrayValue('assets', v)}
                  />
                </View>

                <View style={styles.sectionCard}>
                  <Text style={styles.sectionTitle}>J. Student Development & Participation</Text>
                  <CheckboxGroup
                    label="Extracurricular"
                    options={[
                      'Sports',
                      'NSS',
                      'NMMS Exam',
                      'Dance',
                      'Debate',
                      'Music',
                      'Other',
                      'No Participation',
                    ]}
                    values={formData.extracurricular}
                    onToggle={toggleExtracurricular}
                  />
                  <InputField
                    label="Student Aspiration"
                    value={formData.studentAspiration}
                    onChange={(v: string) => updateField('studentAspiration', v)}
                    placeholder="Enter student aspirations"
                  />
                  <RadioGroup
                    label="Consent for Participation"
                    options={['Yes', 'No']}
                    value={formData.consentParticipation}
                    onSelect={(v) => toggleScalarRadio('consentParticipation', v)}
                  />
                  <InputField
                    label="Remarks"
                    value={formData.studentDevRemarks}
                    onChange={(v: string) => updateField('studentDevRemarks', v)}
                    placeholder="Enter remarks"
                    multiline
                  />
                </View>
              </>
            )}

            {step === 6 && (
              <>
                <View style={styles.sectionCard}>
                  <Text style={styles.sectionTitle}>K. Supervisor&apos;s Assessment</Text>
                  <RadioGroup
                    label="Household Vulnerability Level"
                    options={['High', 'Moderate', 'Low']}
                    value={formData.vulnerabilityLevel[0] ?? ''}
                    onSelect={(v) => setSingleArrayValue('vulnerabilityLevel', v)}
                  />
                  <RadioGroup
                    label="Student Motivation"
                    options={['High', 'Average', 'Needs Support']}
                    value={formData.studentMotivation}
                    onSelect={(v) => toggleScalarRadio('studentMotivation', v)}
                  />
                  <RadioGroup
                    label="Recommendation"
                    options={['Strongly Recommended', 'Recommended', 'Not Recommended']}
                    value={formData.recommendation[0] ?? ''}
                    onSelect={(v) => setSingleArrayValue('recommendation', v)}
                  />
                  <InputField
                    label="Justification"
                    value={formData.justification}
                    onChange={(v: string) => updateField('justification', v)}
                    placeholder="Enter justification for recommendation"
                    multiline
                  />
                </View>

                <View style={styles.sectionCard}>
                  <Text style={styles.sectionTitle}>L. Declaration & Document Upload</Text>
                  <InputField
                    label="Declaration Confirmation *"
                    value={formData.declaration}
                    onChange={(v: string) => updateField('declaration', v)}
                    placeholder="Enter declaration confirmation"
                    multiline
                  />

                  <View style={styles.formGroup}>
                    <Text style={styles.label}>Declaration Date</Text>
                    <TouchableOpacity
                      style={styles.dateTimeButton}
                      onPress={() => setShowDeclarationDatePicker(true)}
                    >
                      <Ionicons name="calendar" size={20} color={colors.primary} />
                      <Text
                        style={
                          formData.declarationDate ? styles.dateTimeText : styles.dateTimePlaceholder
                        }
                      >
                        {formData.declarationDate
                          ? new Date(formData.declarationDate).toLocaleDateString()
                          : 'Select Date'}
                      </Text>
                    </TouchableOpacity>
                    {showDeclarationDatePicker && (
                      <DateTimePicker
                        value={
                          formData.declarationDate ? new Date(formData.declarationDate) : new Date()
                        }
                        mode="date"
                        display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                        onChange={(event, selectedDate) => {
                          if (Platform.OS === 'android') {
                            setShowDeclarationDatePicker(false);
                          }
                          if (selectedDate) {
                            updateField('declarationDate', selectedDate.toISOString().split('T')[0]);
                          }
                        }}
                      />
                    )}
                  </View>

                  <View style={styles.uploadSection}>
                    <Text style={styles.label}>Upload Documents / Photos</Text>

                    {(editMode || revisitMode) && existingFiles.length > 0 && (
                      <View style={styles.selectedFilesContainer}>
                        <Text style={styles.selectedFilesTitle}>Existing Files:</Text>
                        {existingFiles.map((name, index) => (
                          <View key={`existing-${index}`} style={styles.fileItem}>
                            <Ionicons
                              name="document-outline"
                              size={16}
                              color={colors.textSecondary}
                            />
                            <Text style={styles.fileName} numberOfLines={1}>
                              {name}
                            </Text>
                          </View>
                        ))}
                      </View>
                    )}

                    <TouchableOpacity style={styles.uploadButton} onPress={handleFilePick}>
                      <Ionicons name="camera" size={20} color="#FFFFFF" />
                      <Text style={styles.uploadButtonText}>Select Files</Text>
                    </TouchableOpacity>
                    <Text style={styles.uploadHint}>
                      Upload house visit photos, documents, or supporting evidence
                    </Text>

                    {formData.uploadedFiles.length > 0 && (
                      <View style={styles.selectedFilesContainer}>
                        <Text style={styles.selectedFilesTitle}>Selected Files:</Text>
                        {formData.uploadedFiles.map((file, index) => (
                          <View key={`file-${index}`} style={styles.fileItem}>
                            <Ionicons name="document-outline" size={16} color={colors.primary} />
                            <Text style={styles.fileName} numberOfLines={1}>
                              {file.name}
                            </Text>
                            <TouchableOpacity
                              onPress={() => removeFile(index)}
                              style={styles.removeFileButton}
                            >
                              <Ionicons name="close-circle" size={20} color={colors.error} />
                            </TouchableOpacity>
                          </View>
                        ))}
                      </View>
                    )}
                  </View>
                </View>

                <View style={styles.sectionCard}>
                  <Text style={styles.sectionTitle}>M. Approval & House Photo</Text>

                  <ModalSelectField<VolunteerApprovalStatus>
                    label="Student Approval"
                    placeholder="-- Select Status --"
                    value={formData.volunteerApprovalStatus || undefined}
                    options={VOLUNTEER_APPROVAL_OPTIONS.map((status) => ({
                      label: status,
                      value: status,
                    }))}
                    onChange={(status) =>
                      setFormData((prev) => ({
                        ...prev,
                        volunteerApprovalStatus: status,
                      }))
                    }
                    modalTitle="Student Approval Status"
                    required
                  />

                  <View style={styles.uploadSection}>
                    <Text style={styles.label}>Upload House Photo</Text>
                    <TouchableOpacity
                      style={[styles.uploadButton, isPhotoLoading && { opacity: 0.6 }]}
                      onPress={showPhotoSourceSheet}
                      disabled={isPhotoLoading}
                    >
                      {isPhotoLoading ? (
                        <ActivityIndicator size="small" color="#FFFFFF" />
                      ) : (
                        <>
                          <Ionicons name="camera" size={20} color="#FFFFFF" />
                          <Text style={styles.uploadButtonText}>Select Photo</Text>
                        </>
                      )}
                    </TouchableOpacity>
                    <Text style={styles.uploadHint}>
                      Only JPG, JPEG and PNG files are allowed.
                    </Text>

                    {formData.housePhoto && (
                      <View style={styles.housePhotoContainer}>
                        <Image
                          source={{ uri: formData.housePhoto.uri }}
                          style={styles.housePhotoPreview}
                          resizeMode="cover"
                        />
                        <View style={styles.housePhotoMeta}>
                          <Text style={styles.housePhotoName} numberOfLines={1}>
                            {formData.housePhoto.name}
                          </Text>
                          <View style={styles.housePhotoActions}>
                            <TouchableOpacity
                              onPress={showPhotoSourceSheet}
                              style={styles.housePhotoAction}
                            >
                              <Text style={styles.housePhotoActionText}>Change</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                              onPress={removeHousePhoto}
                              style={styles.housePhotoAction}
                            >
                              <Text
                                style={[styles.housePhotoActionText, { color: colors.error }]}
                              >
                                Remove
                              </Text>
                            </TouchableOpacity>
                          </View>
                        </View>
                      </View>
                    )}
                  </View>
                </View>
              </>
            )}

            <AppFooter />
          </>
        )}
      </ScrollView>

      {!isLoadingEdit && (
        <StickyActionFooter
          showBack={step > 1}
          onBack={handleBackStep}
          backDisabled={isSubmitting}
          nextLabel={
            step < TOTAL_STEPS
              ? 'Next'
              : editMode
                ? 'Update'
                : revisitMode
                  ? 'Submit Revisit'
                  : 'Submit'
          }
          onNext={step < TOTAL_STEPS ? handleNextStep : onSubmit}
          nextDisabled={isSubmitting}
          loading={isSubmitting}
        />
      )}

      {/* iOS DateTimePicker Overlay - Outside ScrollView */}
      {showDatePicker && Platform.OS === 'ios' && (
        <View style={styles.pickerOverlay}>
          <View style={styles.pickerBackdrop} />
          <View style={styles.pickerSheet}>
            <View style={styles.pickerHeader}>
              <Text style={styles.pickerTitle}>Select Date & Time</Text>
              <TouchableOpacity onPress={() => setShowDatePicker(false)}>
                <Text style={styles.pickerDone}>Done</Text>
              </TouchableOpacity>
            </View>
            <DateTimePicker
              value={formData.visitDate ? new Date(formData.visitDate) : new Date()}
              mode="datetime"
              display="spinner"
              style={styles.datePicker}
              textColor="#000000"
              onChange={(event, selectedDate) => {
                if (selectedDate) {
                  updateField('visitDate', selectedDate.toISOString());
                }
              }}
            />
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create(
  withInterFontStyles({
  container: { flex: 1, backgroundColor: colors.background, position: 'relative' },
  watermarkWrap: {
    position: 'absolute',
    top: '30%',
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 0,
  },
  scrollView: { flex: 1 },
  content: { padding: spacing.md, paddingBottom: spacing.xl },
  infoBanner: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.primary + '10',
    padding: spacing.md,
    borderRadius: radius.md,
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  infoBannerMain: {
    flex: 1,
    minWidth: 160,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  infoBannerActions: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  infoText: { flex: 1, fontSize: typography.body, color: colors.textPrimary, fontWeight: '500' },
  progressWrap: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  stepTitle: {
    fontSize: typography.h3,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  sectionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: radius.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
  },
  sectionTitle: {
    fontSize: typography.h3,
    fontWeight: '600',
    color: colors.primary,
    marginBottom: spacing.md,
  },
  subsectionTitle: {
    marginTop: spacing.sm,
  },
  formGroup: { marginBottom: spacing.md },
  groupLabelRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  groupHint: {
    fontSize: typography.micro,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  label: { fontSize: typography.body, fontWeight: '500', color: colors.textPrimary, marginBottom: spacing.xs },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: platform.input.borderRadius,
    height: platform.input.height,
    paddingHorizontal: platform.input.paddingHorizontal,
    paddingVertical: platform.input.paddingVertical,
    fontSize: platform.input.fontSize,
    color: colors.textPrimary,
    backgroundColor: '#FFFFFF',
  },
  inputMultiline: {
    height: undefined,
    minHeight: platform.input.multilineMinHeight,
    paddingVertical: platform.input.multilinePaddingVertical,
    textAlignVertical: 'top',
  },
  checkboxRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  checkbox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: '#FFFFFF',
  },
  checkboxSelected: { backgroundColor: colors.primary, borderColor: colors.primary },
  checkboxText: { fontSize: typography.caption, color: colors.textPrimary },
  checkboxTextSelected: { color: '#FFFFFF', fontWeight: '500' },
  familyRow: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  familyHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  familyLabel: { fontSize: typography.body, fontWeight: '600', color: colors.textSecondary },
  removeMemberBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    minHeight: platform.button.sm.minHeight,
    paddingHorizontal: platform.button.sm.paddingHorizontal,
    borderRadius: platform.button.sm.borderRadius,
  },
  removeMemberText: { fontSize: typography.small, color: colors.error, fontWeight: '600' },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    minHeight: platform.button.sm.minHeight,
    paddingHorizontal: platform.button.sm.paddingHorizontal,
    paddingVertical: 0,
    borderRadius: platform.button.sm.borderRadius,
    gap: spacing.xs,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: platform.button.sm.fontSize,
    lineHeight: platform.button.sm.lineHeight,
    fontWeight: platform.button.sm.fontWeight,
  },
  uploadSection: {
    marginTop: spacing.md,
    padding: spacing.md,
    backgroundColor: colors.background,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  uploadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    minHeight: platform.button.md.minHeight,
    paddingHorizontal: platform.button.md.paddingHorizontal,
    paddingVertical: 0,
    borderRadius: platform.button.md.borderRadius,
    gap: spacing.xs,
    marginTop: spacing.sm,
  },
  uploadButtonText: {
    color: '#FFFFFF',
    fontSize: platform.button.md.fontSize,
    lineHeight: platform.button.md.lineHeight,
    fontWeight: platform.button.md.fontWeight,
  },
  uploadHint: {
    fontSize: typography.small,
    color: colors.textSecondary,
    marginTop: spacing.sm,
    textAlign: 'center',
  },
  selectedFilesContainer: { marginTop: spacing.md },
  selectedFilesTitle: {
    fontSize: typography.body,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  fileItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: spacing.sm,
    borderRadius: radius.md,
    marginBottom: spacing.xs,
    borderWidth: 1,
    borderColor: colors.border,
  },
  fileName: {
    flex: 1,
    fontSize: typography.caption,
    color: colors.textPrimary,
    marginLeft: spacing.xs,
    marginRight: spacing.xs,
  },
  removeFileButton: { padding: 2 },
  dateTimeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderWidth: 1.5,
    borderColor: '#9CA3AF',
    borderRadius: platform.input.borderRadius,
    paddingHorizontal: platform.input.paddingHorizontal,
    paddingVertical: 0,
    backgroundColor: '#FFFFFF',
    height: platform.input.height,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  dateTimeText: { fontSize: typography.body, color: colors.textPrimary, fontWeight: '500' },
  dateTimePlaceholder: { fontSize: typography.body, color: colors.textSecondary },
  datePicker: { height: 200 },
  pickerOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'flex-end',
    zIndex: 999,
  },
  pickerBackdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  pickerSheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    paddingBottom: 30,
  },
  pickerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  pickerTitle: { fontSize: typography.h3, fontWeight: '600', color: colors.textPrimary },
  pickerDone: { fontSize: typography.h3, fontWeight: '600', color: colors.primary },
  housePhotoContainer: {
    flexDirection: 'row',
    marginTop: spacing.md,
    gap: spacing.sm,
    alignItems: 'center',
  },
  housePhotoPreview: {
    width: 80,
    height: 80,
    borderRadius: radius.md,
    backgroundColor: colors.background,
  },
  housePhotoMeta: { flex: 1, justifyContent: 'center' },
  housePhotoName: { fontSize: typography.caption, color: colors.textPrimary, marginBottom: spacing.xs },
  housePhotoActions: { flexDirection: 'row', gap: spacing.md },
  housePhotoAction: { paddingVertical: spacing.xs },
  housePhotoActionText: { fontSize: typography.caption, color: colors.primary, fontWeight: '500' },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  loadingText: { marginTop: spacing.sm, fontSize: typography.body, color: colors.textSecondary },
}));
