import { View } from 'react-native';
import { SplashLoader } from '@/components/ui';
import { useAuth } from '@/providers/AuthProvider';

export default function Index() {
  const { isLoading } = useAuth();

  if (isLoading) {
    return <SplashLoader />;
  }

  return null;
}
