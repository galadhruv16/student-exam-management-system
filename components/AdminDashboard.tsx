import React, { useState, useMemo } from "react";
import { useAuth, useQuizData } from "../App";
import { Question } from "../types";
import Button from "./ui/Button";
import Card from "./ui/Card";
import Input from "./ui/Input";
import Modal from "./ui/Modal";

type AdminView = "all_questions" | "add_question" | "results";

// Header Component (scoped to AdminDashboard)
const AdminHeader: React.FC<{ onLogout: () => void; username: string }> = ({
  onLogout,
  username,
}) => (
  <header className="bg-white dark:bg-gray-800 shadow-md">
    <div className="container mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex justify-between items-center py-4">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Admin Dashboard
        </h1>
        <div className="flex items-center space-x-4">
          <span className="text-gray-600 dark:text-gray-300">
            Welcome, {username}
          </span>
          <Button onClick={onLogout} variant="secondary">
            Logout
          </Button>
        </div>
      </div>
    </div>
  </header>
);

// Question Form Component (scoped to AdminDashboard)
const QuestionForm: React.FC<{
  onSave: (question: Omit<Question, "id"> | Question) => void;
  onCancel: () => void;
  questionToEdit?: Question | null;
}> = ({ onSave, onCancel, questionToEdit }) => {
  const [text, setText] = useState(questionToEdit?.text || "");
  const [options, setOptions] = useState(
    questionToEdit?.options || ["", "", "", ""]
  );
  const [correctAnswerIndex, setCorrectAnswerIndex] = useState<number | string>(
    questionToEdit?.correctAnswerIndex ?? ""
  );

  const handleOptionChange = (index: number, value: string) => {
    const newOptions = [...options];
    newOptions[index] = value;
    setOptions(newOptions);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (text && options.every((opt) => opt) && correctAnswerIndex !== "") {
      const questionData = {
        text,
        options,
        correctAnswerIndex: Number(correctAnswerIndex),
      };
      if (questionToEdit) {
        onSave({ ...questionData, id: questionToEdit.id });
      } else {
        onSave(questionData);
      }
    }
  };

  return (
    <Card>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            Question Text
          </label>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            required
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
          ></textarea>
        </div>
        {options.map((option, index) => (
          <div key={index}>
            <Input
              label={`Option ${index + 1}`}
              value={option}
              onChange={(e) => handleOptionChange(index, e.target.value)}
              required
            />
          </div>
        ))}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            Correct Answer
          </label>
          <select
            value={correctAnswerIndex}
            onChange={(e) => setCorrectAnswerIndex(e.target.value)}
            required
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white py-2 px-3"
          >
            <option value="" disabled>
              Select correct option
            </option>
            {options.map((_, index) => (
              <option key={index} value={index}>{`Option ${index + 1}`}</option>
            ))}
          </select>
        </div>
        <div className="flex justify-end space-x-2">
          <Button type="button" variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit">
            {questionToEdit ? "Update Question" : "Add Question"}
          </Button>
        </div>
      </form>
    </Card>
  );
};

// Main Dashboard Component
const AdminDashboard: React.FC = () => {
  const { logout, user } = useAuth();
  const {
    questions,
    results,
    loading,
    error,
    addQuestion,
    updateQuestion,
    deleteQuestion,
  } = useQuizData();
  const [currentView, setCurrentView] = useState<AdminView>("all_questions");
  const [questionToEdit, setQuestionToEdit] = useState<Question | null>(null);
  const [questionToDelete, setQuestionToDelete] = useState<Question | null>(
    null
  );

  const handleEdit = (question: Question) => {
    setQuestionToEdit(question);
    setCurrentView("add_question");
  };

  const handleSaveQuestion = async (
    questionData: Omit<Question, "id"> | Question
  ) => {
    try {
      if ("id" in questionData) {
        await updateQuestion(questionData);
      } else {
        await addQuestion(questionData);
      }
      setQuestionToEdit(null);
      setCurrentView("all_questions");
    } catch (err) {
      console.error("Error saving question:", err);
      alert("Failed to save question. Please try again.");
    }
  };

  const handleDelete = async () => {
    if (questionToDelete) {
      try {
        await deleteQuestion(questionToDelete.id);
        setQuestionToDelete(null);
      } catch (err) {
        console.error("Error deleting question:", err);
        alert("Failed to delete question. Please try again.");
      }
    }
  };

  const renderContent = () => {
    if (loading && questions.length === 0) {
      return (
        <Card>
          <div className="text-center py-8">
            <p className="text-gray-600 dark:text-gray-400">Loading...</p>
          </div>
        </Card>
      );
    }

    if (error) {
      return (
        <Card>
          <div className="text-center py-8">
            <p className="text-red-600 dark:text-red-400">{error}</p>
          </div>
        </Card>
      );
    }

    switch (currentView) {
      case "all_questions":
        return (
          <div className="space-y-4">
            {questions.length > 0 ? (
              questions.map((q, index) => (
                <Card key={q.id}>
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-semibold text-gray-800 dark:text-gray-200">
                        Q{index + 1}: {q.text}
                      </p>
                      <ul className="list-disc list-inside mt-2 text-gray-600 dark:text-gray-400">
                        {q.options.map((opt, i) => (
                          <li
                            key={i}
                            className={
                              i === q.correctAnswerIndex
                                ? "font-bold text-green-600 dark:text-green-400"
                                : ""
                            }
                          >
                            {opt}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="flex space-x-2 flex-shrink-0">
                      <Button
                        onClick={() => handleEdit(q)}
                        variant="ghost"
                        disabled={loading}
                      >
                        Edit
                      </Button>
                      <Button
                        onClick={() => setQuestionToDelete(q)}
                        variant="danger"
                        disabled={loading}
                      >
                        Delete
                      </Button>
                    </div>
                  </div>
                </Card>
              ))
            ) : (
              <Card>
                <p className="text-center text-gray-500 dark:text-gray-400">
                  No questions yet. Add your first question!
                </p>
              </Card>
            )}
          </div>
        );
      case "add_question":
        return (
          <QuestionForm
            onSave={handleSaveQuestion}
            onCancel={() => {
              setQuestionToEdit(null);
              setCurrentView("all_questions");
            }}
            questionToEdit={questionToEdit}
          />
        );
      case "results":
        return (
          <Card>
            <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">
              Student Results
            </h2>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead className="bg-gray-50 dark:bg-gray-700">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300">
                      Name
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300">
                      Roll No
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300">
                      Division
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300">
                      Score
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300">
                      Submitted At
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200 dark:bg-gray-800 dark:divide-gray-700">
                  {results.length > 0 ? (
                    results.map((r) => (
                      <tr key={r.id}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                          {r.student.name}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                          {r.student.rollNumber}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                          {r.student.division}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                          {r.score} / {r.totalQuestions}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                          {r.submittedAt.toLocaleString()}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan={5}
                        className="text-center py-4 text-gray-500 dark:text-gray-400"
                      >
                        No results yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        );
      default:
        return null;
    }
  };

  const navItems = useMemo(
    () => [
      { id: "all_questions", label: "All Questions" },
      { id: "add_question", label: "Add New Question" },
      { id: "results", label: "Results" },
    ],
    []
  );

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900">
      <AdminHeader onLogout={logout} username={user?.username ?? "Admin"} />
      <main className="container mx-auto p-4 sm:p-6 lg:p-8">
        <div className="flex flex-col md:flex-row gap-8">
          <aside className="md:w-1/4">
            <Card className="p-4">
              <nav className="space-y-2">
                {navItems.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      setQuestionToEdit(null);
                      setCurrentView(item.id as AdminView);
                    }}
                    className={`w-full text-left px-4 py-2 rounded-md transition-colors ${
                      currentView === item.id
                        ? "bg-indigo-600 text-white"
                        : "hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </nav>
            </Card>
          </aside>
          <div className="md:w-3/4">{renderContent()}</div>
        </div>
      </main>
      <Modal
        isOpen={!!questionToDelete}
        onClose={() => setQuestionToDelete(null)}
        title="Confirm Deletion"
      >
        <p className="text-gray-600 dark:text-gray-300">
          Are you sure you want to delete this question? This action cannot be
          undone.
        </p>
        <div className="mt-6 flex justify-end space-x-2">
          <Button variant="secondary" onClick={() => setQuestionToDelete(null)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleDelete}>
            Delete
          </Button>
        </div>
      </Modal>
    </div>
  );
};

export default AdminDashboard;
