import { TriangleAlert } from 'lucide-react-native';
import { Button } from '@/components/ui/Button/Button';
import { StateMessage } from '@/components/StateMessage/StateMessage';
import { colors, sizes } from '@/constants/theme';
import { useHome } from '../../hooks/useHome';

export function ErrorState() {
  const { retry } = useHome();

  return (
    <StateMessage
      icon={<TriangleAlert size={sizes.iconLg} color={colors.danger} />}
      iconBackground={colors.dangerBg}
      title="Couldn’t load requests"
      message="Check your connection and try again."
      action={<Button label="Retry" onPress={retry} />}
    />
  );
}
