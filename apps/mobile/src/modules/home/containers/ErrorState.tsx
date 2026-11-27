import { StateMessage } from '@/components/StateMessage';
import { Button } from '@/components/ui/Button';
import { colors, sizes } from '@/constants/theme';
import { TriangleAlert } from 'lucide-react-native';

interface ErrorStateProps {
  message: string;
  onRetry: () => void;
}

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <StateMessage
      icon={<TriangleAlert size={sizes.iconLg} color={colors.danger} />}
      iconBackground={colors.dangerBg}
      title="Couldn’t load requests"
      message={message}
      action={<Button label="Retry" onPress={onRetry} />}
    />
  );
}
