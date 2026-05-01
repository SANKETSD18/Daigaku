import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';
import Animated, { FadeInRight, FadeInDown } from 'react-native-reanimated';

const API_URL = process.env.EXPO_PUBLIC_API_URL;

interface Member {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
}

const CollegeDetailsScreen = () => {
  const { id, collegeName } = useLocalSearchParams();
  const router = useRouter();
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'college_admin' | 'teacher' | 'student'>('college_admin');

  useEffect(() => {
    fetchCollegeMembers();
  }, [id]);

  const fetchCollegeMembers = async () => {
    try {
      const response = await axios.get(`${API_URL}/superadmin/${id}/members`);
      setMembers(response.data);
    } catch (error) {
      console.error('Error fetching college members:', error);
      Alert.alert('Error', 'Failed to fetch college members.');
    } finally {
      setLoading(false);
    }
  };

  const filteredMembers = members.filter(m => m.role === activeTab);

  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'college_admin': return 'Admins';
      case 'teacher': return 'Teachers';
      case 'student': return 'Students';
      default: return 'Members';
    }
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'college_admin': return 'shield-checkmark';
      case 'teacher': return 'people';
      case 'student': return 'school';
      default: return 'person';
    }
  };

  const renderMember = ({ item, index }: { item: Member; index: number }) => (
    <Animated.View 
      entering={FadeInRight.delay(index * 100)} 
    >
      <TouchableOpacity
        style={styles.memberCard}
        activeOpacity={0.7}
        onPress={() => router.push({
          pathname: '/superadmin/edit-user',
          params: { userId: item.id, userName: item.name, userEmail: item.email, userRole: item.role }
        })}
      >
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{item.name.charAt(0).toUpperCase()}</Text>
        </View>
        <View style={styles.details}>
          <Text style={styles.memberName}>{item.name}</Text>
          <Text style={styles.memberEmail}>{item.email}</Text>
        </View>
        <View style={styles.roleBadge}>
          <Ionicons name={getRoleIcon(item.role) as any} size={14} color="#6366f1" />
        </View>
      </TouchableOpacity>
    </Animated.View>
  );

  const TabButton = ({ role, label }: { role: 'college_admin' | 'teacher' | 'student', label: string }) => (
    <TouchableOpacity
      style={[styles.tabButton, activeTab === role && styles.tabButtonActive]}
      onPress={() => setActiveTab(role)}
    >
      <Text style={[styles.tabText, activeTab === role && styles.tabTextActive]}>
        {label} ({members.filter(m => m.role === role).length})
      </Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#1e293b" />
        </TouchableOpacity>
        <View style={styles.headerTitleContainer}>
          <Text style={styles.headerTitle}>{collegeName}</Text>
          <Text style={styles.headerSub}>College Details</Text>
        </View>
      </View>

      <Animated.View entering={FadeInDown.delay(200)} style={styles.tabsContainer}>
        <TabButton role="college_admin" label="Admins" />
        <TabButton role="teacher" label="Teachers" />
        <TabButton role="student" label="Students" />
      </Animated.View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#6366f1" />
        </View>
      ) : filteredMembers.length === 0 ? (
        <View style={styles.center}>
          <Ionicons name="folder-open-outline" size={60} color="#cbd5e1" />
          <Text style={styles.emptyText}>No {getRoleLabel(activeTab).toLowerCase()} found.</Text>
        </View>
      ) : (
        <FlatList
          data={filteredMembers}
          renderItem={renderMember}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 60,
    paddingHorizontal: 24,
    paddingBottom: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  backButton: {
    padding: 8,
    marginRight: 16,
    backgroundColor: '#f1f5f9',
    borderRadius: 12,
  },
  headerTitleContainer: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#1e293b',
  },
  headerSub: {
    fontSize: 14,
    color: '#6366f1',
    fontWeight: '600',
  },
  tabsContainer: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
    justifyContent: 'space-around',
  },
  tabButton: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: '#f1f5f9',
  },
  tabButtonActive: {
    backgroundColor: '#6366f1',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748b',
  },
  tabTextActive: {
    color: '#fff',
  },
  listContent: {
    padding: 24,
  },
  memberCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 20,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 5,
    elevation: 1,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#e0e7ff',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  avatarText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#6366f1',
  },
  details: {
    flex: 1,
  },
  memberName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1e293b',
  },
  memberEmail: {
    fontSize: 14,
    color: '#64748b',
    marginTop: 2,
  },
  roleBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#eef2ff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 16,
    color: '#94a3b8',
    marginTop: 12,
    fontWeight: '500',
  },
});

export default CollegeDetailsScreen;
