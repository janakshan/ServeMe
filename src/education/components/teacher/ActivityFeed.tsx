/**
 * Activity Feed Component
 * Displays recent activities with categorized tabs
 */

import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useEducationTheme, useScopedThemedStyles } from '@/contexts/ScopedThemeProviders';
import { ActivityFeedItem, ActivityType } from '@/types/teacher';

interface ActivityFeedProps {
  activities: ActivityFeedItem[];
  onActivityPress?: (activity: ActivityFeedItem) => void;
}

interface ActivityItemProps {
  activity: ActivityFeedItem;
  onPress?: (activity: ActivityFeedItem) => void;
}

function ActivityItem({ activity, onPress }: ActivityItemProps) {
  const theme = useEducationTheme();
  const { tokens } = theme;
  const styles = useScopedThemedStyles(createItemStyles, theme);

  const getActivityIcon = (type: ActivityType) => {
    switch (type) {
      case 'submission':
        return { name: 'document-text' as const, color: '#FF9500' };
      case 'enrollment':
        return { name: 'person-add' as const, color: '#34C759' };
      case 'message':
        return { name: 'mail' as const, color: '#007AFF' };
      case 'achievement':
        return { name: 'trophy' as const, color: '#FFD60A' };
      default:
        return { name: 'notifications' as const, color: tokens.colors.primary };
    }
  };

  const icon = getActivityIcon(activity.type);

  const handlePress = () => {
    if (onPress) {
      onPress(activity);
    } else {
      console.log('Activity pressed:', activity.id);
    }
  };

  return (
    <TouchableOpacity
      onPress={handlePress}
      activeOpacity={0.7}
      style={[
        styles.container,
        !activity.isRead && styles.unreadContainer,
      ]}
    >
      {/* Student Avatar */}
      <View style={styles.avatarContainer}>
        {activity.studentAvatar ? (
          <Image source={{ uri: activity.studentAvatar }} style={styles.avatar} />
        ) : (
          <View style={[styles.avatar, styles.avatarPlaceholder]}>
            <Ionicons name="person" size={20} color={tokens.colors.primary} />
          </View>
        )}
        {/* Activity Type Icon Badge */}
        <View style={[styles.iconBadge, { backgroundColor: icon.color }]}>
          <Ionicons name={icon.name} size={12} color="#FFFFFF" />
        </View>
      </View>

      {/* Activity Content */}
      <View style={styles.content}>
        <Text style={styles.text}>
          <Text style={styles.studentName}>{activity.studentName}</Text>
          {' '}
          <Text style={styles.activityText}>{activity.content}</Text>
        </Text>
        <View style={styles.footer}>
          <Text style={styles.timestamp}>{activity.timestamp}</Text>
          {activity.actionRequired && (
            <View style={styles.actionBadge}>
              <Text style={styles.actionText}>Action Required</Text>
            </View>
          )}
        </View>
      </View>

      {/* Unread Indicator */}
      {!activity.isRead && <View style={styles.unreadDot} />}

      {/* Chevron */}
      <Ionicons
        name="chevron-forward"
        size={20}
        color={tokens.colors.textSecondary}
      />
    </TouchableOpacity>
  );
}

export function ActivityFeed({ activities, onActivityPress }: ActivityFeedProps) {
  const theme = useEducationTheme();
  const { tokens } = theme;
  const styles = useScopedThemedStyles(createStyles, theme);

  const [selectedTab, setSelectedTab] = useState<ActivityType | 'all'>('all');

  const tabs = [
    { id: 'all' as const, label: 'All', icon: 'grid-outline' as const },
    { id: 'enrollment' as const, label: 'Enrollments', icon: 'person-add-outline' as const },
    { id: 'submission' as const, label: 'Submissions', icon: 'document-text-outline' as const },
    { id: 'message' as const, label: 'Messages', icon: 'mail-outline' as const },
  ];

  const filteredActivities =
    selectedTab === 'all'
      ? activities
      : activities.filter((activity) => activity.type === selectedTab);

  const renderTabButton = (tab: typeof tabs[0]) => {
    const isSelected = selectedTab === tab.id;
    return (
      <TouchableOpacity
        key={tab.id}
        onPress={() => setSelectedTab(tab.id)}
        style={[
          styles.tabButton,
          isSelected && styles.tabButtonSelected,
        ]}
      >
        <Ionicons
          name={tab.icon}
          size={18}
          color={isSelected ? tokens.colors.onPrimary : tokens.colors.textSecondary}
        />
        <Text
          style={[
            styles.tabLabel,
            isSelected && styles.tabLabelSelected,
          ]}
        >
          {tab.label}
        </Text>
      </TouchableOpacity>
    );
  };

  const renderItem = ({ item }: { item: ActivityFeedItem }) => (
    <ActivityItem activity={item} onPress={onActivityPress} />
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Ionicons name="file-tray-outline" size={48} color={tokens.colors.textSecondary} />
      <Text style={styles.emptyText}>No activities yet</Text>
      <Text style={styles.emptySubtext}>Activities will appear here</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Tab Bar */}
      <View style={styles.tabBar}>
        {tabs.map(renderTabButton)}
      </View>

      {/* Activity List */}
      <FlatList
        data={filteredActivities}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={renderEmptyState}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const createStyles = (tokens: any) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: tokens.colors.background,
    },
    tabBar: {
      flexDirection: 'row',
      paddingHorizontal: 20,
      paddingVertical: 12,
      gap: 8,
      backgroundColor: tokens.colors.surface,
      borderBottomWidth: 1,
      borderBottomColor: tokens.colors.border,
    },
    tabButton: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingVertical: 8,
      paddingHorizontal: 12,
      borderRadius: 20,
      backgroundColor: tokens.colors.surfaceVariant,
    },
    tabButtonSelected: {
      backgroundColor: tokens.colors.primary,
    },
    tabLabel: {
      fontSize: 12,
      fontWeight: '600',
      color: tokens.colors.textSecondary,
    },
    tabLabelSelected: {
      color: tokens.colors.onPrimary,
    },
    listContent: {
      paddingVertical: 8,
    },
    emptyState: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 60,
    },
    emptyText: {
      fontSize: 16,
      fontWeight: '600',
      color: tokens.colors.text,
      marginTop: 16,
      marginBottom: 4,
    },
    emptySubtext: {
      fontSize: 14,
      color: tokens.colors.textSecondary,
    },
  });

const createItemStyles = (tokens: any) =>
  StyleSheet.create({
    container: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 16,
      paddingHorizontal: 20,
      backgroundColor: tokens.colors.surface,
      borderBottomWidth: 1,
      borderBottomColor: tokens.colors.border,
    },
    unreadContainer: {
      backgroundColor: tokens.colors.surfaceVariant,
    },
    avatarContainer: {
      position: 'relative',
      marginRight: 12,
    },
    avatar: {
      width: 44,
      height: 44,
      borderRadius: 22,
    },
    avatarPlaceholder: {
      backgroundColor: tokens.colors.surfaceVariant,
      justifyContent: 'center',
      alignItems: 'center',
    },
    iconBadge: {
      position: 'absolute',
      bottom: -2,
      right: -2,
      width: 22,
      height: 22,
      borderRadius: 11,
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 2,
      borderColor: tokens.colors.surface,
    },
    content: {
      flex: 1,
      marginRight: 8,
    },
    text: {
      fontSize: 14,
      lineHeight: 20,
      marginBottom: 6,
    },
    studentName: {
      fontWeight: '700',
      color: tokens.colors.text,
    },
    activityText: {
      fontWeight: '400',
      color: tokens.colors.text,
    },
    footer: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    timestamp: {
      fontSize: 12,
      color: tokens.colors.textSecondary,
    },
    actionBadge: {
      backgroundColor: '#FF3B30',
      paddingHorizontal: 8,
      paddingVertical: 2,
      borderRadius: 10,
    },
    actionText: {
      fontSize: 10,
      fontWeight: '600',
      color: '#FFFFFF',
    },
    unreadDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: tokens.colors.primary,
      marginRight: 8,
    },
  });
