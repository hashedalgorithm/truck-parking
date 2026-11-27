import { Button } from '@/components/ui/Button';
import { STATUS_LABELS } from '@/constants/labels';
import { colors } from '@/constants/theme';
import { useHome } from '../../hooks/useHome';
import { StateMessage } from '../StateMessage/StateMessage';

export function EmptyState() {
  const { filter, setFilter } = useHome();
  const filtered = filter !== 'all';
  const name = filtered ? STATUS_LABELS[filter].toLowerCase() : '';

  return (
    <StateMessage
      glyph={filtered ? STATUS_LABELS[filter].charAt(0) : '–'}
      glyphColor={colors.primary}
      glyphBackground={colors.primaryBg}
      title={filtered ? `No ${name} requests` : 'No requests yet'}
      message={
        filtered
          ? 'Nothing to review right now. Pull down to refresh or try another filter.'
          : 'New parking requests will show up here. Pull down to refresh.'
      }
      action={
        filtered ? (
          <Button label="Show all requests" variant="secondary" onPress={() => setFilter('all')} />
        ) : null
      }
    />
  );
}
