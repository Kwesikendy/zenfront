import React, { useRef } from 'react';
import { TouchableWithoutFeedback, Animated, ViewStyle, StyleProp } from 'react-native';
import * as Haptics from 'expo-haptics';

interface ScaleButtonProps {
    children: React.ReactNode;
    onPress?: () => void;
    style?: StyleProp<ViewStyle>;
    scaleMin?: number;
    disabled?: boolean;
}

export default function ScaleButton({
    children,
    onPress,
    style,
    scaleMin = 0.96,
    disabled = false
}: ScaleButtonProps) {
    const scaleValue = useRef(new Animated.Value(1)).current;

    const onPressIn = () => {
        if (disabled) return;
        Animated.spring(scaleValue, {
            toValue: scaleMin,
            useNativeDriver: true,
            speed: 200,
            bounciness: 10,
        }).start();
    };

    const onPressOut = () => {
        if (disabled) return;
        Animated.spring(scaleValue, {
            toValue: 1,
            useNativeDriver: true,
            speed: 200,
            bounciness: 10,
        }).start();
    };

    const handlePress = () => {
        if (disabled) return;
        // Add a subtle vibration for feedback
        // Haptics.selectionAsync(); // Commented out to avoid errors if not installed, but recommended
        onPress && onPress();
    };

    return (
        <TouchableWithoutFeedback
            onPressIn={onPressIn}
            onPressOut={onPressOut}
            onPress={handlePress}
            disabled={disabled}
        >
            <Animated.View style={[style, { transform: [{ scale: scaleValue }] }]}>
                {children}
            </Animated.View>
        </TouchableWithoutFeedback>
    );
}
