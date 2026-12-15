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
import { radius } from '@/theme/radius';
import { withInterFontStyles } from '@/theme/interFont';

const DISTRICT_NAMES: Record<string, string> = {
  '1': 'Dharwad',
  '2': 'Gadag',
  '3': 'Belagavi',
  '4': 'Koppal',
  '5': 'Bagalkot',
  '6': 'Vijaypura',
  '7': 'Uttarakannada',
  '8': 'Shimogga',
  '9': 'Davangere',
  '10': 'Haveri',
  '11': 'Other',
};

const PLACE_NAMES: Record<string, string> = {
  '1': 'Urban',
  '2': 'Rural',
  '3': 'Semi Urban',
};

const CASTE_NAMES: Record<string, string> = {
  '1': 'GM',
  '2': 'OBC',
  '3': 'SC',
  '4': 'ST',
  '5': 'Minority',
};

const FATHER_OCCUPATIONS: Record<string, string> = {
  '1': 'Divorced',
  '2': 'Not Supporting',
  '3': 'Departed',
  '4': 'Left',
  '5': 'Not Working',
  '6': 'Expired',
};

const MOTHER_OCCUPATIONS: Record<string, string> = {
  '1': 'Coolie',
  '2': 'Daily wages',
  '3': 'Home maker',
  '4': 'Not working',
  '5': 'Tailor',
  '6': 'Expired',
  '7': 'Other',
  '8': 'Anganwadi helper',
  '9': 'Vegetable seller',
  '11': 'Petty shop',
};

const COLLEGE_TYPES: Record<string, string> = {
  '1': 'Government',
  '2': 'Aided',
  '3': 'Private',
};

export default function RenewalPayanaReviewSection({ navigation }: any) {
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
  const family = (formData as any)?.family || {};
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
      const payload = preparePayload('renewalPayana', formData);
      const response = await submitApplication('renewalPayana', payload);

      if (response.success) {
        setSubmissionSuccess(true, response.data?.payanaId || response.data?.RenewalId);
        markStepComplete(7);
        Alert.alert(
          'Renewal Submitted!',
          'Your Vidya Poshak Payana Renewal application has been submitted successfully.',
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
      console.error('[RenewalPayanaReviewSection] Submit error:', err);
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
      step={7}
      totalSteps={7}
      onBack={navigation.goBack}
      showNext={false}
    >
      <FormSectionHeader
        icon="checkmark-circle"
        title="Review Your Details"
        subtitle="Please verify all information before final submission"
      />

      {/* 1. Student Details */}
      <FormCard>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>Student Details</Text>
          <TouchableOpacity onPress={() => navigation.navigate('personal')}>
            <Text style={styles.editBtn}>Edit</Text>
          </TouchableOpacity>
        </View>
        <ReviewRow label="Email" value={personal.emailId} />
        <ReviewRow
          label="District"
          value={personal.district === '11' ? `Other: ${personal.otherDistrict}` : DISTRICT_NAMES[String(personal.district)] || personal.district}
        />
        <ReviewRow label="Taluk" value={personal.taluk} />
        <ReviewRow label="Payana ID" value={personal.payanaId} />
        <ReviewRow label="Name of Student" value={personal.studentName} />
        <ReviewRow label="Date of Birth" value={personal.dateOfBirth} />
        <ReviewRow label="Residential Address" value={personal.residentialAddress} />
        <ReviewRow label="Current Address" value={personal.currentAddress} />
        <ReviewRow label="Primary (WhatsApp) Number" value={personal.primaryNumber} />
        <ReviewRow label="Alternate Number" value={personal.alternateNumber} />
        <ReviewRow label="Place" value={PLACE_NAMES[String(personal.place)] || personal.place} />
        <ReviewRow label="Caste" value={CASTE_NAMES[String(personal.caste)] || personal.caste} />
      </FormCard>

      {/* 2. Family & Education */}
      <FormCard>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>Family & College Details</Text>
          <TouchableOpacity onPress={() => navigation.navigate('family')}>
            <Text style={styles.editBtn}>Edit</Text>
          </TouchableOpacity>
        </View>
        <ReviewRow label="Father Occupation" value={FATHER_OCCUPATIONS[String(family.fatherOccupation)] || family.fatherOccupation} />
        <ReviewRow
          label="Mother Occupation"
          value={family.motherOccupation === '7' ? `Other: ${family.otherOccupation}` : MOTHER_OCCUPATIONS[String(family.motherOccupation)] || family.motherOccupation}
        />
        <ReviewRow label="Family Annual Income" value={family.familyIncome ? `₹${family.familyIncome}` : ''} />
        <ReviewRow label="Parents Bank Balance" value={family.bankBalance ? `₹${family.bankBalance}` : '₹0'} />
        <ReviewRow label="College / School Name" value={family.collegeName} />
        <ReviewRow label="College Type" value={COLLEGE_TYPES[String(family.collegeType)] || family.collegeType} />
        <ReviewRow label="College Contact Number" value={family.collegeContact} />
      </FormCard>

      {/* 3. Academic Details */}
      <FormCard>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>Academic Details</Text>
          <TouchableOpacity onPress={() => navigation.navigate('academic')}>
            <Text style={styles.editBtn}>Edit</Text>
          </TouchableOpacity>
        </View>
        <ReviewRow label="Course Studying / Applying" value={academic.courseS} />
        <ReviewRow label="Course Stream" value={academic.courseStream} />
        <ReviewRow label="Annual College Fees" value={academic.annualFees ? `₹${academic.annualFees}` : ''} />
        <ReviewRow label="Total Educational Expenses" value={academic.totalExpenses ? `₹${academic.totalExpenses}` : ''} />
        <ReviewRow label="Last Year Scholarship Amount" value={academic.scholarshipAmount ? `₹${academic.scholarshipAmount}` : ''} />
        <ReviewRow label="Donor Name" value={academic.donorName} />
        <ReviewRow label="Letters Written to Donor" value={academic.lettersWritten != null ? String(academic.lettersWritten) : ''} />
        <ReviewRow label="Secured Percentage" value={academic.percentage != null ? `${academic.percentage}%` : ''} />
        <ReviewRow label="Achievements" value={academic.achievement} />
        <ReviewRow label="CET / NEET Rank" value={academic.cetNeetRank != null ? String(academic.cetNeetRank) : ''} />
      </FormCard>

      {/* 4. Bridge Camp Details */}
      <FormCard>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>Bridge Camp Details</Text>
          <TouchableOpacity onPress={() => navigation.navigate('camp')}>
            <Text style={styles.editBtn}>Edit</Text>
          </TouchableOpacity>
        </View>
        <ReviewRow label="Invited to Camp" value={camp.invitedToCamp} />
        <ReviewRow label="Attended Camp" value={camp.attendedCamp} />
        {camp.attendedCamp === 'Yes' && (
          <>
            <ReviewRow label="Camps Attended" value={String(camp.campCount || '')} />
            <ReviewRow label="Camp Place" value={camp.campPlace} />
          </>
        )}
        <ReviewRow label="VDSS Attended" value={camp.vdssAttended} />
        {camp.vdssAttended === 'Yes' && (
          <ReviewRow label="VDSS Topics" value={camp.vdss_Topics} />
        )}
      </FormCard>

      {/* 5. Bank Details */}
      <FormCard>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>Bank Details</Text>
          <TouchableOpacity onPress={() => navigation.navigate('bank')}>
            <Text style={styles.editBtn}>Edit</Text>
          </TouchableOpacity>
        </View>
        <ReviewRow label="Account Holder Name" value={bank.accountHolder} />
        <ReviewRow label="Bank Account Number" value={bank.accountNumber} />
        <ReviewRow label="IFSC Code" value={bank.ifsc} />
        <ReviewRow label="Bank Name" value={bank.bankName} />
        <ReviewRow label="Branch Name" value={bank.branch} />
      </FormCard>

      {/* 6. Uploaded Documents */}
      <FormCard>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>Uploaded Documents ({docCount})</Text>
          <TouchableOpacity onPress={() => navigation.navigate('documents')}>
            <Text style={styles.editBtn}>Edit</Text>
          </TouchableOpacity>
        </View>
        <ReviewDocRow label="Latest Marksheet / Result" doc={documents.marksheetFile} />
        <ReviewDocRow label="Fees Receipt" doc={documents.feesReceiptFile} />
        <ReviewDocRow label="Bank Passbook 1st Page" doc={documents.passbookFile} />
        <ReviewDocRow label="Student Selfie / Photo" doc={documents.selfieFile} />
        <ReviewDocRow label="Student Aadhaar Card" doc={documents.aadhaarFile} />
        <ReviewDocRow label="Thanking Letter for Donor" doc={documents.thankingLetterFile} />
        <ReviewDocRow label="CET / NEET Rank Sheet" doc={documents.cetNeetRankSheetFile} />
      </FormCard>

      {/* Terms & Conditions Acceptance */}
      <TouchableOpacity
        style={styles.checkboxContainer}
        onPress={() => setTermsAccepted(!termsAccepted)}
        activeOpacity={0.8}
      >
        <View style={[styles.checkbox, termsAccepted && styles.checkboxChecked]}>
          {termsAccepted && <Ionicons name="checkmark" size={16} color="#ffffff" />}
        </View>
        <Text style={styles.checkboxLabel}>
          I have read and agree to the Terms & Conditions.
        </Text>
      </TouchableOpacity>

      {/* Action Buttons */}
      <View style={styles.btnRow}>
        <TouchableOpacity
          style={styles.resetBtn}
          onPress={() => {
            Alert.alert(
              'Reset Form',
              'Are you sure you want to reset all fields? You will lose any unsaved information.',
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
          disabled={submissionState.isSubmitting}
        >
          <Text style={styles.resetBtnText}>Reset</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.submitBtn, submissionState.isSubmitting && styles.submitBtnDisabled]}
          onPress={onSubmit}
          disabled={submissionState.isSubmitting}
        >
          {submissionState.isSubmitting ? (
            <ActivityIndicator color="#ffffff" size="small" />
          ) : (
            <Text style={styles.submitBtnText}>Submit Renewal</Text>
          )}
        </TouchableOpacity>
      </View>
    </FormScreenLayout>
  );
}

function ReviewRow({ label, value }: { label: string; value?: string | number }) {
  if (!value && value !== 0) return null;
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{String(value)}</Text>
    </View>
  );
}

function ReviewDocRow({ label, doc }: { label: string; doc?: any }) {
  const isUploaded = Boolean(doc && (doc.file?.name || doc.file?.uri || doc.uri));
  return (
    <View style={styles.docRow}>
      <Ionicons
        name={isUploaded ? 'checkmark-circle' : 'close-circle'}
        size={18}
        color={isUploaded ? '#16a34a' : '#9ca3af'}
        style={{ marginRight: 8 }}
      />
      <Text style={styles.docLabel}>{label}</Text>
      <Text style={[styles.docStatus, isUploaded && styles.docUploaded]}>
        {isUploaded ? 'Attached' : 'Not attached'}
      </Text>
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
    borderBottomColor: '#f3f4f6',
  },
  cardTitle: {
    fontSize: typography.body,
    fontWeight: '700',
    color: '#1f2937',
  },
  editBtn: {
    fontSize: typography.caption,
    fontWeight: '600',
    color: colors.primary,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 5,
  },
  rowLabel: {
    fontSize: typography.caption,
    color: '#6b7280',
    flex: 1,
  },
  rowValue: {
    fontSize: typography.caption,
    fontWeight: '500',
    color: '#111827',
    flex: 1,
    textAlign: 'right',
  },
  docRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
  },
  docLabel: {
    fontSize: typography.caption,
    color: '#374151',
    flex: 1,
  },
  docStatus: {
    fontSize: typography.small,
    color: '#9ca3af',
  },
  docUploaded: {
    color: '#16a34a',
    fontWeight: '500',
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    marginTop: spacing.md,
    marginBottom: spacing.md,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: radius.xs,
    borderWidth: 2,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
    backgroundColor: '#ffffff',
  },
  checkboxChecked: {
    backgroundColor: colors.primary,
  },
  checkboxLabel: {
    flex: 1,
    fontSize: typography.body,
    fontWeight: '500',
    color: '#1f2937',
  },
  btnRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.sm,
    marginBottom: spacing.xl,
  },
  resetBtn: {
    flex: 1,
    minHeight: platform.button.md.minHeight,
    paddingHorizontal: platform.button.md.paddingHorizontal,
    paddingVertical: 0,
    borderRadius: platform.button.md.borderRadius,
    borderWidth: 1,
    borderColor: '#d1d5db',
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  resetBtnText: {
    fontSize: platform.button.md.fontSize,
    lineHeight: platform.button.md.lineHeight,
    fontWeight: platform.button.md.fontWeight,
    color: '#374151',
  },
  submitBtn: {
    flex: 2,
    minHeight: platform.button.md.minHeight,
    paddingHorizontal: platform.button.md.paddingHorizontal,
    paddingVertical: 0,
    borderRadius: platform.button.md.borderRadius,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitBtnDisabled: {
    opacity: 0.6,
    ...platform.button.disabledFlat,
  },
  submitBtnText: {
    fontSize: platform.button.md.fontSize,
    lineHeight: platform.button.md.lineHeight,
    fontWeight: platform.button.md.fontWeight,
    color: '#ffffff',
  },
}));
