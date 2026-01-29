/**
 * Exam Card Component
 * Displays exam summary with status, stats, and actions
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useEducationTheme } from '@/contexts/ScopedThemeProviders';
import type { TeacherExam } from '@/types/teacher';

interface ExamCardProps {
  exam: TeacherExam;
  onPress: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  onDuplicate?: () => void;
  onViewAnalytics?: () => void;
}

export function ExamCard({
  exam,
  onPress,
  onEdit,
  onDelete,
  onDuplicate,
  onViewAnalytics,
}: ExamCardProps) {
  const { tokens } = useEducationTheme();

  const getStatusColor = (status: typeof exam.status) => {
    switch (status) {
      case 'active':
        return '#34C759';
      case 'completed':
        return '#8E8E93';
      case 'scheduled':
        return '#007AFF';
      case 'draft':
        return '#FF9500';
      case 'archived':
        return '#636366';
      default:
        return tokens.colors.textSecondary;
    }
  };

  const getStatusIcon = (status: typeof exam.status) => {
    switch (status) {
      case 'active':
        return 'play-circle';
      case 'completed':
        return 'checkmark-circle';
      case 'scheduled':
        return 'calendar';
      case 'draft':
        return 'create';
      case 'archived':
        return 'archive';
      default:
        return 'document';
    }
  };

  const submissionRate = exam.analytics
    ? Math.round((exam.analytics.totalSubmitted / exam.analytics.totalAssigned) * 100)
    : 0;

  const gradingProgress = exam.analytics
    ? Math.round((exam.analytics.totalGraded / exam.analytics.totalSubmitted) * 100)
    : 0;

  return (
    <TouchableOpacity
      style={[styles.container, { backgroundColor: tokens.colors.surface }]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <LinearGradient
        colors={[tokens.colors.primary, tokens.colors.secondary] as any}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradient}
      />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <Text style={[styles.title, { color: tokens.colors.onSurface }]} numberOfLines={2}>
            {exam.title}
          </Text>
          <Text style={[styles.subject, { color: tokens.colors.onSurfaceVariant }]}>
            {exam.subject}
            {exam.unit && ` • ${exam.unit}`}
            {exam.topic && ` • ${exam.topic}`}
          </Text>
        </View>

        {/* Status Badge */}
        <View
          style={[
            styles.statusBadge,
            { backgroundColor: `${getStatusColor(exam.status)}20` },
          ]}
        >
          <Ionicons
            name={getStatusIcon(exam.status) as any}
            size={14}
            color={getStatusColor(exam.status)}
          />
          <Text
            style={[
              styles.statusText,
              { color: getStatusColor(exam.status) },
            ]}
          >
            {String(exam.status).toUpperCase()}
          </Text>
        </View>
      </View>

      {/* Exam Info */}
      <View style={styles.infoRow}>
        <View style={styles.infoItem}>
          <Ionicons name="help-circle-outline" size={16} color={tokens.colors.onSurfaceVariant} />
          <Text style={[styles.infoText, { color: tokens.colors.onSurfaceVariant }]}>
            {exam.questions.length} Questions
          </Text>
        </View>

        <View style={styles.infoItem}>
          <Ionicons name="timer-outline" size={16} color={tokens.colors.onSurfaceVariant} />
          <Text style={[styles.infoText, { color: tokens.colors.onSurfaceVariant }]}>
            {exam.duration} min
          </Text>
        </View>

        <View style={styles.infoItem}>
          <Ionicons name="star-outline" size={16} color={tokens.colors.onSurfaceVariant} />
          <Text style={[styles.infoText, { color: tokens.colors.onSurfaceVariant }]}>
            {exam.totalMarks} marks
          </Text>
        </View>
      </View>

      {/* Stats Row - Only show for active/completed exams */}
      {exam.analytics && (exam.status === 'active' || exam.status === 'completed') && (
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: tokens.colors.primary }]}>
              {exam.analytics.totalSubmitted}/{exam.analytics.totalAssigned}
            </Text>
            <Text style={[styles.statLabel, { color: tokens.colors.onSurfaceVariant }]}>
              Submissions
            </Text>
            <View
              style={[
                styles.progressBar,
                { backgroundColor: `${tokens.colors.primary}20` },
              ]}
            >
              <View
                style={[
                  styles.progressFill,
                  { backgroundColor: tokens.colors.primary, width: `${submissionRate}%` },
                ]}
              />
            </View>
          </View>

          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: '#34C759' }]}>
              {exam.analytics.totalGraded}/{exam.analytics.totalSubmitted}
            </Text>
            <Text style={[styles.statLabel, { color: tokens.colors.onSurfaceVariant }]}>
              Graded
            </Text>
            <View
              style={[
                styles.progressBar,
                { backgroundColor: '#34C75920' },
              ]}
            >
              <View
                style={[
                  styles.progressFill,
                  { backgroundColor: '#34C759', width: `${gradingProgress}%` },
                ]}
              />
            </View>
          </View>

          {exam.analytics.averageScore > 0 && (
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: '#007AFF' }]}>
                {exam.analytics.averageScore.toFixed(1)}
              </Text>
              <Text style={[styles.statLabel, { color: tokens.colors.onSurfaceVariant }]}>
                Avg Score
              </Text>
            </View>
          )}
        </View>
      )}

      {/* Scheduled Date */}
      {exam.scheduledDate && exam.status === 'scheduled' && (
        <View style={styles.scheduledContainer}>
          <Ionicons name="time-outline" size={16} color={tokens.colors.primary} />
          <Text style={[styles.scheduledText, { color: tokens.colors.onSurfaceVariant }]}>
            Scheduled: {new Date(exam.scheduledDate).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            })}
          </Text>
        </View>
      )}

      {/* Action Buttons */}
      <View style={styles.actions}>
        {onViewAnalytics && (exam.status === 'active' || exam.status === 'completed') && (
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: `${tokens.colors.primary}15` }]}
            onPress={(e) => {
              e.stopPropagation();
              onViewAnalytics();
            }}
          >
            <Ionicons name="stats-chart" size={16} color={tokens.colors.primary} />
            <Text style={[styles.actionText, { color: tokens.colors.primary }]}>Analytics</Text>
          </TouchableOpacity>
        )}

        {onEdit && exam.status !== 'completed' && (
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: `${tokens.colors.primary}15` }]}
            onPress={(e) => {
              e.stopPropagation();
              onEdit();
            }}
          >
            <Ionicons name="create-outline" size={16} color={tokens.colors.primary} />
            <Text style={[styles.actionText, { color: tokens.colors.primary }]}>Edit</Text>
          </TouchableOpacity>
        )}

        {onDuplicate && (
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: `${tokens.colors.primary}15` }]}
            onPress={(e) => {
              e.stopPropagation();
              onDuplicate();
            }}
          >
            <Ionicons name="copy-outline" size={16} color={tokens.colors.primary} />
            <Text style={[styles.actionText, { color: tokens.colors.primary }]}>Duplicate</Text>
          </TouchableOpacity>
        )}

        {onDelete && (
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: '#FF3B3015' }]}
            onPress={(e) => {
              e.stopPropagation();
              onDelete();
            }}
          >
            <Ionicons name="trash-outline" size={16} color="#FF3B30" />
            <Text style={[styles.actionText, { color: '#FF3B30' }]}>Delete</Text>
          </TouchableOpacity>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 8,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  gradient: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
    borderTopLeftRadius: 16,
    borderBottomLeftRadius: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  titleContainer: {
    flex: 1,
    marginRight: 12,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  subject: {
    fontSize: 13,
    marginTop: 2,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '600',
  },
  infoRow: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 12,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  infoText: {
    fontSize: 13,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
    marginBottom: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#00000010',
  },
  statItem: {
    flex: 1,
  },
  statValue: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 11,
    marginBottom: 4,
  },
  progressBar: {
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
    marginTop: 4,
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
  scheduledContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 12,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#00000010',
  },
  scheduledText: {
    fontSize: 13,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 8,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 4,
  },
  actionText: {
    fontSize: 13,
    fontWeight: '600',
  },
});
