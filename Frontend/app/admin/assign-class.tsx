import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
  Modal,
  FlatList,
  TextInput,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import axios from 'axios';
import { useSelector } from 'react-redux';
import { RootState } from '../../src/store/store';

const API_URL = process.env.EXPO_PUBLIC_API_URL;

interface Student {
  id: string;
  name: string;
  email: string;
  enrolledAt?: string;
}

interface Teacher {
  id: string;
  name: string;
  email: string;
}

const AssignClassScreen = () => {
  const { subjectId, subjectName, courseId } = useLocalSearchParams<{
    subjectId: string;
    subjectName: string;
    courseId: string;
  }>();
  const router = useRouter();
  const { user } = useSelector((state: RootState) => state.auth);

  const [enrolledStudents, setEnrolledStudents] = useState<Student[]>([]);
  const [allStudents, setAllStudents] = useState<Student[]>([]);
  const [allTeachers, setAllTeachers] = useState<Teacher[]>([]);
  const [currentTeacher, setCurrentTeacher] = useState<Teacher | null>(null);
  const [loading, setLoading] = useState(true);
  const [addStudentModal, setAddStudentModal] = useState(false);
  const [changeTeacherModal, setChangeTeacherModal] = useState(false);
  const [search, setSearch] = useState('');
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [enrolledRes, allStudentsRes, teachersRes, subjectRes] = await Promise.all([
        axios.get(`${API_URL}/enrollments/subject/${subjectId}/students`),
        axios.get(`${API_URL}/auth/members/${user?.college_id}/student`),
        axios.get(`${API_URL}/auth/members/${user?.college_id}/teacher`),
        axios.get(`${API_URL}/courses/subjects/${courseId}`),
      ]);
      setEnrolledStudents(enrolledRes.data);
      setAllStudents(allStudentsRes.data);
      setAllTeachers(teachersRes.data);
      // Find current teacher for this subject
      const thisSubject = subjectRes.data.find((s: any) => s.id === subjectId);
      if (thisSubject?.teacherId) {
        const teacher = teachersRes.data.find((t: Teacher) => t.id === thisSubject.teacherId);
        setCurrentTeacher(teacher || null);
      }
    } catch (err) {
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  }, [subjectId, courseId, user?.college_id]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Students not yet enrolled in this subject
  const unenrolledStudents = allStudents.filter(
    (s) => !enrolledStudents.find((e) => e.id === s.id)
  );

  const filteredUnenrolled = unenrolledStudents.filter(
    (s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.email.toLowerCase().includes(search.toLowerCase())
  );

  const handleEnroll = async (studentId: string) => {
    setActionLoading(studentId);
    try {
      await axios.post(`${API_URL}/enrollments/enroll`, {
        subject_id: subjectId,
        student_id: studentId,
      });
      fetchData();
      Alert.alert('✅ Success', 'Student enrolled successfully!');
    } catch (err: any) {
      Alert.alert('Error', err.response?.data?.error || 'Enrollment failed');
    } finally {
      setActionLoading(null);
    }
  };

  const handleUnenroll = async (studentId: string, studentName: string) => {
    Alert.alert(
      'Remove Student',
      `Remove ${studentName} from this class?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            setActionLoading(studentId);
            try {
              await axios.post(`${API_URL}/enrollments/unenroll`, {
                subject_id: subjectId,
                student_id: studentId,
              });
              fetchData();
            } catch (err: any) {
              Alert.alert('Error', err.response?.data?.error || 'Failed to unenroll');
            } finally {
              setActionLoading(null);
            }
          },
        },
      ]
    );
  };

  const handleAssignTeacher = async (teacherId: string) => {
    try {
      await axios.put(`${API_URL}/courses/subjects/${subjectId}`, {
        teacherId,
      });
      const teacher = allTeachers.find((t) => t.id === teacherId) || null;
      setCurrentTeacher(teacher);
      setChangeTeacherModal(false);
      Alert.alert('✅ Success', 'Teacher assigned successfully!');
      fetchData();
    } catch (err: any) {
      Alert.alert('Error', err.response?.data?.error || 'Failed to assign teacher');
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={22} color="#1e293b" />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle} numberOfLines={1}>{subjectName}</Text>
          <Text style={styles.headerSub}>Class Assignment</Text>
        </View>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#6366f1" style={{ marginTop: 60 }} />
      ) : (
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

          {/* Teacher Section */}
          <Animated.View entering={FadeInDown.delay(100)} style={styles.card}>
            <View style={styles.cardHeader}>
              <View style={[styles.iconBox, { backgroundColor: '#eef2ff' }]}>
                <Ionicons name="school" size={20} color="#6366f1" />
              </View>
              <Text style={styles.cardTitle}>Assigned Teacher</Text>
            </View>

            {currentTeacher ? (
              <View style={styles.memberRow}>
                <View style={[styles.avatar, { backgroundColor: '#eef2ff' }]}>
                  <Text style={[styles.avatarText, { color: '#6366f1' }]}>
                    {currentTeacher.name.charAt(0).toUpperCase()}
                  </Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.memberName}>{currentTeacher.name}</Text>
                  <Text style={styles.memberEmail}>{currentTeacher.email}</Text>
                </View>
                <TouchableOpacity onPress={() => setChangeTeacherModal(true)} style={styles.changeBtn}>
                  <Text style={styles.changeBtnText}>Change</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity onPress={() => setChangeTeacherModal(true)} style={styles.assignEmptyBtn}>
                <Ionicons name="person-add-outline" size={20} color="#6366f1" />
                <Text style={styles.assignEmptyText}>Assign a Teacher</Text>
              </TouchableOpacity>
            )}
          </Animated.View>

          {/* Students Section */}
          <Animated.View entering={FadeInDown.delay(200)} style={styles.card}>
            <View style={styles.cardHeader}>
              <View style={[styles.iconBox, { backgroundColor: '#fef3c7' }]}>
                <Ionicons name="people" size={20} color="#f59e0b" />
              </View>
              <Text style={styles.cardTitle}>Enrolled Students ({enrolledStudents.length})</Text>
              <TouchableOpacity
                style={styles.addBtn}
                onPress={() => { setSearch(''); setAddStudentModal(true); }}
              >
                <Ionicons name="add" size={18} color="#fff" />
                <Text style={styles.addBtnText}>Add</Text>
              </TouchableOpacity>
            </View>

            {enrolledStudents.length === 0 ? (
              <View style={styles.emptyBox}>
                <Ionicons name="person-outline" size={40} color="#cbd5e1" />
                <Text style={styles.emptyText}>No students enrolled yet</Text>
                <Text style={styles.emptySubText}>Tap "Add" to enroll students</Text>
              </View>
            ) : (
              enrolledStudents.map((student, idx) => (
                <Animated.View key={student.id} entering={FadeInDown.delay(idx * 80)} style={styles.memberRow}>
                  <View style={[styles.avatar, { backgroundColor: '#fef3c7' }]}>
                    <Text style={[styles.avatarText, { color: '#f59e0b' }]}>
                      {student.name.charAt(0).toUpperCase()}
                    </Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.memberName}>{student.name}</Text>
                    <Text style={styles.memberEmail}>{student.email}</Text>
                  </View>
                  {actionLoading === student.id ? (
                    <ActivityIndicator size="small" color="#ef4444" />
                  ) : (
                    <TouchableOpacity
                      onPress={() => handleUnenroll(student.id, student.name)}
                      style={styles.removeBtn}
                    >
                      <Ionicons name="close-circle-outline" size={22} color="#ef4444" />
                    </TouchableOpacity>
                  )}
                </Animated.View>
              ))
            )}
          </Animated.View>
        </ScrollView>
      )}

      {/* Add Student Modal */}
      <Modal
        visible={addStudentModal}
        transparent
        animationType="slide"
        onRequestClose={() => setAddStudentModal(false)}
      >
        <View style={styles.modalOverlay}>
          <Animated.View entering={FadeInUp} style={styles.modalSheet}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>Add Students</Text>

            <View style={styles.searchBox}>
              <Ionicons name="search" size={18} color="#94a3b8" />
              <TextInput
                style={styles.searchInput}
                placeholder="Search by name or email..."
                value={search}
                onChangeText={setSearch}
                placeholderTextColor="#94a3b8"
              />
            </View>

            {filteredUnenrolled.length === 0 ? (
              <View style={styles.emptyBox}>
                <Ionicons name="checkmark-circle-outline" size={40} color="#22c55e" />
                <Text style={styles.emptyText}>All students enrolled!</Text>
              </View>
            ) : (
              <FlatList
                data={filteredUnenrolled}
                keyExtractor={(item) => item.id}
                style={{ maxHeight: 380 }}
                showsVerticalScrollIndicator={false}
                renderItem={({ item }) => (
                  <View style={styles.memberRow}>
                    <View style={[styles.avatar, { backgroundColor: '#f0fdf4' }]}>
                      <Text style={[styles.avatarText, { color: '#22c55e' }]}>
                        {item.name.charAt(0).toUpperCase()}
                      </Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.memberName}>{item.name}</Text>
                      <Text style={styles.memberEmail}>{item.email}</Text>
                    </View>
                    {actionLoading === item.id ? (
                      <ActivityIndicator size="small" color="#6366f1" />
                    ) : (
                      <TouchableOpacity
                        onPress={() => handleEnroll(item.id)}
                        style={styles.enrollBtn}
                      >
                        <Ionicons name="add-circle" size={22} color="#6366f1" />
                      </TouchableOpacity>
                    )}
                  </View>
                )}
              />
            )}

            <TouchableOpacity style={styles.closeModalBtn} onPress={() => setAddStudentModal(false)}>
              <Text style={styles.closeModalText}>Done</Text>
            </TouchableOpacity>
          </Animated.View>
        </View>
      </Modal>

      {/* Change Teacher Modal */}
      <Modal
        visible={changeTeacherModal}
        transparent
        animationType="slide"
        onRequestClose={() => setChangeTeacherModal(false)}
      >
        <View style={styles.modalOverlay}>
          <Animated.View entering={FadeInUp} style={styles.modalSheet}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>Select Teacher</Text>
            <FlatList
              data={allTeachers}
              keyExtractor={(item) => item.id}
              style={{ maxHeight: 400 }}
              showsVerticalScrollIndicator={false}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.memberRow,
                    currentTeacher?.id === item.id && styles.selectedRow,
                  ]}
                  onPress={() => handleAssignTeacher(item.id)}
                >
                  <View style={[styles.avatar, { backgroundColor: '#eef2ff' }]}>
                    <Text style={[styles.avatarText, { color: '#6366f1' }]}>
                      {item.name.charAt(0).toUpperCase()}
                    </Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.memberName}>{item.name}</Text>
                    <Text style={styles.memberEmail}>{item.email}</Text>
                  </View>
                  {currentTeacher?.id === item.id && (
                    <Ionicons name="checkmark-circle" size={22} color="#6366f1" />
                  )}
                </TouchableOpacity>
              )}
            />
            <TouchableOpacity style={styles.closeModalBtn} onPress={() => setChangeTeacherModal(false)}>
              <Text style={styles.closeModalText}>Cancel</Text>
            </TouchableOpacity>
          </Animated.View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
    gap: 12,
  },
  backButton: {
    padding: 8,
    borderRadius: 12,
    backgroundColor: '#f1f5f9',
  },
  headerTitle: { fontSize: 18, fontWeight: '800', color: '#1e293b' },
  headerSub: { fontSize: 12, color: '#6366f1', fontWeight: '600', marginTop: 1 },
  scrollContent: { padding: 20, gap: 16 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 10,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardTitle: { flex: 1, fontSize: 16, fontWeight: '700', color: '#1e293b' },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#6366f1',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
    gap: 4,
  },
  addBtnText: { color: '#fff', fontWeight: '700', fontSize: 13 },
  memberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f8fafc',
    gap: 12,
  },
  selectedRow: { backgroundColor: '#eef2ff', borderRadius: 12, paddingHorizontal: 8 },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: { fontSize: 16, fontWeight: '800' },
  memberName: { fontSize: 14, fontWeight: '700', color: '#1e293b' },
  memberEmail: { fontSize: 12, color: '#94a3b8', marginTop: 1 },
  removeBtn: { padding: 4 },
  enrollBtn: { padding: 4 },
  changeBtn: {
    borderWidth: 1,
    borderColor: '#6366f1',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  changeBtnText: { color: '#6366f1', fontWeight: '700', fontSize: 12 },
  assignEmptyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 2,
    borderColor: '#e2e8f0',
    borderStyle: 'dashed',
    borderRadius: 12,
    paddingVertical: 16,
  },
  assignEmptyText: { color: '#6366f1', fontWeight: '700', fontSize: 14 },
  emptyBox: { alignItems: 'center', paddingVertical: 24, gap: 6 },
  emptyText: { fontSize: 15, color: '#64748b', fontWeight: '600' },
  emptySubText: { fontSize: 12, color: '#94a3b8' },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 24,
    paddingBottom: 36,
  },
  modalHandle: {
    width: 40,
    height: 4,
    backgroundColor: '#e2e8f0',
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1e293b',
    marginBottom: 16,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f1f5f9',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 12,
    gap: 8,
  },
  searchInput: { flex: 1, fontSize: 14, color: '#1e293b' },
  closeModalBtn: {
    marginTop: 16,
    backgroundColor: '#f1f5f9',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  closeModalText: { color: '#1e293b', fontWeight: '700', fontSize: 15 },
});

export default AssignClassScreen;
