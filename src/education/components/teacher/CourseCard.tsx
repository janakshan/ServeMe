/**
 * Course Card Component
 * Displays course with enrollment stats and analytics
 */

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useEducationTheme, useScopedThemedStyles } from '@/contexts/ScopedThemeProviders';
import { LinearGradient } from 'expo-linear-gradient';
import { TeacherCourse } from '@/types/teacher';

interface CourseCardProps {
  course: TeacherCourse;
  onPress?: (course: TeacherCourse) => void;
}

export function CourseCard({ course, onPress }: CourseCardProps) {
  const theme = useEducationTheme();
  const { tokens } = theme;
  const styles = useScopedThemedStyles(createStyles, theme);

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'beginner':
        return '#34C759';
      case 'intermediate':
        return '#30B0C7';
      case 'advanced':
        return '#FF9500';
      case 'expert':
        return '#FF3B30';
      default:
        return tokens.colors.textSecondary;
    }
  };

  const handlePress = () => {
    if (onPress) onPress(course);
  };

  const levelColor = getLevelColor(course.level);
  const hasUnpublishedLessons = course.lessons.some(l => !l.isPublished);

  return (
    <TouchableOpacity
      onPress={handlePress}
      activeOpacity={0.8}
      style={styles.container}
    >
      {/* Thumbnail */}
      <Image source={{ uri: course.thumbnail }} style={styles.thumbnail} />

      {/* Status Badges */}
      <View style={styles.badges}>
        {!course.isPublished && (
          <View style={[styles.badge, styles.draftBadge]}>
            <Text style={styles.badgeText}>DRAFT</Text>
          </View>
        )}
        {course.pendingEnrollments > 0 && (
          <View style={[styles.badge, styles.pendingBadge]}>
            <Ionicons name="time" size={12} color="#FFF" />
            <Text style={styles.badgeText}>{course.pendingEnrollments}</Text>
          </View>
        )}
      </View>

      {/* Content */}
      <View style={styles.content}>
        {/* Title & Category */}
        <View style={styles.header}>
          <Text style={styles.title} numberOfLines={2}>
            {course.title}
          </Text>
          <View style={[styles.levelBadge, { backgroundColor: `${levelColor}20` }]}>
            <Text style={[styles.levelText, { color: levelColor }]}>
              {course.level}
            </Text>
          </View>
        </View>

        {/* Stats Row 1 */}
        <View style={styles.statsRow}>
          <View style={styles.stat}>
            <Ionicons name="people" size={14} color={tokens.colors.textSecondary} />
            <Text style={styles.statText}>{course.enrolledCount} students</Text>
          </View>
          <View style={styles.stat}>
            <Ionicons name="star" size={14} color="#FFD60A" />
            <Text style={styles.statText}>
              {course.rating} ({course.reviewCount})
            </Text>
          </View>
        </View>

        {/* Stats Row 2 */}
        <View style={styles.statsRow}>
          <View style={styles.stat}>
            <Ionicons name="book" size={14} color={tokens.colors.textSecondary} />
            <Text style={styles.statText}>{course.lessons.length} lessons</Text>
          </View>
          <View style={styles.stat}>
            <Ionicons name="cash" size={14} color={tokens.colors.primary} />
            <Text style={[styles.statText, styles.revenueText]}>
              Rs {course.revenue.toLocaleString()}
            </Text>
          </View>
        </View>

        {/* Analytics Bar */}
        <View style={styles.analytics}>
          <View style={styles.analyticsItem}>
            <Text style={styles.analyticsLabel}>Completion</Text>
            <View style={styles.progressBar}>
              <LinearGradient
                colors={['#6A1B9A', '#8E24AA']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={[styles.progressFill, { width: `${course.analytics.completionRate}%` }]}
              />
            </View>
            <Text style={styles.analyticsValue}>{course.analytics.completionRate}%</Text>
          </View>

          <View style={styles.analyticsItem}>
            <Text style={styles.analyticsLabel}>Engagement</Text>
            <View style={styles.progressBar}>
              <LinearGradient
                colors={['#7B1FA2', '#9C27B0']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={[styles.progressFill, { width: `${course.analytics.studentEngagement}%` }]}
              />
            </View>
            <Text style={styles.analyticsValue}>{course.analytics.studentEngagement}%</Text>
          </View>
        </View>

        {/* Warning for unpublished lessons */}
        {hasUnpublishedLessons && course.isPublished && (
          <View style={styles.warning}>
            <Ionicons name="alert-circle" size={14} color="#FF9500" />
            <Text style={styles.warningText}>Contains unpublished lessons</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}

const createStyles = (tokens: any) =>
  StyleSheet.create({
    container: {
      backgroundColor: tokens.colors.surface,
      borderRadius: 16,
      marginBottom: 16,
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: tokens.colors.border,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.08,
      shadowRadius: 8,
      elevation: 3,
    },
    thumbnail: {
      width: '100%',
      height: 180,
      backgroundColor: tokens.colors.surfaceVariant,
    },
    badges: {
      position: 'absolute',
      top: 12,
      right: 12,
      flexDirection: 'row',
      gap: 8,
    },
    badge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: 12,
    },
    draftBadge: {
      backgroundColor: '#FF3B30',
    },
    pendingBadge: {
      backgroundColor: '#FF9500',
    },
    badgeText: {
      fontSize: 11,
      fontWeight: '700',
      color: '#FFFFFF',
    },
    content: {
      padding: 16,
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: 12,
    },
    title: {
      flex: 1,
      fontSize: 17,
      fontWeight: '700',
      color: tokens.colors.text,
      marginRight: 8,
      lineHeight: 24,
    },
    levelBadge: {
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 12,
    },
    levelText: {
      fontSize: 11,
      fontWeight: '700',
      textTransform: 'uppercase',
    },
    statsRow: {
      flexDirection: 'row',
      marginBottom: 10,
      gap: 16,
    },
    stat: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    statText: {
      fontSize: 13,
      color: tokens.colors.textSecondary,
      fontWeight: '500',
    },
    revenueText: {
      color: tokens.colors.primary,
      fontWeight: '700',
    },
    analytics: {
      marginTop: 12,
      paddingTop: 12,
      borderTopWidth: 1,
      borderTopColor: tokens.colors.border,
      gap: 10,
    },
    analyticsItem: {
      gap: 4,
    },
    analyticsLabel: {
      fontSize: 12,
      fontWeight: '600',
      color: tokens.colors.textSecondary,
    },
    progressBar: {
      height: 6,
      backgroundColor: tokens.colors.surfaceVariant,
      borderRadius: 3,
      overflow: 'hidden',
    },
    progressFill: {
      height: '100%',
    },
    analyticsValue: {
      fontSize: 12,
      fontWeight: '700',
      color: tokens.colors.primary,
    },
    warning: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      marginTop: 12,
      padding: 8,
      backgroundColor: '#FFF8E1',
      borderRadius: 8,
    },
    warningText: {
      fontSize: 12,
      fontWeight: '600',
      color: '#FF9500',
    },
  });
