import { Ionicons } from '@expo/vector-icons';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import ApplicationTitleBanner from '@/components/common/ApplicationTitleBanner';
import FormCard from '@/components/common/FormCard';
import FormSectionHeader from '@/components/common/FormSectionHeader';
import FormScreenLayout from '@/components/layout/FormScreenLayout';
import { colors } from '@/theme/colors';
import { platform } from '@/theme/platform';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import { radius } from '@/theme/radius';
import { payanaGuidelinesSchema, PayanaGuidelinesFormValues } from '@/validation/payanaSchemas';
import { useFormEngineStore } from '@/store/useFormEngineStore';
import { withInterFontStyles } from '@/theme/interFont';

export default function PayanaGuidelinesSection({ navigation }: any) {
  const { markStepComplete, updateValidationState, completedSteps, validationState } =
    useFormEngineStore();
  const initialAccepted = Boolean(
    completedSteps[0] || (validationState?.guidelines as { isValid?: boolean } | undefined)?.isValid
  );

  const { control, handleSubmit, formState, watch } = useForm<PayanaGuidelinesFormValues>({
    defaultValues: {
      guidelinesAccepted: initialAccepted,
    },
    resolver: zodResolver(payanaGuidelinesSchema),
    mode: 'onChange',
  });

  const onSubmit = (data: PayanaGuidelinesFormValues) => {
    updateValidationState('guidelines', { isValid: true, data });
    markStepComplete(0);
    navigation.navigate('personal');
  };

  const isNextDisabled = !watch('guidelinesAccepted');

  const checklistItems = [
    { id: '1', title: 'Latest Marks sheet copy (If Available)' },
    { id: '2', title: 'Student Bank Pass Book (1st page)' },
    { id: '3', title: "Applicant's recent Selfie/photo" },
    { id: '4', title: "Student's Aadhar card photo" },
  ];

  return (
    <FormScreenLayout
      title="Application Guidelines"
      step={0}
      totalSteps={7}
      onBack={navigation.goBack}
      onNext={handleSubmit(onSubmit)}
      nextDisabled={isNextDisabled}
      nextLabel="Accept"
    >
      <ApplicationTitleBanner />

      {/* Top Notice Box */}
      <View style={styles.topNoticeBanner}>
        <Ionicons name="information-circle-outline" size={20} color="#0284c7" style={{ marginRight: 8, marginTop: 2 }} />
        <View style={{ flex: 1 }}>
          <Text style={styles.noticeHeading}>Note</Text>
          <Text style={styles.topNoticeText}>• Read all instructions carefully before filling the application</Text>
          <Text style={styles.topNoticeText}>• Fill the online application with all relevant information</Text>
          <Text style={styles.topNoticeText}>• Please keep the contact number entered in this application form for the Payana financial assistance. Take clear photo of all the documents before filling the application.</Text>
        </View>
      </View>

      {/* Instructions / Document Checklist */}
      <FormSectionHeader
        icon="document-text"
        title="Instructions"
        subtitle="Keep the following documents & information ready before filling the form:"
      />

      <FormCard>
        {checklistItems.map((item) => (
          <View key={item.id} style={styles.documentItem}>
            <Text style={styles.bulletNumber}>{item.id}.</Text>
            <Text style={styles.documentTitle}>{item.title}</Text>
          </View>
        ))}
      </FormCard>

      {/* Terms Acceptance */}
      <FormSectionHeader
        icon="shield-checkmark"
        title="Terms & Conditions"
        subtitle="Accept the terms to proceed"
      />

      <FormCard>
        <Controller
          control={control}
          name="guidelinesAccepted"
          render={({ field: { onChange, value } }) => (
            <TouchableOpacity
              style={styles.checkboxContainer}
              onPress={() => onChange(!value)}
              activeOpacity={0.7}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: value }}
              accessibilityLabel="I have read and agree to the Terms & Conditions"
            >
              <View style={[styles.checkbox, value && styles.checkboxChecked]}>
                {value && <Ionicons name="checkmark" size={16} color={colors.card} />}
              </View>
              <Text style={styles.checkboxLabel}>
                I have read and agree to the Terms & Conditions.
                <Text style={styles.required}> *</Text>
              </Text>
            </TouchableOpacity>
          )}
        />
        {formState.errors.guidelinesAccepted && (
          <Text style={styles.errorText}>
            {formState.errors.guidelinesAccepted.message}
          </Text>
        )}
      </FormCard>
    </FormScreenLayout>
  );
}

const styles = StyleSheet.create(
  withInterFontStyles({
  topNoticeBanner: {
    flexDirection: 'row',
    backgroundColor: '#f0f9ff',
    borderWidth: 1,
    borderColor: '#bae6fd',
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  noticeHeading: {
    fontSize: typography.body,
    fontWeight: '700',
    color: '#0369a1',
    marginBottom: spacing.xs,
  },
  topNoticeText: {
    fontSize: typography.caption,
    color: '#0c4a6e',
    lineHeight: 18,
    marginBottom: 4,
  },
  documentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.xs,
  },
  bulletNumber: {
    width: 24,
    fontSize: typography.body,
    fontWeight: '700',
    color: colors.primary,
  },
  documentTitle: {
    fontSize: typography.body,
    color: colors.textPrimary,
    flex: 1,
  },
  checkboxContainer: {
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
  checkboxLabel: {
    fontSize: typography.body,
    color: colors.textPrimary,
    flex: 1,
  },
  required: {
    color: colors.error,
  },
  errorText: {
    fontSize: typography.small,
    color: colors.error,
    marginTop: spacing.xs,
    marginLeft: 28,
  },
}));
