/**
 * WardrobeScreen — Garment catalog browser for DRiPP.
 */

import React, {useState} from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
} from 'react-native';
import {COLORS, FONTS, SPACING, BORDER_RADIUS} from '../utils/constants';
import {SAMPLE_GARMENTS, toCatalogItems} from '../services/GarmentCatalogService';
import {useNavigation} from '@react-navigation/native';
import type {GarmentCategory} from '../types/garment';

const CATEGORIES: {id: GarmentCategory | 'all'; label: string}[] = [
  {id: 'all', label: 'All'},
  {id: 'top', label: 'Tops'},
  {id: 'outerwear', label: 'Outerwear'},
  {id: 'bottom', label: 'Bottoms'},
  {id: 'fullbody', label: 'Full Body'},
];

export default function WardrobeScreen() {
  const navigation = useNavigation<any>();
  const [selectedCategory, setSelectedCategory] = useState<
    GarmentCategory | 'all'
  >('all');

  const catalogItems = toCatalogItems(SAMPLE_GARMENTS);
  const filteredItems =
    selectedCategory === 'all'
      ? catalogItems
      : catalogItems.filter(item => item.category === selectedCategory);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.white} />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Wardrobe</Text>
        <Text style={styles.subtitle}>{catalogItems.length} items available</Text>
      </View>

      {/* Category Filter */}
      <FlatList
        data={CATEGORIES}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoryList}
        keyExtractor={item => item.id}
        renderItem={({item}) => (
          <TouchableOpacity
            style={[
              styles.categoryChip,
              selectedCategory === item.id && styles.categoryChipActive,
            ]}
            onPress={() => setSelectedCategory(item.id)}>
            <Text
              style={[
                styles.categoryText,
                selectedCategory === item.id && styles.categoryTextActive,
              ]}>
              {item.label}
            </Text>
          </TouchableOpacity>
        )}
      />

      {/* Garment Grid */}
      <FlatList
        data={filteredItems}
        numColumns={2}
        contentContainerStyle={styles.grid}
        columnWrapperStyle={styles.gridRow}
        showsVerticalScrollIndicator={false}
        keyExtractor={item => item.id}
        renderItem={({item}) => (
          <TouchableOpacity
            style={styles.garmentCard}
            onPress={() => navigation.navigate('ARTryOn', {garmentId: item.id})}>
            <View
              style={[styles.garmentPreview, {backgroundColor: item.color}]}>
              <Text style={styles.garmentEmoji}>👕</Text>
              {item.isNew && (
                <View style={styles.newBadge}>
                  <Text style={styles.newBadgeText}>NEW</Text>
                </View>
              )}
            </View>
            <View style={styles.garmentInfo}>
              <Text style={styles.garmentName} numberOfLines={1}>
                {item.name}
              </Text>
              <Text style={styles.garmentPrice}>${item.price.toFixed(2)}</Text>
            </View>
            <TouchableOpacity style={styles.tryOnBtn}>
              <Text style={styles.tryOnBtnText}>Try On</Text>
            </TouchableOpacity>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  header: {
    paddingHorizontal: SPACING.xxl,
    paddingTop: SPACING.xxl,
    marginBottom: SPACING.lg,
  },
  title: {
    fontSize: FONTS.sizes.xxxl,
    fontWeight: '800',
    color: COLORS.text,
  },
  subtitle: {
    fontSize: FONTS.sizes.md,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  categoryList: {
    paddingHorizontal: SPACING.xxl,
    gap: SPACING.sm,
    marginBottom: SPACING.xl,
  },
  categoryChip: {
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  categoryChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  categoryText: {
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  categoryTextActive: {
    color: COLORS.white,
  },
  grid: {
    paddingHorizontal: SPACING.xxl,
    paddingBottom: 100,
  },
  gridRow: {
    gap: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  garmentCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    overflow: 'hidden',
  },
  garmentPreview: {
    height: 160,
    justifyContent: 'center',
    alignItems: 'center',
  },
  garmentEmoji: {
    fontSize: 48,
  },
  newBadge: {
    position: 'absolute',
    top: SPACING.sm,
    right: SPACING.sm,
    backgroundColor: COLORS.accent,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    borderRadius: BORDER_RADIUS.sm,
  },
  newBadgeText: {
    fontSize: FONTS.sizes.xs,
    fontWeight: '700',
    color: COLORS.white,
  },
  garmentInfo: {
    padding: SPACING.md,
  },
  garmentName: {
    fontSize: FONTS.sizes.md,
    fontWeight: '700',
    color: COLORS.text,
  },
  garmentPrice: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  tryOnBtn: {
    marginHorizontal: SPACING.md,
    marginBottom: SPACING.md,
    paddingVertical: SPACING.sm,
    backgroundColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.sm,
    alignItems: 'center',
  },
  tryOnBtnText: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '700',
    color: COLORS.white,
  },
});
