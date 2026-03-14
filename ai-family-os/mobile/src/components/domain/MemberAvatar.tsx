import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { typography } from '../../theme/typography';

interface MemberAvatarProps {
  name: string;
  color: string;
  size?: number;
}

export function MemberAvatar({ name, color, size = 36 }: MemberAvatarProps) {
  const initial = name.charAt(0);
  const fontSize = size * 0.4;

  return (
    <View
      style={[
        styles.avatar,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: `${color}20`,
        },
      ]}
    >
      <Text style={[styles.initial, { color, fontSize }]}>{initial}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  initial: {
    fontWeight: '700',
  },
});
