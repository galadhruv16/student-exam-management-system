import express from "express";
import Result from "../models/Result.js";
import Question from "../models/Question.js";

const router = express.Router();

// Submit exam results
router.post("/", async (req, res) => {
  try {
    const { student, answers } = req.body;

    // Get all questions with correct answers
    const questions = await Question.find({ isActive: true });

    // Calculate score
    let score = 0;
    answers.forEach((answer, index) => {
      if (
        answer !== null &&
        questions[index] &&
        answer === questions[index].correctAnswerIndex
      ) {
        score++;
      }
    });

    const result = new Result({
      student,
      answers,
      score,
      totalQuestions: questions.length,
    });

    const savedResult = await result.save();

    res.status(201).json({
      id: savedResult._id,
      student: savedResult.student,
      answers: savedResult.answers,
      score: savedResult.score,
      totalQuestions: savedResult.totalQuestions,
      submittedAt: savedResult.submittedAt,
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Get all results (admin)
router.get("/", async (req, res) => {
  try {
    const results = await Result.find().sort({ submittedAt: -1 });
    const formattedResults = results.map((r) => ({
      id: r._id,
      student: r.student,
      answers: r.answers,
      score: r.score,
      totalQuestions: r.totalQuestions,
      submittedAt: r.submittedAt,
    }));
    res.json(formattedResults);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete a result
router.delete("/:id", async (req, res) => {
  try {
    const result = await Result.findByIdAndDelete(req.params.id);
    if (!result) {
      return res.status(404).json({ message: "Result not found" });
    }
    res.json({ message: "Result deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
