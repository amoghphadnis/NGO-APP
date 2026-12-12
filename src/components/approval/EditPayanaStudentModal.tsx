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
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import { payanaEditApi } from '@/api/payanaEditApi';
import ModalSelectField from '@/components/common/ModalSelectField';
import VPDatePickerField from '@/components/common/VPDatePickerField';
import VPInputField from '@/components/common/VPInputField';
import { colors } from '@/theme/colors';
import { withInterFontStyles } from '@/theme/interFont';
import { platform } from '@/theme/platform';
import { spacing } from '@/theme/spacing';
import { DocumentFile } from '@/types/documents';
import {
  PayanaEditFileField,
  PayanaStudentEditDto,
  PayanaUpdateFields,
} from '@/types/editStudents';
import { SelectListItemDto } from '@/types/payana';
import { pickDocument } from '@/utils/filePicker';

interface EditPayanaStudentModalProps {
  visible: boolean;
  studentId: number | null;
  onClose: () => void;
  onSaved: (message: string) => void;
}

interface FormState {
  StudentName: string;
  DateOfBirth: string;
  GenderID?: number;
  ContactNumber: string;
  AlternateNumber: string;
  Email: string;
  RAddress: string;
  CAddress: string;
  Place: string;
  Taluka: string;
  DistrictID?: number;
  OtherDistrict: string;
  PinCode: string;
  AreaTypeID?: number;
  CasteCategoryID?: number;
  HouseTypeID?: number;
  FatherName: string;
  MotherName: string;
  FatherOccupationID?: number;
  MotherOccupationID?: number;
  FamilyMembers: string;
  FamilyIncome: string;
  ParentBank: string;
  CourseID: string;
  CollegeName: string;
  CollegeTypeID?: number;
  CollegeCNumber: string;
  CourseSA: string;
  CourseStream: string;
  AnnualFees: string;
  TotalExpenses: string;
  StudentAchivements: string;
  SecuredPercentage: string;
  AccountHolderName: string;
  BankAccountNumber: string;
  IFSCCode: string;
  BankName: string;
  BranchName: string;
  HouseVisitLink: string;
  IsAgreed: boolean;
}

const DOC_UPLOAD_CONFIG: {
  key: PayanaEditFileField;
  pathKey: keyof PayanaStudentEditDto;
  label: string;
  mimeTypes: string[];
}[] = [
  {
    key: 'StudentPhoto',
    pathKey: 'StudentPhotoPath',
    label: 'Student Photo',
    mimeTypes: ['image/*'],
  },
  {
    key: 'latestmarkscard',
    pathKey: 'MarksCardPath',
    label: 'Latest Marks Card',
    mimeTypes: ['application/pdf', 'image/*'],
  },
  {
    key: 'studentpassbookFP',
    pathKey: 'BankPassbookPath',
    label: 'Bank Passbook Front Page',
    mimeTypes: ['application/pdf', 'image/*'],
  },
  {
    key: 'adharcard',
    pathKey: 'AadharPath',
    label: 'Aadhaar Card',
    mimeTypes: ['application/pdf', 'image/*'],
  },
  {
    key: 'dwellingunit',
    pathKey: 'HousePhotoPath',
    label: 'Dwelling Unit Photo',
    mimeTypes: ['image/*'],
  },
];

const NUMERIC_FIELDS = new Set<keyof FormState>([
  'FamilyMembers',
  'FamilyIncome',
  'ParentBank',
  'CourseID',
  'AnnualFees',
  'TotalExpenses',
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

function dtoToFormState(dto: PayanaStudentEditDto): FormState {
  return {
    StudentName: dto.StudentName ?? '',
    DateOfBirth: toInputDate(dto.DateOfBirth),
    GenderID: dto.GenderID ?? undefined,
    ContactNumber: dto.ContactNumber ?? '',
    AlternateNumber: dto.AlternateNumber ?? '',
    Email: dto.Email ?? '',
    RAddress: dto.RAddress ?? '',
    CAddress: dto.CAddress ?? '',
    Place: dto.Place ?? '',
    Taluka: dto.Taluka ?? '',
    DistrictID: dto.DistrictID ?? undefined,
    OtherDistrict: dto.OtherDistrict ?? '',
    PinCode: dto.PinCode ?? '',
    AreaTypeID: dto.AreaTypeID ?? undefined,
    CasteCategoryID: dto.CasteCategoryID ?? undefined,
    HouseTypeID: dto.HouseTypeID ?? undefined,
    FatherName: dto.FatherName ?? '',
    MotherName: dto.MotherName ?? '',
    FatherOccupationID: dto.FatherOccupationID ?? undefined,
    MotherOccupationID: dto.MotherOccupationID ?? undefined,
    FamilyMembers: toStringVal(dto.FamilyMembers),
    FamilyIncome: toStringVal(dto.FamilyIncome),
    ParentBank: toStringVal(dto.ParentBank),
    CourseID: toStringVal(dto.CourseID),
    CollegeName: dto.CollegeName ?? '',
    CollegeTypeID: dto.CollegeTypeID ?? undefined,
    CollegeCNumber: dto.CollegeCNumber ?? '',
    CourseSA: dto.CourseSA ?? '',
    CourseStream: dto.CourseStream ?? '',
    AnnualFees: toStringVal(dto.AnnualFees),
    TotalExpenses: toStringVal(dto.TotalExpenses),
    StudentAchivements: dto.StudentAchivements ?? '',
    SecuredPercentage: toStringVal(dto.SecuredPercentage),
    AccountHolderName: dto.AccountHolderName ?? '',
    BankAccountNumber: dto.BankAccountNumber ?? '',
    IFSCCode: dto.IFSCCode ?? '',
    BankName: dto.BankName ?? '',
    BranchName: dto.BranchName ?? '',
    HouseVisitLink: dto.HouseVisitLink ?? '',
    IsAgreed: Boolean(dto.IsAgreed),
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
 * Full edit modal for Payana students backed by /api/edit-payana-students/*.
 */
export default function EditPayanaStudentModal({
  visible,
  studentId,
  onClose,
  onSaved,
}: EditPayanaStudentModalProps) {
  const [draft, setDraft] = useState<{
    key: string;
    form: FormState;
    files: Partial<Record<PayanaEditFileField, DocumentFile>>;
  } | null>(null);

  const detailQuery = useQuery({
    queryKey: payanaEditApi.queryKeys.detail(studentId ?? 0),
    queryFn: () => payanaEditApi.get(studentId!),
    enabled: visible && !!studentId,
  });

  const dropdownsQuery = useQuery({
    queryKey: payanaEditApi.queryKeys.dropdowns(),
    queryFn: () => payanaEditApi.dropdowns(),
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
      fields: PayanaUpdateFields;
      files?: Partial<Record<PayanaEditFileField, DocumentFile>>;
    }) =>
      payanaEditApi.update(studentId!, {
        fields: payload.fields,
        files: payload.files,
      }),
    onSuccess: (res) => {
      if (res.success === false) {
        showAlert('Update Failed', res.message || 'Unable to update Payana student');
        return;
      }
      setDraft(null);
      onSaved(res.message || 'Payana Student Updated Successfully.');
    },
    onError: (err: any) => {
      showAlert('Update Failed', err?.message || 'Unable to update student details');
    },
  });

  const dd = dropdownsQuery.data;
  const options = useMemo(
    () => ({
      genders: toSelectOptions(dd?.genders),
      casteCategories: toSelectOptions(dd?.casteCategories),
      areaTypes: toSelectOptions(dd?.areaTypes),
      houseTypes: toSelectOptions(dd?.houseTypes),
      collegeTypes: toSelectOptions(dd?.collegeTypes),
      districts: toSelectOptions(dd?.districts),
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

  const handlePickFile = async (key: PayanaEditFileField, mimeTypes: string[]) => {
    if (!sessionKey || !initialForm) return;
    const picked = await pickDocument(mimeTypes);
    if (!picked) return;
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

    const changedFields: PayanaUpdateFields = {};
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
              <Text style={styles.title}>Edit Payana Student</Text>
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
                  value={form.GenderID}
                  options={options.genders}
                  onChange={(v) => setField('GenderID', Number(v))}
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
                  value={form.CasteCategoryID}
                  options={options.casteCategories}
                  onChange={(v) => setField('CasteCategoryID', Number(v))}
                />

                <Text style={styles.sectionTitle}>Address &amp; Location</Text>
                <VPInputField
                  label="Residential Address"
                  multiline
                  value={form.RAddress}
                  onChangeText={(t) => setField('RAddress', t)}
                />
                <VPInputField
                  label="Current Address"
                  multiline
                  value={form.CAddress}
                  onChangeText={(t) => setField('CAddress', t)}
                />
                <VPInputField
                  label="Place"
                  value={form.Place}
                  onChangeText={(t) => setField('Place', t)}
                />
                <VPInputField
                  label="Taluka"
                  value={form.Taluka}
                  onChangeText={(t) => setField('Taluka', t)}
                />
                <ModalSelectField
                  label="Area Type"
                  value={form.AreaTypeID}
                  options={options.areaTypes}
                  onChange={(v) => setField('AreaTypeID', Number(v))}
                />
                <ModalSelectField
                  label="District"
                  value={form.DistrictID}
                  options={options.districts}
                  onChange={(v) => setField('DistrictID', Number(v))}
                />
                <VPInputField
                  label="Other District"
                  value={form.OtherDistrict}
                  onChangeText={(t) => setField('OtherDistrict', t)}
                />
                <VPInputField
                  label="Pin Code"
                  keyboardType="number-pad"
                  maxLength={6}
                  value={form.PinCode}
                  onChangeText={(t) => setField('PinCode', t)}
                />
                <VPInputField
                  label="House Visit Link"
                  autoCapitalize="none"
                  value={form.HouseVisitLink}
                  onChangeText={(t) => setField('HouseVisitLink', t)}
                />

                <Text style={styles.sectionTitle}>Family &amp; Housing</Text>
                <VPInputField
                  label="Father Name"
                  value={form.FatherName}
                  onChangeText={(t) => setField('FatherName', t)}
                />
                <ModalSelectField
                  label="Father Occupation"
                  value={form.FatherOccupationID}
                  options={options.fatherOccupations}
                  onChange={(v) => setField('FatherOccupationID', Number(v))}
                />
                <VPInputField
                  label="Mother Name"
                  value={form.MotherName}
                  onChangeText={(t) => setField('MotherName', t)}
                />
                <ModalSelectField
                  label="Mother Occupation"
                  value={form.MotherOccupationID}
                  options={options.motherOccupations}
                  onChange={(v) => setField('MotherOccupationID', Number(v))}
                />
                <ModalSelectField
                  label="House Type"
                  value={form.HouseTypeID}
                  options={options.houseTypes}
                  onChange={(v) => setField('HouseTypeID', Number(v))}
                />
                <VPInputField
                  label="Family Members"
                  keyboardType="number-pad"
                  value={form.FamilyMembers}
                  onChangeText={(t) => setField('FamilyMembers', t)}
                />
                <VPInputField
                  label="Family Income"
                  keyboardType="decimal-pad"
                  value={form.FamilyIncome}
                  onChangeText={(t) => setField('FamilyIncome', t)}
                />
                <VPInputField
                  label="Parents Bank Balance"
                  keyboardType="decimal-pad"
                  value={form.ParentBank}
                  onChangeText={(t) => setField('ParentBank', t)}
                />

                <Text style={styles.sectionTitle}>Academic &amp; College</Text>
                <VPInputField
                  label="College Name"
                  value={form.CollegeName}
                  onChangeText={(t) => setField('CollegeName', t)}
                />
                <ModalSelectField
                  label="College Type"
                  value={form.CollegeTypeID}
                  options={options.collegeTypes}
                  onChange={(v) => setField('CollegeTypeID', Number(v))}
                />
                <VPInputField
                  label="College Contact Number"
                  keyboardType="phone-pad"
                  maxLength={12}
                  value={form.CollegeCNumber}
                  onChangeText={(t) => setField('CollegeCNumber', t)}
                />
                <VPInputField
                  label="Course Studying / Applying"
                  value={form.CourseSA}
                  onChangeText={(t) => setField('CourseSA', t)}
                />
                <VPInputField
                  label="Course Stream"
                  value={form.CourseStream}
                  onChangeText={(t) => setField('CourseStream', t)}
                />
                <VPInputField
                  label="Secured Percentage"
                  keyboardType="decimal-pad"
                  value={form.SecuredPercentage}
                  onChangeText={(t) => setField('SecuredPercentage', t)}
                />
                <VPInputField
                  label="Annual Fees"
                  keyboardType="decimal-pad"
                  value={form.AnnualFees}
                  onChangeText={(t) => setField('AnnualFees', t)}
                />
                <VPInputField
                  label="Total Expenses"
                  keyboardType="decimal-pad"
                  value={form.TotalExpenses}
                  onChangeText={(t) => setField('TotalExpenses', t)}
                />
                <VPInputField
                  label="Student Achievements"
                  multiline
                  value={form.StudentAchivements}
                  onChangeText={(t) => setField('StudentAchivements', t)}
                />

                <Text style={styles.sectionTitle}>Bank Details</Text>
                <VPInputField
                  label="Account Holder Name"
                  value={form.AccountHolderName}
                  onChangeText={(t) => setField('AccountHolderName', t)}
                />
                <VPInputField
                  label="Bank Account Number"
                  keyboardType="number-pad"
                  value={form.BankAccountNumber}
                  onChangeText={(t) => setField('BankAccountNumber', t)}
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

                <View style={styles.switchRow}>
                  <Text style={styles.switchLabel}>Terms &amp; Guidelines Agreed</Text>
                  <Switch
                    value={form.IsAgreed}
                    onValueChange={(v) => setField('IsAgreed', v)}
                    trackColor={{ false: colors.border, true: colors.primary }}
                  />
                </View>

                <Text style={styles.sectionTitle}>Documents (Optional Replacement)</Text>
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
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm + 2,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
    marginTop: spacing.xs,
  },
  switchLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textPrimary,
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
