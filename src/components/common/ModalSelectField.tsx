import React, { useState } from "react";
import {
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ScrollView,
  Platform
} from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";

import VPInputField from "./VPInputField";

import { colors } from "@/theme/colors";
import { withInterFontStyles } from "@/theme/interFont";
import { platform } from "@/theme/platform";
import { radius } from "@/theme/radius";
import { spacing } from "@/theme/spacing";

export type Option<T extends string | number> = {
  label: string;
  value: T;
};

type ModalSelectFieldProps<T extends string | number> = {
  label: string;
  placeholder?: string;
  value?: T;
  options: Option<T>[];

  onChange: (value: T) => void;

  error?: string;
  required?: boolean;
  disabled?: boolean;

  modalTitle?: string;
};

export default function ModalSelectField<T extends string | number>({
  label,
  placeholder = "Select an option",
  value,
  options,
  onChange,
  error,
  required = false,
  disabled = false,
  modalTitle,
}: ModalSelectFieldProps<T>) {
  const [visible, setVisible] = useState(false);

  const selectedOption = options.find(
    (option) => option.value === value,
  );

  const handleSelect = (selectedValue: T) => {
    onChange(selectedValue);
    setVisible(false);
  };

  return (
    <>
      <TouchableOpacity
        activeOpacity={0.8}
        disabled={disabled}
        onPress={() => setVisible(true)}
      >
        <View pointerEvents="none">
          <VPInputField
            label={label}
            value={selectedOption?.label || ""}
            placeholder={placeholder}
            editable={false}
            error={error}
            required={required}
            rightIcon={
              <Ionicons
                name="chevron-down"
                size={20}
                color={colors.textSecondary}
                style={styles.dropdownIcon}
              />
            }
          />
        </View>
      </TouchableOpacity>

      <Modal
        transparent
        visible={visible}
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setVisible(false)}
      >
        <TouchableOpacity
          activeOpacity={1}
          style={styles.modalOverlay}
          onPress={() => setVisible(false)}
        >
          <TouchableOpacity
            activeOpacity={1}
            style={styles.modalContainer}
          >
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {modalTitle || label}
              </Text>
              <TouchableOpacity
                onPress={() => setVisible(false)}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel="Close"
              >
                <Ionicons name="close" size={20} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.optionsList} nestedScrollEnabled>
              {options.map((option, idx) => {
                const isSelected = option.value === value;
                const isLast = idx === options.length - 1;

                return (
                  <TouchableOpacity
                    key={option.value}
                    style={[
                      styles.optionRow,
                      isSelected && styles.optionRowSelected,
                      isLast && styles.optionRowLast,
                    ]}
                    onPress={() => handleSelect(option.value)}
                    activeOpacity={0.7}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isSelected }}
                  >
                    <Text
                      style={[
                        styles.optionText,
                        isSelected && styles.optionTextSelected,
                      ]}
                    >
                      {option.label}
                    </Text>

                    {isSelected && (
                      <Ionicons
                        name="checkmark-circle"
                        size={20}
                        color={colors.primary}
                      />
                    )}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create(
  withInterFontStyles({
  dropdownIcon: {
    marginLeft: 4,
  },
    modalOverlay: {
      flex: 1,
      backgroundColor: "rgba(0,0,0,0.4)",
      justifyContent: "center",
      alignItems: "center",
      padding: spacing.md,
    },
    modalContainer: {
      width: "100%",
      maxWidth: 440,
      maxHeight: "82%",
      backgroundColor: colors.card,
      borderRadius: radius.lg,
      paddingTop: spacing.md,
      paddingBottom: spacing.sm,
      paddingHorizontal: spacing.md,
      ...Platform.select({
        ios: {
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.25,
          shadowRadius: 8,
        },
        android: {
          elevation: 8,
        },
      }),
    },
    modalHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: spacing.sm,
      paddingBottom: spacing.sm,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.border,
    },
    modalTitle: {
      flex: 1,
      fontSize: platform.normalize.fontSize.h2,
      lineHeight: platform.normalize.lineHeight.h2,
      color: colors.textPrimary,
      fontWeight: "600",
      marginRight: spacing.sm,
    },
    optionsList: {
      maxHeight: 520,
      flexGrow: 0,
    },
    optionRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      minHeight: 48,
      paddingVertical: spacing.sm + 4,
      paddingHorizontal: spacing.sm + 2,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.border,
      borderRadius: radius.sm,
    },
    optionRowSelected: {
      backgroundColor: colors.brandTint,
      borderBottomColor: "transparent",
    },
    optionRowLast: {
      borderBottomWidth: 0,
    },
    optionText: {
      flex: 1,
      fontSize: platform.normalize.fontSize.h3,
      lineHeight: platform.normalize.lineHeight.h3,
      color: colors.textPrimary,
      marginRight: spacing.sm,
    },
    optionTextSelected: {
      color: colors.primary,
      fontWeight: "600",
    },
}));