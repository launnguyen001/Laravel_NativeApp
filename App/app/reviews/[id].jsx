import { useEffect, useMemo, useState } from 'react';
import { Modal, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Text, TextInput } from '../../components/Typography';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { actions, selectors, useApp } from '../../lib/store';
import { useToast } from '../../components/Toast';
import { COLORS, RADIUS, SHADOW, SPACING } from '../../lib/theme';
import { formatNumber, timeAgo } from '../../lib/format';
import {
  Avatar,
  Button,
  EmptyState,
  ProductImage,
  ProgressBar,
  Rating,
  Screen,
  ScreenHeader,
} from '../../components/ui';

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: '5', label: '5 star' },
  { key: '4', label: '4 star' },
  { key: '3', label: '3 star' },
  { key: 'low', label: 'Critical' },
];

export default function ReviewsScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const toast = useToast();
  const state = useApp();
  const product = selectors.product(state, id);
  const reviews = useMemo(() => selectors.reviewsFor(state, id), [state, id]);
  const [filter, setFilter] = useState('all');
  const [writing, setWriting] = useState(false);
  const [draftRating, setDraftRating] = useState(5);
  const [draftText, setDraftText] = useState('');

  useEffect(() => {
    if (id) actions.loadReviews(id).catch(() => {});
  }, [id]);

  if (!product) {
    return (
      <Screen>
        <ScreenHeader title="Reviews" />
        <EmptyState icon="alert-circle-outline" title="Product not found" actionLabel="Go back" onAction={() => router.back()} />
      </Screen>
    );
  }

  const buckets = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: reviews.filter((r) => r.rating === star).length,
  }));

  const filtered = reviews.filter((review) => {
    if (filter === 'all') return true;
    if (filter === 'low') return review.rating <= 3;
    return review.rating === Number(filter);
  });

  const submit = () => {
    if (!selectors.user(state)) {
      toast('Sign in to write a review', 'info');
      setWriting(false);
      router.push('/login');
      return;
    }
    if (draftText.trim().length < 8) {
      toast('Please write at least a short sentence', 'error');
      return;
    }
    actions.addReview({ productId: product.id, rating: draftRating, text: draftText.trim() });
    setDraftText('');
    setDraftRating(5);
    setWriting(false);
    toast('Thanks! Your review is live');
  };

  return (
    <Screen>
      <ScreenHeader
        title="Reviews"
        subtitle={`${formatNumber(product.reviews)} ratings for ${product.name}`}
        right={
          <TouchableOpacity style={styles.writeBtn} onPress={() => setWriting(true)}>
            <Ionicons name="create-outline" size={15} color={COLORS.textInverse} />
            <Text style={styles.writeBtnText}>Write</Text>
          </TouchableOpacity>
        }
      />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <View style={styles.productRow}>
          <ProductImage product={product} size={56} />
          <View style={{ flex: 1 }}>
            <Text style={styles.productName} numberOfLines={1}>{product.name}</Text>
            <Rating value={product.rating} size={12} count={formatNumber(product.reviews)} />
          </View>
          <TouchableOpacity onPress={() => router.push(`/product/${product.id}`)}>
            <Text style={styles.viewProduct}>View</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.summary}>
          <View style={styles.bigRating}>
            <Text style={styles.bigValue}>{Number(product.rating).toFixed(1)}</Text>
            <Rating value={product.rating} size={12} showValue={false} />
            <Text style={styles.bigCount}>{formatNumber(product.reviews)} reviews</Text>
          </View>
          <View style={{ flex: 1, gap: SPACING.sm }}>
            {buckets.map((bucket) => (
              <View key={bucket.star} style={styles.bucketRow}>
                <Text style={styles.bucketStar}>{bucket.star}★</Text>
                <View style={{ flex: 1 }}>
                  <ProgressBar value={reviews.length ? bucket.count / reviews.length : 0} color={COLORS.accent} height={5} />
                </View>
                <Text style={styles.bucketCount}>{bucket.count}</Text>
              </View>
            ))}
          </View>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
          {FILTERS.map((option) => (
            <TouchableOpacity
              key={option.key}
              style={[styles.filterChip, filter === option.key && styles.filterChipActive]}
              onPress={() => setFilter(option.key)}
            >
              <Text style={[styles.filterText, filter === option.key && styles.filterTextActive]}>{option.label}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {filtered.length === 0 ? (
          <EmptyState
            icon="chatbubble-ellipses-outline"
            title="No reviews in this filter"
            message="Be the first to share your experience with this product."
            actionLabel="Write a review"
            onAction={() => setWriting(true)}
          />
        ) : (
          filtered.map((review) => (
            <View key={review.id} style={styles.review}>
              <View style={styles.reviewHeader}>
                <Avatar name={review.user} color={COLORS.primary} size={34} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.reviewUser}>{review.user}</Text>
                  <Text style={styles.reviewMeta}>Verified purchase · {timeAgo(review.date)}</Text>
                </View>
                <Rating value={review.rating} size={11} showValue={false} />
              </View>
              <Text style={styles.reviewText}>{review.text}</Text>
              <View style={styles.reviewFooter}>
                <TouchableOpacity style={styles.helpfulBtn} onPress={() => toast('Marked as helpful', 'info')}>
                  <Ionicons name="thumbs-up-outline" size={13} color={COLORS.textSecondary} />
                  <Text style={styles.helpfulText}>Helpful</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
        <View style={{ height: SPACING.xxl }} />
      </ScrollView>

      <Modal visible={writing} transparent animationType="slide" onRequestClose={() => setWriting(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.sheet}>
            <View style={styles.sheetHandle} />
            <Text style={styles.sheetTitle}>Rate this product</Text>
            <Text style={styles.sheetSubtitle}>{product.name}</Text>

            <View style={styles.starRow}>
              {[1, 2, 3, 4, 5].map((star) => (
                <TouchableOpacity key={star} onPress={() => setDraftRating(star)} hitSlop={6}>
                  <Ionicons
                    name={star <= draftRating ? 'star' : 'star-outline'}
                    size={32}
                    color={COLORS.accent}
                  />
                </TouchableOpacity>
              ))}
            </View>

            <TextInput
              style={styles.textArea}
              value={draftText}
              onChangeText={setDraftText}
              placeholder="What did you like or dislike? How did you use it?"
              placeholderTextColor={COLORS.textMuted}
              multiline
              numberOfLines={5}
              textAlignVertical="top"
            />

            <View style={styles.sheetActions}>
              <Button label="Cancel" variant="outline" onPress={() => setWriting(false)} style={{ flex: 1 }} />
              <Button label="Post review" onPress={submit} style={{ flex: 1 }} />
            </View>
          </View>
        </View>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  writeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.md,
    height: 36,
    borderRadius: RADIUS.full,
  },
  writeBtnText: { fontSize: 12, fontWeight: '700', color: COLORS.textInverse },
  content: { paddingHorizontal: SPACING.xl },
  productRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: RADIUS.lg,
    ...SHADOW.sm,
  },
  productName: { fontSize: 13, fontWeight: '600', color: COLORS.text, marginBottom: 3 },
  viewProduct: { fontSize: 12, fontWeight: '700', color: COLORS.primary },
  summary: {
    flexDirection: 'row',
    gap: SPACING.lg,
    marginTop: SPACING.lg,
    padding: SPACING.lg,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    ...SHADOW.sm,
  },
  bigRating: { alignItems: 'center', justifyContent: 'center', width: 90 },
  bigValue: { fontSize: 34, fontWeight: '800', color: COLORS.text },
  bigCount: { fontSize: 10, color: COLORS.textMuted, marginTop: 2 },
  bucketRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  bucketStar: { fontSize: 10, color: COLORS.textSecondary, width: 20 },
  bucketCount: { fontSize: 10, color: COLORS.textMuted, width: 20, textAlign: 'right' },
  filterRow: { gap: SPACING.sm, paddingVertical: SPACING.lg },
  filterChip: {
    paddingHorizontal: SPACING.md,
    height: 32,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterChipActive: { backgroundColor: COLORS.text, borderColor: COLORS.text },
  filterText: { fontSize: 11, fontWeight: '600', color: COLORS.textSecondary },
  filterTextActive: { color: COLORS.textInverse },
  review: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
    ...SHADOW.sm,
  },
  reviewHeader: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  reviewUser: { fontSize: 12, fontWeight: '700', color: COLORS.text },
  reviewMeta: { fontSize: 10, color: COLORS.textMuted, marginTop: 1 },
  reviewText: { fontSize: 12, color: COLORS.textSecondary, lineHeight: 19, marginTop: SPACING.md },
  reviewFooter: { flexDirection: 'row', marginTop: SPACING.md },
  helpfulBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: SPACING.md,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  helpfulText: { fontSize: 10, fontWeight: '600', color: COLORS.textSecondary },
  modalBackdrop: { flex: 1, backgroundColor: COLORS.overlay, justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    padding: SPACING.xl,
    paddingBottom: SPACING.xxl,
  },
  sheetHandle: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: COLORS.border, marginBottom: SPACING.lg },
  sheetTitle: { fontSize: 17, fontWeight: '800', color: COLORS.text, textAlign: 'center' },
  sheetSubtitle: { fontSize: 11, color: COLORS.textSecondary, textAlign: 'center', marginTop: 2 },
  starRow: { flexDirection: 'row', justifyContent: 'center', gap: SPACING.sm, marginVertical: SPACING.xl },
  textArea: {
    minHeight: 110,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    fontSize: 13,
    color: COLORS.text,
    marginBottom: SPACING.lg,
  },
  sheetActions: { flexDirection: 'row', gap: SPACING.sm },
});
