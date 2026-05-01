import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown } from 'react-native-reanimated';

const { width } = Dimensions.get('window');

interface AdminDashboardProps {
  stats: { teachers: number; students: number } | null;
  loading: boolean;
  joinCode: string;
  onCopyCode: () => void;
  onNavigateToMembers: (role: 'teacher' | 'student') => void;
  onAddCourse: () => void;
  onManageCourses: () => void;
  onAddMember: (role: 'teacher' | 'student') => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ 
  stats, 
  loading, 
  joinCode, 
  onCopyCode, 
  onNavigateToMembers,
  onAddCourse,
  onManageCourses,
  onAddMember
}) => {
  return (
    <View style={styles.adminSection}>
      <Text style={styles.sectionTitle}>College Overview</Text>
      <View style={styles.statsContainer}>
        <TouchableOpacity onPress={() => onNavigateToMembers('teacher')} activeOpacity={0.7}>
          <Animated.View entering={FadeInDown.delay(400)} style={styles.statCard}>
            <View style={[styles.iconCircle, { backgroundColor: '#e0e7ff' }]}>
              <Ionicons name="people" size={24} color="#6366f1" />
            </View>
            {loading ? (
              <ActivityIndicator size="small" color="#6366f1" />
            ) : (
              <Text style={styles.statNumber}>{stats?.teachers || 0}</Text>
            )}
            <Text style={styles.statLabel}>Teachers</Text>
            <TouchableOpacity 
              style={styles.addIconBtn} 
              onPress={(e) => {
                e.stopPropagation();
                onAddMember('teacher');
              }}
            >
              <Ionicons name="add-circle" size={24} color="#6366f1" />
            </TouchableOpacity>
            <Ionicons name="chevron-forward" size={16} color="#94a3b8" style={styles.arrowIcon} />
          </Animated.View>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => onNavigateToMembers('student')} activeOpacity={0.7}>
          <Animated.View entering={FadeInDown.delay(600)} style={styles.statCard}>
            <View style={[styles.iconCircle, { backgroundColor: '#fef3c7' }]}>
              <Ionicons name="school" size={24} color="#f59e0b" />
            </View>
            {loading ? (
              <ActivityIndicator size="small" color="#6366f1" />
            ) : (
              <Text style={styles.statNumber}>{stats?.students || 0}</Text>
            )}
            <Text style={styles.statLabel}>Students</Text>
            <TouchableOpacity 
              style={[styles.addIconBtn, { backgroundColor: '#fff7ed' }]} 
              onPress={(e) => {
                e.stopPropagation();
                onAddMember('student');
              }}
            >
              <Ionicons name="add-circle" size={24} color="#f59e0b" />
            </TouchableOpacity>
            <Ionicons name="chevron-forward" size={16} color="#94a3b8" style={styles.arrowIcon} />
          </Animated.View>
        </TouchableOpacity>
      </View>
      
      <Animated.View entering={FadeInDown.delay(800)} style={styles.codeCard}>
        <Text style={styles.codeLabel}>Your College Join Code</Text>
        <TouchableOpacity onPress={onCopyCode} style={styles.codeWrapper}>
          <Text style={styles.codeText}>{joinCode}</Text>
          <Ionicons name="copy-outline" size={20} color="#6366f1" style={styles.copyIcon} />
        </TouchableOpacity>
        <Text style={styles.codeSub}>Tap the code to copy and share with others</Text>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(1000)} style={styles.actionSection}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <TouchableOpacity 
          style={styles.addCourseButton} 
          onPress={onAddCourse}
          activeOpacity={0.8}
        >
          <View style={styles.addCourseIconContainer}>
            <Ionicons name="add-circle" size={28} color="#fff" />
          </View>
          <View style={styles.addCourseTextContainer}>
            <Text style={styles.addCourseTitle}>Add New Course</Text>
            <Text style={styles.addCourseSub}>Create a new course for your college</Text>
          </View>
          <Ionicons name="chevron-forward" size={24} color="#6366f1" />
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.addCourseButton, { marginTop: 16 }]} 
          onPress={onManageCourses}
          activeOpacity={0.8}
        >
          <View style={[styles.addCourseIconContainer, { backgroundColor: '#f59e0b' }]}>
            <Ionicons name="list" size={28} color="#fff" />
          </View>
          <View style={styles.addCourseTextContainer}>
            <Text style={styles.addCourseTitle}>Manage Courses</Text>
            <Text style={styles.addCourseSub}>View and add subjects to courses</Text>
          </View>
          <Ionicons name="chevron-forward" size={24} color="#f59e0b" />
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  adminSection: {
    marginTop: 10,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 20,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  statCard: {
    backgroundColor: '#fff',
    width: width * 0.42,
    padding: 20,
    borderRadius: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
    position: 'relative',
  },
  iconCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: '800',
    color: '#1e293b',
  },
  statLabel: {
    fontSize: 14,
    color: '#64748b',
    marginTop: 4,
    fontWeight: '600',
  },
  arrowIcon: {
    position: 'absolute',
    right: 12,
    top: 12,
  },
  addIconBtn: {
    marginTop: 8,
    padding: 4,
    backgroundColor: '#f5f3ff',
    borderRadius: 8,
  },
  codeCard: {
    backgroundColor: '#fff',
    padding: 24,
    borderRadius: 24,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#e2e8f0',
    borderStyle: 'dashed',
  },
  codeLabel: {
    fontSize: 14,
    color: '#64748b',
    fontWeight: '600',
    marginBottom: 8,
  },
  codeWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  codeText: {
    fontSize: 32,
    fontWeight: '900',
    color: '#6366f1',
    letterSpacing: 2,
  },
  copyIcon: {
    marginLeft: 10,
  },
  codeSub: {
    fontSize: 12,
    color: '#94a3b8',
    marginTop: 8,
    textAlign: 'center',
  },
  actionSection: {
    marginTop: 30,
  },
  addCourseButton: {
    backgroundColor: '#fff',
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 24,
    shadowColor: '#6366f1',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 5,
    borderWidth: 1,
    borderColor: '#eef2ff',
  },
  addCourseIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 15,
    backgroundColor: '#6366f1',
    justifyContent: 'center',
    alignItems: 'center',
  },
  addCourseTextContainer: {
    flex: 1,
    marginLeft: 16,
  },
  addCourseTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1e293b',
  },
  addCourseSub: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 2,
  },
});

export default AdminDashboard;
