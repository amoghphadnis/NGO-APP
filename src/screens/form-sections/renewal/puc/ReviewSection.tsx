import { Ionicons } from '@expo/vector-icons';
import { useRef, useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import FormCard from '@/components/common/FormCard';
import FormSectionHeader from '@/components/common/FormSectionHeader';
import FormScreenLayout from '@/components/layout/FormScreenLayout';
import { useFormEngineStore } from '@/store/useFormEngineStore';
import { preparePayload, submitApplication } from '@/submission';
import { colors } from '@/theme/colors';
import { platform } from '@/theme/platform';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import { withInterFontStyles } from '@/theme/interFont';

export default function RenewalPucReviewSection({ navigation }: any) {
  const {
    formData,
    markStepComplete,
    updateValidationState,
    submissionState,
    setSubmissionLoading,
    setSubmissionSuccess,
    setSubmissionError,
    resetForm,
  } = useFormEngineStore();

  const [termsAccepted, setTermsAccepted] = useState(false);
  const submitLock = useRef(false);

  const personal = (formData as any)?.personal || {};
  const academic = (formData as any)?.academic || {};
  const camp = (formData as any)?.camp || {};
  const bank = (formData as any)?.bank || {};
  const documents = (formData as any)?.documents || {};

  const onSubmit = async () => {
    if (submitLock.current) return;
    if (!termsAccepted) {
      Alert.alert('Terms & Conditions', 'Please read and agree to the Terms & Conditions before submitting.');
      return;
    }

    submitLock.current = true;
    updateValidationState('review', { isValid: true, data: { termsAccepted } });
    setSubmissionLoading(true);

    try {
      const payload = preparePayload('renewalPuc', formData);
      const response = await submitApplication('renewalPuc', payload);

      if (response.success) {
        setSubmissionSuccess(true, response.data?.RenewalId || response.data?.renewalId);
        markStepComplete(6);
        Alert.alert(
          'Renewal Submitted!',
          'Your Vidya Poshak Renewal application has been submitted successfully.',
          [
            {
              text: 'OK',
              onPress: () => {
                navigation.navigate('success');
              },
            },
          ]
        );
      } else {
        const errorMsg = response.message || 'Submission failed. Please check your network and try again.';
        setSubmissionError(errorMsg);
        Alert.alert('Submission Failed', errorMsg);
      }
    } catch (err: any) {
      console.error('[RenewalPucReviewSection] Submit error:', err);
      const errorMsg = err.message || 'An unexpected error occurred. Please try again.';
      setSubmissionError(errorMsg);
      Alert.alert('Submission Error', errorMsg);
    } finally {
      setSubmissionLoading(false);
      submitLock.current = false;
    }
  };

  const docCount = Object.values(documents).filter(
    (d: any) => d && (d.file?.uri || d.uri)
  ).length;

  return (
    <FormScreenLayout
      title="Review & Submit"
      step={6}
      totalSteps={7}
      onBack={navigation.goBack}
      showNext={false}
    >
      <FormSectionHeader
        icon="checkmark-circle"
        title="Review Your Details"
        subtitle="Please verify all information before final submission"
      />

      {/* 1. Student Information */}
      <FormCard>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>Student&apos;s Information</Text>
          <TouchableOpacity onPress={() => navigation.navigate('personal')}>
            <Text style={styles.editLink}>Edit</Text>
          </TouchableOpacity>
        </View>
        <DetailRow label="Student Name" value={personal.applicantName} />
        <DetailRow label="VP ID Number" value={personal.vpid} />
        <DetailRow label="Email" value={personal.email} />
        <DetailRow label="WhatsApp Number" value={personal.whatsApp} />
        <DetailRow label="Alternate Number" value={personal.alternateNumber || 'N/A'} />
        <DetailRow label="Gender" value={personal.gender} />
        <DetailRow label="Taluk" value={personal.taluk} />
        <DetailRow label="Date of Birth" value={personal.dob} />
        <DetailRow label="Residential Address" value={personal.address} />
        <DetailRow label="Current Address" value={personal.currentAddress} />
      </FormCard>

      {/* 2. Academic Details */}
      <FormCard>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>Academic Details</Text>
          <TouchableOpacity onPress={() => navigation.navigate('academic')}>
            <Text style={styles.editLink}>Edit</Text>
          </TouchableOpacity>
        </View>
        <DetailRow label="Course" value={academic.course} />
        <DetailRow label="Current Course Year" value={academic.courseYear} />
        <DetailRow label="Course Stream" value={academic.courseStream} />
        <DetailRow label="College Name" value={academic.collegeName} />
        <DetailRow label="College Type" value={academic.collegeType} />
        <DetailRow label="Latest Result" value={academic.latestResult} />
        <DetailRow label="Last Year Scholarship" value={academic.scholarshipAmount ? `₹${academic.scholarshipAmount}` : '0'} />
        <DetailRow label="Last Year Donor Name" value={academic.donorName} />
        <DetailRow label="Letters Wrote to Donor" value={String(academic.lettersCount ?? 0)} />
        <DetailRow label="Expected College Fees" value={academic.collegeFees ? `₹${academic.collegeFees}` : '0'} />
        <DetailRow label="Expected Total Expenses" value={academic.totalExpenses ? `₹${academic.totalExpenses}` : '0'} />
        <DetailRow label="Achievements" value={academic.achievements || 'N/A'} />
      </FormCard>

      {/* 3. Bridge Camp & VDSS */}
      <FormCard>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>Bridge Camp & VDSS</Text>
          <TouchableOpacity onPress={() => navigation.navigate('camp')}>
            <Text style={styles.editLink}>Edit</Text>
          </TouchableOpacity>
        </View>
        <DetailRow label="Invited to Camp" value={camp.invitedToCamp || 'No'} />
        <DetailRow label="Attended Camp" value={camp.attendedCamp || 'No'} />
        {camp.attendedCamp === 'Yes' && (
          <>
            <DetailRow label="Camp Count" value={String(camp.campCount ?? 0)} />
            <DetailRow label="Camp Place" value={camp.campPlace || 'N/A'} />
          </>
        )}
        <DetailRow label="VDSS Attended" value={camp.vdssAttended || 'No'} />
        {camp.vdssAttended === 'Yes' && (
          <DetailRow label="VDSS Topics" value={camp.vdss_Topics || 'N/A'} />
        )}
      </FormCard>

      {/* 4. Account Details */}
      <FormCard>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>Account Details</Text>
          <TouchableOpacity onPress={() => navigation.navigate('bank')}>
            <Text style={styles.editLink}>Edit</Text>
          </TouchableOpacity>
        </View>
        <DetailRow label="Account Holder Name" value={bank.accountHolderName} />
        <DetailRow label="Bank Account Number" value={bank.accountNumber} />
        <DetailRow label="IFSC Code" value={bank.ifsc} />
        <DetailRow label="Bank Name" value={bank.bankName} />
        <DetailRow label="Branch Name" value={bank.branchName} />
        <DetailRow label="Parents Bank Balance" value={bank.parentBankBalance ? `₹${bank.parentBankBalance}` : '0'} />
      </FormCard>

      {/* 5. Documents */}
      <FormCard>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>Documents Uploaded</Text>
          <TouchableOpacity onPress={() => navigation.navigate('documents')}>
            <Text style={styles.editLink}>Edit</Text>
          </TouchableOpacity>
        </View>
        <DetailRow label="Marksheet / Result" value={documents.marksheet ? 'Uploaded' : 'Missing'} />
        <DetailRow label="Donor Letter" value={documents.thankingLetter ? 'Uploaded' : 'Not Uploaded'} />
        <DetailRow label="Volunteer Letter" value={documents.thankingVolunteerLetter ? 'Uploaded' : 'Not Uploaded'} />
        <DetailRow label="Passbook 1st Page" value={documents.passbook ? 'Uploaded' : 'Not Uploaded'} />
        <DetailRow label="Student Photo / Selfie" value={documents.photo ? 'Uploaded' : 'Not Uploaded'} />
        <DetailRow label="Fees Receipt" value={documents.feesReceipt ? 'Uploaded' : 'Not Uploaded'} />
        <DetailRow label="Thanking Video" value={documents.thankingVideo ? 'Uploaded' : 'Not Uploaded'} />
        <DetailRow label="Total Files" value={`${docCount} uploaded`} />
      </FormCard>

      {/* Terms & Conditions Acceptance */}
      <FormCard>
        <TouchableOpacity
          style={styles.checkboxContainer}
          onPress={() => setTermsAccepted(!termsAccepted)}
          activeOpacity={0.7}
        >
          <Ionicons
            name={termsAccepted ? 'checkbox' : 'square-outline'}
            size={24}
            color={termsAccepted ? colors.primary : colors.textSecondary}
            style={styles.checkboxIcon}
          />
          <Text style={styles.checkboxLabel}>
            I have read and agree to the Terms & Conditions. All information provided by me is accurate and true.
            <Text style={styles.requiredStar}> *</Text>
          </Text>
        </TouchableOpacity>
      </FormCard>

      {/* Actions */}
      <View style={styles.actionContainer}>
        <TouchableOpacity
          style={styles.resetButton}
          onPress={() => {
            Alert.alert(
              'Reset Form?',
              'Are you sure you want to reset all form entries?',
              [
                { text: 'Cancel', style: 'cancel' },
                {
                  text: 'Reset',
                  style: 'destructive',
                  onPress: () => {
                    resetForm();
                    navigation.navigate('guidelines');
                  },
                },
              ]
            );
          }}
          activeOpacity={0.8}
        >
          <Text style={styles.resetButtonText}>Reset Form</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.submitButton, (!termsAccepted || submissionState.isSubmitting) && styles.submitButtonDisabled]}
          onPress={onSubmit}
          disabled={!termsAccepted || submissionState.isSubmitting}
          activeOpacity={0.8}
        >
          {submissionState.isSubmitting ? (
            <ActivityIndicator color={colors.card} size="small" />
          ) : (
            <>
              <Ionicons name="send" size={18} color="#ffffff" style={{ marginRight: 6 }} />
              <Text style={styles.submitButtonText}>Submit Renewal</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </FormScreenLayout>
  );
}

function DetailRow({ label, value }: { label: string; value?: string | null }) {
  return (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value || '-'}</Text>
    </View>
  );
}

const styles = StyleSheet.create(
  withInterFontStyles({
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
    paddingBottom: spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  cardTitle: {
    fontSize: typography.body,
    fontWeight: '700',
    color: colors.primary,
  },
  editLink: {
    fontSize: typography.caption,
    color: colors.primary,
    fontWeight: '600',
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingVertical: 5,
  },
  detailLabel: {
    fontSize: typography.caption,
    color: colors.textSecondary,
    flex: 1,
  },
  detailValue: {
    fontSize: typography.caption,
    color: colors.textPrimary,
    fontWeight: '500',
    flex: 1.2,
    textAlign: 'right',
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.xs,
  },
  checkboxIcon: {
    marginRight: spacing.sm,
  },
  checkboxLabel: {
    flex: 1,
    fontSize: typography.caption,
    color: colors.textPrimary,
    lineHeight: 19,
  },
  requiredStar: {
    color: colors.error,
  },
  actionContainer: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.sm,
    marginBottom: spacing.xl,
  },
  resetButton: {
    flex: 1,
    minHeight: platform.button.md.minHeight,
    paddingHorizontal: platform.button.md.paddingHorizontal,
    paddingVertical: 0,
    borderRadius: platform.button.md.borderRadius,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    backgroundColor: '#f8fafc',
    alignItems: 'center',
    justifyContent: 'center',
  },
  resetButtonText: {
    color: '#64748b',
    fontSize: platform.button.md.fontSize,
    lineHeight: platform.button.md.lineHeight,
    fontWeight: platform.button.md.fontWeight,
  },
  submitButton: {
    flex: 2,
    minHeight: platform.button.md.minHeight,
    paddingHorizontal: platform.button.md.paddingHorizontal,
    paddingVertical: 0,
    borderRadius: platform.button.md.borderRadius,
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitButtonDisabled: {
    backgroundColor: '#94a3b8',
    opacity: 0.6,
    ...platform.button.disabledFlat,
  },
  submitButtonText: {
    color: '#ffffff',
    fontSize: platform.button.md.fontSize,
    lineHeight: platform.button.md.lineHeight,
    fontWeight: platform.button.md.fontWeight,
  },
}));
