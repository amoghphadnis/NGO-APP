import { Ionicons } from '@expo/vector-icons';
import { useMutation, useQuery } from '@tanstack/react-query';
import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import { pucEditApi } from '@/api/pucEditApi';
import ModalSelectField from '@/components/common/ModalSelectField';
import VPDatePickerField from '@/components/common/VPDatePickerField';
import VPInputField from '@/components/common/VPInputField';
import { colors } from '@/theme/colors';
import { withInterFontStyles } from '@/theme/interFont';
import { platform } from '@/theme/platform';
import { spacing } from '@/theme/spacing';
import { DocumentFile } from '@/types/documents';
import {
  PucFormat11FileField,
  PucFormat11StudentDto,
  PucFormat11UpdateFields,
} from '@/types/editStudents';
import { SelectListItemDto } from '@/types/payana';
import { pickDocument } from '@/utils/filePicker';

interface EditFormat11PucStudentModalProps {
  visible: boolean;
  studentId: number | null;
  onClose: () => void;
  onSaved: (message: string) => void;
}

interface FormState {
  Email: string;
  StudentName: string;
  District?: number;
  OtherDistrict: string;
  Taluk: string;
  ResidentialAddress: string;
  ContactNumber: string;
  AlternateNumber: string;
  Gender?: number;
  DateOfBirth: string;
  Caste?: number;
  Place?: number;
  FatherOccupation?: number;
  MotherOccupation?: number;
  TotalFamilyMembers: string;
  FamilyAnnualIncome: string;
  SSLCPercentage: string;
  CourseJoined?: number;
  CollegeName: string;
  CollegeType?: number;
  CollegeFees: string;
  CollegeContactNumber: string;
  Achievement: string;
  ParentsBankBalance: string;
  AccountHolderName: string;
  AccountNumber: string;
  IFSCCode: string;
  BankName: string;
  BranchName: string;
}

const DOC_UPLOAD_CONFIG: {
  key: PucFormat11FileField;
  pathKey: keyof PucFormat11StudentDto;
  label: string;
  mimeTypes: string[];
}[] = [
  {
    key: 'StudentSelfie',
    pathKey: 'StudentSelfiePath',
    label: 'Student Selfie',
    mimeTypes: ['image/jpeg', 'image/png', 'application/pdf'],
  },
  {
    key: 'SSLCMarksCard',
    pathKey: 'SSLCMarksCardPath',
    label: 'SSLC Marks Card',
    mimeTypes: ['application/pdf', 'image/jpeg', 'image/png'],
  },
  {
    key: 'FeeReceipt',
    pathKey: 'FeeReceiptPath',
    label: 'Fee Receipt',
    mimeTypes: ['application/pdf', 'image/jpeg', 'image/png'],
  },
  {
    key: 'BankPassbook',
    pathKey: 'BankPassbookPath',
    label: 'Bank Passbook',
    mimeTypes: ['application/pdf', 'image/jpeg', 'image/png'],
  },
  {
    key: 'AadhaarCard',
    pathKey: 'AadhaarCardPath',
    label: 'Aadhaar Card',
    mimeTypes: ['application/pdf', 'image/jpeg', 'image/png'],
  },
];

const NUMERIC_FIELDS = new Set<keyof FormState>([
  'TotalFamilyMembers',
  'FamilyAnnualIncome',
  'SSLCPercentage',
  'CollegeFees',
  'ParentsBankBalance',
]);

function showAlert(title: string, message: string) {
  if (Platform.OS === 'web' && typeof window !== 'undefined' && typeof window.alert === 'function') {
    window.alert(`${title}\n\n${message}`);
    return;
  }
  Alert.alert(title, message);
}

function toInputDate(raw: string | null | undefined): string {
  if (!raw) return '';
  const match = raw.match(/^(\d{4}-\d{2}-\d{2})/);
  return match ? match[1] : raw;
}

function toStringVal(v: number | string | null | undefined): string {
  return v === null || v === undefined ? '' : String(v);
}

function toPositiveId(v: number | null | undefined): number | undefined {
  return typeof v === 'number' && v > 0 ? v : undefined;
}

function dtoToFormState(dto: PucFormat11StudentDto): FormState {
  return {
    Email: dto.Email ?? '',
    StudentName: dto.StudentName ?? '',
    District: toPositiveId(dto.District),
    OtherDistrict: dto.OtherDistrict ?? '',
    Taluk: dto.Taluk ?? '',
    ResidentialAddress: dto.ResidentialAddress ?? '',
    ContactNumber: dto.ContactNumber ?? '',
    AlternateNumber: dto.AlternateNumber ?? '',
    Gender: toPositiveId(dto.Gender),
    DateOfBirth: toInputDate(dto.DateOfBirth),
    Caste: toPositiveId(dto.Caste),
    Place: toPositiveId(dto.Place),
    FatherOccupation: toPositiveId(dto.FatherOccupation),
    MotherOccupation: toPositiveId(dto.MotherOccupation),
    TotalFamilyMembers: toStringVal(dto.TotalFamilyMembers),
    FamilyAnnualIncome: toStringVal(dto.FamilyAnnualIncome),
    SSLCPercentage: toStringVal(dto.SSLCPercentage),
    CourseJoined: toPositiveId(dto.CourseJoined),
    CollegeName: dto.CollegeName ?? '',
    CollegeType: toPositiveId(dto.CollegeType),
    CollegeFees: toStringVal(dto.CollegeFees),
    CollegeContactNumber: dto.CollegeContactNumber ?? '',
    Achievement: dto.Achievement ?? '',
    ParentsBankBalance: toStringVal(dto.ParentsBankBalance),
    AccountHolderName: dto.AccountHolderName ?? '',
    AccountNumber: dto.AccountNumber ?? '',
    IFSCCode: dto.IFSCCode ?? '',
    BankName: dto.BankName ?? '',
    BranchName: dto.BranchName ?? '',
  };
}

function toSelectOptions(list: SelectListItemDto[] = []) {
  return list
    .map((item: any) => ({
      label: String(item.Text ?? item.name ?? item.Name ?? ''),
      value: Number(item.Value ?? item.id ?? item.Id ?? NaN),
    }))
    .filter((o) => Number.isFinite(o.value));
}

/**
 * Full edit modal for Format 1.1 PUC students backed by /api/edit-format1-1-puc-student/*.
 */
export default function EditFormat11PucStudentModal({
  visible,
  studentId,
  onClose,
  onSaved,
}: EditFormat11PucStudentModalProps) {
  const [draft, setDraft] = useState<{
    key: string;
    form: FormState;
    files: Partial<Record<PucFormat11FileField, DocumentFile>>;
  } | null>(null);

  const detailQuery = useQuery({
    queryKey: pucEditApi.queryKeys.detail(studentId ?? 0),
    queryFn: () => pucEditApi.get(studentId!),
    enabled: visible && !!studentId,
  });

  const dropdownsQuery = useQuery({
    queryKey: pucEditApi.queryKeys.dropdowns(),
    queryFn: () => pucEditApi.dropdowns(),
    enabled: visible,
    staleTime: 5 * 60 * 1000,
  });

  const studentDto = detailQuery.data?.data;
  const sessionKey =
    visible && studentDto ? `${studentId ?? 0}:${detailQuery.dataUpdatedAt}` : null;

  const initialForm = useMemo(
    () => (studentDto ? dtoToFormState(studentDto) : null),
    [studentDto]
  );

  const form = sessionKey && draft?.key === sessionKey ? draft.form : initialForm;
  const files = sessionKey && draft?.key === sessionKey ? draft.files : {};

  const updateMutation = useMutation({
    mutationFn: (payload: {
      fields: PucFormat11UpdateFields;
      files?: Partial<Record<PucFormat11FileField, DocumentFile>>;
    }) =>
      pucEditApi.update(studentId!, {
        fields: payload.fields,
        files: payload.files,
      }),
    onSuccess: (res) => {
      if (res.success === false) {
        showAlert('Update Failed', res.message || 'Unable to update Format 1.1 PUC student');
        return;
      }
      setDraft(null);
      onSaved(res.message || 'Student details updated successfully.');
    },
    onError: (err: any) => {
      showAlert('Update Failed', err?.message || 'Unable to update student details');
    },
  });

  const dd = dropdownsQuery.data;
  const options = useMemo(
    () => ({
      districts: toSelectOptions(dd?.districts),
      genders: toSelectOptions(dd?.genders),
      casteCategories: toSelectOptions(dd?.casteCategories),
      areas: toSelectOptions(dd?.areas),
      courses: toSelectOptions(dd?.courses),
      collegeTypes: toSelectOptions(dd?.collegeTypes),
      fatherOccupations: toSelectOptions(dd?.fatherOccupations),
      motherOccupations: toSelectOptions(dd?.motherOccupations),
    }),
    [dd]
  );

  const setField = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    if (!sessionKey || !initialForm) return;
    setDraft((prev) => {
      const baseForm = prev?.key === sessionKey ? prev.form : initialForm;
      const baseFiles = prev?.key === sessionKey ? prev.files : {};
      return {
        key: sessionKey,
        form: { ...baseForm, [key]: value },
        files: baseFiles,
      };
    });
  };

  const handlePickFile = async (key: PucFormat11FileField, mimeTypes: string[]) => {
    if (!sessionKey || !initialForm) return;
    const picked = await pickDocument(mimeTypes);
    if (!picked) return;
    const ext = picked.name.split('.').pop()?.toLowerCase() ?? '';
    if (!['pdf', 'jpg', 'jpeg', 'png'].includes(ext)) {
      showAlert('Unsupported File', 'Only PDF, JPG, JPEG, and PNG files are allowed.');
      return;
    }
    setDraft((prev) => {
      const baseForm = prev?.key === sessionKey ? prev.form : initialForm;
      const baseFiles = prev?.key === sessionKey ? prev.files : {};
      return {
        key: sessionKey,
        form: baseForm,
        files: { ...baseFiles, [key]: picked },
      };
    });
  };

  const handleSave = () => {
    if (!form || !initialForm || !studentId) return;

    if (!form.StudentName.trim()) {
      showAlert('Validation Error', 'Student Name is required.');
      return;
    }

    const changedFields: PucFormat11UpdateFields = {};
    (Object.keys(form) as (keyof FormState)[]).forEach((key) => {
      if (form[key] !== initialForm[key]) {
        const val = form[key];
        if (NUMERIC_FIELDS.has(key)) {
          const str = String(val).trim();
          if (str === '') {
            (changedFields as any)[key] = null;
          } else {
            const num = Number(str);
            if (!Number.isFinite(num)) return;
            (changedFields as any)[key] = num;
          }
        } else {
          (changedFields as any)[key] = val;
        }
      }
    });

    if (Object.keys(changedFields).length === 0 && Object.keys(files).length === 0) {
      showAlert('No Changes', 'No fields or documents were modified.');
      return;
    }

    updateMutation.mutate({
      fields: changedFields,
      files: Object.keys(files).length > 0 ? files : undefined,
    });
  };

  const isLoading = detailQuery.isLoading || dropdownsQuery.isLoading;
  const loadError = detailQuery.error || dropdownsQuery.error;

  const handleClose = () => {
    setDraft(null);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={handleClose}
    >
      <SafeAreaProvider>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <View style={styles.headerTitleCol}>
              <Text style={styles.title}>Edit Format 1.1 PUC Student</Text>
              <Text style={styles.subtitle} numberOfLines={1}>
                {studentDto?.StudentName || (studentId ? `Student #${studentId}` : '')}
              </Text>
            </View>
            <TouchableOpacity
              onPress={handleClose}
              style={styles.closeBtn}
              disabled={updateMutation.isPending}
              accessibilityLabel="Close edit modal"
            >
              <Ionicons name="close" size={22} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>

          {isLoading || !form ? (
            <View style={styles.centerBox}>
              {loadError ? (
                <>
                  <Ionicons name="alert-circle-outline" size={40} color={colors.error} />
                  <Text style={styles.errorText}>
                    {(loadError as any)?.message || 'Failed to load student details'}
                  </Text>
                  <TouchableOpacity
                    style={styles.retryBtn}
                    onPress={() => {
                      void detailQuery.refetch();
                      void dropdownsQuery.refetch();
                    }}
                  >
                    <Text style={styles.retryBtnText}>Retry</Text>
                  </TouchableOpacity>
                </>
              ) : (
                <>
                  <ActivityIndicator size="large" color={colors.primary} />
                  <Text style={styles.loadingText}>Loading student details...</Text>
                </>
              )}
            </View>
          ) : (
            <>
              <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
                <Text style={styles.sectionTitle}>Personal &amp; Contact</Text>
                <VPInputField
                  label="Student Name"
                  required
                  value={form.StudentName}
                  onChangeText={(t) => setField('StudentName', t)}
                />
                <VPDatePickerField
                  label="Date of Birth"
                  value={form.DateOfBirth}
                  onChange={(d) =>
                    setField('DateOfBirth', d instanceof Date ? d.toISOString().slice(0, 10) : String(d))
                  }
                />
                <ModalSelectField
                  label="Gender"
                  value={form.Gender}
                  options={options.genders}
                  onChange={(v) => setField('Gender', Number(v))}
                />
                <VPInputField
                  label="Contact Number"
                  keyboardType="phone-pad"
                  maxLength={10}
                  value={form.ContactNumber}
                  onChangeText={(t) => setField('ContactNumber', t)}
                />
                <VPInputField
                  label="Alternate Number"
                  keyboardType="phone-pad"
                  maxLength={10}
                  value={form.AlternateNumber}
                  onChangeText={(t) => setField('AlternateNumber', t)}
                />
                <VPInputField
                  label="Email"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  value={form.Email}
                  onChangeText={(t) => setField('Email', t)}
                />
                <ModalSelectField
                  label="Caste Category"
                  value={form.Caste}
                  options={options.casteCategories}
                  onChange={(v) => setField('Caste', Number(v))}
                />

                <Text style={styles.sectionTitle}>Address &amp; Location</Text>
                <VPInputField
                  label="Residential Address"
                  multiline
                  value={form.ResidentialAddress}
                  onChangeText={(t) => setField('ResidentialAddress', t)}
                />
                <ModalSelectField
                  label="Area / Place"
                  value={form.Place}
                  options={options.areas}
                  onChange={(v) => setField('Place', Number(v))}
                />
                <ModalSelectField
                  label="District"
                  value={form.District}
                  options={options.districts}
                  onChange={(v) => setField('District', Number(v))}
                />
                <VPInputField
                  label="Other District"
                  value={form.OtherDistrict}
                  onChangeText={(t) => setField('OtherDistrict', t)}
                />
                <VPInputField
                  label="Taluk"
                  value={form.Taluk}
                  onChangeText={(t) => setField('Taluk', t)}
                />

                <Text style={styles.sectionTitle}>Family &amp; Income</Text>
                <ModalSelectField
                  label="Father Occupation"
                  value={form.FatherOccupation}
                  options={options.fatherOccupations}
                  onChange={(v) => setField('FatherOccupation', Number(v))}
                />
                <ModalSelectField
                  label="Mother Occupation"
                  value={form.MotherOccupation}
                  options={options.motherOccupations}
                  onChange={(v) => setField('MotherOccupation', Number(v))}
                />
                <VPInputField
                  label="Total Family Members"
                  keyboardType="number-pad"
                  value={form.TotalFamilyMembers}
                  onChangeText={(t) => setField('TotalFamilyMembers', t)}
                />
                <VPInputField
                  label="Family Annual Income"
                  keyboardType="decimal-pad"
                  value={form.FamilyAnnualIncome}
                  onChangeText={(t) => setField('FamilyAnnualIncome', t)}
                />
                <VPInputField
                  label="Parents Bank Balance"
                  keyboardType="decimal-pad"
                  value={form.ParentsBankBalance}
                  onChangeText={(t) => setField('ParentsBankBalance', t)}
                />

                <Text style={styles.sectionTitle}>Academic &amp; College</Text>
                <VPInputField
                  label="SSLC Percentage (%)"
                  keyboardType="decimal-pad"
                  value={form.SSLCPercentage}
                  onChangeText={(t) => setField('SSLCPercentage', t)}
                />
                <ModalSelectField
                  label="Course Joined"
                  value={form.CourseJoined}
                  options={options.courses}
                  onChange={(v) => setField('CourseJoined', Number(v))}
                />
                <VPInputField
                  label="College Name"
                  value={form.CollegeName}
                  onChangeText={(t) => setField('CollegeName', t)}
                />
                <ModalSelectField
                  label="College Type"
                  value={form.CollegeType}
                  options={options.collegeTypes}
                  onChange={(v) => setField('CollegeType', Number(v))}
                />
                <VPInputField
                  label="College Fees"
                  keyboardType="decimal-pad"
                  value={form.CollegeFees}
                  onChangeText={(t) => setField('CollegeFees', t)}
                />
                <VPInputField
                  label="College Contact Number"
                  keyboardType="phone-pad"
                  maxLength={12}
                  value={form.CollegeContactNumber}
                  onChangeText={(t) => setField('CollegeContactNumber', t)}
                />
                <VPInputField
                  label="Achievement"
                  multiline
                  value={form.Achievement}
                  onChangeText={(t) => setField('Achievement', t)}
                />

                <Text style={styles.sectionTitle}>Bank Details</Text>
                <VPInputField
                  label="Account Holder Name"
                  value={form.AccountHolderName}
                  onChangeText={(t) => setField('AccountHolderName', t)}
                />
                <VPInputField
                  label="Account Number"
                  keyboardType="number-pad"
                  value={form.AccountNumber}
                  onChangeText={(t) => setField('AccountNumber', t)}
                />
                <VPInputField
                  label="IFSC Code"
                  autoCapitalize="characters"
                  value={form.IFSCCode}
                  onChangeText={(t) => setField('IFSCCode', t)}
                />
                <VPInputField
                  label="Bank Name"
                  value={form.BankName}
                  onChangeText={(t) => setField('BankName', t)}
                />
                <VPInputField
                  label="Branch Name"
                  value={form.BranchName}
                  onChangeText={(t) => setField('BranchName', t)}
                />

                <Text style={styles.sectionTitle}>Documents (Optional Replacement · PDF/JPG/PNG)</Text>
                {DOC_UPLOAD_CONFIG.map((doc) => {
                  const picked = files[doc.key];
                  const existingPath = studentDto?.[doc.pathKey] as string | null | undefined;
                  const existingName = existingPath ? existingPath.split('/').pop() || existingPath : null;
                  return (
                    <View key={doc.key} style={styles.docUploadRow}>
                      <View style={styles.docInfoCol}>
                        <Text style={styles.docLabel}>{doc.label}</Text>
                        <Text style={styles.docFileName} numberOfLines={1}>
                          {picked
                            ? `New: ${picked.name}`
                            : existingName
                              ? `Current: ${existingName}`
                              : 'Not uploaded'}
                        </Text>
                      </View>
                      <TouchableOpacity
                        style={styles.uploadBtn}
                        onPress={() => handlePickFile(doc.key, doc.mimeTypes)}
                        disabled={updateMutation.isPending}
                        activeOpacity={0.75}
                      >
                        <Ionicons name="cloud-upload-outline" size={14} color={colors.primary} />
                        <Text style={styles.uploadBtnText}>
                          {picked ? 'Change' : existingName ? 'Replace' : 'Upload'}
                        </Text>
                      </TouchableOpacity>
                    </View>
                  );
                })}
              </ScrollView>

              <SafeAreaView edges={['bottom']} style={styles.footer}>
                <TouchableOpacity
                  style={styles.cancelBtn}
                  onPress={handleClose}
                  disabled={updateMutation.isPending}
                >
                  <Text style={styles.cancelBtnText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.saveBtn}
                  onPress={handleSave}
                  disabled={updateMutation.isPending}
                >
                  {updateMutation.isPending ? (
                    <ActivityIndicator size="small" color={colors.card} />
                  ) : (
                    <Text style={styles.saveBtnText}>Save Changes</Text>
                  )}
                </TouchableOpacity>
              </SafeAreaView>
            </>
          )}
        </View>
      </View>
      </SafeAreaProvider>
    </Modal>
  );
}

const styles = StyleSheet.create(
  withInterFontStyles({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  sheet: {
    height: '92%',
    backgroundColor: colors.card,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.background,
  },
  headerTitleCol: {
    flex: 1,
    marginRight: spacing.sm,
  },
  title: {
    fontSize: platform.normalize.fontSize.h3,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  subtitle: {
    fontSize: platform.normalize.fontSize.small,
    color: colors.textSecondary,
    marginTop: 1,
  },
  closeBtn: {
    minWidth: 36,
    minHeight: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerBox: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
    gap: spacing.sm,
  },
  loadingText: {
    fontSize: platform.normalize.fontSize.body,
    color: colors.textSecondary,
  },
  errorText: {
    fontSize: platform.normalize.fontSize.body,
    color: colors.error,
    textAlign: 'center',
  },
  retryBtn: {
    height: platform.button.sm.height,
    paddingHorizontal: platform.button.sm.paddingHorizontal,
    borderRadius: platform.button.sm.borderRadius,
    backgroundColor: colors.primary,
    justifyContent: 'center',
  },
  retryBtnText: {
    color: colors.card,
    fontWeight: '600',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.md,
    gap: spacing.sm,
    paddingBottom: spacing.xl,
  },
  sectionTitle: {
    fontSize: platform.normalize.fontSize.caption,
    fontWeight: '700',
    color: colors.brandNavy,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: spacing.sm,
    marginBottom: 2,
  },
  docUploadRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    padding: spacing.sm + 2,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
  },
  docInfoCol: {
    flex: 1,
    minWidth: 0,
  },
  docLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  docFileName: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 2,
  },
  uploadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    height: 32,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: '#EEF2FF',
    borderWidth: 1,
    borderColor: 'rgba(79, 93, 255, 0.3)',
  },
  uploadBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.primary,
  },
  footer: {
    flexDirection: 'row',
    gap: spacing.sm,
    padding: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.card,
  },
  cancelBtn: {
    flex: 1,
    height: platform.button.md.height,
    borderRadius: platform.button.md.borderRadius,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelBtnText: {
    fontSize: platform.button.md.fontSize,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  saveBtn: {
    flex: 1,
    height: platform.button.md.height,
    borderRadius: platform.button.md.borderRadius,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtnText: {
    fontSize: platform.button.md.fontSize,
    fontWeight: '600',
    color: colors.card,
  },
}));
