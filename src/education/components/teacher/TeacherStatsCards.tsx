/**
 * Teacher Stats Cards Component
 * Displays key statistics in a grid layout
 */

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useEducationTheme, useScopedThemedStyles } from '@/contexts/ScopedThemeProviders';
import { LinearGradient } from 'expo-linear-gradient';
import { TeacherDashboardStats } from '@/types/teacher';

interface TeacherStatsCardsProps {
  stats: TeacherDashboardStats;
  onStatPress?: (statType: string) => void;
}

interface StatCardProps {
  title: string;
  value: number | string;
  icon: keyof typeof Ionicons.glyphMap;
  gradient: string[];
  statType: string;
  onPress?: (statType: string) => void;
}

function StatCard({ title, value, icon, gradient, statType, onPress }: StatCardProps) {
  const theme = useEducationTheme();
  const { tokens } = theme;
  const styles = useScopedThemedStyles(createStatCardStyles, theme);

  const handlePress = () => {
    if (onPress) {
      onPress(statType);
    }
  };

  return (
    <TouchableOpacity
      onPress={handlePress}
      activeOpacity={0.8}
      style={styles.cardContainer}
    >
      <LinearGradient
        colors={gradient as any}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.card}
      >
        <View style={styles.iconContainer}>
          <Ionicons name={icon} size={24} color="#FFFFFF" />
        </View>
        <Text style={styles.value}>{value}</Text>
        <Text style={styles.title}>{title}</Text>
      </LinearGradient>
    </TouchableOpacity>
  );
}

export function TeacherStatsCards({ stats, onStatPress }: TeacherStatsCardsProps) {
  const theme = useEducationTheme();
  const { tokens } = theme;
  const styles = useScopedThemedStyles(createStyles, theme);

  const statsData = [
    {
      title: 'Total Students',
      value: stats.totalStudents,
      icon: 'people' as keyof typeof Ionicons.glyphMap,
      gradient: ['#6A1B9A', '#8E24AA'],
      statType: 'students',
    },
    {
      title: 'Active Courses',
      value: stats.activeCourses,
      icon: 'book' as keyof typeof Ionicons.glyphMap,
      gradient: ['#7B1FA2', '#9C27B0'],
      statType: 'courses',
    },
    {
      title: 'Pending Grading',
      value: stats.pendingGrading,
      icon: 'clipboard' as keyof typeof Ionicons.glyphMap,
      gradient: ['#8E24AA', '#AB47BC'],
      statType: 'grading',
    },
    {
      title: 'Upcoming Classes',
      value: stats.upcomingClasses,
      icon: 'calendar' as keyof typeof Ionicons.glyphMap,
      gradient: ['#9C27B0', '#BA68C8'],
      statType: 'classes',
    },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.grid}>
        {statsData.map((stat, index) => (
          <StatCard
            key={index}
            title={stat.title}
            value={stat.value}
            icon={stat.icon}
            gradient={stat.gradient}
            statType={stat.statType}
            onPress={onStatPress}
          />
        ))}
      </View>
    </View>
  );
}

const createStyles = (tokens: any) =>
  StyleSheet.create({
    container: {
      paddingHorizontal: 20,
      marginTop: -20, // Overlap with header
    },
    grid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      marginHorizontal: -6,
    },
  });

const createStatCardStyles = (tokens: any) =>
  StyleSheet.create({
    cardContainer: {
      width: '50%',
      padding: 6,
    },
    card: {
      borderRadius: 16,
      padding: 20,
      minHeight: 130,
      justifyContent: 'space-between',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.15,
      shadowRadius: 8,
      elevation: 6,
    },
    iconContainer: {
      width: 48,
      height: 48,
      borderRadius: 24,
      backgroundColor: 'rgba(255, 255, 255, 0.25)',
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 12,
    },
    value: {
      fontSize: 32,
      fontWeight: '800',
      color: '#FFFFFF',
      marginBottom: 4,
    },
    title: {
      fontSize: 13,
      fontWeight: '600',
      color: 'rgba(255, 255, 255, 0.95)',
    },
  });
