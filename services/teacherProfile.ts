export interface TeacherProfile {
  teacherName: string;
  schoolName: string;
  academy: string;
  directorate: string;
}

const STORAGE_KEY = 'prof_maroc_teacher_profile';

const DEFAULT_PROFILE: TeacherProfile = {
  teacherName: 'Prof. EL ALAMI',
  schoolName: 'مؤسسة تعليمية',
  academy: '',
  directorate: '',
};

export function getTeacherProfile(): TeacherProfile {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROFILE;
    const parsed = JSON.parse(raw);
    return {
      teacherName: typeof parsed.teacherName === 'string' && parsed.teacherName.trim() ? parsed.teacherName : DEFAULT_PROFILE.teacherName,
      schoolName: typeof parsed.schoolName === 'string' ? parsed.schoolName : DEFAULT_PROFILE.schoolName,
      academy: typeof parsed.academy === 'string' ? parsed.academy : '',
      directorate: typeof parsed.directorate === 'string' ? parsed.directorate : '',
    };
  } catch {
    return DEFAULT_PROFILE;
  }
}

export function saveTeacherProfile(profile: TeacherProfile): TeacherProfile {
  const clean: TeacherProfile = {
    teacherName: profile.teacherName.trim() || DEFAULT_PROFILE.teacherName,
    schoolName: profile.schoolName.trim(),
    academy: profile.academy.trim(),
    directorate: profile.directorate.trim(),
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(clean));
  const token = localStorage.getItem('prof_maroc_token');
  if (token) {
    fetch('/api/profile', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(clean),
    }).catch(() => {});
  }
  return clean;
}
