import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Text, TextInput, TouchableOpacity, View } from 'react-native';
import { colors } from '@/theme/colors';
import { styles } from '../houseVisitStyles';

// Reusable Form Components (defined outside main component to prevent re-renders)
// ============================================================================

interface InputFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  multiline?: boolean;
}

export const InputField = React.memo(function InputField({
  label,
  value,
  onChange,
  placeholder,
  multiline,
}: InputFieldProps) {
  return (
    <View style={styles.formGroup}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={[styles.input, multiline && styles.inputMultiline]}
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={colors.textSecondary}
        multiline={multiline}
        numberOfLines={multiline ? 3 : 1}
      />
    </View>
  );
});

interface CheckboxGroupProps {
  label: string;
  options: string[];
  values: string[];
  onToggle: (value: string) => void;
}

export const CheckboxGroup = React.memo(function CheckboxGroup({
  label,
  options,
  values,
  onToggle,
}: CheckboxGroupProps) {
  return (
    <View style={styles.formGroup}>
      <View style={styles.groupLabelRow}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.groupHint}>Select all that apply</Text>
      </View>
      <View style={styles.checkboxRow}>
        {options.map((opt) => {
          const checked = values.includes(opt);
          return (
            <TouchableOpacity
              key={opt}
              style={[styles.checkbox, checked && styles.checkboxSelected]}
              onPress={() => onToggle(opt)}
              activeOpacity={0.7}
              accessibilityRole="checkbox"
              accessibilityState={{ checked }}
            >
              <Ionicons
                name={checked ? 'checkbox' : 'square-outline'}
                size={15}
                color={checked ? '#FFFFFF' : colors.textSecondary}
              />
              <Text style={[styles.checkboxText, checked && styles.checkboxTextSelected]}>
                {opt}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
});

interface RadioGroupProps {
  label: string;
  options: string[];
  value: string;
  onSelect: (value: string) => void;
}

export const RadioGroup = React.memo(function RadioGroup({
  label,
  options,
  value,
  onSelect,
}: RadioGroupProps) {
  return (
    <View style={styles.formGroup}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.checkboxRow}>
        {options.map((opt) => {
          const selected = value === opt;
          return (
            <TouchableOpacity
              key={opt}
              style={[styles.checkbox, selected && styles.checkboxSelected]}
              onPress={() => onSelect(opt)}
              activeOpacity={0.7}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
            >
              <Ionicons
                name={selected ? 'radio-button-on' : 'radio-button-off'}
                size={15}
                color={selected ? '#FFFFFF' : colors.textSecondary}
              />
              <Text style={[styles.checkboxText, selected && styles.checkboxTextSelected]}>
                {opt}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
});
