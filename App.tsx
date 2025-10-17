import React, {
  useState,
  createContext,
  useContext,
  useMemo,
  useCallback,
  useEffect,
} from "react";
import { User, UserRole, Question, Result, StudentDetails } from "./types";
import LoginPage from "./components/LoginPage";
import AdminDashboard from "./components/AdminDashboard";
import StudentPortal from "./components/StudentPortal";
import { questionAPI, resultAPI } from "./services/api";

// --- AUTH CONTEXT ---
interface AuthContextType {
  user: User | null;
  login: (username: string) => void;
  logout: () => void;
}
const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);

  const login = useCallback((username: string) => {
    if (username.toLowerCase() === "admin") {
      setUser({ id: "1", username: "admin", role: UserRole.ADMIN });
    } else if (username.toLowerCase() === "student") {
      setUser({ id: "2", username: "student", role: UserRole.STUDENT });
    } else {
      // Handle invalid login
      console.error("Invalid username");
    }
  }, []);

  const logout = useCallback(() => {
    setUser(null);
  }, []);

  const value = useMemo(() => ({ user, login, logout }), [user, login, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

// --- QUIZ DATA CONTEXT ---
interface QuizDataContextType {
  questions: Question[];
  results: Result[];
  loading: boolean;
  error: string | null;
  addQuestion: (question: Omit<Question, "id">) => Promise<void>;
  updateQuestion: (updatedQuestion: Question) => Promise<void>;
  deleteQuestion: (questionId: string) => Promise<void>;
  submitQuiz: (
    student: StudentDetails,
    answers: (number | null)[]
  ) => Promise<Result>;
  refreshQuestions: () => Promise<void>;
  refreshResults: () => Promise<void>;
}

const QuizDataContext = createContext<QuizDataContextType | null>(null);

export const QuizDataProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [results, setResults] = useState<Result[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  // Fetch questions from API
  const refreshQuestions = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      let fetchedQuestions: Question[];

      // Admin gets questions with correct answers, students without
      if (user?.role === UserRole.ADMIN) {
        fetchedQuestions = await questionAPI.getAdminQuestions();
      } else {
        fetchedQuestions = await questionAPI.getAllQuestions();
      }

      setQuestions(fetchedQuestions);
    } catch (err) {
      setError("Failed to load questions");
      console.error("Error fetching questions:", err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Fetch results from API (admin only)
  const refreshResults = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const fetchedResults = await resultAPI.getAllResults();
      setResults(fetchedResults);
    } catch (err) {
      setError("Failed to load results");
      console.error("Error fetching results:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Load questions on mount and when user changes
  useEffect(() => {
    if (user) {
      refreshQuestions();
      if (user.role === UserRole.ADMIN) {
        refreshResults();
      }
    }
  }, [user, refreshQuestions, refreshResults]);

  const addQuestion = useCallback(
    async (questionData: Omit<Question, "id">) => {
      try {
        setLoading(true);
        setError(null);
        const newQuestion = await questionAPI.createQuestion(questionData);
        setQuestions((prev) => [...prev, newQuestion]);
      } catch (err) {
        setError("Failed to add question");
        console.error("Error adding question:", err);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const updateQuestion = useCallback(async (updatedQuestion: Question) => {
    try {
      setLoading(true);
      setError(null);
      await questionAPI.updateQuestion(updatedQuestion.id, updatedQuestion);
      setQuestions((prev) =>
        prev.map((q) => (q.id === updatedQuestion.id ? updatedQuestion : q))
      );
    } catch (err) {
      setError("Failed to update question");
      console.error("Error updating question:", err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteQuestion = useCallback(async (questionId: string) => {
    try {
      setLoading(true);
      setError(null);
      await questionAPI.deleteQuestion(questionId);
      setQuestions((prev) => prev.filter((q) => q.id !== questionId));
    } catch (err) {
      setError("Failed to delete question");
      console.error("Error deleting question:", err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const submitQuiz = useCallback(
    async (student: StudentDetails, answers: (number | null)[]) => {
      try {
        setLoading(true);
        setError(null);
        const result = await resultAPI.submitExam(student, answers);
        setResults((prev) => [...prev, result]);
        return result; // Return the result so the component can access the score
      } catch (err) {
        setError("Failed to submit quiz");
        console.error("Error submitting quiz:", err);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const value = useMemo(
    () => ({
      questions,
      results,
      loading,
      error,
      addQuestion,
      updateQuestion,
      deleteQuestion,
      submitQuiz,
      refreshQuestions,
      refreshResults,
    }),
    [
      questions,
      results,
      loading,
      error,
      addQuestion,
      updateQuestion,
      deleteQuestion,
      submitQuiz,
      refreshQuestions,
      refreshResults,
    ]
  );

  return (
    <QuizDataContext.Provider value={value}>
      {children}
    </QuizDataContext.Provider>
  );
};

export const useQuizData = () => {
  const context = useContext(QuizDataContext);
  if (!context) {
    throw new Error("useQuizData must be used within a QuizDataProvider");
  }
  return context;
};

// --- APP COMPONENT ---
function App() {
  return (
    <AuthProvider>
      <QuizDataProvider>
        <Main />
      </QuizDataProvider>
    </AuthProvider>
  );
}

const Main: React.FC = () => {
  const { user } = useAuth();

  if (!user) {
    return <LoginPage />;
  }

  switch (user.role) {
    case UserRole.ADMIN:
      return <AdminDashboard />;
    case UserRole.STUDENT:
      return <StudentPortal />;
    default:
      return <LoginPage />;
  }
};

export default App;
