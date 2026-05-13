import React, { useEffect, useState } from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, withSpring, useSharedValue } from 'react-native-reanimated';
import Icon from 'react-native-vector-icons/Ionicons';
import Color from '../../Color';

const TabarBottomCustom = ({ state, descriptors, navigation }) => {
    const [currentActive, setCurrentActive] = useState(0);
    const animatedValue = useSharedValue(0);
    const list_tab = state.routes;

    const setActiveTab = (index) => {
        setCurrentActive(index);
        animatedValue.value = index;
        navigation.navigate(list_tab[index].name);
    };

    return (
        <View style={styles.container}>
            {list_tab.map((value, index) => {
                const styleAnimated = useAnimatedStyle(() => {
                    const isActive = animatedValue.value === index;
                    return {
                        transform: [
                            { scale: withSpring(isActive ? 1.2 : 1) },
                            { translateY: withSpring(isActive ? -25 : 0) }, // Move the active tab higher
                        ],
                    };
                });

                return (
                    <TouchableOpacity
                        style={styles.tab}
                        key={value.name}
                        onPress={() => setActiveTab(index)}
                    >
                        <Animated.View style={[styles.iconContainer, styleAnimated]}>
                            <View
                                style={{
                                    width: 50, // Larger circle for the active tab
                                    height: 50,
                                    backgroundColor: currentActive === index ? '#fff' : 'transparent', // Blue circle for active tab
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    borderRadius: 25, // Fully circular
                                    borderWidth: currentActive === index ? 6 : 0, // Optional: Add a border for the active tab
                                    borderColor: Color.tabBar , // White border to match the image
                                }}
                            >
                                <Icon
                                    name={value.params.icon}
                                    size={currentActive === index ? 26 : 24}
                                    color={currentActive === index ? Color.tabBar : '#fff'} // White icon for active, blue for inactive
                                />
                            </View>
                        </Animated.View>
                    </TouchableOpacity>
                );
            })}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        height: 70,
        backgroundColor: Color.tabBar ,
        borderTopWidth: 1,
        borderTopColor: '#e0e0e0'
    },
    tab: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    iconContainer: {
        justifyContent: 'center',
        alignItems: 'center',
    },
});

export default TabarBottomCustom;