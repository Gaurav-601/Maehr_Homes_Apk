import React from 'react';
import { ScrollView, RefreshControl, StyleSheet } from 'react-native';

const ScreenWrapper = ({
  children,
  refreshing = false,
  onRefresh = () => {},
  contentContainerStyle = {},
  showsVerticalScrollIndicator = false,
  style = {},
}) => {
  return (
    <ScrollView
      style={[styles.scroll, style]}
      showsVerticalScrollIndicator={showsVerticalScrollIndicator}
      contentContainerStyle={[styles.contentContainer, contentContainerStyle]}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {children}
    </ScrollView>
  );
};

export default ScreenWrapper;

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },
  contentContainer: {
    flexGrow: 1,
  },
});