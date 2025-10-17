import mongoose from "mongoose";
import dotenv from "dotenv";
import Question from "./models/Question.js";

dotenv.config();

const seedQuestions = [
  {
    text: "What is the capital of France?",
    options: ["Berlin", "Madrid", "Paris", "Lisbon"],
    correctAnswerIndex: 2,
  },
  {
    text: "Which planet is known as the Red Planet?",
    options: ["Earth", "Mars", "Jupiter", "Saturn"],
    correctAnswerIndex: 1,
  },
  {
    text: "What is the largest ocean on Earth?",
    options: ["Atlantic", "Indian", "Arctic", "Pacific"],
    correctAnswerIndex: 3,
  },
  {
    text: "Who painted the Mona Lisa?",
    options: [
      "Vincent van Gogh",
      "Leonardo da Vinci",
      "Pablo Picasso",
      "Claude Monet",
    ],
    correctAnswerIndex: 1,
  },
  {
    text: "What is the smallest prime number?",
    options: ["0", "1", "2", "3"],
    correctAnswerIndex: 2,
  },
];

async function seedDatabase() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("✅ Connected to MongoDB");

    // Clear existing questions
    await Question.deleteMany({});
    console.log("🗑️  Cleared existing questions");

    // Insert seed data
    const questions = await Question.insertMany(seedQuestions);
    console.log(`✅ Added ${questions.length} questions to the database`);

    // Display the questions
    console.log("\n📝 Seeded Questions:");
    questions.forEach((q, index) => {
      console.log(`${index + 1}. ${q.text}`);
    });

    mongoose.connection.close();
    console.log("\n✅ Database seeding completed!");
  } catch (error) {
    console.error("❌ Error seeding database:", error);
    process.exit(1);
  }
}

seedDatabase();
