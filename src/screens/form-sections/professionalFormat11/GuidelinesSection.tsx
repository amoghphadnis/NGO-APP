import { Ionicons } from '@expo/vector-icons';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import ApplicationTitleBanner from '@/components/common/ApplicationTitleBanner';
import FormCard from '@/components/common/FormCard';
import FormSectionHeader from '@/components/common/FormSectionHeader';
import FormScreenLayout from '@/components/layout/FormScreenLayout';
import { colors } from '@/theme/colors';
import { platform } from '@/theme/platform';
import { spacing } from '@/theme/spacing';
import { getFormLastDate } from '@/utils/applicationDeadline';
import { professionalFormat11GuidelinesSchema } from '@/forms/professionalFormat11/validation';
import { useFormEngineStore } from '@/store/useFormEngineStore';

interface GuidelinesFormData {
  guidelinesAccepted: boolean;
}

export default function ProfessionalFormat11GuidelinesSection({ navigation }: any) {
  const { markStepComplete, updateValidationState } = useFormEngineStore();
  const [lastDate, setLastDate] = useState<string>('31 Jul 2026');

  useEffect(() => {
    let mounted = true;
    getFormLastDate('Professional').then((date) => {
      if (mounted && date) setLastDate(date);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const { control, handleSubmit, formState } = useForm<GuidelinesFormData>({
    defaultValues: {
      guidelinesAccepted: false,
    },
    resolver: zodResolver(professionalFormat11GuidelinesSchema),
    mode: 'onChange',
  });

  const onSubmit = (data: GuidelinesFormData) => {
    updateValidationState('guidelines', { isValid: true, data });
    markStepComplete(0);
    navigation.navigate('personal');
  };

  const isNextDisabled = !formState.isValid;

  const checklistItems = [
    { num: '1.', title: 'PUC-II Year Marks Card *' },
    { num: '2.', title: 'Income Certificate *' },
    { num: '3.', title: 'Ration Card (Both Sides) *' },
    { num: '4.', title: 'Latest Electricity Bill *' },
    { num: '5.', title: 'College ID Card (If Available)' },
    { num: '6.', title: 'Admission Proof / Admission Form *' },
    { num: '7.', title: 'College Fee Receipt(s) *' },
    { num: '8.', title: 'Expenditure Certificate from College *' },
    { num: '9.', title: 'Recent Passport Size Student Photograph *' },
    { num: '10.', title: 'Student Photograph in Front of College *' },
    { num: '11.', title: 'Dwelling Unit / Family Photograph in Front of House *' },
    { num: '12.', title: 'CET / NEET Rank Sheet (If Applicable) *' },
    { num: '13.', title: "Student's Bank Passbook (First Page) *" },
    { num: '14.', title: 'Aadhaar Card (Both Sides) *" ' },
    {
      num: '15.',
      title: 'Handwritten Self Declaration Letter *',
      bullets: [
        'I have no other financial support.',
        'I will use the financial assistance only for my educational expenses.',
        'If I discontinue my course, I will immediately inform Vidya Poshak and return the financial assistance received (if applicable).',
      ],
    },
  ];

  return (
    <FormScreenLayout
      title="Format 1.1 Guidelines"
      step={0}
      totalSteps={7}
      onBack={navigation.goBack}
      onNext={handleSubmit(onSubmit)}
      nextDisabled={isNextDisabled}
      nextLabel="Accept & Continue"
    >
      <ApplicationTitleBanner />

      {/* Website Note Banner */}
      <View style={styles.topNoticeBanner}>
        <Ionicons name="information-circle-outline" size={20} color="#0284c7" style={{ marginRight: 8, marginTop: 2 }} />
        <View style={{ flex: 1 }}>
          <Text style={styles.noticeHeading}>Note</Text>
          <Text style={styles.topNoticeText}>• Read all the instructions carefully before filling out the form</Text>
          <Text style={styles.topNoticeText}>• Fill out the entire form with accurate and relevant information</Text>
          <Text style={styles.topNoticeText}>• Please use the same contact number that was provided in the Vidya Poshak Financial Assistance Application.</Text>
        </View>
      </View>

      {/* Instructions / Document Checklist */}
      <FormSectionHeader
        icon="document-text"
        title="Instructions"
        subtitle="Keep the following documents and information ready before filling out the form:"
      />

      <FormCard>
        {checklistItems.map((item, index) => (
          <View key={index} style={styles.documentItem}>
            <Text style={styles.bulletNumber}>{item.num}</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.documentTitle}>{item.title}</Text>
              {item.bullets && (
                <View style={styles.subBulletContainer}>
                  {item.bullets.map((b, bi) => (
                    <Text key={bi} style={styles.subBulletText}>
                      • {b}
                    </Text>
                  ))}
                </View>
              )}
            </View>
          </View>
        ))}
      </FormCard>

      {/* Helpline Contact & Last Date Notice */}
      <View style={styles.deadlineContainer}>
        <View style={styles.deadlineCard}>
          <Ionicons name="calendar-outline" size={20} color="#b45309" style={{ marginRight: 8 }} />
          <Text style={styles.deadlineText}>
            Last date to apply: <Text style={styles.deadlineNumber}>{lastDate}</Text>
          </Text>
        </View>
        <View style={styles.contactCard}>
          <Ionicons name="call-outline" size={20} color={colors.primary} style={{ marginRight: 8 }} />
          <Text style={styles.contactText}>
            If any queries, contact: <Text style={styles.contactNumber}>0836-2747357</Text>
          </Text>
        </View>
      </View>

      {/* Agreement Checkbox */}
      <FormCard>
        <Controller
          control={control}
          name="guidelinesAccepted"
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
                I have read and understood all the guidelines and have the required documents ready.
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

const styles = StyleSheet.create({
  topNoticeBanner: {
    flexDirection: 'row',
    backgroundColor: '#f0f9ff',
    borderWidth: 1,
    borderColor: '#bae6fd',
    borderRadius: 8,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  noticeHeading: {
    fontSize: platform.normalize.fontSize.body,
    fontWeight: '700',
    color: '#0369a1',
    marginBottom: 4,
  },
  topNoticeText: {
    fontSize: platform.normalize.fontSize.caption,
    color: '#0c4a6e',
    lineHeight: 18,
    marginBottom: 2,
  },
  documentItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: spacing.xs + 2,
    borderBottomWidth: 0.5,
    borderBottomColor: colors.border,
  },
  bulletNumber: {
    width: 28,
    fontSize: platform.normalize.fontSize.body,
    fontWeight: '600',
    color: colors.primary,
  },
  documentTitle: {
    flex: 1,
    fontSize: platform.normalize.fontSize.body,
    color: colors.textPrimary,
  },
  subBulletContainer: {
    marginTop: 4,
    paddingLeft: spacing.xs,
  },
  subBulletText: {
    fontSize: platform.normalize.fontSize.caption,
    color: colors.textSecondary,
    lineHeight: 18,
    marginBottom: 2,
  },
  deadlineContainer: {
    marginVertical: spacing.md,
    gap: spacing.sm,
  },
  deadlineCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fffbeb',
    borderWidth: 1,
    borderColor: '#fde68a',
    borderRadius: 8,
    padding: spacing.md,
  },
  deadlineText: {
    fontSize: platform.normalize.fontSize.body,
    color: '#92400e',
    fontWeight: '500',
  },
  deadlineNumber: {
    fontWeight: '700',
    color: '#78350f',
  },
  contactCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    padding: spacing.md,
    ...platform.elevation.card,
  },
  contactText: {
    fontSize: platform.normalize.fontSize.body,
    color: colors.textPrimary,
  },
  contactNumber: {
    fontWeight: '700',
    color: colors.primary,
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.xs,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  checkboxChecked: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  checkboxLabel: {
    flex: 1,
    fontSize: platform.normalize.fontSize.body,
    color: colors.textPrimary,
    lineHeight: 20,
  },
  required: {
    color: colors.error,
  },
  errorText: {
    fontSize: platform.normalize.fontSize.caption,
    color: colors.error,
    marginTop: spacing.xs,
  },
});
