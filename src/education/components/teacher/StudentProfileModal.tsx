/**
 * Student Profile Modal Component
 * Detailed student profile with performance history
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useEducationTheme, useScopedThemedStyles } from '@/contexts/ScopedThemeProviders';
import { LinearGradient } from 'expo-linear-gradient';
import { StudentPerformanceCard } from '@/types/teacher';

interface StudentProfileModalProps {
  visible: boolean;
  student: StudentPerformanceCard | null;
  onClose: () => void;
  onMessage?: (student: StudentPerformanceCard) => void;
  onFlag?: (student: StudentPerformanceCard) => void;
}

export function StudentProfileModal({
  visible,
  student,
  onClose,
  onMessage,
  onFlag,
}: StudentProfileModalProps) {
  const theme = useEducationTheme();
  const { tokens, getGradient } = theme;
  const styles = useScopedThemedStyles(createStyles, theme);

  if (!student) return null;

  const headerGradient = getGradient('header');

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'improving':
        return { name: 'trending-up' as const, color: '#34C759', label: 'Improving' };
      case 'declining':
        return { name: 'trending-down' as const, color: '#FF3B30', label: 'Declining' };
      default:
        return { name: 'remove' as const, color: '#FF9500', label: 'Stable' };
    }
  };

  const trend = getTrendIcon(student.trend);
  const isStruggling = student.gradePercentage < 60;

  const handleMessage = () => {
    if (onMessage) onMessage(student);
  };

  const handleFlag = () => {
    if (onFlag) onFlag(student);
  };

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
          <Text style={styles.headerTitle}>Student Profile</Text>
          <View style={styles.headerButton} />
        </LinearGradient>

        <ScrollView showsVerticalScrollIndicator={false}>
          {/* Student Info Card */}
          <View style={styles.infoCard}>
            {/* Avatar */}
            {student.avatar ? (
              <Image source={{ uri: student.avatar }} style={styles.avatar} />
            ) : (
              <View style={[styles.avatar, styles.avatarPlaceholder]}>
                <Ionicons name="person" size={48} color={tokens.colors.primary} />
              </View>
            )}

            <Text style={styles.name}>{student.name}</Text>

            {/* Trend Badge */}
            <View style={[styles.trendBadge, { backgroundColor: `${trend.color}20` }]}>
              <Ionicons name={trend.name} size={18} color={trend.color} />
              <Text style={[styles.trendText, { color: trend.color }]}>
                {trend.label}
              </Text>
            </View>

            <Text style={styles.lastActive}>Last active: {student.lastActive}</Text>
          </View>

          {/* Quick Stats */}
          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <LinearGradient
                colors={['#6A1B9A', '#8E24AA']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.statGradient}
              >
                <Text style={styles.statValue}>{student.overallGrade}</Text>
                <Text style={styles.statLabel}>Grade</Text>
              </LinearGradient>
            </View>

            <View style={styles.statCard}>
              <LinearGradient
                colors={['#7B1FA2', '#9C27B0']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.statGradient}
              >
                <Text style={styles.statValue}>{student.attendance}%</Text>
                <Text style={styles.statLabel}>Attendance</Text>
              </LinearGradient>
            </View>

            <View style={styles.statCard}>
              <LinearGradient
                colors={['#8E24AA', '#AB47BC']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.statGradient}
              >
                <Text style={styles.statValue}>{student.completionRate}%</Text>
                <Text style={styles.statLabel}>Completion</Text>
              </LinearGradient>
            </View>

            <View style={styles.statCard}>
              <LinearGradient
                colors={['#9C27B0', '#BA68C8']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.statGradient}
              >
                <Text style={styles.statValue}>{student.currentStreak}</Text>
                <Text style={styles.statLabel}>Streak</Text>
              </LinearGradient>
            </View>
          </View>

          {/* Detailed Metrics */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Performance Metrics</Text>

            <View style={styles.metricRow}>
              <View style={styles.metricLabel}>
                <Ionicons name="star-outline" size={20} color={tokens.colors.textSecondary} />
                <Text style={styles.metricName}>Total XP</Text>
              </View>
              <Text style={styles.metricValue}>{student.totalXP.toLocaleString()}</Text>
            </View>

            <View style={styles.metricRow}>
              <View style={styles.metricLabel}>
                <Ionicons name="book-outline" size={20} color={tokens.colors.textSecondary} />
                <Text style={styles.metricName}>Enrolled Courses</Text>
              </View>
              <Text style={styles.metricValue}>{student.enrolledCourses}</Text>
            </View>

            <View style={styles.metricRow}>
              <View style={styles.metricLabel}>
                <Ionicons name="trophy-outline" size={20} color={tokens.colors.textSecondary} />
                <Text style={styles.metricName}>Grade Percentage</Text>
              </View>
              <Text style={styles.metricValue}>{student.gradePercentage}%</Text>
            </View>
          </View>

          {/* Recent Scores */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Recent Exam Scores</Text>
            <View style={styles.scoresContainer}>
              {student.recentScores.map((score, index) => (
                <View key={index} style={styles.scoreItem}>
                  <Text style={styles.scoreLabel}>Exam {index + 1}</Text>
                  <View
                    style={[
                      styles.scoreBar,
                      { width: `${score}%`, backgroundColor: score >= 75 ? '#34C759' : score >= 60 ? '#FF9500' : '#FF3B30' },
                    ]}
                  >
                    <Text style={styles.scoreText}>{score}%</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>

          {/* Flags & Alerts */}
          {isStruggling && (
            <View style={styles.alertCard}>
              <Ionicons name="warning" size={24} color="#FF3B30" />
              <View style={styles.alertContent}>
                <Text style={styles.alertTitle}>Needs Attention</Text>
                <Text style={styles.alertText}>
                  Student is performing below 60% and may need additional support
                </Text>
              </View>
            </View>
          )}
        </ScrollView>

        {/* Action Buttons */}
        <View style={styles.footer}>
          <TouchableOpacity onPress={handleFlag} style={styles.footerButton}>
            <LinearGradient
              colors={isStruggling ? ['#FF3B30', '#DC3545'] : [tokens.colors.surfaceVariant, tokens.colors.surfaceVariant]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.footerGradient}
            >
              <Ionicons
                name={isStruggling ? "flag" : "flag-outline"}
                size={20}
                color={isStruggling ? "#FFFFFF" : tokens.colors.text}
              />
              <Text style={[styles.footerButtonText, isStruggling && styles.footerButtonTextWhite]}>
                {isStruggling ? 'Flagged' : 'Flag Student'}
              </Text>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity onPress={handleMessage} style={[styles.footerButton, styles.footerButtonPrimary]}>
            <LinearGradient
              colors={[tokens.colors.primary, '#8E24AA']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.footerGradient}
            >
              <Ionicons name="chatbubble-outline" size={20} color={tokens.colors.onPrimary} />
              <Text style={[styles.footerButtonText, styles.footerButtonTextWhite]}>
                Send Message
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
      width: 40,
    },
    headerTitle: {
      fontSize: 18,
      fontWeight: '700',
      color: tokens.colors.onPrimary,
    },
    infoCard: {
      alignItems: 'center',
      paddingVertical: 32,
      paddingHorizontal: 20,
      backgroundColor: tokens.colors.surface,
      borderBottomWidth: 1,
      borderBottomColor: tokens.colors.border,
    },
    avatar: {
      width: 100,
      height: 100,
      borderRadius: 50,
      marginBottom: 16,
      borderWidth: 3,
      borderColor: tokens.colors.primary,
    },
    avatarPlaceholder: {
      backgroundColor: tokens.colors.surfaceVariant,
      justifyContent: 'center',
      alignItems: 'center',
    },
    name: {
      fontSize: 24,
      fontWeight: '700',
      color: tokens.colors.text,
      marginBottom: 8,
    },
    trendBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 16,
      marginBottom: 8,
    },
    trendText: {
      fontSize: 14,
      fontWeight: '600',
    },
    lastActive: {
      fontSize: 14,
      color: tokens.colors.textSecondary,
    },
    statsGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      padding: 12,
      gap: 12,
    },
    statCard: {
      width: '47%',
      borderRadius: 16,
      overflow: 'hidden',
    },
    statGradient: {
      padding: 20,
      alignItems: 'center',
    },
    statValue: {
      fontSize: 28,
      fontWeight: '800',
      color: '#FFFFFF',
      marginBottom: 4,
    },
    statLabel: {
      fontSize: 13,
      fontWeight: '600',
      color: 'rgba(255, 255, 255, 0.9)',
    },
    section: {
      padding: 20,
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: '700',
      color: tokens.colors.text,
      marginBottom: 16,
    },
    metricRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: 12,
      borderBottomWidth: 1,
      borderBottomColor: tokens.colors.border,
    },
    metricLabel: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    metricName: {
      fontSize: 15,
      fontWeight: '500',
      color: tokens.colors.text,
    },
    metricValue: {
      fontSize: 16,
      fontWeight: '700',
      color: tokens.colors.primary,
    },
    scoresContainer: {
      gap: 12,
    },
    scoreItem: {
      gap: 6,
    },
    scoreLabel: {
      fontSize: 13,
      fontWeight: '600',
      color: tokens.colors.textSecondary,
    },
    scoreBar: {
      height: 32,
      borderRadius: 8,
      justifyContent: 'center',
      paddingHorizontal: 12,
      minWidth: 60,
    },
    scoreText: {
      fontSize: 13,
      fontWeight: '700',
      color: '#FFFFFF',
    },
    alertCard: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 12,
      margin: 20,
      marginTop: 0,
      padding: 16,
      backgroundColor: '#FFF3F3',
      borderRadius: 12,
      borderWidth: 1,
      borderColor: '#FFD0D0',
    },
    alertContent: {
      flex: 1,
    },
    alertTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: '#FF3B30',
      marginBottom: 4,
    },
    alertText: {
      fontSize: 14,
      color: '#D32F2F',
      lineHeight: 20,
    },
    footer: {
      flexDirection: 'row',
      gap: 12,
      padding: 20,
      borderTopWidth: 1,
      borderTopColor: tokens.colors.border,
    },
    footerButton: {
      flex: 1,
      borderRadius: 12,
      overflow: 'hidden',
    },
    footerButtonPrimary: {
      flex: 1.5,
    },
    footerGradient: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      paddingVertical: 14,
    },
    footerButtonText: {
      fontSize: 15,
      fontWeight: '700',
      color: tokens.colors.text,
    },
    footerButtonTextWhite: {
      color: '#FFFFFF',
    },
  });
