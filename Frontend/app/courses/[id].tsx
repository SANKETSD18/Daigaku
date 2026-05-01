import React, { useEffect, useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  ScrollView, 
  ActivityIndicator,
  TextInput,
  Alert,
  Modal,
  FlatList
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import axios from 'axios';
import { useSelector } from 'react-redux';
import { RootState } from '../../src/store/store';

const API_URL = process.env.EXPO_PUBLIC_API_URL;

interface Subject {
  id: string;
  subject_name: string;
  semester: number;
  teacherId?: string;
  teacherName?: string;
}

interface Teacher {
  id: string;
  name: string;
  email: string;
}

const CourseDetailsScreen = () => {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { user } = useSelector((state: RootState) => state.auth);
  
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
  const [newSubject, setNewSubject] = useState({ subject_name: '', semester: 1, teacherId: null as string | null });
  const [submitting, setSubmitting] = useState(false);
  const [showTeacherPicker, setShowTeacherPicker] = useState(false);

  const fetchSubjects = async () => {
    try {
      const response = await axios.get(`${API_URL}/courses/subjects/${id}`);
      setSubjects(response.data);
    } catch (error) {
      console.error('Error fetching subjects:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchTeachers = async () => {
    try {
      const response = await axios.get(`${API_URL}/auth/members/${user?.college_id}/teacher`);
      setTeachers(response.data);
    } catch (error) {
      console.error('Error fetching teachers:', error);
    }
  };

  useEffect(() => {
    fetchSubjects();
    fetchTeachers();
  }, [id]);

  const handleAddSubject = async () => {
    if (!newSubject.subject_name) {
      Alert.alert('Error', 'Please fill in the subject name.');
      return;
    }

    setSubmitting(true);
    try {
      if (editingSubject) {
        await axios.put(`${API_URL}/courses/subjects/${editingSubject.id}`, {
          subject_name: newSubject.subject_name,
          semester: newSubject.semester,
          teacherId: newSubject.teacherId,
        });
        Alert.alert('Success', 'Subject updated successfully!');
      } else {
        await axios.post(`${API_URL}/courses/subjects`, {
          subject_name: newSubject.subject_name,
          semester: newSubject.semester,
          teacherId: newSubject.teacherId,
          courseId: id,
        });
        Alert.alert('Success', 'Subject added successfully!');
      }
      setNewSubject({ subject_name: '', semester: 1, teacherId: null });
      setEditingSubject(null);
      setModalVisible(false);
      fetchSubjects();
    } catch (error) {
      console.error('Error saving subject:', error);
      Alert.alert('Error', 'Failed to save subject.');
    } finally {
      setSubmitting(false);
    }
  };

  const openEditModal = (subject: Subject) => {
    setEditingSubject(subject);
    setNewSubject({
      subject_name: subject.subject_name,
      semester: subject.semester,
      teacherId: subject.teacherId || null
    });
    setModalVisible(true);
  };

  const openAddModal = () => {
    setEditingSubject(null);
    setNewSubject({ subject_name: '', semester: 1, teacherId: null });
    setModalVisible(true);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#1e293b" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Course Subjects</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Subjects ({subjects.length})</Text>
          <TouchableOpacity 
            style={styles.addButtonSmall} 
            onPress={openAddModal}
          >
            <Ionicons name="add" size={20} color="#fff" />
            <Text style={styles.addButtonTextSmall}>Add Subject</Text>
          </TouchableOpacity>
        </View>

        {loading ? (
          <ActivityIndicator size="large" color="#6366f1" style={{ marginTop: 50 }} />
        ) : subjects.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="library-outline" size={64} color="#cbd5e1" />
            <Text style={styles.emptyText}>No subjects added yet</Text>
          </View>
        ) : (
          subjects.map((subject, index) => (
            <Animated.View 
              key={subject.id} 
              entering={FadeInDown.delay(index * 100)}
              style={styles.subjectCard}
            >
              <View style={styles.subjectIcon}>
                <Ionicons name="journal-outline" size={24} color="#6366f1" />
              </View>
              <View style={styles.subjectInfo}>
                <Text style={styles.subjectName}>{subject.subject_name}</Text>
                <Text style={styles.subjectCode}>Semester {subject.semester}</Text>
                {subject.teacherName ? (
                  <View style={styles.teacherBadge}>
                    <Ionicons name="person" size={12} color="#6366f1" />
                    <Text style={styles.teacherNameText}>{subject.teacherName}</Text>
                  </View>
                ) : (
                  <Text style={styles.noTeacherText}>No teacher assigned</Text>
                )}
              </View>
              <View style={styles.cardActions}>
                <TouchableOpacity
                  style={styles.assignButton}
                  onPress={() =>
                    router.push({
                      pathname: '/admin/assign-class',
                      params: {
                        subjectId: subject.id,
                        subjectName: subject.subject_name,
                        courseId: id,
                      },
                    })
                  }
                >
                  <Ionicons name="people" size={14} color="#6366f1" />
                  <Text style={styles.assignButtonText}>Assign</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={styles.editButton} 
                  onPress={() => openEditModal(subject)}
                >
                  <Ionicons name="create-outline" size={20} color="#64748b" />
                </TouchableOpacity>
              </View>
            </Animated.View>
          ))
        )}
      </ScrollView>

      {/* Add Subject Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => {
          setModalVisible(false);
          setEditingSubject(null);
        }}
      >
        <View style={styles.modalOverlay}>
          <Animated.View entering={FadeInUp} style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              {editingSubject ? 'Edit Subject' : 'Add New Subject'}
            </Text>
            
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Subject Name</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Data Structures"
                value={newSubject.subject_name}
                onChangeText={(text) => setNewSubject({ ...newSubject, subject_name: text })}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Semester</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. 3"
                value={String(newSubject.semester)}
                onChangeText={(text) => setNewSubject({ ...newSubject, semester: parseInt(text) || 1 })}
                keyboardType="number-pad"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Assign Teacher</Text>
              <TouchableOpacity 
                style={styles.pickerButton} 
                onPress={() => setShowTeacherPicker(!showTeacherPicker)}
              >
                <Text style={styles.pickerButtonText}>
                  {newSubject.teacherId 
                    ? teachers.find(t => t.id === newSubject.teacherId)?.name 
                    : 'Select a Teacher'}
                </Text>
                <Ionicons 
                  name={showTeacherPicker ? "chevron-up" : "chevron-down"} 
                  size={20} 
                  color="#6366f1" 
                />
              </TouchableOpacity>
              
              {showTeacherPicker && (
                <View style={styles.teacherList}>
                  <ScrollView style={{ maxHeight: 150 }} nestedScrollEnabled={true}>
                    <TouchableOpacity 
                      style={styles.teacherItem}
                      onPress={() => {
                        setNewSubject({ ...newSubject, teacherId: null });
                        setShowTeacherPicker(false);
                      }}
                    >
                      <Text style={[styles.teacherItemText, !newSubject.teacherId && styles.selectedTeacherText]}>
                        None
                      </Text>
                    </TouchableOpacity>
                    {teachers.map(teacher => (
                      <TouchableOpacity 
                        key={teacher.id}
                        style={styles.teacherItem}
                        onPress={() => {
                          setNewSubject({ ...newSubject, teacherId: teacher.id });
                          setShowTeacherPicker(false);
                        }}
                      >
                        <Text style={[
                          styles.teacherItemText, 
                          newSubject.teacherId === teacher.id && styles.selectedTeacherText
                        ]}>
                          {teacher.name}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
              )}
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={styles.cancelButton} 
                onPress={() => {
                  setModalVisible(false);
                  setEditingSubject(null);
                }}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.confirmButton, submitting && styles.disabledButton]} 
                onPress={handleAddSubject}
                disabled={submitting}
              >
                {submitting ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.confirmButtonText}>
                    {editingSubject ? 'Save Changes' : 'Add Subject'}
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          </Animated.View>
        </View>
      </Modal>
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
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  backButton: {
    padding: 8,
    borderRadius: 12,
    backgroundColor: '#f1f5f9',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1e293b',
  },
  scrollContent: {
    padding: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1e293b',
  },
  addButtonSmall: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#6366f1',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  addButtonTextSmall: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 12,
    marginLeft: 4,
  },
  subjectCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 1,
  },
  subjectIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#eef2ff',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  subjectInfo: {
    flex: 1,
  },
  subjectName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1e293b',
  },
  subjectCode: {
    fontSize: 13,
    color: '#64748b',
    fontWeight: '600',
    marginTop: 2,
  },
  editButton: {
    padding: 8,
  },
  cardActions: {
    alignItems: 'flex-end',
    gap: 6,
  },
  assignButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#eef2ff',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    gap: 4,
  },
  assignButtonText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#6366f1',
  },
  teacherBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    marginTop: 6,
    alignSelf: 'flex-start',
  },
  teacherNameText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#6366f1',
    marginLeft: 4,
  },
  noTeacherText: {
    fontSize: 11,
    color: '#94a3b8',
    fontStyle: 'italic',
    marginTop: 6,
  },
  emptyState: {
    alignItems: 'center',
    marginTop: 80,
  },
  emptyText: {
    fontSize: 16,
    color: '#94a3b8',
    marginTop: 12,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 10,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1e293b',
    marginBottom: 20,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#475569',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    color: '#1e293b',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  pickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  pickerButtonText: {
    fontSize: 16,
    color: '#1e293b',
    fontWeight: '500',
  },
  teacherList: {
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginTop: 4,
    overflow: 'hidden',
  },
  teacherItem: {
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  teacherItemText: {
    fontSize: 14,
    color: '#475569',
    fontWeight: '500',
  },
  selectedTeacherText: {
    color: '#6366f1',
    fontWeight: '700',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 10,
  },
  cancelButton: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginRight: 10,
  },
  cancelButtonText: {
    color: '#64748b',
    fontWeight: '600',
  },
  confirmButton: {
    backgroundColor: '#6366f1',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
  },
  confirmButtonText: {
    color: '#fff',
    fontWeight: '700',
  },
  disabledButton: {
    opacity: 0.7,
  },
});

export default CourseDetailsScreen;
