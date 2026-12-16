import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { getPayanaDropdowns } from '@/api/forms/payanaApi';
import { NormalizedDropdownOption } from '@/api/transformers/normalizeDropdowns';
import FormCard from '@/components/common/FormCard';
import FormSectionHeader from '@/components/common/FormSectionHeader';
import FormScreenLayout from '@/components/layout/FormScreenLayout';
import { preparePayload, submitApplication } from '@/submission';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import { radius } from '@/theme/radius';
import { confirmNoDuplicate, getContactNumber } from '@/utils/duplicateCheck';
import { useFormEngineStore } from '@/store/useFormEngineStore';
import { withInterFontStyles } from '@/theme/interFont';

const labelFor = (options: NormalizedDropdownOption[] | undefined, value: number | undefined | null): string => {
  if (value === undefined || value === null || value === 0) return 'N/A';
  const found = options?.find((o) => Number(o.value) === Number(value));
  return found ? found.label : `ID ${value}`;
};

export default function PayanaReviewSection({ navigation }: any) {
  const {
    formData,
    markStepComplete,
    updateValidationState,
    submissionState,
    setSubmissionLoading,
    setSubmissionSuccess,
    setSubmissionError,
  } = useFormEngineStore();

  const [declarationAccepted, setDeclarationAccepted] = useState(false);
  const submitLock = useRef(false);

  const [dropdowns, setDropdowns] = useState<{
    castes: NormalizedDropdownOption[];
    places: NormalizedDropdownOption[];
    districts: NormalizedDropdownOption[];
    collegeTypes: NormalizedDropdownOption[];
    fatherOccupations: NormalizedDropdownOption[];
    motherOccupations: NormalizedDropdownOption[];
  }>({
    castes: [],
    places: [],
    districts: [],
    collegeTypes: [],
    fatherOccupations: [],
    motherOccupations: [],
  });

  useEffect(() => {
    let mounted = true;
    async function loadDropdowns() {
      const response = await getPayanaDropdowns();
      if (mounted && response.success && response.data) {
        setDropdowns({
          castes: response.data.castes ?? [],
          places: response.data.areaTypes ?? response.data.places ?? [],
          districts: response.data.districts ?? [],
          collegeTypes: response.data.collegeTypes ?? [],
          fatherOccupations: response.data.fatherOcc ?? [],
          motherOccupations: response.data.motherOcc ?? [],
        });
      }
    }
    loadDropdowns();
    return () => {
      mounted = false;
    };
  }, []);

  const personal = (formData as any)?.personal || {};
  const family = (formData as any)?.family || {};
  const academic = (formData as any)?.academic || {};
  const bank = (formData as any)?.bank || {};
  const documents = (formData as any)?.documents || {};

  const canSubmit = declarationAccepted;

  const onSubmit = async () => {
    if (submitLock.current) return;
    submitLock.current = true;

    updateValidationState('review', { isValid: true, data: { declarationAccepted } });
    setSubmissionLoading(true);

    try {
      const proceed = await confirmNoDuplicate(
        'payana',
        getContactNumber('payana', formData) || personal.contactNumber
      );
      if (!proceed) {
        setSubmissionLoading(false);
        submitLock.current = false;
        return;
      }

      const payload = preparePayload('payana', {
        ...formData,
        agreement: { isAgreed: declarationAccepted },
      });
      const response = await submitApplication('payana', payload);

      if (!response.success) {
        throw new Error(response.error || response.message);
      }

      setSubmissionSuccess(true, response.data?.applicationId || undefined);
      markStepComplete(6);
      navigation.navigate('success');
    } catch (error: any) {
      setSubmissionLoading(false);
      setSubmissionError(error?.message || 'Failed to submit application. Please try again.');
      submitLock.current = false;
    }
  };

  const renderField = (label: string, value: string | number | undefined | null) => (
    <View style={styles.fieldRow}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <Text style={styles.fieldValue}>{value !== undefined && value !== null && value !== '' ? String(value) : '—'}</Text>
    </View>
  );

  return (
    <FormScreenLayout
      title="Review Application"
      step={6}
      totalSteps={7}
      onBack={navigation.goBack}
      onNext={onSubmit}
      nextDisabled={!canSubmit || submissionState.isSubmitting}
      nextLabel={submissionState.isSubmitting ? 'Submitting...' : 'Submit Application'}
    >
      <FormSectionHeader
        icon="checkmark-circle"
        title="Review Your Application"
        subtitle="Please verify all details before submitting"
      />

      {/* Student Details Summary */}
      <FormCard>
        <Text style={styles.cardHeaderTitle}>Student Details</Text>
        {renderField('Student Name', personal.studentName)}
        {renderField('Date of Birth', personal.dateOfBirth)}
        {renderField('Primary WhatsApp Number', personal.contactNumber)}
        {renderField('Alternate Number', personal.alternateNumber)}
        {renderField('Email', personal.email)}
        {renderField('Place', labelFor(dropdowns.places, personal.placeID))}
        {renderField('Residential Address', personal.residentialAddress)}
        {renderField('Current Address', personal.currentAddress)}
        {renderField('District', labelFor(dropdowns.districts, personal.districtID))}
        {renderField('Taluka', personal.taluka)}
        {renderField('Pin Code', personal.pincode)}
      </FormCard>

      {/* Family & Category Details Summary */}
      <FormCard>
        <Text style={styles.cardHeaderTitle}>Family & Category Details</Text>
        {renderField('Father Name', family.fatherName)}
        {renderField('Mother Name', family.motherName)}
        {renderField('Father Occupation', labelFor(dropdowns.fatherOccupations, family.fatherOccupationID))}
        {renderField('Mother Occupation', labelFor(dropdowns.motherOccupations, family.motherOccupationID))}
        {renderField('Family Annual Income', family.familyIncome ? `₹${family.familyIncome}` : '—')}
        {renderField("Parents' Bank Balance", family.parentBank ? `₹${family.parentBank}` : '—')}
        {renderField('Total No of Family Members', family.familyMembers)}
        {renderField('Caste Category', labelFor(dropdowns.castes, family.casteCategoryID))}
      </FormCard>

      {/* Education & Academic Details Summary */}
      <FormCard>
        <Text style={styles.cardHeaderTitle}>Education & Academic Details</Text>
        {renderField('College Name / School Name', academic.collegeName)}
        {renderField('College / School Type', labelFor(dropdowns.collegeTypes, academic.collegeTypeID))}
        {renderField('College / School Contact Number', academic.collegeCNumber)}
        {renderField('Course Studying / Applying', academic.courseSA)}
        {renderField('Course Stream', academic.courseStream)}
        {renderField('Annual College / School Fees', academic.annualFees ? `₹${academic.annualFees}` : '—')}
        {renderField('Total Educational Expenses', academic.totalExpenses ? `₹${academic.totalExpenses}` : '—')}
        {renderField('Reference', academic.reference)}
        {renderField('Achievement (2025-2026)', academic.studentAchievements)}
        {renderField('Secured Percentage (2025-2026)', academic.securedPercentage ? `${academic.securedPercentage}%` : '—')}
      </FormCard>

      {/* Bank Details Summary */}
      <FormCard>
        <Text style={styles.cardHeaderTitle}>Student Bank Details</Text>
        {renderField('Account Holder Name', bank.accountHolderName)}
        {renderField('Bank Account Number', bank.bankAccountNo)}
        {renderField('IFSC Code', bank.ifscCode)}
        {renderField('Bank Name', bank.bankName)}
        {renderField('Bank Branch Name', bank.branchName)}
      </FormCard>

      {/* Documents Summary */}
      <FormCard>
        <Text style={styles.cardHeaderTitle}>Uploaded Documents</Text>
        {renderField('Latest Mark sheet / semester result', documents.latestMarksCard ? 'Uploaded' : 'Pending')}
        {renderField('Student Bank Passbook First page', documents.studentPassbookFP ? 'Uploaded' : 'Pending')}
        {renderField('Student photo / selfie photo', documents.studentPhoto ? 'Uploaded' : 'Pending')}
        {renderField('Family Photo in front of house', documents.dwellingUnit ? 'Uploaded' : 'Pending')}
        {renderField("Student's Aadhar card photo", documents.aadhaarCard ? 'Uploaded' : 'Pending')}
        {renderField('Google Maps Location Link', documents.houseVisitLink)}
      </FormCard>

      {/* Terms & Conditions Agreement */}
      <FormCard>
        <TouchableOpacity
          style={styles.declarationContainer}
          onPress={() => setDeclarationAccepted(!declarationAccepted)}
          activeOpacity={0.7}
        >
          <View style={[styles.checkbox, declarationAccepted && styles.checkboxChecked]}>
            {declarationAccepted && <Ionicons name="checkmark" size={16} color={colors.card} />}
          </View>
          <Text style={styles.declarationText}>
            I have read and agree to the Terms & Conditions.
            <Text style={styles.required}> *</Text>
          </Text>
        </TouchableOpacity>
      </FormCard>
    </FormScreenLayout>
  );
}

const styles = StyleSheet.create(
  withInterFontStyles({
  cardHeaderTitle: {
    fontSize: typography.h3,
    fontWeight: '700',
    color: colors.primary,
    marginBottom: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingBottom: spacing.xs,
  },
  fieldRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 5,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#f1f5f9',
  },
  fieldLabel: {
    fontSize: typography.caption,
    color: colors.textSecondary,
    flex: 1,
    marginRight: spacing.sm,
  },
  fieldValue: {
    fontSize: typography.caption,
    fontWeight: '600',
    color: colors.textPrimary,
    flex: 1,
    textAlign: 'right',
  },
  declarationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  checkbox: {
    width: 20,
    height: 20,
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
  declarationText: {
    fontSize: typography.body,
    color: colors.textPrimary,
    flex: 1,
  },
  required: {
    color: colors.error,
  },
}));
