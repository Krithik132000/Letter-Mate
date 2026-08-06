export const DEFAULT_DEPARTMENTS = [
  'Computer Science and Engineering',
  'Information Technology',
  'Electronics and Communication Engineering',
  'Electrical and Electronics Engineering',
  'Mechanical Engineering',
  'Civil Engineering',
  'Artificial Intelligence and Data Science',
  'Business Administration',
  'Commerce',
  'Science and Humanities',
];

export const DEFAULT_DEGREES = [
  'B.E.', 'B.Tech', 'B.Sc', 'B.Com', 'B.A.', 'BBA', 'BCA',
  'M.E.', 'M.Tech', 'M.Sc', 'M.Com', 'M.A.', 'MBA', 'MCA', 'Ph.D.',
];

export const DEFAULT_INSTITUTION = {
  id: 'default', name: 'Your College', logo: '', primaryColor: '#e6a441', showLetterhead: false,
  departments: DEFAULT_DEPARTMENTS, degrees: DEFAULT_DEGREES, enabledFormatIds: null,
};
