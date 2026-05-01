import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, Dimensions, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown } from 'react-native-reanimated';
import axios from 'axios';
import { useRouter, useFocusEffect } from 'expo-router';

const { width } = Dimensions.get('window');
const API_URL = process.env.EXPO_PUBLIC_API_URL;

interface College {
  id: string;
  college_name: string;
  createdAt: string;
  teacherCount: number;
  studentCount: number;
  adminCount: number;
}

const SuperAdminDashboard = () => {
  const [colleges, setColleges] = useState<College[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedColleges, setSelectedColleges] = useState<string[]>([]);
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const router = useRouter();

  useFocusEffect(
    useCallback(() => {
      fetchColleges();
    }, [])
  );

  const fetchColleges = async () => {
    try {
      const response = await axios.get(`${API_URL}/superadmin/colleges`);
      setColleges(response.data);
    } catch (error) {
      console.error('Error fetching colleges:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLongPress = (id: string) => {
    if (!isSelectionMode) {
      setIsSelectionMode(true);
      setSelectedColleges([id]);
    }
  };

  const toggleSelection = (id: string) => {
    if (selectedColleges.includes(id)) {
      const newSelection = selectedColleges.filter(colId => colId !== id);
      setSelectedColleges(newSelection);
      if (newSelection.length === 0) {
        setIsSelectionMode(false);
      }
    } else {
      setSelectedColleges([...selectedColleges, id]);
    }
  };

  const handleDeleteSelected = async () => {
    Alert.alert(
      'Delete Colleges',
      `Are you sure you want to delete ${selectedColleges.length} selected college(s)? This will also delete all associated admins, teachers, and students.`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: async () => {
            try {
              setLoading(true);
              await axios.post(`${API_URL}/superadmin/colleges/bulk-delete`, {
                collegeIds: selectedColleges
              });
              setIsSelectionMode(false);
              setSelectedColleges([]);
              fetchColleges();
            } catch (error) {
              console.error('Error deleting colleges:', error);
              Alert.alert('Error', 'Failed to delete colleges');
              setLoading(false);
            }
          }
        }
      ]
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.sectionTitle}>
          {isSelectionMode ? `${selectedColleges.length} Selected` : 'Registered Colleges'}
        </Text>
        {isSelectionMode && (
          <TouchableOpacity onPress={handleDeleteSelected} style={styles.deleteBulkButton}>
            <Ionicons name="trash" size={20} color="#fff" />
            <Text style={styles.deleteBulkText}>Delete</Text>
          </TouchableOpacity>
        )}
      </View>
      
      {loading ? (
        <ActivityIndicator size="large" color="#6366f1" />
      ) : (
        <View style={styles.listContainer}>
          {colleges.length === 0 ? (
            <Text style={styles.emptyText}>No colleges registered yet.</Text>
          ) : (
            colleges.map((item, index) => (
              <Animated.View 
                key={item.id} 
                entering={FadeInDown.delay(index * 100)}
              >
                <TouchableOpacity 
                  style={[
                    styles.collegeCard,
                    selectedColleges.includes(item.id) && styles.collegeCardSelected
                  ]}
                  activeOpacity={0.7}
                  onLongPress={() => handleLongPress(item.id)}
                  onPress={() => {
                    if (isSelectionMode) {
                      toggleSelection(item.id);
                    } else {
                      router.push({
                        pathname: '/superadmin/college/[id]',
                        params: { id: item.id, collegeName: item.college_name }
                      });
                    }
                  }}
                >
                  <View style={[styles.iconCircle, selectedColleges.includes(item.id) && styles.iconCircleSelected]}>
                    <Ionicons 
                      name={selectedColleges.includes(item.id) ? "checkmark-circle" : "business"} 
                      size={24} 
                      color={selectedColleges.includes(item.id) ? "#10b981" : "#6366f1"} 
                    />
                  </View>
                  <View style={styles.textContainer}>
                    <Text style={styles.collegeName}>{item.college_name}</Text>
                    <View style={styles.statsRow}>
                      <View style={styles.statItem}>
                        <Ionicons name="people" size={14} color="#64748b" />
                        <Text style={styles.statText}>{item.teacherCount} Teachers</Text>
                      </View>
                      <View style={[styles.statItem, { marginLeft: 12 }]}>
                        <Ionicons name="school" size={14} color="#64748b" />
                        <Text style={styles.statText}>{item.studentCount} Students</Text>
                      </View>
                    </View>
                  </View>
                  {item.adminCount === 0 && (
                    <TouchableOpacity 
                      style={styles.adminActionBtn}
                      onPress={(e) => {
                        e.stopPropagation();
                        router.push({
                          pathname: '/superadmin/create-admin',
                          params: { collegeId: item.id, collegeName: item.college_name }
                        });
                      }}
                    >
                      <Ionicons name="person-add-outline" size={20} color="#6366f1" />
                    </TouchableOpacity>
                  )}
                </TouchableOpacity>
              </Animated.View>
            ))
          )}
        </View>
      )}

      <TouchableOpacity 
        style={styles.addButton} 
        onPress={() => router.push('/superadmin/add-college')}
      >
        <Ionicons name="add" size={30} color="#fff" />
        <Text style={styles.addButtonText}>Add New College</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: 10,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1e293b',
  },
  deleteBulkButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ef4444',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  deleteBulkText: {
    color: '#fff',
    fontWeight: '600',
    marginLeft: 4,
  },
  listContainer: {
    marginBottom: 20,
  },
  collegeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 20,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  collegeCardSelected: {
    borderColor: '#10b981',
    backgroundColor: '#ecfdf5',
  },
  iconCircle: {
    width: 50,
    height: 50,
    borderRadius: 15,
    backgroundColor: '#eef2ff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconCircleSelected: {
    backgroundColor: '#d1fae5',
  },
  textContainer: {
    flex: 1,
    marginLeft: 16,
  },
  collegeName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1e293b',
  },
  statsRow: {
    flexDirection: 'row',
    marginTop: 4,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statText: {
    fontSize: 12,
    color: '#64748b',
    marginLeft: 4,
    fontWeight: '500',
  },
  adminActionBtn: {
    padding: 10,
    backgroundColor: '#eef2ff',
    borderRadius: 12,
  },
  emptyText: {
    textAlign: 'center',
    color: '#64748b',
    marginTop: 20,
  },
  addButton: {
    backgroundColor: '#6366f1',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 20,
    marginTop: 10,
    shadowColor: '#6366f1',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 15,
    elevation: 8,
  },
  addButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
    marginLeft: 8,
  },
});

export default SuperAdminDashboard;
