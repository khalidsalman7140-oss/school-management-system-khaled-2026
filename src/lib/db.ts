import { supabase } from './supabase';
import type { Student, FeeInvoice, StudentMark, AttendanceRecord, Book, BookLoan, Grade, Section, Subject } from '@/types';

// ==================== GRADES ====================
export async function getGradesDB(): Promise<Grade[]> {
  const { data, error } = await supabase.from('grades').select('*').order('level');
  if (error) { console.error('getGrades error:', error); return []; }
  return (data || []).map(g => ({ id: g.id, name: g.name, level: g.level }));
}

export async function saveGradeDB(name: string, level: number) {
  const { data, error } = await supabase.from('grades').insert({ name, level }).select().single();
  if (error) throw error;
  return data;
}

export async function deleteGradeDB(id: string) {
  const { error } = await supabase.from('grades').delete().eq('id', id);
  if (error) throw error;
}

// ==================== SECTIONS ====================
export async function getSectionsDB(): Promise<Section[]> {
  const { data, error } = await supabase.from('sections').select('*').order('name');
  if (error) { console.error('getSections error:', error); return []; }
  return (data || []).map(s => ({ id: s.id, name: s.name }));
}

export async function saveSectionDB(name: string) {
  const { data, error } = await supabase.from('sections').insert({ name }).select().single();
  if (error) throw error;
  return data;
}

export async function deleteSectionDB(id: string) {
  const { error } = await supabase.from('sections').delete().eq('id', id);
  if (error) throw error;
}

// ==================== SUBJECTS ====================
export async function getSubjectsDB(): Promise<Subject[]> {
  const { data, error } = await supabase.from('subjects').select('*').order('name');
  if (error) { console.error('getSubjects error:', error); return []; }
  return (data || []).map(s => ({ id: s.id, name: s.name }));
}

export async function saveSubjectDB(name: string) {
  const { data, error } = await supabase.from('subjects').insert({ name }).select().single();
  if (error) throw error;
  return data;
}

export async function deleteSubjectDB(id: string) {
  const { error } = await supabase.from('subjects').delete().eq('id', id);
  if (error) throw error;
}

// ==================== STUDENTS ====================
export async function getStudentsDB(): Promise<Student[]> {
  const { data, error } = await supabase
    .from('students')
    .select(`*, grade:grades(id,name), section:sections(id,name)`)
    .order('created_at', { ascending: false });
  if (error) { console.error('getStudents error:', error); return []; }
  return (data || []).map(mapStudent);
}

export async function getStudentByIdDB(id: string): Promise<Student | null> {
  const { data, error } = await supabase
    .from('students')
    .select(`*, grade:grades(id,name), section:sections(id,name)`)
    .eq('id', id)
    .single();
  if (error) return null;
  return mapStudent(data);
}

export async function getStudentByRegNoDB(regNo: string): Promise<Student | null> {
  const { data, error } = await supabase
    .from('students')
    .select(`*, grade:grades(id,name), section:sections(id,name)`)
    .eq('reg_no', regNo)
    .single();
  if (error) return null;
  return mapStudent(data);
}

export async function saveStudentDB(student: Omit<Student, 'id' | 'regNo' | 'rollNo' | 'createdAt'>): Promise<Student> {
  // Generate reg number
  const { count } = await supabase.from('students').select('*', { count: 'exact', head: true });
  const year = new Date().getFullYear().toString().slice(-2);
  const num = String((count || 0) + 1).padStart(4, '0');
  const regNo = `IKH${year}${num}`;

  // Generate roll number for grade+section
  const { count: rollCount } = await supabase
    .from('students')
    .select('*', { count: 'exact', head: true })
    .eq('grade_id', student.gradeId)
    .eq('section_id', student.sectionId);
  const rollNo = String((rollCount || 0) + 1).padStart(3, '0');

  const { data, error } = await supabase
    .from('students')
    .insert({
      reg_no: regNo,
      roll_no: rollNo,
      first_name: student.firstName,
      last_name: student.lastName,
      father_name: student.fatherName,
      mother_name: student.motherName,
      gender: student.gender,
      dob: student.dob || null,
      age: student.age,
      birth_place: student.birthPlace,
      nationality: student.nationality,
      religion: student.religion,
      phone: student.phone,
      email: student.email || null,
      address: student.address,
      city: student.city,
      district: student.district,
      previous_school: student.previousSchool,
      previous_school_address: student.previousSchoolAddress,
      father_occupation: student.fatherOccupation,
      mother_occupation: student.motherOccupation,
      student_password: student.password,
      grade_id: student.gradeId || null,
      section_id: student.sectionId || null,
      academic_year: student.year,
    })
    .select(`*, grade:grades(id,name), section:sections(id,name)`)
    .single();
  if (error) throw error;
  return mapStudent(data);
}

export async function updateStudentDB(student: Student) {
  const { error } = await supabase
    .from('students')
    .update({
      first_name: student.firstName,
      last_name: student.lastName,
      father_name: student.fatherName,
      mother_name: student.motherName,
      gender: student.gender,
      dob: student.dob || null,
      age: student.age,
      birth_place: student.birthPlace,
      nationality: student.nationality,
      religion: student.religion,
      phone: student.phone,
      email: student.email || null,
      address: student.address,
      city: student.city,
      district: student.district,
      previous_school: student.previousSchool,
      previous_school_address: student.previousSchoolAddress,
      father_occupation: student.fatherOccupation,
      mother_occupation: student.motherOccupation,
      student_password: student.password,
      grade_id: student.gradeId || null,
      section_id: student.sectionId || null,
      profile_photo: student.profilePhoto || null,
      updated_at: new Date().toISOString(),
    })
    .eq('id', student.id);
  if (error) throw error;
}

export async function deleteStudentDB(id: string) {
  const { error } = await supabase.from('students').delete().eq('id', id);
  if (error) throw error;
}

export async function uploadStudentPhoto(studentId: string, file: File): Promise<string> {
  const ext = file.name.split('.').pop();
  const path = `${studentId}/profile.${ext}`;
  const { error } = await supabase.storage.from('student-photos').upload(path, file, { upsert: true });
  if (error) throw error;
  const { data } = supabase.storage.from('student-photos').getPublicUrl(path);
  return data.publicUrl;
}

function mapStudent(d: Record<string, unknown>): Student {
  return {
    id: d.id as string,
    regNo: d.reg_no as string,
    rollNo: d.roll_no as string,
    firstName: d.first_name as string,
    lastName: (d.last_name as string) || '',
    fatherName: (d.father_name as string) || '',
    motherName: (d.mother_name as string) || '',
    gender: (d.gender as 'male' | 'female') || 'male',
    dob: (d.dob as string) || '',
    age: (d.age as string) || '',
    birthPlace: (d.birth_place as string) || '',
    nationality: (d.nationality as string) || 'يمني',
    religion: (d.religion as string) || 'إسلام',
    phone: (d.phone as string) || '',
    email: (d.email as string) || '',
    address: (d.address as string) || '',
    city: (d.city as string) || '',
    district: (d.district as string) || '',
    previousSchool: (d.previous_school as string) || '',
    previousSchoolAddress: (d.previous_school_address as string) || '',
    fatherOccupation: (d.father_occupation as string) || '',
    motherOccupation: (d.mother_occupation as string) || '',
    password: (d.student_password as string) || '',
    gradeId: (d.grade_id as string) || '',
    sectionId: (d.section_id as string) || '',
    profilePhoto: (d.profile_photo as string) || '',
    year: (d.academic_year as string) || '',
    createdAt: (d.created_at as string) || '',
  };
}

// ==================== FEES ====================
export async function getFeesDB(): Promise<FeeInvoice[]> {
  const { data, error } = await supabase
    .from('fee_invoices')
    .select('*, student:students(id,first_name,last_name,reg_no,grade_id)')
    .order('created_at', { ascending: false });
  if (error) { console.error('getFees error:', error); return []; }
  return (data || []).map(f => ({
    id: f.id,
    studentId: f.student_id,
    date: f.invoice_date,
    year: f.academic_year,
    month: f.month,
    tuitionFee: Number(f.tuition_fee),
    courseFee: Number(f.course_fee),
    libraryFee: Number(f.library_fee),
    transportFee: Number(f.transport_fee),
    total: Number(f.total),
    createdAt: f.created_at,
    studentName: f.student ? `${f.student.first_name} ${f.student.last_name}` : '',
  }));
}

export async function saveFeeDB(fee: Omit<FeeInvoice, 'id' | 'total' | 'createdAt'>): Promise<FeeInvoice> {
  const { data, error } = await supabase
    .from('fee_invoices')
    .insert({
      student_id: fee.studentId,
      invoice_date: fee.date,
      academic_year: fee.year,
      month: fee.month,
      tuition_fee: fee.tuitionFee,
      course_fee: fee.courseFee,
      library_fee: fee.libraryFee,
      transport_fee: fee.transportFee,
    })
    .select()
    .single();
  if (error) throw error;
  return { id: data.id, studentId: data.student_id, date: data.invoice_date, year: data.academic_year, month: data.month, tuitionFee: Number(data.tuition_fee), courseFee: Number(data.course_fee), libraryFee: Number(data.library_fee), transportFee: Number(data.transport_fee), total: Number(data.total), createdAt: data.created_at };
}

export async function deleteFeeDB(id: string) {
  const { error } = await supabase.from('fee_invoices').delete().eq('id', id);
  if (error) throw error;
}

// ==================== MARKS ====================
export async function getMarksDB(studentId?: string, examType?: string, year?: string): Promise<StudentMark[]> {
  let query = supabase.from('student_marks').select('*, subject:subjects(id,name)').order('created_at', { ascending: false });
  if (studentId) query = query.eq('student_id', studentId);
  if (examType) query = query.eq('exam_type', examType);
  if (year) query = query.eq('academic_year', year);
  const { data, error } = await query;
  if (error) { console.error('getMarks error:', error); return []; }
  return (data || []).map(m => ({
    id: m.id,
    studentId: m.student_id,
    subjectId: m.subject_id,
    examType: m.exam_type as 'midterm' | 'final',
    year: m.academic_year,
    examScore: Number(m.exam_score),
    classwork: Number(m.classwork),
    finalScore: Number(m.final_score),
    activityScore: Number(m.activity_score || 0),
    attendanceScore: Number(m.attendance_score || 0),
    disciplineScore: Number(m.discipline_score || 0),
    createdAt: m.created_at,
    subjectName: m.subject?.name || '',
  }));
}

export async function saveMarkDB(mark: Omit<StudentMark, 'id' | 'finalScore' | 'createdAt'>): Promise<StudentMark> {
  const { data, error } = await supabase
    .from('student_marks')
    .insert({
      student_id: mark.studentId,
      subject_id: mark.subjectId,
      exam_type: mark.examType,
      academic_year: mark.year,
      exam_score: mark.examScore,
      classwork: mark.classwork,
      activity_score: mark.activityScore || 0,
      attendance_score: mark.attendanceScore || 0,
      discipline_score: mark.disciplineScore || 0,
    })
    .select()
    .single();
  if (error) throw error;
  return { id: data.id, studentId: data.student_id, subjectId: data.subject_id, examType: data.exam_type, year: data.academic_year, examScore: Number(data.exam_score), classwork: Number(data.classwork), finalScore: Number(data.final_score), activityScore: Number(data.activity_score), attendanceScore: Number(data.attendance_score), disciplineScore: Number(data.discipline_score), createdAt: data.created_at };
}

export async function deleteMarkDB(id: string) {
  const { error } = await supabase.from('student_marks').delete().eq('id', id);
  if (error) throw error;
}

// ==================== ATTENDANCE ====================
export async function getAttendanceDB(date?: string, studentId?: string): Promise<AttendanceRecord[]> {
  let query = supabase.from('attendance_records').select('*').order('created_at', { ascending: false });
  if (date) query = query.eq('attendance_date', date);
  if (studentId) query = query.eq('student_id', studentId);
  const { data, error } = await query;
  if (error) { console.error('getAttendance error:', error); return []; }
  return (data || []).map(r => ({ id: r.id, studentId: r.student_id, date: r.attendance_date, status: r.status, period: r.period || '', notes: r.notes || '' }));
}

export async function saveAttendanceDB(record: Omit<AttendanceRecord, 'id'>) {
  // Upsert to avoid duplicates
  const { error } = await supabase.from('attendance_records').upsert({
    student_id: record.studentId,
    attendance_date: record.date,
    status: record.status,
    period: record.period || null,
    notes: record.notes || null,
  }, { onConflict: 'student_id,attendance_date' });
  if (error) throw error;
}

// ==================== BOOKS ====================
export async function getBooksDB(): Promise<Book[]> {
  const { data, error } = await supabase.from('books').select('*').order('title');
  if (error) { console.error('getBooks error:', error); return []; }
  return (data || []).map(b => ({ id: b.id, title: b.title, author: b.author || '', isbn: b.isbn || '', category: b.category || '', quantity: b.quantity, available: b.available, addedAt: b.added_at }));
}

export async function saveBookDB(book: Omit<Book, 'id' | 'addedAt'>) {
  const { data, error } = await supabase.from('books').insert({ title: book.title, author: book.author, isbn: book.isbn, category: book.category, quantity: book.quantity, available: book.available }).select().single();
  if (error) throw error;
  return data;
}

export async function updateBookDB(book: Book) {
  const { error } = await supabase.from('books').update({ title: book.title, author: book.author, isbn: book.isbn, category: book.category, quantity: book.quantity, available: book.available }).eq('id', book.id);
  if (error) throw error;
}

export async function deleteBookDB(id: string) {
  const { error } = await supabase.from('books').delete().eq('id', id);
  if (error) throw error;
}

// ==================== STATS ====================
export async function getStatsDB() {
  const [studentsRes, feesRes, booksRes, attendanceRes] = await Promise.all([
    supabase.from('students').select('id,gender', { count: 'exact' }),
    supabase.from('fee_invoices').select('total'),
    supabase.from('books').select('id', { count: 'exact' }),
    supabase.from('attendance_records').select('status').eq('attendance_date', new Date().toISOString().split('T')[0]),
  ]);
  const students = studentsRes.data || [];
  const fees = feesRes.data || [];
  const presentToday = (attendanceRes.data || []).filter(a => a.status === 'present').length;
  return {
    totalStudents: studentsRes.count || students.length,
    maleStudents: students.filter(s => s.gender === 'male').length,
    femaleStudents: students.filter(s => s.gender === 'female').length,
    totalFees: fees.reduce((sum, f) => sum + Number(f.total), 0),
    totalBooks: booksRes.count || 0,
    presentToday,
    totalInvoices: fees.length,
  };
}
