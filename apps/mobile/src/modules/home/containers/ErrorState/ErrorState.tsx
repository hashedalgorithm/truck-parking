import { Button } from '@/components/ui/Button';
import { colors } from '@/constants/theme';
import { useHome } from '../../hooks/useHome';
import { StateMessage } from '../StateMessage/StateMessage';

export function ErrorState() {
  const { retry } = useHome();

  return (
    <StateMessage
      glyph="!"
      glyphColor={colors.danger}
      glyphBackground={colors.dangerBg}
      title="Couldn’t load requests"
      message="Check your connection and try again."
      action={<Button label="Retry" onPress={retry} />}
    />
  );
}
