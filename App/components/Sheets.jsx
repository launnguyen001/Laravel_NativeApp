import { Modal, View, TouchableOpacity, StyleSheet } from 'react-native';
import { Text } from './Typography';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, RADIUS, SHADOW } from '../lib/theme';

export function ConfirmDialog({ visible, title, message, confirmLabel = 'Confirm', destructive = false, onConfirm, onCancel }) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={styles.backdrop}>
        <View style={styles.dialogCard}>
          <View style={[styles.dialogIcon, { backgroundColor: destructive ? '#FEF2F2' : '#EFF6FF' }]}>
            <Ionicons name={destructive ? 'warning-outline' : 'help-circle-outline'} size={26} color={destructive ? COLORS.danger : COLORS.primary} />
          </View>
          <Text style={styles.dialogTitle}>{title}</Text>
          {message ? <Text style={styles.dialogMessage}>{message}</Text> : null}
          <View style={styles.dialogActions}>
            <TouchableOpacity style={[styles.dialogBtn, styles.dialogCancel]} onPress={onCancel}>
              <Text style={styles.dialogCancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.dialogBtn, { backgroundColor: destructive ? COLORS.danger : COLORS.primary }]}
              onPress={onConfirm}
            >
              <Text style={styles.dialogConfirmText}>{confirmLabel}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

export function ActionSheet({ visible, title, options, onSelect, onCancel }) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onCancel}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.sheetHandle} />
          {title ? <Text style={styles.sheetTitle}>{title}</Text> : null}
          {options.map((opt) => {
            const color = opt.color || COLORS.text;
            const bg = opt.bg || `${color}14`;
            return (
              <TouchableOpacity
                key={opt.value}
                style={[styles.sheetOption, { backgroundColor: bg }]}
                onPress={() => onSelect(opt)}
              >
                {opt.icon ? <Ionicons name={opt.icon} size={18} color={color} /> : null}
                <Text style={[styles.sheetOptionText, { color }]}>{opt.label}</Text>
                {opt.current ? <Ionicons name="checkmark" size={18} color={color} /> : null}
              </TouchableOpacity>
            );
          })}
          <TouchableOpacity style={styles.sheetCancel} onPress={onCancel}>
            <Text style={styles.sheetCancelText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15,23,42,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.xl,
  },
  dialogCard: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.xl,
    alignItems: 'center',
    ...SHADOW.lg,
  },
  dialogIcon: {
    width: 52,
    height: 52,
    borderRadius: RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  dialogTitle: { fontSize: 16, fontWeight: '700', color: COLORS.text, textAlign: 'center' },
  dialogMessage: { fontSize: 13, color: COLORS.textSecondary, textAlign: 'center', marginTop: SPACING.sm, lineHeight: 18 },
  dialogActions: { flexDirection: 'row', gap: SPACING.sm, marginTop: SPACING.lg, alignSelf: 'stretch' },
  dialogBtn: {
    flex: 1,
    height: 44,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dialogCancel: { backgroundColor: COLORS.surfaceAlt },
  dialogCancelText: { fontSize: 14, fontWeight: '600', color: COLORS.textSecondary },
  dialogConfirmText: { fontSize: 14, fontWeight: '700', color: COLORS.surface },
  sheet: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    paddingVertical: SPACING.lg,
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.xxl,
    ...SHADOW.lg,
  },
  sheetHandle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.border,
    marginBottom: SPACING.lg,
  },
  sheetTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: SPACING.lg,
  },
  sheetOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 46,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    marginBottom: SPACING.sm,
  },
  sheetOptionText: { fontSize: 14, fontWeight: '600' },
  sheetCancel: {
    height: 46,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.surfaceAlt,
    marginTop: SPACING.xs,
  },
  sheetCancelText: { fontSize: 15, fontWeight: '600', color: COLORS.textSecondary },
});