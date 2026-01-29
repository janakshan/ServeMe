/**
 * Teacher Home Dashboard
 * Main dashboard screen for teachers with stats, actions, and activity feed
 */

import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { useEducationTheme, useScopedThemedStyles } from '@/contexts/ScopedThemeProviders';
import { useAuth } from '@/hooks/useAuth';
import {
  TeacherDashboardHeader,
  TeacherStatsCards,
  QuickActionsGrid,
  PendingGradingQueue,
  ActivityFeed,
} from '@/src/education/components/teacher';
import { teacherEducationApi } from '@/services/api/teacherEducation';
import { TeacherDashboardData, ActivityFeedItem, PendingGrading } from '@/types/teacher';

export default function TeacherDashboardScreen() {
  const theme = useEducationTheme();
  const { tokens } = theme;
  const styles = useScopedThemedStyles(createStyles, theme);
  const { user } = useAuth();

  const [dashboardData, setDashboardData] = useState<TeacherDashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setIsLoading(true);
      const data = await teacherEducationApi.getDashboardData();
      setDashboardData(data);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await loadDashboardData();
    setIsRefreshing(false);
  };

  const handleStatPress = (statType: string) => {
    console.log('Stat pressed:', statType);
    // TODO: Navigate to respective screens
  };

  const handleGradePress = (item: PendingGrading) => {
    console.log('Grade item:', item.examId);
    // TODO: Navigate to grading screen
  };

  const handleActivityPress = (activity: ActivityFeedItem) => {
    console.log('Activity pressed:', activity.id);
    // TODO: Handle activity tap (navigate to related screen)
  };

  const handleViewAllGrading = () => {
    console.log('View all pending grading');
    // TODO: Navigate to full grading queue
  };

  // Get teacher name from user data
  const teacherName = user?.name || 'Teacher';
  const teacherAvatar = user?.avatar;

  if (isLoading && !dashboardData) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: tokens.colors.background }]}>
        <Text style={[styles.loadingText, { color: tokens.colors.text }]}>
          Loading dashboard...
        </Text>
      </View>
    );
  }

  if (!dashboardData) {
    return (
      <View style={[styles.errorContainer, { backgroundColor: tokens.colors.background }]}>
        <Text style={[styles.errorText, { color: tokens.colors.text }]}>
          Failed to load dashboard
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: tokens.colors.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            tintColor={tokens.colors.primary}
          />
        }
      >
        {/* Header */}
        <TeacherDashboardHeader
          teacherName={teacherName}
          teacherAvatar={teacherAvatar}
        />

        {/* Stats Cards */}
        <TeacherStatsCards
          stats={dashboardData.stats}
          onStatPress={handleStatPress}
        />

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <QuickActionsGrid />
        </View>

        {/* Pending Grading */}
        {dashboardData.pendingGrading.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Pending Grading</Text>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>
                  {dashboardData.pendingGrading.length}
                </Text>
              </View>
            </View>
            <PendingGradingQueue
              pendingItems={dashboardData.pendingGrading}
              onGradePress={handleGradePress}
              onViewAllPress={handleViewAllGrading}
            />
          </View>
        )}

        {/* Recent Activity */}
        <View style={[styles.section, styles.lastSection]}>
          <Text style={styles.sectionTitle}>Recent Activity</Text>
          <View style={styles.activityContainer}>
            <ActivityFeed
              activities={dashboardData.recentActivity}
              onActivityPress={handleActivityPress}
            />
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const createStyles = (tokens: any) =>
  StyleSheet.create({
    container: {
      flex: 1,
    },
    loadingContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
    loadingText: {
      fontSize: 16,
      fontWeight: '500',
    },
    errorContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
    errorText: {
      fontSize: 16,
      fontWeight: '500',
    },
    section: {
      marginTop: 28,
    },
    lastSection: {
      marginBottom: 20,
    },
    sectionHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 20,
      marginBottom: 12,
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: '700',
      color: tokens.colors.text,
      paddingHorizontal: 20,
      marginBottom: 12,
    },
    badge: {
      backgroundColor: tokens.colors.primary,
      borderRadius: 12,
      paddingHorizontal: 10,
      paddingVertical: 4,
      marginLeft: 8,
    },
    badgeText: {
      fontSize: 12,
      fontWeight: '700',
      color: tokens.colors.onPrimary,
    },
    activityContainer: {
      backgroundColor: tokens.colors.surface,
      borderTopWidth: 1,
      borderTopColor: tokens.colors.border,
      minHeight: 400,
    },
  });
