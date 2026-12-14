import { Ionicons } from '@expo/vector-icons';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { getRenewalPucDropdowns, submitRenewalPuc } from '@/api/renewalPucApi';
import DecimalInputField from '@/components/common/DecimalInputField';
import FormCard from '@/components/common/FormCard';
import FormSectionHeader from '@/components/common/FormSectionHeader';
import ModalSelectField, { Option } from '@/components/common/ModalSelectField';
import VPDatePickerField from '@/components/common/VPDatePickerField';
import VPInputField from '@/components/common/VPInputField';
import FileUploadField from '@/components/form/FileUploadField';
import { colors } from '@/theme/colors';
import { platform } from '@/theme/platform';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import { radius } from '@/theme/radius';
import { DocumentFile, UploadedDocument } from '@/types/documents';
import {
    BANK_ACCOUNT_MAX_LENGTH,
    IFSC_LENGTH,
    sanitizeBankAccountDigits,
    sanitizeIfscInput,
} from '@/utils/bankInput';
import { pickDocument } from '@/utils/filePicker';
import { resolveAlternatePhoneError } from '@/utils/phoneInput';
import { RenewalPucFormValues, renewalPucSchema } from '@/validation/renewalPucSchemas';
import { withInterFontStyles } from '@/theme/interFont';

const GENDER_OPTIONS = ['Female', 'Male'] as const;
const COLLEGE_TYPE_OPTIONS = ['Aided', 'Private', 'Government'] as const;
const YES_NO_OPTIONS = ['Yes', 'No'] as const;

const COURSE_YEAR_OPTIONS: Option<string>[] = [
  { value: '1st Year', label: '1st Year' },
  { value: '2nd Year', label: '2nd Year' },
  { value: '3rd Year', label: '3rd Year' },
  { value: '4th Year', label: '4th Year' },
];

const CAMP_COUNT_OPTIONS: Option<number>[] = [
  { value: 1, label: '1' },
  { value: 2, label: '2' },
  { value: 3, label: '3' },
  { value: 4, label: '4' },
  { value: 5, label: '5+' },
];

type FileKey =
  | 'marksheet'
  | 'thankingLetter'
  | 'thankingVolunteerLetter'
  | 'passbook'
  | 'photo'
  | 'feesReceipt'
  | 'thankingVideo';

interface UploadMeta {
  isUploading: boolean;
  uploaded: boolean;
  error?: string;
  progress: number;
}

interface Props {
  navigation?: any;
}

export default function RenewalPUCForm({ navigation }: Props) {
  const [districtOptions, setDistrictOptions] = useState<Option<number>[]>([]);
  const [loadingDropdowns, setLoadingDropdowns] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [renewalId, setRenewalId] = useState<number | undefined>();
  const [submitError, setSubmitError] = useState<string | undefined>();

  const [uploadMeta, setUploadMeta] = useState<Record<FileKey, UploadMeta>>({
    marksheet: { isUploading: false, uploaded: false, progress: 0 },
    thankingLetter: { isUploading: false, uploaded: false, progress: 0 },
    thankingVolunteerLetter: { isUploading: false, uploaded: false, progress: 0 },
    passbook: { isUploading: false, uploaded: false, progress: 0 },
    photo: { isUploading: false, uploaded: false, progress: 0 },
    feesReceipt: { isUploading: false, uploaded: false, progress: 0 },
    thankingVideo: { isUploading: false, uploaded: false, progress: 0 },
  });

  const { control, handleSubmit, setValue, watch, reset, formState } = useForm<RenewalPucFormValues>({
    resolver: zodResolver(renewalPucSchema),
    mode: 'onChange',
    defaultValues: {
      email: '',
      applicantName: '',
      vpid: '',
      whatsApp: '',
      alternateNumber: '',
      district: 0,
      taluk: '',
      address: '',
      currentAddress: '',
      otherDistrict: '',
      gender: '',
      dob: '',
      latestResult: '',
      scholarshipAmount: 0,
      donorName: '',
      lettersCount: 0,
      course: '',
      courseYear: '',
      courseStream: '',
      collegeName: '',
      collegeContact: '',
      collegeType: '',
      collegeFees: 0,
      totalExpenses: 0,
      achievements: '',
      invitedToCamp: '',
      attendedCamp: '',
      campCount: 0,
      campPlace: '',
      campDate: '',
      vdssAttended: '',
      vdss_Topics: '',
      accountHolderName: '',
      accountNumber: '',
      ifsc: '',
      bankName: '',
      branchName: '',
      parentBankBalance: 0,
      marksheet: undefined,
      thankingLetter: undefined,
      thankingVolunteerLetter: undefined,
      passbook: undefined,
      photo: undefined,
      feesReceipt: undefined,
      thankingVideo: undefined,
      termsAccepted: false,
      houseVisitLink: '',
      renewalPreviousVPID: '',
    },
  });

  const attendedCamp = watch('attendedCamp');
  const vdssAttended = watch('vdssAttended');
  const selectedDistrict = watch('district');
  const termsAccepted = watch('termsAccepted');

  const marksheetFile = watch('marksheet');
  const thankingLetterFile = watch('thankingLetter');
  const thankingVolunteerLetterFile = watch('thankingVolunteerLetter');
  const passbookFile = watch('passbook');
  const photoFile = watch('photo');
  const feesReceiptFile = watch('feesReceipt');
  const thankingVideoFile = watch('thankingVideo');

  const isOtherDistrict = districtOptions
    .find((d) => d.value === selectedDistrict)
    ?.label.toLowerCase()
    .includes('other');

  useEffect(() => {
    (async () => {
      try {
        const response = await getRenewalPucDropdowns();
        if (response.success && response.data) {
          setDistrictOptions(
            (response.data.districts || []).map((d) => ({
              value: Number(d.value),
              label: d.label,
            }))
          );
        }
      } catch (e) {
        console.error('[RenewalPUCForm] Failed to load dropdowns:', e);
      } finally {
        setLoadingDropdowns(false);
      }
    })();
  }, []);

  const handlePickFile = async (key: FileKey, acceptedTypes?: string[], maxSize: number = 50 * 1024 * 1024) => {
    setUploadMeta((prev) => ({
      ...prev,
      [key]: { isUploading: true, uploaded: false, error: undefined, progress: 0 },
    }));

    const file = await pickDocument(acceptedTypes);

    if (!file) {
      setUploadMeta((prev) => ({
        ...prev,
        [key]: { isUploading: false, uploaded: false, progress: 0 },
      }));
      return;
    }

    if (file.size && file.size > maxSize) {
      setUploadMeta((prev) => ({
        ...prev,
        [key]: { isUploading: false, uploaded: false, error: `File exceeds ${Math.round(maxSize / (1024 * 1024))}MB limit`, progress: 0 },
      }));
      return;
    }

    const uploadedDoc: UploadedDocument = {
      file: file as DocumentFile,
      uploadedAt: new Date().toISOString(),
    };

    setValue(key, uploadedDoc, { shouldValidate: true });
    setUploadMeta((prev) => ({
      ...prev,
      [key]: { isUploading: false, uploaded: true, progress: 100 },
    }));
  };

  const handleDeleteFile = (key: FileKey) => {
    setValue(key, undefined, { shouldValidate: true });
    setUploadMeta((prev) => ({
      ...prev,
      [key]: { isUploading: false, uploaded: false, error: undefined, progress: 0 },
    }));
  };

  const handleReset = () => {
    Alert.alert(
      'Reset Form',
      'Are you sure you want to reset all fields in this renewal form?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => {
            reset();
            setUploadMeta({
              marksheet: { isUploading: false, uploaded: false, progress: 0 },
              thankingLetter: { isUploading: false, uploaded: false, progress: 0 },
              thankingVolunteerLetter: { isUploading: false, uploaded: false, progress: 0 },
              passbook: { isUploading: false, uploaded: false, progress: 0 },
              photo: { isUploading: false, uploaded: false, progress: 0 },
              feesReceipt: { isUploading: false, uploaded: false, progress: 0 },
              thankingVideo: { isUploading: false, uploaded: false, progress: 0 },
            });
          },
        },
      ]
    );
  };

  const onSubmit = async (data: RenewalPucFormValues) => {
    setSubmitting(true);
    setSubmitError(undefined);
    try {
      const res = await submitRenewalPuc(data);
      setRenewalId(res.renewalId);
      setSubmitted(true);
    } catch (err: any) {
      setSubmitError(err?.message || 'Submission failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.successContainer}>
          <Ionicons name="checkmark-circle" size={80} color={colors.success} />
          <Text style={styles.successTitle}>Application Submitted!</Text>
          <Text style={styles.successSubtitle}>
            Your Renewal Application has been received successfully.
          </Text>
          {renewalId ? (
            <View style={styles.renewalIdCard}>
              <Text style={styles.renewalIdLabel}>Renewal ID</Text>
              <Text style={styles.renewalIdValue}>#{renewalId}</Text>
            </View>
          ) : null}
          <TouchableOpacity
            style={styles.homeButton}
            onPress={() => navigation?.goBack?.()}
            activeOpacity={0.8}
          >
            <Ionicons name="home" size={20} color={colors.card} />
            <Text style={styles.homeButtonText}>Back to Home</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  if (loadingDropdowns) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Loading form data...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        {/* Header */}
        <View style={styles.header}>
          {navigation?.goBack && (
            <TouchableOpacity onPress={navigation.goBack} style={styles.backButton}>
              <Ionicons name="arrow-back" size={24} color={colors.card} />
            </TouchableOpacity>
          )}
          <View style={styles.headerTitleBlock}>
            <Text style={styles.headerTitle}>Vidya Poshak Renewal Form - 2026-27</Text>
            <Text style={styles.headerSubtitle}>Renewal Application for PUC Students</Text>
          </View>
        </View>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* 1. Yellow Note Banner */}
          <View style={styles.yellowNoteBanner}>
            <Ionicons name="alert-circle" size={20} color="#b45309" style={{ marginRight: 8, marginTop: 2 }} />
            <View style={{ flex: 1 }}>
              <Text style={styles.yellowNoteHeading}>Note:</Text>
              <Text style={styles.yellowNoteText}>
                This form has to be filled by only existing Vidya Poshak Students.
              </Text>
            </View>
          </View>

          {/* Guidelines Box */}
          <FormCard>
            <Text style={styles.boxHeading}>Guidelines</Text>
            <Text style={styles.boxItem}>• Please read all the instructions carefully before filling out the application.</Text>
            <Text style={styles.boxItem}>• Ensure the online application is completed with accurate and relevant information.</Text>
            <Text style={styles.boxItem}>• The contact number provided must remain active for communication regarding the scholarship.</Text>

            <View style={styles.divider} />

            <Text style={styles.boxHeading}>Documents Required</Text>
            <Text style={styles.boxItem}>1. Student&apos;s latest marks card</Text>
            <Text style={styles.boxItem}>2. Student&apos;s bank passbook (1st page - Name, Account No, IFSC)</Text>
            <Text style={styles.boxItem}>3. Student&apos;s recent photo/selfie</Text>
            <Text style={styles.boxItem}>4. College fee receipt</Text>
            <Text style={styles.boxItem}>5. Thanking letter to the Donor</Text>
            <Text style={styles.boxItem}>6. Thanking letter to the Volunteer</Text>
            <Text style={styles.boxItem}>7. Thanking Video for the Donor</Text>
          </FormCard>

          {/* Light Blue Mentor Box */}
          <View style={styles.blueMentorBox}>
            <Ionicons name="information-circle" size={18} color="#0284c7" style={{ marginRight: 8, marginTop: 2 }} />
            <Text style={styles.blueMentorText}>
              For more information/queries, please contact your assigned staff mentor.
            </Text>
          </View>

          {/* Grey Account Box */}
          <View style={styles.greyAccountBox}>
            <Text style={styles.greyAccountText}>
              The name, email, and photo associated with your Google account will be recorded when you upload files and submit this form.
            </Text>
          </View>

          <Text style={styles.requiredNotice}>* Indicates required question</Text>

          {/* ── Section-1: Student's Information ── */}
          <FormSectionHeader icon="person" title="Section-1: Student's Information" showRequired />

          <FormCard>
            {/* Email */}
            <Controller
              control={control}
              name="email"
              render={({ field: { onChange, value } }) => (
                <VPInputField
                  label="Email"
                  value={value}
                  onChangeText={onChange}
                  placeholder="student@example.com"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  error={formState.errors.email?.message}
                  required
                />
              )}
            />

            {/* Student Name */}
            <Controller
              control={control}
              name="applicantName"
              render={({ field: { onChange, value } }) => (
                <VPInputField
                  label="Student Name"
                  value={value}
                  onChangeText={onChange}
                  placeholder="Full name as registered"
                  error={formState.errors.applicantName?.message}
                  required
                />
              )}
            />

            {/* VP ID Number */}
            <Controller
              control={control}
              name="vpid"
              render={({ field: { onChange, value } }) => (
                <VPInputField
                  label="VP ID Number"
                  value={value ?? ''}
                  onChangeText={onChange}
                  placeholder="e.g. VP12345"
                  autoCapitalize="characters"
                  error={formState.errors.vpid?.message}
                  required
                />
              )}
            />

            {/* Contact Number (WhatsApp Number) */}
            <Controller
              control={control}
              name="whatsApp"
              render={({ field: { onChange, value } }) => (
                <VPInputField
                  label="Contact Number (WhatsApp Number)"
                  value={value}
                  onChangeText={onChange}
                  placeholder="10-digit mobile number"
                  keyboardType="phone-pad"
                  maxLength={10}
                  error={formState.errors.whatsApp?.message}
                  required
                />
              )}
            />

            {/* Alternate Number */}
            <Controller
              control={control}
              name="alternateNumber"
              render={({ field: { onChange, value } }) => (
                <VPInputField
                  label="Alternate Number"
                  value={value ?? ''}
                  onChangeText={onChange}
                  placeholder="10-digit alternate number (optional)"
                  keyboardType="phone-pad"
                  maxLength={10}
                  error={resolveAlternatePhoneError(
                    watch('whatsApp'),
                    value,
                    formState.errors.alternateNumber?.message
                  )}
                />
              )}
            />

            {/* District */}
            <Controller
              control={control}
              name="district"
              render={({ field: { onChange, value } }) => (
                <ModalSelectField
                  label="District"
                  value={value}
                  options={districtOptions}
                  onChange={(val: any) => onChange(Number(val))}
                  placeholder="Select District"
                  error={formState.errors.district?.message}
                  required
                />
              )}
            />

            {/* Other District */}
            {isOtherDistrict && (
              <Controller
                control={control}
                name="otherDistrict"
                render={({ field: { onChange, value } }) => (
                  <VPInputField
                    label="Other District"
                    value={value ?? ''}
                    onChangeText={onChange}
                    placeholder="Enter your district"
                    error={formState.errors.otherDistrict?.message}
                    required
                  />
                )}
              />
            )}

            {/* Taluk */}
            <Controller
              control={control}
              name="taluk"
              render={({ field: { onChange, value } }) => (
                <VPInputField
                  label="Taluk"
                  value={value}
                  onChangeText={onChange}
                  placeholder="Enter taluk"
                  error={formState.errors.taluk?.message}
                  required
                />
              )}
            />

            {/* Gender */}
            <Controller
              control={control}
              name="gender"
              render={({ field: { onChange, value } }) => (
                <View style={styles.radioGroupContainer}>
                  <Text style={styles.radioGroupLabel}>
                    Gender <Text style={styles.requiredStar}>*</Text>
                  </Text>
                  <View style={styles.radioRow}>
                    {GENDER_OPTIONS.map((opt) => (
                      <TouchableOpacity
                        key={opt}
                        style={[styles.radioButton, value === opt && styles.radioButtonSelected]}
                        onPress={() => onChange(opt)}
                        activeOpacity={0.7}
                      >
                        <View style={[styles.radioCircle, value === opt && styles.radioCircleSelected]}>
                          {value === opt && <View style={styles.radioDot} />}
                        </View>
                        <Text style={[styles.radioText, value === opt && styles.radioTextSelected]}>{opt}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                  {formState.errors.gender?.message && (
                    <Text style={styles.errorText}>{formState.errors.gender.message}</Text>
                  )}
                </View>
              )}
            />

            {/* Residential Address */}
            <Controller
              control={control}
              name="address"
              render={({ field: { onChange, value } }) => (
                <VPInputField
                  label="Residential Address"
                  value={value}
                  onChangeText={onChange}
                  placeholder="Enter full residential address"
                  multiline
                  numberOfLines={3}
                  error={formState.errors.address?.message}
                  required
                />
              )}
            />

            {/* Current Address */}
            <Controller
              control={control}
              name="currentAddress"
              render={({ field: { onChange, value } }) => (
                <VPInputField
                  label="Current Address"
                  value={value ?? ''}
                  onChangeText={onChange}
                  placeholder="Enter current address"
                  multiline
                  numberOfLines={3}
                  error={formState.errors.currentAddress?.message}
                  required
                />
              )}
            />

            {/* Date of Birth */}
            <Controller
              control={control}
              name="dob"
              render={({ field: { onChange, value } }) => (
                <VPDatePickerField
                  label="Date of Birth"
                  value={value}
                  onChange={onChange}
                  error={formState.errors.dob?.message}
                  required
                />
              )}
            />
          </FormCard>

          {/* ── Section-2: Academic Details ── */}
          <FormSectionHeader icon="school" title="Section-2: Academic Details" showRequired />

          <FormCard>
            {/* Latest result/semester result(%) */}
            <Controller
              control={control}
              name="latestResult"
              render={({ field: { onChange, value } }) => (
                <VPInputField
                  label="Latest result/semester result(%)"
                  value={value}
                  onChangeText={onChange}
                  placeholder="e.g. 85.5%"
                  keyboardType="decimal-pad"
                  error={formState.errors.latestResult?.message}
                  required
                />
              )}
            />

            {/* Total Scholarship Amount Received Last Year */}
            <Controller
              control={control}
              name="scholarshipAmount"
              render={({ field: { onChange, value } }) => (
                <DecimalInputField
                  label="Total Scholarship Amount Received Last Year"
                  value={value}
                  onChangeValue={onChange}
                  placeholder="e.g. 10000"
                  error={formState.errors.scholarshipAmount?.message}
                  required
                />
              )}
            />

            {/* Last Year Donor Name */}
            <Controller
              control={control}
              name="donorName"
              render={({ field: { onChange, value } }) => (
                <VPInputField
                  label="Last Year Donor Name"
                  value={value ?? ''}
                  onChangeText={onChange}
                  placeholder="Name of last year donor"
                  error={formState.errors.donorName?.message}
                  required
                />
              )}
            />

            {/* How Many Letters You Wrote to Donor Last Year */}
            <Controller
              control={control}
              name="lettersCount"
              render={({ field: { onChange, value } }) => (
                <DecimalInputField
                  label="How Many Letters You Wrote to Donor Last Year"
                  value={value ?? 0}
                  onChangeValue={onChange}
                  placeholder="e.g. 2"
                  error={formState.errors.lettersCount?.message}
                  required
                />
              )}
            />

            {/* Course Studying / Applying */}
            <Controller
              control={control}
              name="course"
              render={({ field: { onChange, value } }) => (
                <VPInputField
                  label="Course Studying / Applying"
                  value={value}
                  onChangeText={onChange}
                  placeholder="e.g. 2nd PUC, Diploma II"
                  error={formState.errors.course?.message}
                  required
                />
              )}
            />

            {/* Current Course Year */}
            <Controller
              control={control}
              name="courseYear"
              render={({ field: { onChange, value } }) => (
                <ModalSelectField
                  label="Current Course Year"
                  value={value}
                  options={COURSE_YEAR_OPTIONS}
                  onChange={(val: any) => onChange(String(val))}
                  placeholder="Select course year"
                  error={formState.errors.courseYear?.message}
                  required
                />
              )}
            />

            {/* Course Stream */}
            <Controller
              control={control}
              name="courseStream"
              render={({ field: { onChange, value } }) => (
                <VPInputField
                  label="Course Stream"
                  value={value ?? ''}
                  onChangeText={onChange}
                  placeholder="e.g. Science, Commerce, Arts"
                  error={formState.errors.courseStream?.message}
                  required
                />
              )}
            />

            {/* College Name (Studying / Likely to Join) */}
            <Controller
              control={control}
              name="collegeName"
              render={({ field: { onChange, value } }) => (
                <VPInputField
                  label="College Name (Studying / Likely to Join)"
                  value={value}
                  onChangeText={onChange}
                  placeholder="Enter college name"
                  error={formState.errors.collegeName?.message}
                  required
                />
              )}
            />

            {/* College Contact Number */}
            <Controller
              control={control}
              name="collegeContact"
              render={({ field: { onChange, value } }) => (
                <VPInputField
                  label="College Contact Number"
                  value={value ?? ''}
                  onChangeText={onChange}
                  placeholder="10-digit college phone number"
                  keyboardType="phone-pad"
                  maxLength={10}
                  error={formState.errors.collegeContact?.message}
                  required
                />
              )}
            />

            {/* College Type */}
            <Controller
              control={control}
              name="collegeType"
              render={({ field: { onChange, value } }) => (
                <View style={styles.radioGroupContainer}>
                  <Text style={styles.radioGroupLabel}>
                    College Type <Text style={styles.requiredStar}>*</Text>
                  </Text>
                  <View style={styles.radioRow}>
                    {COLLEGE_TYPE_OPTIONS.map((opt) => (
                      <TouchableOpacity
                        key={opt}
                        style={[styles.radioButton, value === opt && styles.radioButtonSelected]}
                        onPress={() => onChange(opt)}
                        activeOpacity={0.7}
                      >
                        <View style={[styles.radioCircle, value === opt && styles.radioCircleSelected]}>
                          {value === opt && <View style={styles.radioDot} />}
                        </View>
                        <Text style={[styles.radioText, value === opt && styles.radioTextSelected]}>{opt}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                  {formState.errors.collegeType?.message && (
                    <Text style={styles.errorText}>{formState.errors.collegeType.message}</Text>
                  )}
                </View>
              )}
            />

            {/* Expected College Fees */}
            <Controller
              control={control}
              name="collegeFees"
              render={({ field: { onChange, value } }) => (
                <DecimalInputField
                  label="Expected College Fees"
                  value={value}
                  onChangeValue={onChange}
                  placeholder="Enter fees in ₹"
                  error={formState.errors.collegeFees?.message}
                  required
                />
              )}
            />

            {/* Total Educational Expenses for the Year (Expected) */}
            <Controller
              control={control}
              name="totalExpenses"
              render={({ field: { onChange, value } }) => (
                <DecimalInputField
                  label="Total Educational Expenses for the Year (Expected)"
                  value={value}
                  onChangeValue={onChange}
                  placeholder="Enter total expenses in ₹"
                  error={formState.errors.totalExpenses?.message}
                  required
                />
              )}
            />

            {/* Achievements */}
            <Controller
              control={control}
              name="achievements"
              render={({ field: { onChange, value } }) => (
                <VPInputField
                  label="Achievements"
                  value={value ?? ''}
                  onChangeText={onChange}
                  placeholder="Academic, sports, cultural, or other achievements"
                  multiline
                  numberOfLines={3}
                  error={formState.errors.achievements?.message}
                  required
                />
              )}
            />
          </FormCard>

          {/* ── Residential Bridge Camp Details ── */}
          <FormSectionHeader icon="people" title="Residential Bridge Camp Details" showRequired />

          <FormCard>
            {/* Have you been invited to the camp? */}
            <Controller
              control={control}
              name="invitedToCamp"
              render={({ field: { onChange, value } }) => (
                <View style={styles.radioGroupContainer}>
                  <Text style={styles.radioGroupLabel}>
                    Have you been invited to the camp? <Text style={styles.requiredStar}>*</Text>
                  </Text>
                  <View style={styles.radioRow}>
                    {YES_NO_OPTIONS.map((opt) => (
                      <TouchableOpacity
                        key={opt}
                        style={[styles.radioButton, value === opt && styles.radioButtonSelected]}
                        onPress={() => onChange(opt)}
                        activeOpacity={0.7}
                      >
                        <View style={[styles.radioCircle, value === opt && styles.radioCircleSelected]}>
                          {value === opt && <View style={styles.radioDot} />}
                        </View>
                        <Text style={[styles.radioText, value === opt && styles.radioTextSelected]}>{opt}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                  {formState.errors.invitedToCamp?.message && (
                    <Text style={styles.errorText}>{formState.errors.invitedToCamp.message}</Text>
                  )}
                </View>
              )}
            />

            {/* Have you attended the camp? */}
            <Controller
              control={control}
              name="attendedCamp"
              render={({ field: { onChange, value } }) => (
                <View style={styles.radioGroupContainer}>
                  <Text style={styles.radioGroupLabel}>
                    Have you attended the camp? <Text style={styles.requiredStar}>*</Text>
                  </Text>
                  <View style={styles.radioRow}>
                    {YES_NO_OPTIONS.map((opt) => (
                      <TouchableOpacity
                        key={opt}
                        style={[styles.radioButton, value === opt && styles.radioButtonSelected]}
                        onPress={() => onChange(opt)}
                        activeOpacity={0.7}
                      >
                        <View style={[styles.radioCircle, value === opt && styles.radioCircleSelected]}>
                          {value === opt && <View style={styles.radioDot} />}
                        </View>
                        <Text style={[styles.radioText, value === opt && styles.radioTextSelected]}>{opt}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                  {formState.errors.attendedCamp?.message && (
                    <Text style={styles.errorText}>{formState.errors.attendedCamp.message}</Text>
                  )}
                </View>
              )}
            />

            {/* If attended, how many camps did you attend? */}
            {attendedCamp === 'Yes' && (
              <>
                <Controller
                  control={control}
                  name="campCount"
                  render={({ field: { onChange, value } }) => (
                    <ModalSelectField
                      label="If attended, how many camps did you attend?"
                      value={value}
                      options={CAMP_COUNT_OPTIONS}
                      onChange={(val: any) => onChange(Number(val))}
                      placeholder="Select count"
                      error={formState.errors.campCount?.message}
                      required
                    />
                  )}
                />

                <Controller
                  control={control}
                  name="campPlace"
                  render={({ field: { onChange, value } }) => (
                    <VPInputField
                      label="Place where the camp was held"
                      value={value ?? ''}
                      onChangeText={onChange}
                      placeholder="e.g. Dharwad, Belagavi"
                      error={formState.errors.campPlace?.message}
                      required
                    />
                  )}
                />
              </>
            )}

            {/* Have you attended VDSS session? */}
            <Controller
              control={control}
              name="vdssAttended"
              render={({ field: { onChange, value } }) => (
                <View style={styles.radioGroupContainer}>
                  <Text style={styles.radioGroupLabel}>
                    Have you attended VDSS session (Zoom link through)? <Text style={styles.requiredStar}>*</Text>
                  </Text>
                  <View style={styles.radioRow}>
                    {YES_NO_OPTIONS.map((opt) => (
                      <TouchableOpacity
                        key={opt}
                        style={[styles.radioButton, value === opt && styles.radioButtonSelected]}
                        onPress={() => onChange(opt)}
                        activeOpacity={0.7}
                      >
                        <View style={[styles.radioCircle, value === opt && styles.radioCircleSelected]}>
                          {value === opt && <View style={styles.radioDot} />}
                        </View>
                        <Text style={[styles.radioText, value === opt && styles.radioTextSelected]}>{opt}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                  {formState.errors.vdssAttended?.message && (
                    <Text style={styles.errorText}>{formState.errors.vdssAttended.message}</Text>
                  )}
                </View>
              )}
            />

            {/* If Yes, Which topics did you attend? */}
            {vdssAttended === 'Yes' && (
              <Controller
                control={control}
                name="vdss_Topics"
                render={({ field: { onChange, value } }) => (
                  <VPInputField
                    label="If Yes, Which topics did you attend?"
                    value={value ?? ''}
                    onChangeText={onChange}
                    placeholder="Enter session topics"
                    multiline
                    numberOfLines={2}
                    error={formState.errors.vdss_Topics?.message}
                  />
                )}
              />
            )}
          </FormCard>

          {/* ── Account Details ── */}
          <FormSectionHeader icon="card" title="Account Details" showRequired />

          <FormCard>
            <View style={styles.blueInfoNote}>
              <Text style={styles.blueInfoText}>
                Enter your bank account details as per your bank passbook
              </Text>
            </View>

            {/* Student Account Holder Name */}
            <Controller
              control={control}
              name="accountHolderName"
              render={({ field: { onChange, value } }) => (
                <VPInputField
                  label="Student Account Holder Name (as per Passbook)"
                  value={value}
                  onChangeText={onChange}
                  placeholder="Name as in passbook"
                  error={formState.errors.accountHolderName?.message}
                  required
                />
              )}
            />

            {/* Bank Account Number */}
            <Controller
              control={control}
              name="accountNumber"
              render={({ field: { onChange, value } }) => (
                <VPInputField
                  label="Bank Account Number"
                  value={value}
                  onChangeText={(text) => onChange(sanitizeBankAccountDigits(text))}
                  placeholder="Enter account number"
                  keyboardType="number-pad"
                  maxLength={BANK_ACCOUNT_MAX_LENGTH}
                  error={formState.errors.accountNumber?.message}
                  required
                />
              )}
            />

            {/* IFSC Code */}
            <Controller
              control={control}
              name="ifsc"
              render={({ field: { onChange, value } }) => (
                <VPInputField
                  label="IFSC Code"
                  value={value}
                  onChangeText={(text) => onChange(sanitizeIfscInput(text))}
                  placeholder="e.g. SBIN0001234"
                  autoCapitalize="characters"
                  maxLength={IFSC_LENGTH}
                  error={formState.errors.ifsc?.message}
                  required
                />
              )}
            />

            {/* Bank Name */}
            <Controller
              control={control}
              name="bankName"
              render={({ field: { onChange, value } }) => (
                <VPInputField
                  label="Bank Name"
                  value={value}
                  onChangeText={onChange}
                  placeholder="e.g. State Bank of India"
                  error={formState.errors.bankName?.message}
                  required
                />
              )}
            />

            {/* Bank Branch Name */}
            <Controller
              control={control}
              name="branchName"
              render={({ field: { onChange, value } }) => (
                <VPInputField
                  label="Bank Branch Name"
                  value={value}
                  onChangeText={onChange}
                  placeholder="e.g. Dharwad Main"
                  error={formState.errors.branchName?.message}
                  required
                />
              )}
            />

            {/* Parents Bank Balance (Earning Member) */}
            <Controller
              control={control}
              name="parentBankBalance"
              render={({ field: { onChange, value } }) => (
                <DecimalInputField
                  label="Parents Bank Balance (Earning Member)"
                  value={value ?? 0}
                  onChangeValue={onChange}
                  placeholder="Enter balance in ₹"
                  error={formState.errors.parentBankBalance?.message}
                  required
                />
              )}
            />
          </FormCard>

          {/* ── Documents ── */}
          <FormSectionHeader icon="document-attach" title="Documents" showRequired />

          <FormCard>
            <View style={styles.yellowInfoNote}>
              <Text style={styles.yellowInfoText}>
                Upload the following documents (Take photo in your mobile and upload — Only Images/Photos/PDF are allowed)
              </Text>
            </View>

            {/* 1. Latest Mark sheet / Semester Result */}
            <FileUploadField
              title="Latest Mark sheet / Semester Result"
              subtitle="Upload 1 file. Max 50 MB."
              badge="Required"
              file={marksheetFile?.file}
              meta={uploadMeta.marksheet}
              onUpload={() => handlePickFile('marksheet')}
              onDelete={() => handleDeleteFile('marksheet')}
              maxSize={50 * 1024 * 1024}
              acceptedTypes={['image/jpeg', 'image/png', 'application/pdf']}
            />
            {formState.errors.marksheet?.message ? (
              <Text style={styles.fileErrorText}>{formState.errors.marksheet.message}</Text>
            ) : null}

            {/* 2. Thanking Letter to the Donor */}
            <FileUploadField
              title="Thanking Letter to the Donor"
              subtitle="Mention result, achievements & placements. Max 50 MB."
              badge="Required"
              file={thankingLetterFile?.file}
              meta={uploadMeta.thankingLetter}
              onUpload={() => handlePickFile('thankingLetter')}
              onDelete={() => handleDeleteFile('thankingLetter')}
              maxSize={50 * 1024 * 1024}
              acceptedTypes={['image/jpeg', 'image/png', 'application/pdf']}
            />

            {/* 3. Thanking Letter to the Volunteer */}
            <FileUploadField
              title="Thanking Letter to the Volunteer"
              subtitle="Upload volunteer letter. Max 50 MB."
              badge="Required"
              file={thankingVolunteerLetterFile?.file}
              meta={uploadMeta.thankingVolunteerLetter}
              onUpload={() => handlePickFile('thankingVolunteerLetter')}
              onDelete={() => handleDeleteFile('thankingVolunteerLetter')}
              maxSize={50 * 1024 * 1024}
              acceptedTypes={['image/jpeg', 'image/png', 'application/pdf']}
            />

            {/* 4. Student Bank Passbook (First Page) */}
            <FileUploadField
              title="Student Bank Passbook (First Page)"
              subtitle="Passbook first page with account & IFSC. Max 50 MB."
              badge="Required"
              file={passbookFile?.file}
              meta={uploadMeta.passbook}
              onUpload={() => handlePickFile('passbook')}
              onDelete={() => handleDeleteFile('passbook')}
              maxSize={50 * 1024 * 1024}
              acceptedTypes={['image/jpeg', 'image/png', 'application/pdf']}
            />

            {/* 5. Student Latest Selfie / Photo */}
            <FileUploadField
              title="Student Latest Selfie / Photo"
              subtitle="Recent photograph or selfie. Max 50 MB."
              badge="Required"
              file={photoFile?.file}
              meta={uploadMeta.photo}
              onUpload={() => handlePickFile('photo')}
              onDelete={() => handleDeleteFile('photo')}
              maxSize={50 * 1024 * 1024}
              acceptedTypes={['image/jpeg', 'image/png']}
            />

            {/* 6. College Fees Receipt */}
            <FileUploadField
              title="College Fees Receipt"
              subtitle="Fee payment receipt copy. Max 50 MB."
              badge="Required"
              file={feesReceiptFile?.file}
              meta={uploadMeta.feesReceipt}
              onUpload={() => handlePickFile('feesReceipt')}
              onDelete={() => handleDeleteFile('feesReceipt')}
              maxSize={50 * 1024 * 1024}
              acceptedTypes={['image/jpeg', 'image/png', 'application/pdf']}
            />

            {/* Thanking Video Content Box */}
            <View style={styles.videoGuideBox}>
              <Text style={styles.videoGuideHeading}>Thanking video to donor content:</Text>
              <Text style={styles.videoGuideItem}>• Name and your Village/District</Text>
              <Text style={styles.videoGuideItem}>• Course studying and percentage in final exam or last semester exam</Text>
              <Text style={styles.videoGuideItem}>• Any academic achievement or extracurricular activities</Text>
              <Text style={styles.videoGuideItem}>• Your objective / goal in life</Text>
              <Text style={styles.videoGuideItem}>• Thank message to donor</Text>

              <View style={styles.videoDivider} />

              <Text style={styles.videoGuideHeading}>Note:</Text>
              <Text style={styles.videoGuideItem}>• Record a selfie video with clear voice and smiling face</Text>
              <Text style={styles.videoGuideItem}>• Talk in any comfortable language</Text>
              <Text style={styles.videoGuideItem}>• Record at least 30 sec to 1 minute video</Text>
              <Text style={styles.videoGuideItem}>• If video size is big, use a video compressor app</Text>
            </View>

            {/* 7. Thanking Video for the Donor */}
            <FileUploadField
              title="Thanking Video for the Donor"
              subtitle="30 sec to 1 min selfie video. Max 100 MB."
              badge="Required"
              file={thankingVideoFile?.file}
              meta={uploadMeta.thankingVideo}
              onUpload={() =>
                handlePickFile(
                  'thankingVideo',
                  ['video/mp4', 'video/quicktime', 'video/x-msvideo', 'video/*'],
                  100 * 1024 * 1024
                )
              }
              onDelete={() => handleDeleteFile('thankingVideo')}
              maxSize={100 * 1024 * 1024}
              acceptedTypes={['video/mp4', 'video/quicktime', 'video/x-msvideo', 'video/*']}
            />
          </FormCard>

          {/* ── Terms & Conditions ── */}
          <FormCard>
            <Controller
              control={control}
              name="termsAccepted"
              render={({ field: { onChange, value } }) => (
                <TouchableOpacity
                  style={styles.checkboxContainer}
                  onPress={() => onChange(!value)}
                  activeOpacity={0.7}
                >
                  <View style={[styles.checkbox, value && styles.checkboxChecked]}>
                    {value && <Ionicons name="checkmark" size={16} color={colors.card} />}
                  </View>
                  <Text style={styles.checkboxLabel}>
                    I have read and agree to the Terms & Conditions.
                    <Text style={styles.requiredStar}> *</Text>
                  </Text>
                </TouchableOpacity>
              )}
            />
            {formState.errors.termsAccepted && (
              <Text style={styles.termsErrorText}>{formState.errors.termsAccepted.message}</Text>
            )}
          </FormCard>

          {/* Submission Error Alert */}
          {submitError ? (
            <FormCard>
              <View style={styles.errorBox}>
                <Ionicons name="alert-circle" size={20} color={colors.error} />
                <Text style={styles.errorText}>{submitError}</Text>
              </View>
            </FormCard>
          ) : null}

          {/* Submit & Reset Buttons */}
          <View style={styles.actionButtonsContainer}>
            <TouchableOpacity
              style={styles.resetButton}
              onPress={handleReset}
              activeOpacity={0.8}
            >
              <Text style={styles.resetButtonText}>Reset</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.submitButton, (submitting || !termsAccepted) && styles.submitButtonDisabled]}
              onPress={() => handleSubmit(onSubmit)()}
              disabled={submitting}
              activeOpacity={0.8}
            >
              {submitting ? (
                <ActivityIndicator color={colors.card} size="small" />
              ) : (
                <>
                  <Ionicons name="send" size={18} color={colors.card} style={{ marginRight: 6 }} />
                  <Text style={styles.submitButtonText}>Submit</Text>
                </>
              )}
            </TouchableOpacity>
          </View>

          <View style={styles.bottomPadding} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create(
  withInterFontStyles({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.md,
  },
  loadingText: {
    fontSize: platform.normalize.fontSize.body,
    lineHeight: platform.normalize.lineHeight.body,
    color: colors.textSecondary,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.primary,
  },
  backButton: {
    marginRight: spacing.md,
    padding: spacing.xs,
  },
  headerTitleBlock: {
    flex: 1,
  },
  headerTitle: {
    fontSize: typography.h3,
    fontWeight: '700',
    color: colors.card,
  },
  headerSubtitle: {
    fontSize: typography.small,
    color: 'rgba(255, 255, 255, 0.85)',
    marginTop: 2,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.md,
    gap: spacing.sm,
  },
  yellowNoteBanner: {
    flexDirection: 'row',
    backgroundColor: '#fef3c7',
    borderWidth: 1,
    borderColor: '#fde68a',
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.xs,
  },
  yellowNoteHeading: {
    fontSize: typography.body,
    fontWeight: '700',
    color: '#92400e',
    marginBottom: 2,
  },
  yellowNoteText: {
    fontSize: typography.caption,
    color: '#78350f',
    lineHeight: 18,
  },
  boxHeading: {
    fontSize: typography.body,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  boxItem: {
    fontSize: typography.caption,
    color: colors.textSecondary,
    lineHeight: 19,
    marginBottom: 4,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.sm,
  },
  blueMentorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f9ff',
    borderWidth: 1,
    borderColor: '#bae6fd',
    borderRadius: radius.md,
    padding: spacing.md,
  },
  blueMentorText: {
    fontSize: typography.caption,
    color: '#0369a1',
    flex: 1,
    lineHeight: 18,
  },
  greyAccountBox: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: radius.md,
    padding: spacing.md,
  },
  greyAccountText: {
    fontSize: typography.small,
    color: '#64748b',
    lineHeight: 17,
  },
  requiredNotice: {
    fontSize: typography.caption,
    color: colors.error,
    fontWeight: '600',
    marginTop: spacing.xs,
  },
  radioGroupContainer: {
    marginBottom: spacing.md,
  },
  radioGroupLabel: {
    fontSize: typography.body,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  requiredStar: {
    color: colors.error,
  },
  radioRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: 4,
  },
  radioButton: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: platform.button.md.minHeight,
    paddingHorizontal: 12,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  radioButtonSelected: {
    borderColor: colors.primary,
    backgroundColor: '#eff6ff',
  },
  radioCircle: {
    width: 18,
    height: 18,
    borderRadius: radius.full,
    borderWidth: 2,
    borderColor: colors.border,
    marginRight: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioCircleSelected: {
    borderColor: colors.primary,
  },
  radioDot: {
    width: 8,
    height: 8,
    borderRadius: radius.full,
    backgroundColor: colors.primary,
  },
  radioText: {
    fontSize: typography.body,
    color: colors.textPrimary,
  },
  radioTextSelected: {
    fontWeight: '600',
    color: colors.primary,
  },
  blueInfoNote: {
    backgroundColor: '#eff6ff',
    borderLeftWidth: 3,
    borderLeftColor: colors.primary,
    padding: spacing.sm,
    borderRadius: radius.xs,
    marginBottom: spacing.md,
  },
  blueInfoText: {
    fontSize: typography.caption,
    color: '#1e40af',
  },
  yellowInfoNote: {
    backgroundColor: '#fffbeb',
    borderLeftWidth: 3,
    borderLeftColor: '#d97706',
    padding: spacing.sm,
    borderRadius: radius.xs,
    marginBottom: spacing.md,
  },
  yellowInfoText: {
    fontSize: typography.caption,
    color: '#92400e',
    lineHeight: 18,
  },
  videoGuideBox: {
    backgroundColor: '#f1f5f9',
    borderRadius: radius.md,
    padding: spacing.md,
    marginVertical: spacing.sm,
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  videoGuideHeading: {
    fontSize: typography.body,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  videoGuideItem: {
    fontSize: typography.small,
    color: '#475569',
    lineHeight: 18,
    marginBottom: 2,
  },
  videoDivider: {
    height: 1,
    backgroundColor: '#cbd5e1',
    marginVertical: spacing.xs,
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: radius.xs,
    borderWidth: 2,
    borderColor: colors.border,
    marginRight: spacing.sm,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxChecked: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  checkboxLabel: {
    fontSize: typography.body,
    color: colors.textPrimary,
    flex: 1,
  },
  termsErrorText: {
    fontSize: typography.small,
    color: colors.error,
    marginTop: spacing.xs,
    marginLeft: 30,
  },
  fileErrorText: {
    fontSize: typography.small,
    color: colors.error,
    marginTop: 2,
    marginBottom: spacing.xs,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: '#fef2f2',
    borderWidth: 1,
    borderColor: '#fecaca',
    borderRadius: radius.md,
    padding: spacing.md,
  },
  errorText: {
    fontSize: typography.small,
    color: colors.error,
    marginTop: 4,
  },
  actionButtonsContainer: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.md,
  },
  resetButton: {
    flex: 1,
    backgroundColor: '#64748b',
    borderRadius: platform.button.md.borderRadius,
    minHeight: platform.button.md.minHeight,
    paddingHorizontal: platform.button.md.paddingHorizontal,
    paddingVertical: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resetButtonText: {
    fontSize: platform.button.md.fontSize,
    lineHeight: platform.button.md.lineHeight,
    fontWeight: platform.button.md.fontWeight,
    color: colors.card,
  },
  submitButton: {
    flex: 2,
    backgroundColor: '#059669',
    borderRadius: platform.button.md.borderRadius,
    minHeight: platform.button.md.minHeight,
    paddingHorizontal: platform.button.md.paddingHorizontal,
    paddingVertical: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitButtonDisabled: {
    opacity: 0.5,
    ...platform.button.disabledFlat,
  },
  submitButtonText: {
    fontSize: platform.button.md.fontSize,
    lineHeight: platform.button.md.lineHeight,
    fontWeight: platform.button.md.fontWeight,
    color: colors.card,
  },
  bottomPadding: {
    height: 40,
  },
  successContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
    gap: spacing.md,
  },
  successTitle: {
    fontSize: typography.display,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  successSubtitle: {
    fontSize: typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  renewalIdCard: {
    backgroundColor: '#eff6ff',
    borderWidth: 1,
    borderColor: '#bfdbfe',
    borderRadius: radius.md,
    padding: spacing.md,
    alignItems: 'center',
    marginVertical: spacing.sm,
  },
  renewalIdLabel: {
    fontSize: typography.small,
    color: '#1e40af',
  },
  renewalIdValue: {
    fontSize: typography.h2,
    fontWeight: '700',
    color: '#1e40af',
    marginTop: 2,
  },
  homeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    minHeight: platform.button.md.minHeight,
    paddingHorizontal: platform.button.md.paddingHorizontal,
    borderRadius: platform.button.md.borderRadius,
    gap: spacing.xs,
    marginTop: spacing.md,
  },
  homeButtonText: {
    color: colors.card,
    fontSize: platform.button.md.fontSize,
    fontWeight: platform.button.md.fontWeight,
  },
}));
