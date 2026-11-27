import { TriangleAlert } from 'lucide-react-native';
import { StateMessage } from '@/components/StateMessage';
import { Button } from '@/components/ui/Button';
import { colors, sizes } from '@/constants/theme';

interface DetailErrorProps {
  message: string;
  onRetry: () => void;
}

export function DetailError({ message, onRetry }: DetailErrorProps) {
  return (
    <StateMessage
      icon={<TriangleAlert size={sizes.iconLg} color={colors.danger} />}
      iconBackground={colors.dangerBg}
      title="Couldn’t load request"
      message={message}
      action={<Button label="Retry" onPress={onRetry} />}
    />
  );
}
