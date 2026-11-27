import { ScrollView, StyleSheet, View } from 'react-native';
import { Toast } from '@/components/ui/Toast/Toast';
import { layout, spacing } from '@/constants/theme';
import { useLayout } from '@/hooks/useLayout';
import { useDetail } from '../../hooks/useDetail';
import { ActionBar } from '../ActionBar/ActionBar';
import { ActionsCard } from '../ActionsCard/ActionsCard';
import { ApproveSheet } from '../ApproveSheet/ApproveSheet';
import { ConfirmActionDialog } from '../ConfirmActionDialog/ConfirmActionDialog';
import { DetailsCard } from '../DetailsCard/DetailsCard';
import { FinalInfoBox } from '../FinalInfoBox/FinalInfoBox';
import { StatusBanner } from '../StatusBanner/StatusBanner';

export function DetailBody() {
  const { request, allowedActions, toast, dismissToast } = useDetail();
  const { isWide } = useLayout();
  const isFinal = allowedActions.length === 0;

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={[styles.content, isWide && styles.contentWide]}>
        <StatusBanner status={request.status} />
        <DetailsCard request={request} />
        {isFinal ? <FinalInfoBox status={request.status} /> : null}
        {isWide && !isFinal ? <ActionsCard /> : null}
      </ScrollView>
      {isWide || isFinal ? null : <ActionBar />}
      {toast ? (
        <View style={isWide ? styles.toastWide : styles.toast}>
          <Toast tone={toast.tone} message={toast.message} onDismiss={dismissToast} />
        </View>
      ) : null}
      <ApproveSheet />
      <ConfirmActionDialog />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: spacing.lg, gap: spacing.lg },
  contentWide: { width: '100%', maxWidth: layout.detailMaxWidth, paddingTop: 0 },
  toast: { position: 'absolute', top: 0, left: spacing.lg, right: spacing.lg },
  toastWide: { position: 'absolute', top: spacing.lg, right: spacing.xl, width: layout.toastWidth },
});
