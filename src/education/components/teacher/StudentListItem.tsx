/**
 * Student List Item Component
 * Individual student card with performance indicators and actions
 */

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useEducationTheme, useScopedThemedStyles } from '@/contexts/ScopedThemeProviders';
import { StudentPerformanceCard } from '@/types/teacher';
import { LinearGradient } from 'expo-linear-gradient';

interface StudentListItemProps {
  student: StudentPerformanceCard;
  isSelected?: boolean;
  onPress?: (student: StudentPerformanceCard) => void;
  onLongPress?: (student: StudentPerformanceCard) => void;
  onFlagPress?: (student: StudentPerformanceCard) => void;
  onMessagePress?: (student: StudentPerformanceCard) => void;
}

export function StudentListItem({
  student,
  isSelected = false,
  onPress,
  onLongPress,
  onFlagPress,
  onMessagePress,
}: StudentListItemProps) {
  const theme = useEducationTheme();
  const { tokens } = theme;
  const styles = useScopedThemedStyles(createStyles, theme);

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'improving':
        return { name: 'trending-up' as const, color: '#34C759' };
      case 'declining':
        return { name: 'trending-down' as const, color: '#FF3B30' };
      default:
        return { name: 'remove' as const, color: '#FF9500' };
    }
  };

  const getGradeColor = (gradePercentage: number) => {
    if (gradePercentage >= 90) return '#34C759';
    if (gradePercentage >= 75) return '#30B0C7';
    if (gradePercentage >= 60) return '#FF9500';
    return '#FF3B30';
  };

  const getGradientColors = (gradePercentage: number) => {
    if (gradePercentage >= 90) return ['#34C759', '#28A745'];
    if (gradePercentage >= 75) return ['#30B0C7', '#2196F3'];
    if (gradePercentage >= 60) return ['#FF9500', '#FF8C00'];
    return ['#FF3B30', '#DC3545'];
  };

  const trend = getTrendIcon(student.trend);
  const gradeColor = getGradeColor(student.gradePercentage);
  const gradientColors = getGradientColors(student.gradePercentage);

  const handlePress = () => {
    if (onPress) onPress(student);
  };

  const handleLongPress = () => {
    if (onLongPress) onLongPress(student);
  };

  const handleFlagPress = () => {
    if (onFlagPress) {
      onFlagPress(student);
    }
  };

  const handleMessagePress = () => {
    if (onMessagePress) {
      onMessagePress(student);
    }
  };

  return (
    <TouchableOpacity
      onPress={handlePress}
      onLongPress={handleLongPress}
      activeOpacity={0.7}
      style={[styles.container, isSelected && styles.selectedContainer]}
    >
      {/* Selection Indicator */}
      {isSelected && (
        <View style={styles.selectionIndicator}>
          <Ionicons name="checkmark-circle" size={24} color={tokens.colors.primary} />
        </View>
      )}

      {/* Student Avatar */}
      <View style={styles.avatarContainer}>
        {student.avatar ? (
          <Image source={{ uri: student.avatar }} style={styles.avatar} />
        ) : (
          <View style={[styles.avatar, styles.avatarPlaceholder]}>
            <Ionicons name="person" size={28} color={tokens.colors.primary} />
          </View>
        )}
        {/* Streak Badge */}
        {student.currentStreak > 0 && (
          <View style={styles.streakBadge}>
            <Ionicons name="flame" size={12} color="#FF6B00" />
            <Text style={styles.streakText}>{student.currentStreak}</Text>
          </View>
        )}
      </View>

      {/* Student Info */}
      <View style={styles.infoContainer}>
        <View style={styles.nameRow}>
          <Text style={styles.name} numberOfLines={1}>
            {student.name}
          </Text>
          <Ionicons name={trend.name} size={16} color={trend.color} />
        </View>

        <View style={styles.metricsRow}>
          {/* Grade */}
          <View style={styles.metric}>
            <LinearGradient
              colors={gradientColors as any}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.gradePill}
            >
              <Text style={styles.gradeText}>{student.overallGrade}</Text>
            </LinearGradient>
          </View>

          {/* Attendance */}
          <View style={styles.metric}>
            <Ionicons name="calendar-outline" size={14} color={tokens.colors.textSecondary} />
            <Text style={styles.metricText}>{student.attendance}%</Text>
          </View>

          {/* Completion */}
          <View style={styles.metric}>
            <Ionicons name="checkmark-circle-outline" size={14} color={tokens.colors.textSecondary} />
            <Text style={styles.metricText}>{student.completionRate}%</Text>
          </View>

          {/* XP */}
          <View style={styles.metric}>
            <Ionicons name="star-outline" size={14} color={tokens.colors.textSecondary} />
            <Text style={styles.metricText}>{student.totalXP}</Text>
          </View>
        </View>

        <Text style={styles.lastActive}>Last active: {student.lastActive}</Text>
      </View>

      {/* Action Buttons */}
      <View style={styles.actionsContainer}>
        <TouchableOpacity
          onPress={handleFlagPress}
          style={styles.actionButton}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Ionicons
            name={student.gradePercentage < 60 ? "flag" : "flag-outline"}
            size={20}
            color={student.gradePercentage < 60 ? '#FF3B30' : tokens.colors.textSecondary}
          />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handleMessagePress}
          style={styles.actionButton}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Ionicons name="chatbubble-outline" size={20} color={tokens.colors.primary} />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
}

const createStyles = (tokens: any) =>
  StyleSheet.create({
    container: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 16,
      backgroundColor: tokens.colors.surface,
      borderBottomWidth: 1,
      borderBottomColor: tokens.colors.border,
    },
    selectedContainer: {
      backgroundColor: tokens.colors.surfaceVariant,
      borderLeftWidth: 4,
      borderLeftColor: tokens.colors.primary,
    },
    selectionIndicator: {
      marginRight: 12,
    },
    avatarContainer: {
      position: 'relative',
      marginRight: 12,
    },
    avatar: {
      width: 56,
      height: 56,
      borderRadius: 28,
      borderWidth: 2,
      borderColor: tokens.colors.border,
    },
    avatarPlaceholder: {
      backgroundColor: tokens.colors.surfaceVariant,
      justifyContent: 'center',
      alignItems: 'center',
    },
    streakBadge: {
      position: 'absolute',
      bottom: -4,
      right: -4,
      backgroundColor: '#FFF',
      borderRadius: 12,
      paddingHorizontal: 6,
      paddingVertical: 2,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 2,
      borderWidth: 2,
      borderColor: tokens.colors.surface,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 3,
    },
    streakText: {
      fontSize: 10,
      fontWeight: '700',
      color: '#FF6B00',
    },
    infoContainer: {
      flex: 1,
    },
    nameRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 6,
      gap: 6,
    },
    name: {
      fontSize: 16,
      fontWeight: '700',
      color: tokens.colors.text,
      flex: 1,
    },
    metricsRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 6,
      gap: 12,
    },
    metric: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    gradePill: {
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 12,
    },
    gradeText: {
      fontSize: 12,
      fontWeight: '700',
      color: '#FFFFFF',
    },
    metricText: {
      fontSize: 12,
      fontWeight: '600',
      color: tokens.colors.textSecondary,
    },
    lastActive: {
      fontSize: 11,
      color: tokens.colors.textSecondary,
    },
    actionsContainer: {
      flexDirection: 'row',
      gap: 8,
      marginLeft: 8,
    },
    actionButton: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: tokens.colors.surfaceVariant,
      justifyContent: 'center',
      alignItems: 'center',
    },
  });
