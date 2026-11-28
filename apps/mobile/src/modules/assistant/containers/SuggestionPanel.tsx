import { useRouter } from 'expo-router';
import { ArrowRight, ChevronRight } from 'lucide-react-native';
import { canTransition } from '@truck-parking/shared';
import type {
  AssistantSuggestion,
  ParkingRequest,
  ParkingRequestStatus,
} from '@truck-parking/shared';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSpotLabel, useUpdateRequestStatus } from '@/api/queries';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { StatusBadge } from '@/components/StatusBadge';
import { Button } from '@/components/ui/Button';
import { interaction } from '@/components/ui/interaction';
import { STATUS_LABELS, TRUCK_TYPE_LABELS } from '@/constants/labels';
import { colors, radii, sizes, spacing, typography } from '@/constants/theme';
import { useLayout } from '@/hooks/useLayout';
import { formatDateTime } from '@/lib/format';
import { SpotPicker } from '@/components/SpotPicker';
import { useSpotSelection } from '@/hooks/useSpotSelection';
import { actionFor } from '@/modules/detail/utils/actions';
import { confirmCopy } from '@/lib/confirm';

interface SuggestionPanelProps {
  suggestion: AssistantSuggestion;
  request: ParkingRequest;
  fromStatus: ParkingRequestStatus;
}

export function SuggestionPanel({ suggestion, request, fromStatus }: SuggestionPanelProps) {
  const router = useRouter();
  const { isWide } = useLayout();
  const update = useUpdateRequestStatus(request.id);
  const applied = update.isSuccess;
  const [dismissed, setDismissed] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const { status } = suggestion;
  const needsSpot = status === 'approved';
  const selection = useSpotSelection(request, needsSpot && !applied, suggestion.parkingSpotId);
  const spotLabel = useSpotLabel(request.parkingSpotId);
  const finalStatus = status === 'rejected' || status === 'checked_out' ? status : null;

  if (dismissed) return null;
  const stale = !applied && !canTransition(request.status, status);

  const confirm = () => {
    if (status === 'approved') {
      const parkingSpotId = selection.validate();
      if (parkingSpotId) update.mutate({ status, parkingSpotId });
    } else if (finalStatus) {
      setConfirming(true);
    } else {
      update.mutate({ status });
    }
  };

  const open = () => {
    const href = { pathname: '/requests/[id]', params: { id: request.id } } as const;
    return isWide ? router.replace(href) : router.push(href);
  };

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.overline}>SUGGESTED ACTION</Text>
        <View style={[styles.state, applied && styles.stateApplied]}>
          <Text style={[styles.stateText, applied && styles.stateTextApplied]}>
            {applied ? 'Applied' : 'Not applied'}
          </Text>
        </View>
      </View>
      <Text style={styles.title}>{actionFor(status).label} request</Text>
      <View style={styles.summary}>
        <View style={styles.summaryRow}>
          <Text numberOfLines={1} style={styles.name}>
            {request.driverName}
          </Text>
          <StatusBadge status={request.status} />
        </View>
        <Text style={styles.meta}>
          {request.licensePlate} · {TRUCK_TYPE_LABELS[request.truckType]}
        </Text>
        <Text style={styles.meta}>
          {formatDateTime(request.requestedFrom)} → {formatDateTime(request.requestedUntil)}
        </Text>
        <Text style={styles.id}>{request.id}</Text>
      </View>
      <Text style={styles.sectionLabel}>{applied ? 'Change applied' : 'Proposed change'}</Text>
      <View style={styles.change}>
        <StatusBadge status={fromStatus} />
        <ArrowRight size={sizes.iconSm} color={colors.text2} />
        <StatusBadge status={status} />
      </View>
      {needsSpot && !applied && <SpotPicker selection={selection} error={update.error?.message} />}
      {needsSpot && applied && spotLabel && (
        <Text style={styles.sectionLabel}>Spot {spotLabel}</Text>
      )}
      {applied ? (
        <>
          <Text accessibilityLiveRegion="polite" style={styles.success}>
            Applied just now. The request is now {STATUS_LABELS[request.status]}.
            {spotLabel ? ` Spot ${spotLabel} assigned.` : ''}
          </Text>
          <Pressable
            accessibilityRole="link"
            onPress={open}
            style={(state) => [styles.open, interaction(state)]}
          >
            <Text style={styles.openText}>Open request</Text>
            <ChevronRight size={sizes.iconSm} color={colors.primary} />
          </Pressable>
        </>
      ) : (
        <>
          {!needsSpot && update.error && (
            <Text accessibilityRole="alert" style={styles.error}>
              {update.error.message}
            </Text>
          )}
          {stale && (
            <Text accessibilityRole="alert" style={styles.error}>
              No longer applicable. The request is now {STATUS_LABELS[request.status]}.
            </Text>
          )}
          <Text style={styles.note}>
            Nothing has changed yet. The request stays {STATUS_LABELS[request.status]} until you
            confirm.
          </Text>
          <View style={styles.actions}>
            <Button
              label="Dismiss"
              variant="secondary"
              onPress={() => setDismissed(true)}
              style={styles.action}
            />
            <Button
              label={update.isError ? 'Retry' : 'Confirm'}
              disabled={stale}
              loading={update.isPending}
              onPress={confirm}
              style={styles.action}
            />
          </View>
        </>
      )}
      {finalStatus && (
        <ConfirmDialog
          visible={confirming}
          {...confirmCopy(finalStatus, request, spotLabel)}
          loading={update.isPending}
          onConfirm={() =>
            update.mutate({ status: finalStatus }, { onSettled: () => setConfirming(false) })
          }
          onCancel={() => setConfirming(false)}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    alignSelf: 'stretch',
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radii.dialog,
    borderWidth: 1.5,
    borderColor: colors.primaryBorder,
    backgroundColor: colors.surface,
  },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  overline: { ...typography.overline, color: colors.primary },
  state: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radii.pill,
    backgroundColor: colors.skeleton,
  },
  stateApplied: { backgroundColor: '#DAF3E3' },
  stateText: { ...typography.labelStrong, color: colors.text2 },
  stateTextApplied: { color: colors.success },
  title: { ...typography.heading, color: colors.text },
  summary: {
    gap: spacing.xs,
    padding: spacing.lg,
    borderRadius: radii.card,
    backgroundColor: colors.bg,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  name: { ...typography.heading, color: colors.text, flexShrink: 1 },
  meta: { ...typography.meta, color: colors.text2 },
  id: { ...typography.caption, color: colors.text3 },
  sectionLabel: { ...typography.labelStrong, color: colors.text2 },
  change: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, flexWrap: 'wrap' },
  note: { ...typography.body, color: colors.text2 },
  success: { ...typography.body, color: colors.success },
  error: { ...typography.label, color: colors.danger },
  actions: { flexDirection: 'row', gap: spacing.md },
  action: { flex: 1, minWidth: 0 },
  open: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, alignSelf: 'flex-start' },
  openText: { ...typography.bodyStrong, color: colors.primary },
});
