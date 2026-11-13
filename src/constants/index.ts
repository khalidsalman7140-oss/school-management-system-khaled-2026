export const SCHOOL_NAME = 'مدرسة الإخلاص';
export const SCHOOL_FULL_NAME = 'مدرسة الإخلاص عزاب';
export const SCHOOL_LOCATION = {
  country: 'اليمن',
  governorate: 'محافظة الضالع',
  directorate: 'مديرية قعطبة',
  nahiya: 'ناحية بلاد العود',
  village: 'قرية عزاب',
};
export const SCHOOL_FULL_ADDRESS = 'اليمن - محافظة الضالع - مديرية قعطبة - ناحية بلاد العود - قرية عزاب';

export const DEVELOPER = {
  name: 'خالد سلمان',
  title: 'متخصص ذكاء اصطناعي | مطور ومبرمج',
  phone: '783701365',
  email: 'khalidsalman7140@gmail.com',
  links: {
    legend: 'https://preview-react-9b0p2j-tnkjmbnvu7wfbqxmzvibky.onspace.build',
    yemenDigital: 'https://preview-react-9b0nox-nkfctrx2tnkvcofzbmchfm.onspace.build/auth?invite=yemen-digital-2025',
  },
};

export const ADMIN_CREDENTIALS = {
  email: 'khalidsalman7140@gmail.com',
  password: 'khalid salman714094812',
};

export const DEFAULT_GRADES = [
  { id: 'g1', name: 'الصف الأول' },
  { id: 'g2', name: 'الصف الثاني' },
  { id: 'g3', name: 'الصف الثالث' },
  { id: 'g4', name: 'الصف الرابع' },
  { id: 'g5', name: 'الصف الخامس' },
  { id: 'g6', name: 'الصف السادس' },
  { id: 'g7', name: 'الصف السابع' },
  { id: 'g8', name: 'الصف الثامن' },
  { id: 'g9', name: 'الصف التاسع' },
  { id: 'g10', name: 'الصف العاشر' },
  { id: 'g11', name: 'الصف الحادي عشر' },
  { id: 'g12', name: 'الصف الثاني عشر' },
];

export const DEFAULT_SECTIONS = [
  { id: 's1', name: 'شعبة أ' },
  { id: 's2', name: 'شعبة ب' },
  { id: 's3', name: 'شعبة ج' },
  { id: 's4', name: 'شعبة د' },
];

export const DEFAULT_SUBJECTS = [
  { id: 'sub1', name: 'اللغة العربية' },
  { id: 'sub2', name: 'اللغة الإنجليزية' },
  { id: 'sub3', name: 'الرياضيات' },
  { id: 'sub4', name: 'العلوم' },
  { id: 'sub5', name: 'التاريخ' },
  { id: 'sub6', name: 'الجغرافيا' },
  { id: 'sub7', name: 'التربية الإسلامية' },
  { id: 'sub8', name: 'الفيزياء' },
  { id: 'sub9', name: 'الكيمياء' },
  { id: 'sub10', name: 'الأحياء' },
  { id: 'sub11', name: 'الحاسوب' },
  { id: 'sub12', name: 'التربية الوطنية' },
];

export const MONTHS_AR = [
  'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
  'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر',
];

export const CURRENT_YEAR = new Date().getFullYear();
export const ACADEMIC_YEARS = [
  `${CURRENT_YEAR - 1}/${CURRENT_YEAR}`,
  `${CURRENT_YEAR}/${CURRENT_YEAR + 1}`,
  `${CURRENT_YEAR + 1}/${CURRENT_YEAR + 2}`,
];
