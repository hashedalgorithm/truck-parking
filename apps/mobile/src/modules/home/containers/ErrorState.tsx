import { StateMessage } from '@/components/StateMessage';
import { Button } from '@/components/ui/Button';
import { colors, sizes } from '@/constants/theme';
import { TriangleAlert } from 'lucide-react-native';

interface ErrorStateProps {
  onRetry: () => void;
}

export function ErrorState({ onRetry }: ErrorStateProps) {
  return (
    <StateMessage
      icon={<TriangleAlert size={sizes.iconLg} color={colors.danger} />}
      iconBackground={colors.dangerBg}
      title="Couldn’t load requests"
      message="Check your connection and try again."
      action={<Button label="Retry" onPress={onRetry} />}
    />
  );
}
