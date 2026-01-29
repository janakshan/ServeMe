/**
 * Teacher Dashboard Header Component
 * Header for teacher home dashboard with gradient background and greeting
 */

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useEducationTheme, useScopedThemedStyles } from '@/contexts/ScopedThemeProviders';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';

interface TeacherDashboardHeaderProps {
  teacherName: string;
  teacherAvatar?: string;
  onNotificationPress?: () => void;
}

export function TeacherDashboardHeader({
  teacherName,
  teacherAvatar,
  onNotificationPress,
}: TeacherDashboardHeaderProps) {
  const theme = useEducationTheme();
  const { tokens, getGradient } = theme;
  const insets = useSafeAreaInsets();
  const styles = useScopedThemedStyles((tokens: any) => createStyles(tokens, insets), theme);

  const backgroundGradient = getGradient('header');

  const getTimeBasedGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  const handleProfilePress = () => {
    // TODO: Navigate to teacher profile
    console.log('Navigate to teacher profile');
  };

  const handleNotificationPress = () => {
    if (onNotificationPress) {
      onNotificationPress();
    } else {
      // TODO: Navigate to notifications
      console.log('Navigate to notifications');
    }
  };

  return (
    <LinearGradient
      colors={backgroundGradient.colors as any}
      start={{ x: backgroundGradient.direction.x, y: backgroundGradient.direction.y }}
      end={{ x: 1, y: 1 }}
      style={styles.headerContainer}
    >
      {/* Header Top Row */}
      <View style={styles.headerTop}>
        <View style={styles.brandingContainer}>
          <View style={styles.brandingIcon}>
            <Ionicons
              name="school"
              size={20}
              color={tokens.colors.onPrimary}
            />
          </View>
          <Text style={styles.brandingText}>ServeMe Edu</Text>
          <View style={styles.teacherBadge}>
            <Text style={styles.badgeText}>TEACHER</Text>
          </View>
        </View>

        <TouchableOpacity
          onPress={handleNotificationPress}
          style={styles.notificationButton}
        >
          <Ionicons
            name="notifications-outline"
            size={24}
            color={tokens.colors.onPrimary}
          />
          {/* Notification Badge */}
          <View style={styles.notificationBadge}>
            <Text style={styles.badgeCount}>3</Text>
          </View>
        </TouchableOpacity>
      </View>

      {/* Greeting Section */}
      <View style={styles.greetingSection}>
        <View style={styles.greetingContent}>
          <Text style={styles.greetingText}>{getTimeBasedGreeting()}</Text>
          <Text style={styles.teacherName}>{teacherName}</Text>
          <Text style={styles.subtitle}>Welcome to your dashboard</Text>
        </View>

        <TouchableOpacity
          onPress={handleProfilePress}
          style={styles.avatarContainer}
        >
          {teacherAvatar ? (
            <Image source={{ uri: teacherAvatar }} style={styles.avatar} />
          ) : (
            <View style={[styles.avatar, styles.avatarPlaceholder]}>
              <Ionicons
                name="person"
                size={32}
                color={tokens.colors.primary}
              />
            </View>
          )}
        </TouchableOpacity>
      </View>
    </LinearGradient>
  );
}

const createStyles = (tokens: any, insets: any) =>
  StyleSheet.create({
    headerContainer: {
      paddingTop: insets.top + 12,
      paddingBottom: 24,
      paddingHorizontal: 20,
    },
    headerTop: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 24,
    },
    brandingContainer: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    brandingIcon: {
      width: 32,
      height: 32,
      borderRadius: 8,
      backgroundColor: 'rgba(255, 255, 255, 0.2)',
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 8,
    },
    brandingText: {
      fontSize: 16,
      fontWeight: '700',
      color: tokens.colors.onPrimary,
      marginRight: 8,
    },
    teacherBadge: {
      backgroundColor: 'rgba(255, 255, 255, 0.25)',
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 12,
    },
    badgeText: {
      fontSize: 10,
      fontWeight: '700',
      color: tokens.colors.onPrimary,
      letterSpacing: 0.5,
    },
    notificationButton: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: 'rgba(255, 255, 255, 0.2)',
      justifyContent: 'center',
      alignItems: 'center',
      position: 'relative',
    },
    notificationBadge: {
      position: 'absolute',
      top: 6,
      right: 6,
      backgroundColor: '#FF3B30',
      borderRadius: 8,
      minWidth: 16,
      height: 16,
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 2,
      borderColor: tokens.colors.primary,
    },
    badgeCount: {
      fontSize: 10,
      fontWeight: '700',
      color: '#FFFFFF',
    },
    greetingSection: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    greetingContent: {
      flex: 1,
    },
    greetingText: {
      fontSize: 14,
      fontWeight: '500',
      color: 'rgba(255, 255, 255, 0.9)',
      marginBottom: 4,
    },
    teacherName: {
      fontSize: 24,
      fontWeight: '700',
      color: tokens.colors.onPrimary,
      marginBottom: 4,
    },
    subtitle: {
      fontSize: 13,
      fontWeight: '400',
      color: 'rgba(255, 255, 255, 0.8)',
    },
    avatarContainer: {
      marginLeft: 16,
    },
    avatar: {
      width: 60,
      height: 60,
      borderRadius: 30,
      borderWidth: 3,
      borderColor: 'rgba(255, 255, 255, 0.3)',
    },
    avatarPlaceholder: {
      backgroundColor: 'rgba(255, 255, 255, 0.9)',
      justifyContent: 'center',
      alignItems: 'center',
    },
  });
