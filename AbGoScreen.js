import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

export default function AppTopBar({
  title = 'ab.hr',
  menuVisible,
  setMenuVisible,
  menuItems,
  onMenuPress,
  isLoggedIn,
  onLogout,
  styles,
  chatBadgeCount = 0,
}) {
  const showChatBadge = Number(chatBadgeCount || 0) > 0;

  const renderInlineMenu = () => (
    <View style={styles.inlineMenu}>
      {menuItems.map((item) => (
        <TouchableOpacity
          key={item.key}
          style={styles.inlineMenuItem}
          onPress={() => onMenuPress(item)}
          activeOpacity={0.8}
        >
          <View style={localStyles.iconWrap}>
            <Text style={styles.inlineMenuText}>{item.title}</Text>
            {item.key === 'chat' && showChatBadge ? (
              <View style={localStyles.badge}>
                <Text style={localStyles.badgeText}>
                  {chatBadgeCount > 9 ? '9+' : String(chatBadgeCount)}
                </Text>
              </View>
            ) : null}
          </View>
        </TouchableOpacity>
      ))}

      {isLoggedIn ? (
        <TouchableOpacity
          style={styles.inlineMenuItem}
          onPress={onLogout}
          activeOpacity={0.8}
        >
          <Text style={styles.inlineMenuText}>🚪</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );

  return (
    <View style={styles.topBar}>
      <TouchableOpacity
        style={styles.hamburgerButton}
        onPress={() => setMenuVisible((v) => !v)}
        activeOpacity={0.8}
      >
        <Text style={styles.hamburgerText}>🚜</Text>
      </TouchableOpacity>

      <Text style={styles.topBarTitle} numberOfLines={1}>
        {title}
      </Text>

      {menuVisible ? renderInlineMenu() : <View style={styles.topBarSpacer} />}
    </View>
  );
}

const localStyles = StyleSheet.create({
  iconWrap: {
    position: 'relative',
    minWidth: 26,
    minHeight: 26,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'visible',
  },
  badge: {
    position: 'absolute',
    top: -10,
    right: -14,
    minWidth: 20,
    height: 20,
    paddingHorizontal: 4,
    borderRadius: 999,
    backgroundColor: '#dc2626',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#7FA52A',
    zIndex: 999,
    elevation: 8,
  },
  badgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '800',
  },
});
