/**
 * FitAdvisorScreen — AI body measurement and shape input.
 * Matches the design: height/weight inputs, body shape grid selector.
 */

import React, {useState} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  StatusBar,
} from 'react-native';
import {COLORS, FONTS, SPACING, BORDER_RADIUS, BODY_SHAPES} from '../utils/constants';
import type {BodyShapeId} from '../utils/constants';
import {useNavigation} from '@react-navigation/native';

const BODY_SHAPE_ICONS: Record<string, string> = {
  hourglass: '⏳',
  triangle: '△',
  apple: '○',
  rectangle: '□',
  invTriangle: '▽',
  pear: '◆',
};

export default function FitAdvisorScreen() {
  const navigation = useNavigation();
  const [height, setHeight] = useState('175');
  const [weight, setWeight] = useState('68');
  const [bodyShape, setBodyShape] = useState<BodyShapeId>('hourglass');

  const handleGetRecommendation = () => {
    // TODO: Implement size recommendation algorithm
    // For now, just show an alert or navigate
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.white} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.goBack()}>
          <Text style={styles.backArrow}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>AI Fit Advisor</Text>
        <View style={styles.backBtn} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        {/* Info Banner */}
        <View style={styles.infoBanner}>
          <Text style={styles.infoIcon}>ℹ️</Text>
          <Text style={styles.infoText}>
            Provide your measurements for our AI to recommend the perfect size
            and fit for your body type.
          </Text>
        </View>

        {/* Measurements */}
        <Text style={styles.sectionTitle}>Measurements</Text>
        <View style={styles.measurementsRow}>
          <View style={styles.measurementField}>
            <Text style={styles.fieldLabel}>HEIGHT (CM)</Text>
            <View style={styles.inputRow}>
              <TextInput
                style={styles.measurementInput}
                value={height}
                onChangeText={setHeight}
                keyboardType="numeric"
                maxLength={3}
              />
              <Text style={styles.unitLabel}>cm</Text>
            </View>
          </View>

          <View style={styles.measurementField}>
            <Text style={styles.fieldLabel}>WEIGHT (KG)</Text>
            <View style={styles.inputRow}>
              <TextInput
                style={styles.measurementInput}
                value={weight}
                onChangeText={setWeight}
                keyboardType="numeric"
                maxLength={3}
              />
              <View style={styles.unitBadge}>
                <Text style={styles.unitBadgeText}>kg</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Body Shape */}
        <Text style={styles.sectionTitle}>Body Shape</Text>
        <View style={styles.shapeGrid}>
          {BODY_SHAPES.map(shape => (
            <TouchableOpacity
              key={shape.id}
              style={[
                styles.shapeCard,
                bodyShape === shape.id && styles.shapeCardActive,
              ]}
              onPress={() => setBodyShape(shape.id)}>
              <View
                style={[
                  styles.shapeIconContainer,
                  bodyShape === shape.id && styles.shapeIconActive,
                ]}>
                <Text style={styles.shapeIcon}>
                  {BODY_SHAPE_ICONS[shape.id]}
                </Text>
              </View>
              <Text
                style={[
                  styles.shapeLabel,
                  bodyShape === shape.id && styles.shapeLabelActive,
                ]}>
                {shape.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Get Recommendation Button */}
        <TouchableOpacity
          style={styles.recommendBtn}
          onPress={handleGetRecommendation}>
          <Text style={styles.recommendBtnText}>Get Size Recommendation</Text>
        </TouchableOpacity>

        {/* Size Result (placeholder) */}
        <View style={styles.resultCard}>
          <Text style={styles.resultTitle}>Recommended Size</Text>
          <View style={styles.sizeCircle}>
            <Text style={styles.sizeText}>M</Text>
          </View>
          <Text style={styles.resultSubtext}>
            Based on your measurements and body type
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.xxl,
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.md,
  },
  backBtn: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backArrow: {
    fontSize: 24,
    color: COLORS.text,
  },
  headerTitle: {
    fontSize: FONTS.sizes.xl,
    fontWeight: '700',
    color: COLORS.text,
  },
  scrollContent: {
    paddingHorizontal: SPACING.xxl,
    paddingBottom: 120,
  },
  infoBanner: {
    flexDirection: 'row',
    backgroundColor: COLORS.surfaceAlt,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.lg,
    marginBottom: SPACING.xxl,
    gap: SPACING.md,
    alignItems: 'flex-start',
  },
  infoIcon: {
    fontSize: 18,
  },
  infoText: {
    flex: 1,
    fontSize: FONTS.sizes.md,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
  sectionTitle: {
    fontSize: FONTS.sizes.xl,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.lg,
  },
  measurementsRow: {
    flexDirection: 'row',
    gap: SPACING.lg,
    marginBottom: SPACING.xxl,
  },
  measurementField: {
    flex: 1,
  },
  fieldLabel: {
    fontSize: FONTS.sizes.xs,
    fontWeight: '600',
    color: COLORS.textSecondary,
    letterSpacing: 0.5,
    marginBottom: SPACING.sm,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: SPACING.lg,
    height: 52,
  },
  measurementInput: {
    flex: 1,
    fontSize: FONTS.sizes.xl,
    fontWeight: '700',
    color: COLORS.text,
  },
  unitLabel: {
    fontSize: FONTS.sizes.md,
    color: COLORS.textMuted,
    fontWeight: '500',
  },
  unitBadge: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    borderRadius: BORDER_RADIUS.sm,
  },
  unitBadgeText: {
    fontSize: FONTS.sizes.xs,
    fontWeight: '700',
    color: COLORS.white,
  },
  shapeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
    marginBottom: SPACING.xxl,
  },
  shapeCard: {
    width: '30%',
    alignItems: 'center',
    paddingVertical: SPACING.lg,
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  shapeCardActive: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.secondary,
  },
  shapeIconContainer: {
    width: 48,
    height: 48,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  shapeIconActive: {
    backgroundColor: COLORS.primary,
  },
  shapeIcon: {
    fontSize: 22,
  },
  shapeLabel: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  shapeLabelActive: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  recommendBtn: {
    height: 52,
    backgroundColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.sm,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.xxl,
  },
  recommendBtnText: {
    fontSize: FONTS.sizes.lg,
    fontWeight: '700',
    color: COLORS.white,
  },
  resultCard: {
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.xxl,
  },
  resultTitle: {
    fontSize: FONTS.sizes.lg,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: SPACING.lg,
  },
  sizeCircle: {
    width: 80,
    height: 80,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  sizeText: {
    fontSize: 32,
    fontWeight: '800',
    color: COLORS.white,
  },
  resultSubtext: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textMuted,
    textAlign: 'center',
  },
});
