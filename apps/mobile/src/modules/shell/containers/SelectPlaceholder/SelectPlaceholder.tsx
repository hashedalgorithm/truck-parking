import { ArrowLeft } from 'lucide-react-native';
import { StateMessage } from '@/components/StateMessage/StateMessage';
import { colors, sizes } from '@/constants/theme';

export function SelectPlaceholder() {
  return (
    <StateMessage
      icon={<ArrowLeft size={sizes.iconLg} color={colors.text3} />}
      iconBackground={colors.skeleton}
      title="Select a request"
      message="Choose a parking request from the list to see its details and actions."
      action={null}
    />
  );
}
