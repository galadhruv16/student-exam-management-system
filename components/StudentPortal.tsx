import React, { useState } from "react";
import { useAuth, useQuizData } from "../App";
import { StudentDetails } from "../types";
import Button from "./ui/Button";
import Card from "./ui/Card";
import Input from "./ui/Input";

type StudentView = "details" | "quiz" | "result";

// Student Details Form Component
const StudentDetailsForm: React.FC<{
  onStartQuiz: (details: StudentDetails) => void;
}> = ({ onStartQuiz }) => {
  const [name, setName] = useState("");
  const [rollNumber, setRollNumber] = useState("");
  const [division, setDivision] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onStartQuiz({ name, rollNumber, division });
  };

  return (
    <div className="max-w-xl mx-auto">
      <Card>
        <h2 className="text-2xl font-bold text-center text-gray-900 dark:text-white mb-4">
          Quiz Instructions
        </h2>
        <p className="text-gray-600 dark:text-gray-300 mb-6 text-center">
          Please fill in your details to start the quiz. The quiz has multiple
          choice questions. Good luck!
        </p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <Input
            label="Roll Number"
            value={rollNumber}
            onChange={(e) => setRollNumber(e.target.value)}
            required
          />
          <Input
            label="Division"
            value={division}
            onChange={(e) => setDivision(e.target.value)}
            required
          />
          <Button type="submit" className="w-full">
            Start Quiz
          </Button>
        </form>
      </Card>
    </div>
  );
};

// Quiz View Component
const QuizView: React.FC<{
  studentDetails: StudentDetails;
  onQuizComplete: (score: number) => void;
}> = ({ studentDetails, onQuizComplete }) => {
  const { questions, submitQuiz } = useQuizData();
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>(
    Array(questions.length).fill(null)
  );
  const [submitting, setSubmitting] = useState(false);

  const handleAnswerSelect = (optionIndex: number) => {
    const newAnswers = [...answers];
    newAnswers[currentQuestionIndex] = optionIndex;
    setAnswers(newAnswers);
  };

  const handleNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
    }
  };

  const handleSubmit = async () => {
    try {
      setSubmitting(true);

      // Submit to backend and get the result with calculated score
      const result = await submitQuiz(studentDetails, answers);

      // Use the score calculated by the backend (since students don't have correct answers)
      onQuizComplete(result.score);
    } catch (err) {
      console.error("Error submitting quiz:", err);
      alert("Failed to submit quiz. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const currentQuestion = questions[currentQuestionIndex];

  return (
    <Card className="max-w-2xl mx-auto">
      <div className="mb-4">
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Question {currentQuestionIndex + 1} of {questions.length}
        </p>
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mt-1">
          {currentQuestion.text}
        </h2>
      </div>
      <div className="space-y-3">
        {currentQuestion.options.map((option, index) => (
          <button
            key={index}
            onClick={() => handleAnswerSelect(index)}
            disabled={submitting}
            className={`w-full text-left p-3 rounded-md border-2 transition-colors ${
              answers[currentQuestionIndex] === index
                ? "bg-indigo-100 border-indigo-500 dark:bg-indigo-900"
                : "bg-white hover:bg-gray-100 dark:bg-gray-700 dark:hover:bg-gray-600 border-gray-300 dark:border-gray-500"
            } ${submitting ? "opacity-50 cursor-not-allowed" : ""}`}
          >
            <span className="text-gray-800 dark:text-gray-200">{option}</span>
          </button>
        ))}
      </div>
      <div className="mt-6 flex justify-end">
        {currentQuestionIndex < questions.length - 1 ? (
          <Button onClick={handleNext} disabled={submitting}>
            Next
          </Button>
        ) : (
          <Button onClick={handleSubmit} disabled={submitting}>
            {submitting ? "Submitting..." : "Submit Quiz"}
          </Button>
        )}
      </div>
    </Card>
  );
};

// Quiz Result Component
const QuizResult: React.FC<{
  score: number;
  totalQuestions: number;
  onRetake: () => void;
}> = ({ score, totalQuestions, onRetake }) => (
  <Card className="max-w-xl mx-auto text-center">
    <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
      Quiz Completed!
    </h2>
    <p className="text-gray-600 dark:text-gray-300 mb-6">
      Here is your result.
    </p>
    <div className="bg-indigo-100 dark:bg-indigo-900 rounded-lg p-8">
      <p className="text-lg text-indigo-800 dark:text-indigo-200">You Scored</p>
      <p className="text-6xl font-bold text-indigo-600 dark:text-indigo-400 my-2">
        {score} <span className="text-4xl">/ {totalQuestions}</span>
      </p>
    </div>
    <Button onClick={onRetake} className="mt-8">
      Attempt Again
    </Button>
  </Card>
);

// Main Student Portal Component
const StudentPortal: React.FC = () => {
  const { logout, user } = useAuth();
  const { questions, loading, error } = useQuizData();
  const [currentView, setCurrentView] = useState<StudentView>("details");
  const [studentDetails, setStudentDetails] = useState<StudentDetails | null>(
    null
  );
  const [finalScore, setFinalScore] = useState(0);

  const handleStartQuiz = (details: StudentDetails) => {
    setStudentDetails(details);
    setCurrentView("quiz");
  };

  const handleQuizComplete = (score: number) => {
    setFinalScore(score);
    setCurrentView("result");
  };

  const handleRetake = () => {
    setStudentDetails(null);
    setCurrentView("details");
  };

  const renderContent = () => {
    if (loading && questions.length === 0) {
      return (
        <Card className="max-w-xl mx-auto">
          <div className="text-center py-8">
            <p className="text-gray-600 dark:text-gray-400">
              Loading questions...
            </p>
          </div>
        </Card>
      );
    }

    if (error) {
      return (
        <Card className="max-w-xl mx-auto">
          <div className="text-center py-8">
            <p className="text-red-600 dark:text-red-400">{error}</p>
          </div>
        </Card>
      );
    }

    switch (currentView) {
      case "details":
        return questions.length > 0 ? (
          <StudentDetailsForm onStartQuiz={handleStartQuiz} />
        ) : (
          <Card className="max-w-xl mx-auto">
            <div className="text-center py-8">
              <p className="text-gray-600 dark:text-gray-400">
                No questions available yet. Please check back later.
              </p>
            </div>
          </Card>
        );
      case "quiz":
        if (studentDetails && questions.length > 0) {
          return (
            <QuizView
              studentDetails={studentDetails}
              onQuizComplete={handleQuizComplete}
            />
          );
        }
        return (
          <Card className="max-w-xl mx-auto">
            <p className="text-center text-gray-600 dark:text-gray-400">
              No questions available.
            </p>
          </Card>
        );
      case "result":
        return (
          <QuizResult
            score={finalScore}
            totalQuestions={questions.length}
            onRetake={handleRetake}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900">
      <header className="bg-white dark:bg-gray-800 shadow-sm">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Student Portal
            </h1>
            <div className="flex items-center space-x-4">
              <span className="text-gray-600 dark:text-gray-300">
                Welcome, {user?.username}
              </span>
              <Button onClick={logout} variant="secondary">
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>
      <main className="container mx-auto p-4 sm:p-6 lg:p-8">
        {renderContent()}
      </main>
    </div>
  );
};

export default StudentPortal;
