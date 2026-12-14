import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import FormCard from '@/components/common/FormCard';
import FormSectionHeader from '@/components/common/FormSectionHeader';
import FormScreenLayout from '@/components/layout/FormScreenLayout';
import { useFormEngineStore } from '@/store/useFormEngineStore';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import { radius } from '@/theme/radius';
import { withInterFontStyles } from '@/theme/interFont';

export default function RenewalPayanaGuidelinesSection({ navigation }: any) {
  const { markStepComplete, updateValidationState, completedSteps, validationState } =
    useFormEngineStore();
  const [accepted, setAccepted] = useState(() =>
    Boolean(
      completedSteps[0] || (validationState?.guidelines as { isValid?: boolean } | undefined)?.isValid
    )
  );

  const onNext = () => {
    updateValidationState('guidelines', { isValid: true, data: { guidelinesAccepted: accepted } });
    markStepComplete(0);
    navigation.navigate('personal');
  };

  return (
    <FormScreenLayout
      title="Renewal Guidelines"
      step={0}
      totalSteps={7}
      onBack={navigation.goBack}
      onNext={onNext}
      nextDisabled={!accepted}
      nextLabel="Accept"
    >
      {/* Title Card */}
      <View style={styles.titleCard}>
        <Text style={styles.mainTitle}>Payana Renewal Form - 2026-27</Text>
        <Text style={styles.subTitle}>Vidya Poshak Financial Assistance Portal</Text>
      </View>

      {/* Yellow Existing Students Banner */}
      <View style={styles.yellowNote}>
        <Ionicons name="alert-circle" size={20} color="#b45309" style={styles.noteIcon} />
        <View style={styles.noteContent}>
          <Text style={styles.yellowNoteTitle}>Note</Text>
          <Text style={styles.yellowNoteText}>
            This form has to be filled by only Payana Students.
          </Text>
        </View>
      </View>

      {/* Guidelines Section */}
      <FormSectionHeader
        icon="information-circle"
        title="Guidelines"
        subtitle="Please read carefully before proceeding"
      />
      <FormCard>
        <View style={styles.bulletItem}>
          <Text style={styles.bulletDot}>•</Text>
          <Text style={styles.bulletText}>
            Read all instructions carefully before filling the application.
          </Text>
        </View>
        <View style={styles.bulletItem}>
          <Text style={styles.bulletDot}>•</Text>
          <Text style={styles.bulletText}>
            Fill the online application with all relevant information.
          </Text>
        </View>
        <View style={styles.bulletItem}>
          <Text style={styles.bulletDot}>•</Text>
          <Text style={styles.bulletText}>
            Please keep the contact number mentioned in the application form for Payana financial assistance. Take clear photo of all the documents before filling the application.
          </Text>
        </View>
      </FormCard>

      {/* Documents Required */}
      <FormSectionHeader
        icon="document-text"
        title="Documents Required"
        subtitle="Keep the following documents & information ready before filling the form:"
      />
      <FormCard>
        {[
          '1. Latest Marksheet copy (If Available) *',
          '2. Student Bank Pass Book (1st Page) *',
          "3. Applicant's recent Selfie / Photo *",
          "4. Student's Aadhaar Card photo *",
          '5. College Fees Receipt *',
          '6. Thanking Letter for Donor *',
          '7. CET Rank / NEET Rank Sheet (If applicable)',
        ].map((item, idx) => (
          <View key={idx} style={styles.docItem}>
            <Ionicons
              name="document-attach-outline"
              size={16}
              color={colors.primary}
              style={{ marginRight: 8, marginTop: 2 }}
            />
            <Text style={styles.docItemText}>{item}</Text>
          </View>
        ))}
      </FormCard>

      {/* Agreement Checkbox */}
      <TouchableOpacity
        style={styles.checkboxContainer}
        onPress={() => setAccepted(!accepted)}
        activeOpacity={0.8}
      >
        <View style={[styles.checkbox, accepted && styles.checkboxChecked]}>
          {accepted && <Ionicons name="checkmark" size={16} color="#ffffff" />}
        </View>
        <Text style={styles.checkboxLabel}>
          I have read and agree to the Terms & Conditions.
        </Text>
      </TouchableOpacity>
    </FormScreenLayout>
  );
}

const styles = StyleSheet.create(
  withInterFontStyles({
  titleCard: {
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    padding: spacing.lg,
    marginBottom: spacing.md,
    alignItems: 'center',
  },
  mainTitle: {
    fontSize: typography.h2,
    fontWeight: '700',
    color: '#ffffff',
    textAlign: 'center',
    marginBottom: 4,
  },
  subTitle: {
    fontSize: typography.caption,
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
  },
  yellowNote: {
    backgroundColor: '#fef3c7',
    borderColor: '#fde68a',
    borderWidth: 1,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  noteIcon: {
    marginRight: 8,
    marginTop: 2,
  },
  noteContent: {
    flex: 1,
  },
  yellowNoteTitle: {
    fontSize: typography.caption,
    fontWeight: '700',
    color: '#92400e',
    marginBottom: 2,
  },
  yellowNoteText: {
    fontSize: typography.caption,
    color: '#78350f',
    lineHeight: 18,
  },
  bulletItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  bulletDot: {
    fontSize: typography.body,
    color: colors.primary,
    marginRight: 8,
    marginTop: 1,
    fontWeight: 'bold',
  },
  bulletText: {
    flex: 1,
    fontSize: typography.caption,
    color: '#374151',
    lineHeight: 18,
  },
  docItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  docItemText: {
    flex: 1,
    fontSize: typography.caption,
    color: '#374151',
    lineHeight: 18,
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
    marginBottom: spacing.lg,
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
}));
