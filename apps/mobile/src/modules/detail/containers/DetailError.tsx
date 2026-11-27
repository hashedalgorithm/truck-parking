import { TriangleAlert } from 'lucide-react-native';
import { StateMessage } from '@/components/StateMessage/StateMessage';
import { Button } from '@/components/ui/Button/Button';
import { colors, sizes } from '@/constants/theme';

interface DetailErrorProps {
  onRetry: () => void;
}

export function DetailError({ onRetry }: DetailErrorProps) {
  return (
    <StateMessage
      icon={<TriangleAlert size={sizes.iconLg} color={colors.danger} />}
      iconBackground={colors.dangerBg}
      title="Couldn’t load request"
      message="Check your connection and try again."
      action={<Button label="Retry" onPress={onRetry} />}
    />
  );
}
