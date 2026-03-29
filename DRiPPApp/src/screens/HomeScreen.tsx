/**
 * HomeScreen — Main dashboard for DRiPP.
 * Matches design: Welcome, featured collection banner, Quick Actions,
 * Saved Looks horizontal carousel.
 */

import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ImageBackground,
  FlatList,
  Image,
  StatusBar,
} from 'react-native';
import {COLORS, FONTS, SPACING, BORDER_RADIUS} from '../utils/constants';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import type {RootStackParamList} from '../types/navigation';
import {useNavigation} from '@react-navigation/native';

export default function HomeScreen() {
  const navigation = useNavigation<any>();

  const savedLooks = [
    {id: '1', color: '#F5A623', label: 'Look 1'},
    {id: '2', color: '#4A90D9', label: 'Look 2'},
    {id: '3', color: '#7B68EE', label: 'Look 3'},
    {id: '4', color: '#E74C3C', label: 'Look 4'},
  ];

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.white} />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.welcomeText}>Welcome back,</Text>
            <Text style={styles.userName}>Alex Morgan</Text>
          </View>
          <TouchableOpacity style={styles.settingsBtn}>
            <Text style={styles.settingsIcon}>⚙️</Text>
          </TouchableOpacity>
        </View>

        {/* Featured Collection Banner */}
        <TouchableOpacity style={styles.bannerContainer} activeOpacity={0.9}>
          <View style={styles.bannerGradient}>
            <View style={styles.bannerContent}>
              <Text style={styles.bannerTag}>JUST ARRIVED</Text>
              <Text style={styles.bannerTitle}>Summer{'\n'}Collection</Text>
              <TouchableOpacity style={styles.exploreBtn}>
                <Text style={styles.exploreBtnText}>Explore Now</Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableOpacity>

        {/* Quick Actions */}
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.quickActions}>
          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('ARTryOn')}>
            <View
              style={[styles.actionIcon, {backgroundColor: COLORS.secondary}]}>
              <Text style={styles.actionEmoji}>📷</Text>
            </View>
            <Text style={styles.actionLabel}>AR Camera</Text>
            <Text style={styles.actionSub}>Try on instantly</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('FitAdvisor')}>
            <View
              style={[
                styles.actionIcon,
                {backgroundColor: '#E8F4FD'},
              ]}>
              <Text style={styles.actionEmoji}>💬</Text>
            </View>
            <Text style={styles.actionLabel}>Fit Advisor</Text>
            <Text style={styles.actionSub}>Get sized up</Text>
          </TouchableOpacity>
        </View>

        {/* Saved Looks */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Saved Looks</Text>
          <TouchableOpacity>
            <Text style={styles.viewAllText}>View All</Text>
          </TouchableOpacity>
        </View>
        <FlatList
          data={savedLooks}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.looksContainer}
          renderItem={({item}) => (
            <TouchableOpacity style={styles.lookCard}>
              <View
                style={[
                  styles.lookImage,
                  {backgroundColor: item.color},
                ]}>
                <Text style={styles.lookEmoji}>👕</Text>
              </View>
              <Text style={styles.lookLabel}>{item.label}</Text>
            </TouchableOpacity>
          )}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.xxl,
    paddingTop: SPACING.xxl,
    marginBottom: SPACING.xl,
  },
  welcomeText: {
    fontSize: FONTS.sizes.md,
    color: COLORS.textSecondary,
  },
  userName: {
    fontSize: FONTS.sizes.xxl,
    fontWeight: '800',
    color: COLORS.text,
  },
  settingsBtn: {
    width: 44,
    height: 44,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  settingsIcon: {
    fontSize: 20,
  },
  bannerContainer: {
    marginHorizontal: SPACING.xxl,
    borderRadius: BORDER_RADIUS.lg,
    overflow: 'hidden',
    marginBottom: SPACING.xxl,
  },
  bannerGradient: {
    backgroundColor: COLORS.primaryDark,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.xxl,
    minHeight: 180,
    justifyContent: 'center',
  },
  bannerContent: {},
  bannerTag: {
    fontSize: FONTS.sizes.xs,
    fontWeight: '700',
    color: COLORS.primaryLight,
    letterSpacing: 1,
    marginBottom: SPACING.sm,
  },
  bannerTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: COLORS.white,
    lineHeight: 34,
    marginBottom: SPACING.lg,
  },
  exploreBtn: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.white,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.sm,
  },
  exploreBtnText: {
    fontSize: FONTS.sizes.md,
    fontWeight: '700',
    color: COLORS.text,
  },
  sectionTitle: {
    fontSize: FONTS.sizes.xl,
    fontWeight: '700',
    color: COLORS.text,
    paddingHorizontal: SPACING.xxl,
    marginBottom: SPACING.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.xxl,
    marginBottom: SPACING.lg,
    marginTop: SPACING.xl,
  },
  viewAllText: {
    fontSize: FONTS.sizes.md,
    color: COLORS.primary,
    fontWeight: '600',
  },
  quickActions: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.xxl,
    gap: SPACING.lg,
    marginBottom: SPACING.md,
  },
  actionCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.xl,
    alignItems: 'center',
  },
  actionIcon: {
    width: 52,
    height: 52,
    borderRadius: BORDER_RADIUS.full,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  actionEmoji: {
    fontSize: 22,
  },
  actionLabel: {
    fontSize: FONTS.sizes.lg,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 2,
  },
  actionSub: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textMuted,
  },
  looksContainer: {
    paddingHorizontal: SPACING.xxl,
    gap: SPACING.md,
  },
  lookCard: {
    alignItems: 'center',
  },
  lookImage: {
    width: 100,
    height: 120,
    borderRadius: BORDER_RADIUS.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  lookEmoji: {
    fontSize: 32,
  },
  lookLabel: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
});
