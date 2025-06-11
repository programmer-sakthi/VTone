import React, { useEffect, useState } from 'react';
import { Text, View, StyleSheet, ActivityIndicator } from 'react-native';
import { getCurrentWeekAttendance } from '../../../../api/client/attendence';

type AttendanceStatus = -1 | 0 | 1 | 2; // -1: absent, 0: unmarked/future, 1: present, 2: sunday

interface WeekData {
  weekAttendance: AttendanceStatus[]; // [Mon, Tue, Wed, Thu, Fri, Sat, Sun]
  streak: number;
  points: number;
}

interface StreakCalendarProps {
  clientId: string;
}

const StreakCalendar: React.FC<StreakCalendarProps> = ({ clientId }) => {
  const [weekData, setWeekData] = useState<WeekData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    if (!clientId) return;

    const fetchWeek = async () => {
      setLoading(true);
      try {
        const data = await getCurrentWeekAttendance(clientId);
        console.log(data);
        setWeekData(data);
      } catch (err) {
        console.error('Error fetching weekly attendance:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchWeek();
  }, [clientId]);

  const getWeekDayStyle = (status: AttendanceStatus) => {
    switch (status) {
      case 1: // present
        return {
          container: { backgroundColor: '#22C55E' },
          textColor: '#FFFFFF',
          pointsLabel: '+10',
        };
      case -1: // absent
        return {
          container: { backgroundColor: '#FD5555' },
          textColor: '#FFFFFF',
        };
      case 2: // sunday
        return {
          container: { backgroundColor: '#6A2424' },
          textColor: '#FFFFFF',
        };
      default: // unmarked / future
        return {
          container: { backgroundColor: '#151619', opacity: 0.3 },
          textColor: '#CCCCCC',
        };
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="small" color="#FFFFFF" />
      </View>
    );
  }

  if (!weekData) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>No data available</Text>
      </View>
    );
  }

  const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

  return (
    <View style={styles.container}>
      <Text style={styles.streakText}>🔥 {weekData.streak}-day streak</Text>
      <Text style={styles.subText}>Keep it up! You're on fire.</Text>

      <View style={styles.weekRow}>
        {days.map((day, idx) => {
          const status = weekData.weekAttendance[idx] ?? 0;
          const styleObj = getWeekDayStyle(status);

          return (
            <View key={idx} style={[styles.dayBox, styleObj.container]}>
              <Text style={[styles.dayLabel, { color: styleObj.textColor }]}>{day}</Text>
              {status === 1 && (
                <Text style={[styles.pointsLabel, { color: styleObj.textColor }]}>
                  {styleObj.pointsLabel}
                </Text>
              )}
            </View>
          );
        })}
      </View>
    </View>
  );
};

export default StreakCalendar;

const styles = StyleSheet.create({
  container: {
    margin: 16,
    padding: 12,
    backgroundColor: '#1F2024',
    borderRadius: 16,
  },
  loadingContainer: {
    margin: 16,
    padding: 12,
    backgroundColor: '#1F2024',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    color: '#CCCCCC',
    fontSize: 14,
  },
  streakText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  subText: {
    fontSize: 14,
    color: '#AAAAAA',
    marginBottom: 12,
  },
  weekRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  dayBox: {
    width: 40,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayLabel: {
    fontSize: 16,
    fontWeight: '500',
  },
  pointsLabel: {
    fontSize: 12,
    marginTop: 2,
  },
});
