export interface Grade {
  id: string;
  name: string;
  level?: number;
}

export interface Section {
  id: string;
  name: string;
}

export interface Subject {
  id: string;
  name: string;
  gradeId?: string;
}

export interface Student {
  id: string;
  regNo: string;
  rollNo: string;
  firstName: string;
  lastName: string;
  fatherName: string;
  motherName: string;
  gender: 'male' | 'female';
  dob: string;
  age: string;
  birthPlace: string;
  nationality: string;
  religion: string;
  phone: string;
  email?: string;
  address: string;
  city: string;
  district: string;
  previousSchool: string;
  previousSchoolAddress: string;
  fatherOccupation: string;
  motherOccupation: string;
  password: string;
  gradeId: string;
  sectionId: string;
  profilePhoto?: string;
  year: string;
  createdAt: string;
}

export interface FeeInvoice {
  id: string;
  studentId: string;
  date: string;
  year: string;
  month: string;
  tuitionFee: number;
  courseFee: number;
  libraryFee: number;
  transportFee: number;
  total: number;
  createdAt: string;
  studentName?: string;
}

export interface StudentMark {
  id: string;
  studentId: string;
  subjectId: string;
  examType: 'midterm' | 'final';
  year: string;
  examScore: number;
  classwork: number;
  finalScore: number;
  activityScore?: number;
  attendanceScore?: number;
  disciplineScore?: number;
  createdAt: string;
  subjectName?: string;
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  date: string;
  status: 'present' | 'absent' | 'late' | 'excused';
  period?: string;
  notes?: string;
}

export interface Book {
  id: string;
  title: string;
  author: string;
  isbn: string;
  category: string;
  quantity: number;
  available: number;
  addedAt: string;
}

export interface BookLoan {
  id: string;
  bookId: string;
  borrowerType: 'student' | 'teacher';
  borrowerId: string;
  borrowerName: string;
  loanDate: string;
  dueDate: string;
  returnDate?: string;
  status: 'active' | 'returned' | 'overdue';
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'teacher' | 'accountant' | 'student' | 'parent';
}

export interface AuthState {
  user: User | null;
  loading: boolean;
}
