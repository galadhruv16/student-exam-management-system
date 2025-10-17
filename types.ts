
export enum UserRole {
  ADMIN = 'admin',
  STUDENT = 'student',
}

export interface User {
  id: string;
  username: string;
  role: UserRole;
}

export interface Question {
  id: string;
  text: string;
  options: string[];
  correctAnswerIndex: number;
}

export interface StudentDetails {
  name: string;
  rollNumber: string;
  division: string;
}

export interface Result {
  id: string;
  student: StudentDetails;
  answers: (number | null)[];
  score: number;
  totalQuestions: number;
  submittedAt: Date;
}
