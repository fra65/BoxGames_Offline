import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ImpostoreGameModule } from '../../../src/games/impostore';
import { Colors } from '../../../src/theme/colors';

export default function ImpostoreGameScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const handleExit = () => {
    router.replace('/');
  };

  return (
    <View
      style={[
        styles.container,
        {
          paddingTop: Math.max(insets.top, 8),
          paddingBottom: Math.max(insets.bottom, 8),
          paddingLeft: insets.left,
          paddingRight: insets.right,
        },
      ]}
    >
      <ImpostoreGameModule onExitToBoxGames={handleExit} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
});

