import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTime } from '../contexts/TimeContext';

export default function HistoryScreen() {
  const { records } = useTime();
  const router = useRouter();

  const timeInRecords = records.filter(r => r.type === 'in');
  const timeOutRecords = records.filter(r => r.type === 'out');

  const renderRecord = (item: any) => (
    <View style={styles.recordContainer}>
      {item.photoUri && (
        <Image
          source={{ uri: item.photoUri }}
          style={styles.recordImage}
          resizeMode="cover"
        />
      )}
      <Text style={styles.recordText}>
        {new Date(item.timestamp).toLocaleString()}
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          activeOpacity={0.6}
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <MaterialIcons name="arrow-back" size={28} color="black" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Time History</Text>
      </View>

      {records.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No records yet</Text>
        </View>
      ) : (
        <View style={styles.historyContainer}>
          {/* Time In */}
          <View style={[styles.historySection, { marginRight: 8 }]}>
            <Text style={styles.sectionTitle}>Time In</Text>
            <ScrollView showsVerticalScrollIndicator={false}>
              {timeInRecords.map((item, index) => (
                <View key={index}>{renderRecord(item)}</View>
              ))}
            </ScrollView>
          </View>

          {/* Time Out */}
          <View style={[styles.historySection, { marginLeft: 8 }]}>
            <Text style={styles.sectionTitle}>Time Out</Text>
            <ScrollView showsVerticalScrollIndicator={false}>
              {timeOutRecords.map((item, index) => (
                <View key={index}>{renderRecord(item)}</View>
              ))}
            </ScrollView>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingHorizontal: 16,
  },
  header: {
    position: 'relative',
    height: 64,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  backButton: {
    position: 'absolute',
    left: 5,
    top: 22,
    transform: [{ translateY: -14 }],
    padding: 8,
    zIndex: 20,
  },
  headerTitle: {
    flex: 1,
    textAlign: 'center',
    fontSize: 22,
    fontWeight: 'bold',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    color: '#6b7280',
    fontSize: 18,
  },
  historyContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
    flex: 1,
  },
  historySection: {
    flex: 1,
    backgroundColor: '#f9fafb',
    padding: 16,
    borderRadius: 8,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
  },
  recordContainer: {
    marginBottom: 16,
    padding: 8,
    backgroundColor: '#f3f4f6',
    borderRadius: 8,
  },
  recordImage: {
    width: 120,
    height: 120,
    borderRadius: 8,
  },
  recordText: {
    marginTop: 8,
    color: '#374151',
    fontSize: 14,
  },
});
