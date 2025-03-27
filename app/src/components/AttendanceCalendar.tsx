import React, { useMemo } from 'react';
import { View, Text, StyleSheet, Dimensions, TouchableOpacity } from 'react-native';
import Colors from '~/constants/colors';

const screenWidth = Dimensions.get('window').width;

// Each date’s status in January 2025
// Adjust or fetch these from props/your API as needed
// Key is the day number, value is either 'present', 'absent', or anything else for neutral
const defaultStatusMap: Record<number, 'present' | 'absent' | string> = {
  1: 'absent',
  2: 'absent',
  3: 'present',
  4: 'present',
  5: 'absent',
  6: 'present',
  7: 'present',
  8: 'absent',
  9: 'present',
  10: 'absent',
  11: 'present',
  12: 'present',
  13: 'absent',
  14: 'absent',
  15: 'absent',
  16: 'present',
  17: 'present',
  18: 'present',
  19: 'absent',
  20: 'absent',
  21: 'present',
  22: 'absent',
  23: 'absent',
  24: 'present',
  25: 'absent',
  26: 'present',
  27: 'present',
  28: 'absent',
  29: 'present',
  30: 'absent',
  31: 'present',
};

interface CalendarDay {
  dayNumber: number | null; // null for days outside the month in the grid
  dayOfWeek: number | null; // 0 = Sunday, 6 = Saturday
  status: 'present' | 'absent' | 'neutral';
}

interface AttendanceCalendarProps {
  month?: string; // defaults to 'January'
  year?: number; // defaults to 2025
  presentDays?: number; // defaults to 12
  absentDays?: number; // defaults to 19
  statusMap?: Record<number, 'present' | 'absent' | string>;
  onLeftPressed?: () => void;
  onRightPressed?: () => void;
}

const AttendanceCalendar: React.FC<AttendanceCalendarProps> = ({
  month = 'January',
  year = 2025,
  presentDays = 12,
  absentDays = 19,
  statusMap = defaultStatusMap,
  onLeftPressed,
  onRightPressed,
}: AttendanceCalendarProps) => {
  // Generate a 2D array for the calendar (rows x columns)
  const calendarRows = useMemo(() => {
    return generateCalendarRows(year, 0, statusMap); // 0 = January
  }, [year, statusMap]);

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={onLeftPressed}
          style={{ backgroundColor: Colors.gray, borderRadius: 6 }}>
          <Text style={styles.navButton}>{'<'}</Text>
        </TouchableOpacity>
        <Text style={styles.headerText}>
          {month} {year}
        </Text>
        <TouchableOpacity
          onPress={onRightPressed}
          style={{ backgroundColor: Colors.gray, borderRadius: 6 }}>
          <Text style={styles.navButton}>{'>'}</Text>
        </TouchableOpacity>
      </View>

      {/* Day Labels */}
      <View style={styles.dayLabelsRow}>
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((label, index) => (
          <View key={index} style={styles.dayLabelContainer}>
            <Text style={styles.dayLabel}>{label}</Text>
          </View>
        ))}
      </View>

      {/* Calendar Grid */}
      {calendarRows.map((week, rowIndex) => (
        <View key={rowIndex} style={styles.weekRow}>
          {week.map((day, colIndex) => {
            if (!day.dayNumber) {
              // Empty box (days outside the current month, if any)
              return <View key={colIndex} style={[styles.dateBox, styles.emptyBox]} />;
            }

            // Determine if it's Sunday
            const isSunday = day.dayOfWeek === 0;
            const isPresent = day.status === 'present';
            const isAbsent = day.status === 'absent';

            return (
              <View key={colIndex} style={[styles.dateBox, isSunday && styles.sundayBox]}>
                {/* Date Text */}
                <Text style={[styles.dateText]}>{day.dayNumber}</Text>

                {/* Colored Dot Below the Date */}
                {!isSunday && (
                  <View
                    style={[
                      styles.dot,
                      isPresent && { backgroundColor: Colors.presentColor },
                      isAbsent && { backgroundColor: Colors.absentColor },
                    ]}
                  />
                )}
              </View>
            );
          })}
        </View>
      ))}

      {/* Footer */}
      <View style={styles.footerContainer}>
        <View style={styles.footerBox}>
          <Text style={styles.footerLabel}>Present:</Text>
          <Text style={styles.footerValue}>{presentDays} days</Text>
        </View>
        <View style={styles.footerBox}>
          <Text style={styles.footerLabel}>Absent:</Text>
          <Text style={styles.footerValue}>{absentDays} days</Text>
        </View>
      </View>
    </View>
  );
};

export default AttendanceCalendar;

/**
 * Generates a 2D array (up to 6 rows) of CalendarDay objects for a given month/year.
 * In this example, we hard-code month=January (monthIndex=0) for demonstration.
 */
function generateCalendarRows(
  year: number,
  monthIndex: number,
  statusMap: Record<number, 'present' | 'absent' | string>
): CalendarDay[][] {
  const firstDayOfMonth = new Date(year, monthIndex, 1);
  const lastDayOfMonth = new Date(year, monthIndex + 1, 0); // e.g. for Jan, this is Jan 31
  const totalDays = lastDayOfMonth.getDate();

  // dayOfWeek for the 1st of the month: 0=Sunday, 1=Monday, ... 6=Saturday
  const startDay = firstDayOfMonth.getDay();

  // We’ll fill up to 6 rows (42 cells). Each row has 7 columns (Sun-Sat).
  const weeks: CalendarDay[][] = [];
  let currentDay = 1;
  let done = false;

  for (let row = 0; row < 6; row++) {
    const week: CalendarDay[] = [];

    for (let col = 0; col < 7; col++) {
      // Calculate index from row/col
      const cellIndex = row * 7 + col;

      // The first day of the month starts at `startDay`. Before that, we leave cells blank.
      const dayNumber = cellIndex >= startDay && currentDay <= totalDays ? currentDay : null;

      let status: 'present' | 'absent' | 'neutral' = 'neutral';
      if (dayNumber && statusMap[dayNumber]) {
        if (statusMap[dayNumber] === 'present') status = 'present';
        else if (statusMap[dayNumber] === 'absent') status = 'absent';
      }

      week.push({
        dayNumber,
        dayOfWeek: dayNumber ? col : null, // col = 0 => Sunday, 6 => Saturday
        status,
      });

      if (dayNumber) {
        currentDay++;
        if (currentDay > totalDays) {
          done = true;
        }
      }
    }

    weeks.push(week);
    if (done) break;
  }

  return weeks;
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    backgroundColor: Colors.darkbackground,
    padding: 16,
    borderRadius: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  headerText: {
    color: Colors.white,
    fontSize: 18,
    fontWeight: '600',
  },
  navButton: {
    color: Colors.white,
    fontSize: 20,
    fontWeight: '600',
    paddingHorizontal: 8,
  },
  dayLabelsRow: {
    flexDirection: 'row',
    marginBottom: 8,
    justifyContent: 'space-between',
  },
  dayLabelContainer: {
    width: screenWidth / 9, // Enough to fit 7 columns + some margins
    alignItems: 'center',
  },
  dayLabel: {
    color: Colors.whiteShade,
    fontSize: 16,
    fontWeight: '600',
  },
  weekRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
    gap: 1,
    rowGap: 1,
  },
  dateBox: {
    width: screenWidth / 9,
    height: screenWidth / 9 + 10, // a bit taller to accommodate the dot
    borderRadius: 8,
    backgroundColor: Colors.neutralBackground,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 2,
  },
  sundayBox: {
    // If you want a special background for Sundays:
    backgroundColor: Colors.sundayBackground,
  },
  emptyBox: {
    // For days outside the current month
    backgroundColor: 'transparent',
  },
  dateText: {
    color: Colors.white,
    fontSize: 14,
    fontWeight: '500',
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    marginTop: 4,
    backgroundColor: 'transparent', // default if "neutral"
  },
  footerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 16,
  },
  footerBox: {
    alignItems: 'center',
    backgroundColor: Colors.neutralBackground,
    paddingHorizontal: 20,
    borderRadius: 8,
    gap: 3,
    paddingVertical: 9,
    alignContent: 'flex-start',
    flexDirection: 'column',
  },
  footerLabel: {
    color: Colors.whiteShade,
    fontSize: 12,
  },
  footerValue: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '800',
  },
});
