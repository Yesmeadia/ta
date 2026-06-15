export interface Registration {
  id?: string;
  collectionName?: string;
  name: string;
  mobile: string;
  zone: string;
  designation: 'Director' | 'Academia' | 'Zonal Manager' | 'Principal' | 'Academic Coordinator';
  institution: string;
  profession?: string; // Keeping for backward compatibility if needed, but likely unused now
  attendance?: {
    day1_session1: boolean; // 9:30-12:30
    day1_session2: boolean; // 2:00-5:00
    day1_session3: boolean; // 7:00-9:30
    day2_session1: boolean; // 9:00-12:00
    day2_session2: boolean; // 2:00-4:30
  };
  createdAt: Date | string;
  displayDate?: string;
}

export interface FormData {
  name: string;
  mobile: string;
  zone: string;
  designation: string;
  institution: string;
}