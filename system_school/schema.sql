CREATE DATABASE IF NOT EXISTS smart_school_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE smart_school_db;

-- الصفوف الدراسية
CREATE TABLE IF NOT EXISTS grades (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL UNIQUE,
    level INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- الشعب الدراسية
CREATE TABLE IF NOT EXISTS sections (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    grade_id INT NOT NULL,
    capacity INT DEFAULT 40,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (grade_id) REFERENCES grades(id),
    UNIQUE KEY unique_section (name, grade_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- المواد الدراسية
CREATE TABLE IF NOT EXISTS subjects (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL UNIQUE,
    code VARCHAR(20) NOT NULL UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- الطلاب
CREATE TABLE IF NOT EXISTS students (
    id INT PRIMARY KEY AUTO_INCREMENT,
    reg_no VARCHAR(20) NOT NULL UNIQUE,
    roll_no VARCHAR(20),
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    father_name VARCHAR(100),
    mother_name VARCHAR(100),
    gender ENUM('M', 'F'),
    birth_date DATE,
    birth_place VARCHAR(100),
    age INT,
    nationality VARCHAR(50),
    religion VARCHAR(50),
    phone VARCHAR(15),
    address VARCHAR(255),
    city VARCHAR(100),
    district VARCHAR(100),
    grade_id INT NOT NULL,
    section_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (grade_id) REFERENCES grades(id),
    FOREIGN KEY (section_id) REFERENCES sections(id),
    INDEX (reg_no)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- الرسوم المالية
CREATE TABLE IF NOT EXISTS fee_invoices (
    id INT PRIMARY KEY AUTO_INCREMENT,
    student_id INT NOT NULL,
    academic_year VARCHAR(10),
    month VARCHAR(20),
    study_fees DECIMAL(10, 2),
    course_fees DECIMAL(10, 2),
    library_fees DECIMAL(10, 2),
    transport_fees DECIMAL(10, 2),
    total_fees DECIMAL(10, 2),
    status ENUM('pending', 'paid', 'partial'),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES students(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- درجات الطلاب
CREATE TABLE IF NOT EXISTS student_marks (
    id INT PRIMARY KEY AUTO_INCREMENT,
    student_id INT NOT NULL,
    subject_id INT NOT NULL,
    exam_type ENUM('midterm', 'final'),
    exam_score DECIMAL(5, 2),
    coursework_score DECIMAL(5, 2),
    final_score DECIMAL(5, 2),
    academic_year VARCHAR(10),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES students(id),
    FOREIGN KEY (subject_id) REFERENCES subjects(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- الحضور والغياب
CREATE TABLE IF NOT EXISTS attendance (
    id INT PRIMARY KEY AUTO_INCREMENT,
    student_id INT NOT NULL,
    attendance_date DATE,
    status ENUM('present', 'absent', 'late', 'excused'),
    reason VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES students(id),
    UNIQUE KEY unique_attendance (student_id, attendance_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- المكتبة
CREATE TABLE IF NOT EXISTS library_books (
    id INT PRIMARY KEY AUTO_INCREMENT,
    title VARCHAR(255) NOT NULL,
    author VARCHAR(150),
    isbn VARCHAR(20) UNIQUE,
    quantity INT,
    available_copies INT,
    category VARCHAR(100),
    published_year INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- استعارات المكتبة
CREATE TABLE IF NOT EXISTS library_loans (
    id INT PRIMARY KEY AUTO_INCREMENT,
    student_id INT NOT NULL,
    book_id INT NOT NULL,
    loan_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    due_date DATE,
    return_date DATE,
    status ENUM('borrowed', 'returned', 'overdue'),
    FOREIGN KEY (student_id) REFERENCES students(id),
    FOREIGN KEY (book_id) REFERENCES library_books(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- المستخدمين
CREATE TABLE IF NOT EXISTS users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255),
    role ENUM('admin', 'teacher', 'accountant', 'student', 'parent'),
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    phone VARCHAR(15),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- سجلات النشاط
CREATE TABLE IF NOT EXISTS activity_logs (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT,
    action VARCHAR(255),
    details TEXT,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ==================== البيانات الأولية ====================

INSERT INTO grades (name, level) VALUES 
('الصف الأول الابتدائي', 1),
('الصف الثاني الابتدائي', 2),
('الصف الثالث الابتدائي', 3),
('الصف الرابع الابتدائي', 4),
('الصف الخامس الابتدائي', 5),
('الصف السادس الابتدائي', 6),
('الصف الأول الإعدادي', 7),
('الصف الثاني الإعدادي', 8),
('الصف الثالث الإعدادي', 9),
('الصف الأول الثانوي', 10),
('الصف الثاني الثانوي', 11),
('الصف الثالث الثانوي', 12);

INSERT INTO sections (name, grade_id, capacity) VALUES 
('شعبة أ', 1, 40),
('شعبة ب', 1, 40),
('شعبة أ', 7, 40),
('شعبة ب', 7, 40),
('شعبة أ', 10, 40),
('شعبة ب', 10, 40);

INSERT INTO subjects (name, code) VALUES 
('اللغة العربية', 'AR101'),
('الرياضيات', 'MATH101'),
('العلوم', 'SCI101'),
('اللغة الإنجليزية', 'ENG101'),
('الدراسات الاجتماعية', 'SOC101'),
('التربية الإسلامية', 'ISL101'),
('التربية البدنية', 'PE101'),
('الفنون', 'ART101');

INSERT INTO users (email, password, role, first_name, last_name, phone) VALUES 
('khalidsalman7140@gmail.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcg7b3XeKeUxWdeS86E36P4/1Pq', 'admin', 'خالد', 'سلمان', '783701365');