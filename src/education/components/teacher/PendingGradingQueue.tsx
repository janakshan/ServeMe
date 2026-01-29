/**
 * Pending Grading Queue Component
 * Horizontal scroll of pending exam submissions
 */

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useEducationTheme, useScopedThemedStyles } from '@/contexts/ScopedThemeProviders';
import { PendingGrading } from '@/types/teacher';

interface PendingGradingQueueProps {
  pendingItems: PendingGrading[];
  onGradePress?: (item: PendingGrading) => void;
  onViewAllPress?: () => void;
}

interface GradingCardProps {
  item: PendingGrading;
  onPress?: (item: PendingGrading) => void;
}

function GradingCard({ item, onPress }: GradingCardProps) {
  const theme = useEducationTheme();
  const { tokens } = theme;
  const styles = useScopedThemedStyles(createCardStyles, theme);

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return '#FF3B30';
      case 'medium':
        return '#FF9500';
      case 'low':
        return '#34C759';
      default:
        return tokens.colors.textSecondary;
    }
  };

  const handlePress = () => {
    if (onPress) {
      onPress(item);
    } else {
      console.log('Grade exam:', item.examId);
    }
  };

  return (
    <TouchableOpacity
      onPress={handlePress}
      activeOpacity={0.8}
      style={styles.card}
    >
      {/* Priority Indicator */}
      <View
        style={[
          styles.priorityIndicator,
          { backgroundColor: getPriorityColor(item.priority) },
        ]}
      />

      {/* Student Info */}
      <View style={styles.studentInfo}>
        {item.studentAvatar ? (
          <Image source={{ uri: item.studentAvatar }} style={styles.avatar} />
        ) : (
          <View style={[styles.avatar, styles.avatarPlaceholder]}>
            <Ionicons name="person" size={20} color={tokens.colors.primary} />
          </View>
        )}
        <View style={styles.studentDetails}>
          <Text style={styles.studentName} numberOfLines={1}>
            {item.studentName}
          </Text>
          <Text style={styles.submittedTime} numberOfLines={1}>
            {item.submittedAt}
          </Text>
        </View>
      </View>

      {/* Exam Info */}
      <Text style={styles.examTitle} numberOfLines={2}>
        {item.examTitle}
      </Text>

      {/* Exam Meta */}
      <View style={styles.examMeta}>
        <View style={styles.metaItem}>
          <Ionicons name="help-circle-outline" size={16} color={tokens.colors.textSecondary} />
          <Text style={styles.metaText}>{item.questionsCount} Qs</Text>
        </View>
        <View style={styles.metaItem}>
          <Ionicons name="trophy-outline" size={16} color={tokens.colors.textSecondary} />
          <Text style={styles.metaText}>{item.totalMarks} pts</Text>
        </View>
      </View>

      {/* Grade Button */}
      <TouchableOpacity style={styles.gradeButton} onPress={handlePress}>
        <Text style={styles.gradeButtonText}>Grade Now</Text>
        <Ionicons name="chevron-forward" size={16} color={tokens.colors.onPrimary} />
      </TouchableOpacity>
    </TouchableOpacity>
  );
}

export function PendingGradingQueue({
  pendingItems,
  onGradePress,
  onViewAllPress,
}: PendingGradingQueueProps) {
  const theme = useEducationTheme();
  const { tokens } = theme;
  const styles = useScopedThemedStyles(createStyles, theme);

  const displayItems = pendingItems.slice(0, 5); // Show max 5 items

  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {displayItems.map((item) => (
          <GradingCard key={item.id} item={item} onPress={onGradePress} />
        ))}

        {/* View All Card */}
        {pendingItems.length > 5 && (
          <TouchableOpacity
            onPress={onViewAllPress}
            activeOpacity={0.8}
            style={[styles.card, styles.viewAllCard]}
          >
            <Ionicons name="list" size={48} color={tokens.colors.primary} />
            <Text style={styles.viewAllText}>View All</Text>
            <Text style={styles.viewAllCount}>
              {pendingItems.length} pending
            </Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </View>
  );
}

const createStyles = (tokens: any) =>
  StyleSheet.create({
    container: {
      marginTop: 20,
    },
    scrollContent: {
      paddingHorizontal: 20,
      paddingVertical: 4,
    },
    card: {
      width: 220,
      backgroundColor: tokens.colors.surface,
      borderRadius: 16,
      padding: 16,
      marginRight: 12,
      borderWidth: 1,
      borderColor: tokens.colors.border,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.08,
      shadowRadius: 4,
      elevation: 2,
    },
    viewAllCard: {
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: tokens.colors.surfaceVariant,
    },
    viewAllText: {
      fontSize: 16,
      fontWeight: '700',
      color: tokens.colors.primary,
      marginTop: 12,
      marginBottom: 4,
    },
    viewAllCount: {
      fontSize: 13,
      color: tokens.colors.textSecondary,
    },
  });

const createCardStyles = (tokens: any) =>
  StyleSheet.create({
    card: {
      width: 220,
      backgroundColor: tokens.colors.surface,
      borderRadius: 16,
      padding: 16,
      marginRight: 12,
      borderWidth: 1,
      borderColor: tokens.colors.border,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.08,
      shadowRadius: 4,
      elevation: 2,
    },
    priorityIndicator: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      height: 4,
      borderTopLeftRadius: 16,
      borderTopRightRadius: 16,
    },
    studentInfo: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 12,
      marginTop: 4,
    },
    avatar: {
      width: 40,
      height: 40,
      borderRadius: 20,
      marginRight: 10,
    },
    avatarPlaceholder: {
      backgroundColor: tokens.colors.surfaceVariant,
      justifyContent: 'center',
      alignItems: 'center',
    },
    studentDetails: {
      flex: 1,
    },
    studentName: {
      fontSize: 14,
      fontWeight: '600',
      color: tokens.colors.text,
      marginBottom: 2,
    },
    submittedTime: {
      fontSize: 11,
      color: tokens.colors.textSecondary,
    },
    examTitle: {
      fontSize: 13,
      fontWeight: '600',
      color: tokens.colors.text,
      marginBottom: 12,
      lineHeight: 18,
    },
    examMeta: {
      flexDirection: 'row',
      marginBottom: 12,
      gap: 12,
    },
    metaItem: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    metaText: {
      fontSize: 12,
      color: tokens.colors.textSecondary,
    },
    gradeButton: {
      backgroundColor: tokens.colors.primary,
      borderRadius: 8,
      paddingVertical: 10,
      paddingHorizontal: 12,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 4,
    },
    gradeButtonText: {
      fontSize: 13,
      fontWeight: '600',
      color: tokens.colors.onPrimary,
    },
    viewAllCard: {
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: tokens.colors.surfaceVariant,
    },
    viewAllText: {
      fontSize: 16,
      fontWeight: '700',
      color: tokens.colors.primary,
      marginTop: 12,
      marginBottom: 4,
    },
    viewAllCount: {
      fontSize: 13,
      color: tokens.colors.textSecondary,
    },
  });
