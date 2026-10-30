import React from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { PlayersProvider } from '../src/context/PlayersContext';
import { DeckHistoryProvider } from '../src/context/DeckHistoryContext';
import { Colors } from '../src/theme/colors';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <PlayersProvider>
        <DeckHistoryProvider>
          <StatusBar style="light" />
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: Colors.background },
              animation: 'slide_from_right',
            }}
          >
            <Stack.Screen name="index" />
            <Stack.Screen name="players" />
            <Stack.Screen name="settings" />
            <Stack.Screen name="games/[gameId]/category-select" />
            <Stack.Screen name="games/quanto-sei-fuori/play" />
            <Stack.Screen name="games/siamo-davvero-amici/play" />
            <Stack.Screen name="games/chi-e-il-piu-probabile/play" />
            <Stack.Screen
              name="games/impostore/index"
              options={{ gestureEnabled: false }}
            />
            <Stack.Screen
              name="games/impostore/play"
              options={{ gestureEnabled: false }}
            />
          </Stack>
        </DeckHistoryProvider>
      </PlayersProvider>
    </SafeAreaProvider>
  );
}
