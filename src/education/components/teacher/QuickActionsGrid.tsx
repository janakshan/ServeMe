/**
 * Quick Actions Grid Component
 * Grid of action buttons for common teacher tasks
 */

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useEducationTheme, useScopedThemedStyles } from '@/contexts/ScopedThemeProviders';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';

interface QuickAction {
  id: string;
  title: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
  route: string;
  gradient: string[];
}

interface QuickActionsGridProps {
  onActionPress?: (actionId: string) => void;
}

export function QuickActionsGrid({ onActionPress }: QuickActionsGridProps) {
  const theme = useEducationTheme();
  const { tokens } = theme;
  const styles = useScopedThemedStyles(createStyles, theme);

  const actions: QuickAction[] = [
    {
      id: 'create-exam',
      title: 'Create Exam',
      subtitle: 'New assessment',
      icon: 'clipboard-outline',
      route: '/(services)/education-teacher/exam/create',
      gradient: ['#6A1B9A', '#8E24AA'],
    },
    {
      id: 'schedule-class',
      title: 'Schedule Class',
      subtitle: 'Plan a session',
      icon: 'calendar-outline',
      route: '/(services)/education-teacher/class/schedule',
      gradient: ['#7B1FA2', '#9C27B0'],
    },
    {
      id: 'view-students',
      title: 'View Students',
      subtitle: 'Student list',
      icon: 'people-outline',
      route: '/(services)/education-teacher/(tabs)/students',
      gradient: ['#8E24AA', '#AB47BC'],
    },
    {
      id: 'post-announcement',
      title: 'Announcement',
      subtitle: 'Send message',
      icon: 'megaphone-outline',
      route: '/(services)/education-teacher/announcement/create',
      gradient: ['#9C27B0', '#BA68C8'],
    },
  ];

  const handleActionPress = (action: QuickAction) => {
    if (onActionPress) {
      onActionPress(action.id);
    } else {
      // For now, just show console log as these routes don't exist yet
      console.log(`Navigate to: ${action.route}`);
      // router.push(action.route as any);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.grid}>
        {actions.map((action) => (
          <TouchableOpacity
            key={action.id}
            onPress={() => handleActionPress(action)}
            activeOpacity={0.8}
            style={styles.actionContainer}
          >
            <LinearGradient
              colors={action.gradient as any}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.actionCard}
            >
              <View style={styles.iconCircle}>
                <Ionicons name={action.icon} size={28} color="#FFFFFF" />
              </View>
              <View style={styles.textContainer}>
                <Text style={styles.title}>{action.title}</Text>
                <Text style={styles.subtitle}>{action.subtitle}</Text>
              </View>
              <Ionicons
                name="chevron-forward"
                size={20}
                color="rgba(255, 255, 255, 0.7)"
              />
            </LinearGradient>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const createStyles = (tokens: any) =>
  StyleSheet.create({
    container: {
      paddingHorizontal: 20,
      marginTop: 20,
    },
    grid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      marginHorizontal: -6,
    },
    actionContainer: {
      width: '50%',
      padding: 6,
    },
    actionCard: {
      borderRadius: 16,
      padding: 16,
      flexDirection: 'row',
      alignItems: 'center',
      minHeight: 90,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 3,
    },
    iconCircle: {
      width: 48,
      height: 48,
      borderRadius: 24,
      backgroundColor: 'rgba(255, 255, 255, 0.2)',
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 12,
    },
    textContainer: {
      flex: 1,
    },
    title: {
      fontSize: 14,
      fontWeight: '700',
      color: '#FFFFFF',
      marginBottom: 2,
    },
    subtitle: {
      fontSize: 11,
      fontWeight: '500',
      color: 'rgba(255, 255, 255, 0.8)',
    },
  });
