import { StateMessage } from '@/components/StateMessage';
import { Button } from '@/components/ui/Button';
import { STATUS_LABELS } from '@/constants/labels';
import { colors, sizes } from '@/constants/theme';
import { Inbox } from 'lucide-react-native';
import type { StatusFilter } from '@/modules/home/types';

interface EmptyStateProps {
  filter: StatusFilter;
  onShowAll: () => void;
}

export function EmptyState({ filter, onShowAll }: EmptyStateProps) {
  const filtered = filter !== 'all';

  return (
    <StateMessage
      icon={<Inbox size={sizes.iconLg} color={colors.primary} />}
      iconBackground={colors.primaryBg}
      title={filtered ? `No ${STATUS_LABELS[filter].toLowerCase()} requests` : 'No requests yet'}
      message={
        filtered
          ? 'Nothing to review right now. Pull down to refresh or try another filter.'
          : 'New parking requests will show up here. Pull down to refresh.'
      }
      action={
        filtered ? (
          <Button label="Show all requests" variant="secondary" onPress={onShowAll} />
        ) : null
      }
    />
  );
}
