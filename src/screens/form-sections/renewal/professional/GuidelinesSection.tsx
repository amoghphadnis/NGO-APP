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

export default function RenewalProfessionalGuidelinesSection({ navigation }: any) {
  const { markStepComplete, updateValidationState, completedSteps, validationState } =
    useFormEngineStore();
  const [accepted, setAccepted] = useState(() =>
    Boolean(
      completedSteps[0] || (validationState?.guidelines as { isValid?: boolean } | undefined)?.isValid
    )
  );

  const onNext = () => {
    updateValidationState('guidelines', { isValid: true, data: { accepted } });
    markStepComplete(0);
    navigation.navigate('personal');
  };

  return (
    <FormScreenLayout
      title="Renewal Guidelines"
      step={0}
      totalSteps={6}
      onBack={navigation.goBack}
      onNext={onNext}
      nextDisabled={!accepted}
      nextLabel="Accept"
    >
      {/* Title Card */}
      <View style={styles.titleCard}>
        <Text style={styles.mainTitle}>Vidya Poshak Renewal Form for Professional Students - 2026-27</Text>
        <Text style={styles.subTitle}>For Existing Vidya Poshak Professional Students</Text>
      </View>

      {/* Yellow Existing Students Banner */}
      <View style={styles.yellowNote}>
        <Ionicons name="alert-circle" size={20} color="#b45309" style={styles.noteIcon} />
        <View style={styles.noteContent}>
          <Text style={styles.yellowNoteTitle}>Note</Text>
          <Text style={styles.yellowNoteText}>
            This form has to be filled by only existing Vidya Poshak Students.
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
            Read all instructions carefully before filling out the application form.
          </Text>
        </View>
        <View style={styles.bulletItem}>
          <Text style={styles.bulletDot}>•</Text>
          <Text style={styles.bulletText}>
            Ensure the online application is filled with accurate and relevant information.
          </Text>
        </View>
        <View style={styles.bulletItem}>
          <Text style={styles.bulletDot}>•</Text>
          <Text style={styles.bulletText}>
            The contact number used in the application form must remain active as it will be used for communication regarding Vidya Poshak financial assistance.
          </Text>
        </View>
      </FormCard>

      {/* Documents Required */}
      <FormSectionHeader
        icon="document-text"
        title="Documents Required"
        subtitle="Keep the following documents ready before proceeding:"
      />
      <FormCard>
        {[
          "1. Student's latest marks sheet *",
          "2. Student's bank passbook first page (Showing name, account number, and IFSC code) *",
          "3. Student's recent selfie/photo *",
          '4. Students photo in front of college *',
          '5. Fees Receipt *',
          '6. Thanking Letter to the Volunteer *',
          '7. Thanking Letter to the Donor *',
          '8. Thanking Video for the Donor (30 seconds to 1 minute selfie video)',
        ].map((item, idx) => (
          <View key={idx} style={styles.docItem}>
            <Ionicons name="document-attach-outline" size={16} color={colors.primary} style={{ marginRight: 8, marginTop: 2 }} />
            <Text style={styles.docItemText}>{item}</Text>
          </View>
        ))}
      </FormCard>

      {/* Blue Note */}
      <View style={styles.blueNote}>
        <Ionicons name="help-circle" size={20} color="#0369a1" style={styles.noteIcon} />
        <Text style={styles.blueNoteText}>
          For more renewal queries, please contact your assigned visit leader.
        </Text>
      </View>

      {/* Acknowledgement Checkbox */}
      <FormCard>
        <TouchableOpacity
          style={styles.checkboxRow}
          onPress={() => setAccepted(!accepted)}
          activeOpacity={0.7}
        >
          <Ionicons
            name={accepted ? 'checkbox' : 'square-outline'}
            size={24}
            color={accepted ? colors.primary : colors.textSecondary}
            style={styles.checkboxIcon}
          />
          <Text style={styles.checkboxLabel}>
            I have read and understood all the renewal instructions and have the required documents ready.
          </Text>
        </TouchableOpacity>
      </FormCard>
    </FormScreenLayout>
  );
}

const styles = StyleSheet.create(
  withInterFontStyles({
  titleCard: {
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
    alignItems: 'center',
  },
  mainTitle: {
    color: '#ffffff',
    fontSize: typography.h2,
    fontWeight: '700',
    textAlign: 'center',
  },
  subTitle: {
    color: '#e0e7ff',
    fontSize: typography.caption,
    marginTop: 4,
    textAlign: 'center',
  },
  yellowNote: {
    backgroundColor: '#fef3c7',
    borderColor: '#f59e0b',
    borderWidth: 1,
    borderRadius: radius.md,
    padding: spacing.md,
    flexDirection: 'row',
    marginBottom: spacing.md,
  },
  noteIcon: {
    marginRight: spacing.sm,
    marginTop: 2,
  },
  noteContent: {
    flex: 1,
  },
  yellowNoteTitle: {
    color: '#92400e',
    fontWeight: '700',
    fontSize: typography.body,
    marginBottom: 2,
  },
  yellowNoteText: {
    color: '#78350f',
    fontSize: typography.caption,
    lineHeight: 18,
  },
  bulletItem: {
    flexDirection: 'row',
    marginBottom: spacing.sm,
  },
  bulletDot: {
    color: colors.primary,
    fontSize: typography.h3,
    marginRight: 8,
    fontWeight: 'bold',
  },
  bulletText: {
    flex: 1,
    color: colors.textPrimary,
    fontSize: typography.body,
    lineHeight: 20,
  },
  docItem: {
    flexDirection: 'row',
    marginBottom: spacing.xs,
    paddingVertical: 2,
  },
  docItemText: {
    flex: 1,
    color: colors.textPrimary,
    fontSize: typography.caption,
    lineHeight: 19,
  },
  blueNote: {
    backgroundColor: '#e0f2fe',
    borderColor: '#38bdf8',
    borderWidth: 1,
    borderRadius: radius.md,
    padding: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  blueNoteText: {
    flex: 1,
    color: '#0369a1',
    fontSize: typography.caption,
    lineHeight: 18,
    fontWeight: '500',
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.xs,
  },
  checkboxIcon: {
    marginRight: spacing.sm,
  },
  checkboxLabel: {
    flex: 1,
    color: colors.textPrimary,
    fontSize: typography.caption,
    lineHeight: 19,
  },
}));
