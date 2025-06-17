// ClientLeaderboard.tsx

import React, { useContext, useState, useEffect, useMemo } from 'react';
import { View, Text, Image, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { LinearGradient } from 'expo-linear-gradient';
import { FontAwesome5 } from '@expo/vector-icons';

import { UserContext } from '~/context/ClientContext';
import {
  fetchLeaderboard,
  LeaderboardEntry,
  getPublicStatus,
  setPublicStatus,
} from '~/api/client/pointsService';

type ClientLeaderboardProps = {
  navigation: StackNavigationProp<any>;
};

const crownConfigs = [
  { color: '#FFB133' }, // gold
  { color: '#C0C0C0' }, // silver
  { color: '#906323' }, // bronze
];

export default function ClientLeaderboard({ navigation }: ClientLeaderboardProps) {
  const { user } = useContext(UserContext);
  const trainerRef = user?.trainerRef;
  const clientId = user?.id ?? '';

  // ① State to hold leaderboard entries
  const [clients, setClients] = useState<LeaderboardEntry[]>([]);

  // ② State & effect for public flag
  const [isPublic, setIsPublic] = useState<boolean>(false);
  useEffect(() => {
    if (!clientId) return;
    getPublicStatus(clientId)
      .then((pub) => setIsPublic(pub))
      .catch(console.error);
  }, [clientId]);

  // ③ Fetch leaderboard once when trainerRef is available
  useEffect(() => {
    if (!trainerRef) return;

    let cancelled = false;
    fetchLeaderboard(trainerRef)
      .then((board) => {
        if (!cancelled) setClients(board.clients);
      })
      .catch(console.error);

    return () => {
      cancelled = true;
    };
  }, [trainerRef, isPublic]);

  // ④ Sort clients by points desc
  const sortedClients = useMemo(() => [...clients].sort((a, b) => b.points - a.points), [clients]);

  // ⑤ Handler to flip public status
  const handleMakePublic = () => {
    if (!clientId) return;
    setPublicStatus(clientId, true)
      .then(() => setIsPublic(true))
      .catch(console.error);
  };

  const handleMakePrivate = () => {
    if (!clientId) return;
    setPublicStatus(clientId, false)
      .then(() => setIsPublic(false))
      .catch(console.error);
  };

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <LinearGradient
        colors={['#FD555566', '#111214']}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 0.5 }}
        style={styles.headerGradient}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <FontAwesome5 name="chevron-left" size={16} color="white" />
        </TouchableOpacity>

        <Text style={styles.title}>Achievements</Text>

        <View style={styles.userCard}>
          <Image source={{ uri: user?.profileImage }} style={styles.userImage} />
          <Text style={styles.userName}>{user?.name}</Text>
          <Text style={styles.userPoints}>{user?.points ?? ''}</Text>
        </View>

        {/* ⑥ Make Profile Public Button */}
        {!isPublic && (
          <TouchableOpacity style={styles.publicButton} onPress={handleMakePublic}>
            <Text style={styles.publicButtonText}>Make Profile Public</Text>
          </TouchableOpacity>
        )}
        {isPublic && (
          <TouchableOpacity style={styles.publicButton} onPress={handleMakePrivate}>
            <Text style={styles.publicButtonText}>Make Profile Private</Text>
          </TouchableOpacity>
        )}
      </LinearGradient>

      {/* Leaderboard */}
      <View style={styles.leaderboardContainer}>
        <Text style={styles.leaderboardTitle}>LeaderBoard</Text>
        {sortedClients.map((entry, idx) => (
          <View key={`${entry.name}_${idx}`} style={styles.entryRow}>
            <Image source={{ uri: entry.profileImage }} style={styles.entryImage} />

            <View style={styles.entryText}>
              <Text style={styles.entryName}>{entry.name}</Text>
              <Text style={styles.entryPoints}>{entry.points}</Text>
            </View>

            {idx < 3 ? (
              <FontAwesome5 name="crown" size={24} color={crownConfigs[idx].color} />
            ) : (
              <Text style={styles.entryRank}>{idx + 1}</Text>
            )}
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#111214',
  },
  headerGradient: {
    paddingTop: 48,
    paddingBottom: 32,
    paddingHorizontal: 16,
  },
  backButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  title: {
    color: 'white',
    fontSize: 28,
    fontWeight: '500',
    textAlign: 'center',
    marginBottom: 24,
  },
  userCard: {
    alignItems: 'center',
    marginBottom: 16,
  },
  userImage: {
    width: 160,
    height: 160,
    borderRadius: 16,
    marginBottom: 16,
  },
  userName: {
    color: 'white',
    fontSize: 24,
    fontWeight: '600',
    marginBottom: 4,
  },
  userPoints: {
    color: 'white',
    fontSize: 36,
    fontWeight: '700',
  },
  publicButton: {
    marginTop: 16,
    alignSelf: 'center',
    backgroundColor: '#FD5555',
    paddingVertical: 8,
    paddingHorizontal: 24,
    borderRadius: 20,
  },
  publicButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '500',
  },
  leaderboardContainer: {
    marginTop: 16,
    paddingHorizontal: 16,
  },
  leaderboardTitle: {
    color: 'white',
    fontSize: 22,
    fontWeight: '600',
    marginBottom: 16,
  },
  entryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(36,38,43,0.7)',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  entryImage: {
    width: 48,
    height: 48,
    borderRadius: 24,
    marginRight: 12,
  },
  entryText: {
    flex: 1,
  },
  entryName: {
    color: 'white',
    fontSize: 16,
    fontWeight: '500',
  },
  entryPoints: {
    color: '#CCCCCC',
    fontSize: 14,
  },
  entryRank: {
    color: '#888888',
    fontSize: 14,
  },
});
