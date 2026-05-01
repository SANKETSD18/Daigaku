import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, Dimensions, TouchableOpacity, Alert } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';
import Animated, { FadeInDown } from 'react-native-reanimated';
import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import { useSelector } from 'react-redux';
import { RootState } from '../../src/store/store';

// Components
import AdminDashboard from '../../src/components/AdminDashboard';
import MemberDashboard from '../../src/components/MemberDashboard';
import SuperAdminDashboard from '../../src/components/SuperAdminDashboard';

const { width } = Dimensions.get('window');
const API_URL = process.env.EXPO_PUBLIC_API_URL;

const HomeScreen = () => {
  const router = useRouter();
  const { user } = useSelector((state: RootState) => state.auth);
  const [stats, setStats] = useState<{ teachers: number; students: number } | null>(null);
  const [loading, setLoading] = useState(false);

  useFocusEffect(
    useCallback(() => {
      if (user?.role === 'college_admin') {
        fetchStats();
      }
    }, [user])
  );

  const fetchStats = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_URL}/auth/stats/${user.college_id}`);
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = async () => {
    if (user?.join_code) {
      await Clipboard.setStringAsync(user.join_code);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert('Copied!', 'College join code copied to clipboard.');
    }
  };

  const navigateToMembers = (role: 'teacher' | 'student') => {
    router.push({
      pathname: '/members/[role]',
      params: { role }
    });
  };

  const handleAddCourse = () => {
    router.push('/courses/add');
  };

  const handleManageCourses = () => {
    router.push('/courses/manage');
  };

  if (!user) return <View style={styles.container}><Text>Loading...</Text></View>;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Animated.View entering={FadeInDown.delay(200)} style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.welcomeText}>Hello,</Text>
            <Text style={styles.nameText}>{user.college_name || user.name}</Text>
          </View>
          <TouchableOpacity style={styles.profileIcon} onPress={() => router.push('/profile')}>
            <Ionicons name="person-circle-outline" size={40} color="#6366f1" />
          </TouchableOpacity>
        </View>
        <View style={styles.roleBadge}>
          <Text style={styles.roleText}>{user?.role?.toUpperCase()}</Text>
        </View>
      </Animated.View>

      {user.role === 'super_admin' ? (
        <SuperAdminDashboard />
      ) : user.role === 'college_admin' ? (
        <AdminDashboard 
          stats={stats}
          loading={loading}
          joinCode={user.join_code}
          onCopyCode={copyToClipboard}
          onNavigateToMembers={navigateToMembers}
          onAddCourse={handleAddCourse}
          onManageCourses={handleManageCourses}
          onAddMember={(role) => router.push({ pathname: '/admin/add-member', params: { role } })}
        />
      ) : (
        <MemberDashboard role={user.role} />
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  content: {
    padding: 24,
    paddingTop: 60,
  },
  header: {
    marginBottom: 30,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  profileIcon: {
    padding: 4,
  },
  welcomeText: {
    fontSize: 18,
    color: '#64748b',
    fontWeight: '500',
  },
  nameText: {
    fontSize: 28,
    fontWeight: '800',
    color: '#1e293b',
    marginTop: 4,
  },
  roleBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#6366f1',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
    marginTop: 10,
  },
  roleText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
  },
});

export default HomeScreen;
