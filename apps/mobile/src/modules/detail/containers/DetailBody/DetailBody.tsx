import { ScrollView, StyleSheet, View } from 'react-native';
import { Toast } from '@/components/ui/Toast/Toast';
import { spacing } from '@/constants/theme';
import { useDetail } from '../../hooks/useDetail';
import { ActionBar } from '../ActionBar/ActionBar';
import { ApproveSheet } from '../ApproveSheet/ApproveSheet';
import { ConfirmActionDialog } from '../ConfirmActionDialog/ConfirmActionDialog';
import { DetailsCard } from '../DetailsCard/DetailsCard';
import { FinalInfoBox } from '../FinalInfoBox/FinalInfoBox';
import { StatusBanner } from '../StatusBanner/StatusBanner';

export function DetailBody() {
  const { request, allowedActions, toast, dismissToast } = useDetail();
  const isFinal = allowedActions.length === 0;

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <StatusBanner status={request.status} />
        <DetailsCard request={request} />
        {isFinal ? <FinalInfoBox status={request.status} /> : null}
      </ScrollView>
      {isFinal ? null : <ActionBar />}
      {toast ? (
        <View style={styles.toast}>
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
  toast: { position: 'absolute', top: 0, left: spacing.lg, right: spacing.lg },
});
