/**
 * Filter Modal Component
 * Modal for filtering student list
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useEducationTheme, useScopedThemedStyles } from '@/contexts/ScopedThemeProviders';
import { LinearGradient } from 'expo-linear-gradient';

export interface StudentFilters {
  grade: string[];
  trend: string[];
  attendance: string;
  completion: string;
  flagged: boolean | null;
}

interface FilterModalProps {
  visible: boolean;
  filters: StudentFilters;
  onClose: () => void;
  onApply: (filters: StudentFilters) => void;
  onClear: () => void;
}

export function FilterModal({
  visible,
  filters,
  onClose,
  onApply,
  onClear,
}: FilterModalProps) {
  const theme = useEducationTheme();
  const { tokens, getGradient } = theme;
  const styles = useScopedThemedStyles(createStyles, theme);

  const [localFilters, setLocalFilters] = useState<StudentFilters>(filters);

  const headerGradient = getGradient('header');

  const gradeOptions = [
    { value: 'A+', label: 'A+ (95-100%)' },
    { value: 'A', label: 'A (90-94%)' },
    { value: 'B+', label: 'B+ (85-89%)' },
    { value: 'B', label: 'B (75-84%)' },
    { value: 'C', label: 'C (60-74%)' },
    { value: 'D', label: 'D (< 60%)' },
  ];

  const trendOptions = [
    { value: 'improving', label: 'Improving', icon: 'trending-up', color: '#34C759' },
    { value: 'stable', label: 'Stable', icon: 'remove', color: '#FF9500' },
    { value: 'declining', label: 'Declining', icon: 'trending-down', color: '#FF3B30' },
  ];

  const attendanceOptions = [
    { value: 'excellent', label: 'Excellent (>90%)', min: 90 },
    { value: 'good', label: 'Good (75-90%)', min: 75 },
    { value: 'poor', label: 'Poor (<75%)', min: 0 },
  ];

  const completionOptions = [
    { value: 'high', label: 'High (>80%)', min: 80 },
    { value: 'medium', label: 'Medium (60-80%)', min: 60 },
    { value: 'low', label: 'Low (<60%)', min: 0 },
  ];

  const flagOptions = [
    { value: 'struggling', label: 'Struggling Students', flagged: true, icon: 'flag' },
    { value: 'top', label: 'Top Performers', flagged: false, icon: 'star' },
  ];

  const toggleGrade = (grade: string) => {
    setLocalFilters((prev) => ({
      ...prev,
      grade: prev.grade.includes(grade)
        ? prev.grade.filter((g) => g !== grade)
        : [...prev.grade, grade],
    }));
  };

  const toggleTrend = (trend: string) => {
    setLocalFilters((prev) => ({
      ...prev,
      trend: prev.trend.includes(trend)
        ? prev.trend.filter((t) => t !== trend)
        : [...prev.trend, trend],
    }));
  };

  const setAttendance = (value: string) => {
    setLocalFilters((prev) => ({
      ...prev,
      attendance: prev.attendance === value ? '' : value,
    }));
  };

  const setCompletion = (value: string) => {
    setLocalFilters((prev) => ({
      ...prev,
      completion: prev.completion === value ? '' : value,
    }));
  };

  const setFlagged = (value: boolean | null) => {
    setLocalFilters((prev) => ({
      ...prev,
      flagged: prev.flagged === value ? null : value,
    }));
  };

  const handleApply = () => {
    onApply(localFilters);
    onClose();
  };

  const handleClear = () => {
    const clearedFilters: StudentFilters = {
      grade: [],
      trend: [],
      attendance: '',
      completion: '',
      flagged: null,
    };
    setLocalFilters(clearedFilters);
    onClear();
    onClose();
  };

  const hasActiveFilters =
    localFilters.grade.length > 0 ||
    localFilters.trend.length > 0 ||
    localFilters.attendance !== '' ||
    localFilters.completion !== '' ||
    localFilters.flagged !== null;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <SafeAreaView style={[styles.container, { backgroundColor: tokens.colors.background }]}>
        {/* Header */}
        <LinearGradient
          colors={headerGradient.colors as any}
          start={{ x: headerGradient.direction.x, y: headerGradient.direction.y }}
          end={{ x: 1, y: 1 }}
          style={styles.header}
        >
          <TouchableOpacity onPress={onClose} style={styles.headerButton}>
            <Ionicons name="close" size={24} color={tokens.colors.onPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Filter Students</Text>
          <TouchableOpacity onPress={handleClear} style={styles.headerButton}>
            <Text style={styles.clearText}>Clear</Text>
          </TouchableOpacity>
        </LinearGradient>

        {/* Filter Options */}
        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Grade Filter */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Grade</Text>
            <View style={styles.optionsGrid}>
              {gradeOptions.map((option) => (
                <TouchableOpacity
                  key={option.value}
                  onPress={() => toggleGrade(option.value)}
                  style={[
                    styles.chip,
                    localFilters.grade.includes(option.value) && styles.chipSelected,
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      localFilters.grade.includes(option.value) && styles.chipTextSelected,
                    ]}
                  >
                    {option.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Trend Filter */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Performance Trend</Text>
            <View style={styles.optionsGrid}>
              {trendOptions.map((option) => (
                <TouchableOpacity
                  key={option.value}
                  onPress={() => toggleTrend(option.value)}
                  style={[
                    styles.chip,
                    localFilters.trend.includes(option.value) && styles.chipSelected,
                  ]}
                >
                  <Ionicons
                    name={option.icon as any}
                    size={16}
                    color={
                      localFilters.trend.includes(option.value)
                        ? tokens.colors.onPrimary
                        : option.color
                    }
                  />
                  <Text
                    style={[
                      styles.chipText,
                      localFilters.trend.includes(option.value) && styles.chipTextSelected,
                    ]}
                  >
                    {option.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Attendance Filter */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Attendance</Text>
            <View style={styles.optionsColumn}>
              {attendanceOptions.map((option) => (
                <TouchableOpacity
                  key={option.value}
                  onPress={() => setAttendance(option.value)}
                  style={[
                    styles.radioOption,
                    localFilters.attendance === option.value && styles.radioOptionSelected,
                  ]}
                >
                  <Ionicons
                    name={
                      localFilters.attendance === option.value
                        ? 'radio-button-on'
                        : 'radio-button-off'
                    }
                    size={20}
                    color={
                      localFilters.attendance === option.value
                        ? tokens.colors.primary
                        : tokens.colors.textSecondary
                    }
                  />
                  <Text style={styles.radioText}>{option.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Completion Filter */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Course Completion</Text>
            <View style={styles.optionsColumn}>
              {completionOptions.map((option) => (
                <TouchableOpacity
                  key={option.value}
                  onPress={() => setCompletion(option.value)}
                  style={[
                    styles.radioOption,
                    localFilters.completion === option.value && styles.radioOptionSelected,
                  ]}
                >
                  <Ionicons
                    name={
                      localFilters.completion === option.value
                        ? 'radio-button-on'
                        : 'radio-button-off'
                    }
                    size={20}
                    color={
                      localFilters.completion === option.value
                        ? tokens.colors.primary
                        : tokens.colors.textSecondary
                    }
                  />
                  <Text style={styles.radioText}>{option.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Flag Filter */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Student Status</Text>
            <View style={styles.optionsColumn}>
              {flagOptions.map((option) => (
                <TouchableOpacity
                  key={option.value}
                  onPress={() => setFlagged(option.flagged)}
                  style={[
                    styles.radioOption,
                    localFilters.flagged === option.flagged && styles.radioOptionSelected,
                  ]}
                >
                  <Ionicons
                    name={option.icon as any}
                    size={20}
                    color={
                      localFilters.flagged === option.flagged
                        ? tokens.colors.primary
                        : tokens.colors.textSecondary
                    }
                  />
                  <Text style={styles.radioText}>{option.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </ScrollView>

        {/* Apply Button */}
        <View style={styles.footer}>
          <TouchableOpacity onPress={handleApply} style={styles.applyButton}>
            <LinearGradient
              colors={[tokens.colors.primary, '#8E24AA']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.applyGradient}
            >
              <Text style={styles.applyText}>
                Apply Filters {hasActiveFilters && '✓'}
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const createStyles = (tokens: any) =>
  StyleSheet.create({
    container: {
      flex: 1,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 20,
      paddingVertical: 16,
    },
    headerButton: {
      width: 60,
    },
    headerTitle: {
      fontSize: 18,
      fontWeight: '700',
      color: tokens.colors.onPrimary,
    },
    clearText: {
      fontSize: 16,
      fontWeight: '600',
      color: tokens.colors.onPrimary,
    },
    content: {
      flex: 1,
      paddingHorizontal: 20,
    },
    section: {
      marginTop: 24,
    },
    sectionTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: tokens.colors.text,
      marginBottom: 12,
    },
    optionsGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },
    optionsColumn: {
      gap: 12,
    },
    chip: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: 16,
      paddingVertical: 10,
      borderRadius: 20,
      backgroundColor: tokens.colors.surfaceVariant,
      borderWidth: 1,
      borderColor: tokens.colors.border,
    },
    chipSelected: {
      backgroundColor: tokens.colors.primary,
      borderColor: tokens.colors.primary,
    },
    chipText: {
      fontSize: 14,
      fontWeight: '600',
      color: tokens.colors.text,
    },
    chipTextSelected: {
      color: tokens.colors.onPrimary,
    },
    radioOption: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      padding: 12,
      borderRadius: 12,
      backgroundColor: tokens.colors.surface,
      borderWidth: 1,
      borderColor: tokens.colors.border,
    },
    radioOptionSelected: {
      backgroundColor: tokens.colors.surfaceVariant,
      borderColor: tokens.colors.primary,
    },
    radioText: {
      fontSize: 15,
      fontWeight: '500',
      color: tokens.colors.text,
    },
    footer: {
      padding: 20,
      borderTopWidth: 1,
      borderTopColor: tokens.colors.border,
    },
    applyButton: {
      borderRadius: 12,
      overflow: 'hidden',
    },
    applyGradient: {
      paddingVertical: 16,
      alignItems: 'center',
    },
    applyText: {
      fontSize: 16,
      fontWeight: '700',
      color: tokens.colors.onPrimary,
    },
  });
