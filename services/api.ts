import axios from "axios";
import { Question, Result, StudentDetails } from "../types";

const API_BASE_URL = "http://localhost:5000/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Question APIs
export const questionAPI = {
  // Get all questions (for students - without correct answers)
  getAllQuestions: async (): Promise<Question[]> => {
    const response = await api.get("/questions");
    return response.data;
  },

  // Get all questions with answers (for admin)
  getAdminQuestions: async (): Promise<Question[]> => {
    const response = await api.get("/questions/admin");
    return response.data;
  },

  // Create a new question
  createQuestion: async (question: Omit<Question, "id">): Promise<Question> => {
    const response = await api.post("/questions", question);
    return response.data;
  },

  // Update a question
  updateQuestion: async (
    id: string,
    question: Partial<Question>
  ): Promise<Question> => {
    const response = await api.put(`/questions/${id}`, question);
    return response.data;
  },

  // Delete a question
  deleteQuestion: async (id: string): Promise<void> => {
    await api.delete(`/questions/${id}`);
  },
};

// Result APIs
export const resultAPI = {
  // Get all results (for admin)
  getAllResults: async (): Promise<Result[]> => {
    const response = await api.get("/results");
    return response.data;
  },

  // Submit exam results
  submitExam: async (
    student: StudentDetails,
    answers: (number | null)[]
  ): Promise<Result> => {
    const response = await api.post("/results", {
      student,
      answers,
    });
    return response.data;
  },

  // Delete a result
  deleteResult: async (id: string): Promise<void> => {
    await api.delete(`/results/${id}`);
  },
};

// Health check
export const healthCheck = async () => {
  const response = await api.get("/health");
  return response.data;
};

export default api;
