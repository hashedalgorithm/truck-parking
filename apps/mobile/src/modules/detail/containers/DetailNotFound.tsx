import { useRouter } from 'expo-router';
import { Inbox } from 'lucide-react-native';
import { StateMessage } from '@/components/StateMessage/StateMessage';
import { Button } from '@/components/ui/Button/Button';
import { colors, sizes } from '@/constants/theme';

export function DetailNotFound() {
  const router = useRouter();

  return (
    <StateMessage
      icon={<Inbox size={sizes.iconLg} color={colors.primary} />}
      iconBackground={colors.primaryBg}
      title="Request not found"
      message="It may have been removed."
      action={<Button label="Back to requests" onPress={() => router.replace('/')} />}
    />
  );
}
