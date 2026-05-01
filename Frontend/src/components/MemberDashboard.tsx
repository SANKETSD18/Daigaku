import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown } from 'react-native-reanimated';
import axios from 'axios';
import { useSelector } from 'react-redux';
import { RootState } from '../store/store';
import { useEffect, useState } from 'react';

const API_URL = process.env.EXPO_PUBLIC_API_URL;

interface MemberDashboardProps {
  role: string;
}

interface AssignedSubject {
  id: string;
  name: string;
  code: string;
  courseName: string;
  subjectName?: string;
  subjectId?: string;
  enrolledAt?: string;
}

const MemberDashboard: React.FC<MemberDashboardProps> = ({ role }) => {
  const { user } = useSelector((state: RootState) => state.auth);
  const [subjects, setSubjects] = useState<AssignedSubject[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (role === 'teacher' && user?.id) {
      fetchAssignedSubjects();
    }
    if (role === 'student' && user?.id) {
      fetchEnrolledSubjects();
    }
  }, [role, user]);

  const fetchAssignedSubjects = async () => {
    if (!user?.id) return;
    setLoading(true);
    try {
      const response = await axios.get(`${API_URL}/courses/teacher/${user.id}`);
      setSubjects(response.data);
    } catch (error: any) {
      console.error('Error fetching teacher subjects:', error.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchEnrolledSubjects = async () => {
    if (!user?.id) return;
    setLoading(true);
    try {
      const response = await axios.get(`${API_URL}/enrollments/student/${user.id}`);
      // normalize fields
      setSubjects(
        response.data.map((e: any) => ({
          id: e.subjectId,
          name: e.subjectName,
          code: '',
          courseName: e.courseName,
        }))
      );
    } catch (error: any) {
      console.error('Error fetching enrolled subjects:', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Animated.View entering={FadeInDown.delay(400)} style={styles.memberSection}>
      <View style={styles.welcomeCard}>
        <View style={styles.welcomeIconBg}>
          <Ionicons 
            name={role === 'teacher' ? "person-circle" : "book"} 
            size={80} 
            color="#6366f1" 
          />
        </View>
        <Text style={styles.memberWelcome}>Welcome, {user?.full_name || 'Member'}!</Text>
        <Text style={styles.memberSub}>You are logged in as a {role}.</Text>
        
        <View style={styles.infoBox}>
          <Ionicons name="information-circle-outline" size={20} color="#6366f1" />
          <Text style={styles.infoText}>
            {role === 'teacher' 
              ? "Your assigned classes are listed below. Pull to refresh or use the button." 
              : "Access your lectures, materials and more from the tabs below."}
          </Text>
        </View>
      </View>

      {(role === 'teacher' || role === 'student') && (
        <View style={styles.teacherClassesSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              {role === 'teacher' ? 'Your Assigned Classes' : 'Your Enrolled Classes'}
            </Text>
            <TouchableOpacity
              onPress={role === 'teacher' ? fetchAssignedSubjects : fetchEnrolledSubjects}
              disabled={loading}
            >
              <Ionicons
                name="refresh-circle"
                size={32}
                color={loading ? '#cbd5e1' : '#6366f1'}
              />
            </TouchableOpacity>
          </View>

          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator color="#6366f1" />
              <Text style={styles.loadingText}>Loading classes...</Text>
            </View>
          ) : subjects.length === 0 ? (
            <View style={styles.emptyCard}>
              <Ionicons name="calendar-outline" size={40} color="#cbd5e1" />
              <Text style={styles.emptyText}>
                {role === 'teacher' ? 'No classes assigned yet.' : 'Not enrolled in any class yet.'}
              </Text>
              <Text style={styles.emptySubText}>
                {role === 'teacher'
                  ? 'Please contact your administrator if you think this is a mistake.'
                  : 'Your admin will enroll you in classes soon.'}
              </Text>
            </View>
          ) : (
            subjects.map((subject, index) => (
              <Animated.View
                key={subject.id}
                entering={FadeInDown.delay(600 + index * 100)}
                style={styles.classCard}
              >
                <View style={[
                  styles.classIconBg,
                  role === 'student' && { backgroundColor: '#fef3c7' }
                ]}>
                  <Ionicons
                    name={role === 'teacher' ? 'school' : 'book'}
                    size={24}
                    color={role === 'teacher' ? '#6366f1' : '#f59e0b'}
                  />
                </View>
                <View style={styles.classInfo}>
                  <Text style={styles.className}>{subject.name}</Text>
                  <Text style={styles.courseName}>
                    {subject.courseName}{subject.code ? ` • ${subject.code}` : ''}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color="#cbd5e1" />
              </Animated.View>
            ))
          )}
        </View>
      )}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  memberSection: {
    marginTop: 20,
  },
  welcomeCard: {
    backgroundColor: '#fff',
    padding: 30,
    borderRadius: 30,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.05,
    shadowRadius: 20,
    elevation: 5,
  },
  welcomeIconBg: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#f1f5f9',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  memberWelcome: {
    fontSize: 24,
    fontWeight: '800',
    color: '#1e293b',
    marginTop: 10,
  },
  memberSub: {
    fontSize: 16,
    color: '#64748b',
    marginTop: 8,
  },
  infoBox: {
    marginTop: 30,
    padding: 16,
    backgroundColor: '#eff6ff',
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  infoText: {
    fontSize: 14,
    color: '#3b82f6',
    marginLeft: 10,
    flex: 1,
  },
  teacherClassesSection: {
    marginTop: 30,
    paddingBottom: 40,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingRight: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1e293b',
    marginBottom: 16,
    marginLeft: 4,
  },
  classCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  classIconBg: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#eef2ff',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  classInfo: {
    flex: 1,
  },
  className: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1e293b',
  },
  courseName: {
    fontSize: 13,
    color: '#64748b',
    marginTop: 2,
    fontWeight: '600',
  },
  loadingContainer: {
    padding: 40,
    alignItems: 'center',
  },
  loadingText: {
    textAlign: 'center',
    color: '#94a3b8',
    marginTop: 12,
    fontSize: 14,
  },
  emptyCard: {
    backgroundColor: '#fff',
    padding: 30,
    borderRadius: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderStyle: 'dashed',
  },
  emptyText: {
    color: '#1e293b',
    fontSize: 16,
    fontWeight: '700',
    marginTop: 12,
  },
  emptySubText: {
    color: '#94a3b8',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 18,
  },
});

export default MemberDashboard;
