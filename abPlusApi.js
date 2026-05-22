import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Image,
} from 'react-native';

function formatTime(value) {
  if (!value) return '';

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return String(value);
  }

  return date.toLocaleString('hr-HR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function ChatInboxScreen({
  conversations = [],
  loading = false,
  error = '',
  onRefresh,
  onOpenConversation,
}) {
  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.headerCard}>
        <Text style={styles.title}>Poruke</Text>

        <TouchableOpacity
          style={styles.refreshButton}
          onPress={onRefresh}
          activeOpacity={0.9}
        >
          <Text style={styles.refreshButtonText}>
            {loading ? 'Osvježavam...' : 'Osvježi'}
          </Text>
        </TouchableOpacity>
      </View>

      {error ? <Text style={styles.errorText}>{error}</Text> : null}

      {loading && !conversations.length ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color="#7FA52A" />
        </View>
      ) : null}

      {!loading && !conversations.length ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>Još nema razgovora.</Text>
          <Text style={styles.emptyText}>
            Kad netko pošalje poruku za oglas, razgovor će se pojaviti ovdje.
          </Text>
        </View>
      ) : null}

      {conversations.map((item, index) => {
        const name =
          item?.other_user_name ||
          item?.author_name ||
          item?.user_name ||
          'Korisnik';
        const adTitle = item?.ad_title || item?.post_title || 'Oglas';
        const lastMessage =
          String(item?.last_message || item?.message || '').trim() ||
          'Bez poruke';
        const timestamp =
          item?.last_message_at ||
          item?.created_at ||
          item?.date ||
          item?.updated_at ||
          '';
        const avatar =
          item?.other_user_avatar ||
          item?.author_avatar ||
          item?.avatar ||
          '';
        const initial = String(name || 'K').trim().charAt(0).toUpperCase();
        const unreadCount = Number(item?.unread_count || item?.unread || 0);
        const isUnread = unreadCount > 0;
        const isRead = !isUnread;

        return (
          <TouchableOpacity
            key={`${item?.ad_id || item?.post_id || 'ad'}-${item?.other_user_id || index}`}
            style={styles.card}
            onPress={() => onOpenConversation && onOpenConversation(item)}
            activeOpacity={0.9}
          >
            <View style={styles.row}>
              <View style={styles.userWrap}>
                {avatar ? (
                  <Image
                    source={{ uri: avatar }}
                    style={styles.avatar}
                    resizeMode="cover"
                  />
                ) : (
                  <View style={styles.avatarFallback}>
                    <Text style={styles.avatarFallbackText}>{initial}</Text>
                  </View>
                )}

                <View style={styles.userTextWrap}>
                  <Text style={styles.name} numberOfLines={1}>
                    {name}
                  </Text>

                  <Text style={styles.adTitle} numberOfLines={1}>
                    {adTitle}
                  </Text>
                </View>
              </View>

              <View style={styles.metaWrap}>
                {!!timestamp && (
                  <Text style={styles.time} numberOfLines={1}>
                    {formatTime(timestamp)}
                  </Text>
                )}

                <View
                  style={[
                    styles.rowBadge,
                    isUnread ? styles.rowBadgeUnread : styles.rowBadgeRead,
                  ]}
                />
              </View>
            </View>

            <Text style={styles.message} numberOfLines={2}>
              {lastMessage}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#f3f5f7',
  },
  content: {
    padding: 16,
    paddingBottom: 28,
  },
  headerCard: {
    backgroundColor: '#ffffff',
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: '#111827',
  },
  refreshButton: {
    backgroundColor: '#7FA52A',
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  refreshButtonText: {
    color: '#ffffff',
    fontWeight: '800',
    fontSize: 14,
  },
  centered: {
    paddingVertical: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyCard: {
    backgroundColor: '#ffffff',
    borderRadius: 18,
    padding: 18,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    lineHeight: 20,
    color: '#64748b',
  },
  errorText: {
    color: '#b91c1c',
    fontSize: 14,
    marginBottom: 10,
    paddingHorizontal: 4,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  userWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 12,
  },
  userTextWrap: {
    flex: 1,
  },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    marginRight: 12,
    backgroundColor: '#e5e7eb',
  },
  avatarFallback: {
    width: 46,
    height: 46,
    borderRadius: 23,
    marginRight: 12,
    backgroundColor: '#7FA52A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarFallbackText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '800',
  },
  name: {
    flex: 1,
    fontSize: 17,
    fontWeight: '800',
    color: '#111827',
  },
  metaWrap: {
    alignItems: 'flex-end',
    minHeight: 46,
    justifyContent: 'space-between',
  },
  time: {
    fontSize: 12,
    color: '#64748b',
  },
  adTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#7FA52A',
    marginBottom: 8,
  },
  message: {
    fontSize: 14,
    lineHeight: 20,
    color: '#475569',
    paddingLeft: 58,
  },
  rowBadge: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginTop: 8,
  },
  rowBadgeUnread: {
    backgroundColor: '#dc2626',
  },
  rowBadgeRead: {
    backgroundColor: '#16a34a',
  },
});
