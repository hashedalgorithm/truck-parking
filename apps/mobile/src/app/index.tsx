import { useLayout } from '@/hooks/useLayout';
import HomeScreen from '@/modules/home/HomeScreen';
import { SelectPlaceholder } from '@/modules/shell/containers/SelectPlaceholder/SelectPlaceholder';

export default function IndexRoute() {
  const { isWide } = useLayout();
  return isWide ? <SelectPlaceholder /> : <HomeScreen />;
}
