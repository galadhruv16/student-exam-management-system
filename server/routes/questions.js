import express from "express";
import Question from "../models/Question.js";

const router = express.Router();

// Get all questions
router.get("/", async (req, res) => {
  try {
    const questions = await Question.find({ isActive: true });
    // Don't send correctAnswerIndex to students
    const sanitizedQuestions = questions.map((q) => ({
      id: q._id,
      text: q.text,
      options: q.options,
    }));
    res.json(sanitizedQuestions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get all questions (admin - with correct answers)
router.get("/admin", async (req, res) => {
  try {
    const questions = await Question.find();
    const formattedQuestions = questions.map((q) => ({
      id: q._id,
      text: q.text,
      options: q.options,
      correctAnswerIndex: q.correctAnswerIndex,
      isActive: q.isActive,
    }));
    res.json(formattedQuestions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create a new question
router.post("/", async (req, res) => {
  try {
    const question = new Question(req.body);
    const newQuestion = await question.save();
    res.status(201).json({
      id: newQuestion._id,
      text: newQuestion.text,
      options: newQuestion.options,
      correctAnswerIndex: newQuestion.correctAnswerIndex,
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Update a question
router.put("/:id", async (req, res) => {
  try {
    const question = await Question.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!question) {
      return res.status(404).json({ message: "Question not found" });
    }
    res.json({
      id: question._id,
      text: question.text,
      options: question.options,
      correctAnswerIndex: question.correctAnswerIndex,
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Delete a question
router.delete("/:id", async (req, res) => {
  try {
    const question = await Question.findByIdAndDelete(req.params.id);
    if (!question) {
      return res.status(404).json({ message: "Question not found" });
    }
    res.json({ message: "Question deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
