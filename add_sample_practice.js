const mongoose = require('mongoose');
require('dotenv').config();

// Import models
const Practice = require('./src/models/Practice');

// Sample practice materials
const sampleMaterials = [
  {
    title: 'Basic Aptitude Test',
    description: 'Test your quantitative aptitude skills with basic mathematical problems',
    category: 'Quantitative',
    type: 'Aptitude',
    difficulty: 'Easy',
    questions: [
      {
        question: 'What is 15 + 27?',
        type: 'MCQ',
        options: ['40', '41', '42', '43'],
        correctAnswer: '42'
      },
      {
        question: 'If 5x = 25, what is x?',
        type: 'MCQ',
        options: ['3', '4', '5', '6'],
        correctAnswer: '5'
      },
      {
        question: 'What is 20% of 80?',
        type: 'MCQ',
        options: ['16', '18', '20', '22'],
        correctAnswer: '16'
      }
    ],
    duration: '15 minutes',
    isActive: true
  },
  {
    title: 'JavaScript Basics',
    description: 'Test your knowledge of JavaScript fundamentals',
    category: 'Programming',
    type: 'Technical',
    difficulty: 'Medium',
    questions: [
      {
        question: 'What does the "typeof" operator return for null in JavaScript?',
        type: 'MCQ',
        options: ['null', 'undefined', 'object', 'number'],
        correctAnswer: 'object'
      },
      {
        question: 'Which method removes the last element from an array?',
        type: 'MCQ',
        options: ['pop()', 'push()', 'shift()', 'unshift()'],
        correctAnswer: 'pop()'
      },
      {
        question: 'What is the correct way to declare a constant in JavaScript?',
        type: 'MCQ',
        options: ['var', 'let', 'const', 'constant'],
        correctAnswer: 'const'
      }
    ],
    duration: '20 minutes',
    isActive: true
  },
  {
    title: 'Interview Preparation',
    description: 'Common interview questions and answers',
    category: 'Interview',
    type: 'Interview',
    difficulty: 'Medium',
    questions: [
      {
        question: 'What is your greatest strength?',
        type: 'MCQ',
        options: ['Hard working', 'Team player', 'Problem solver', 'All of the above'],
        correctAnswer: 'All of the above'
      },
      {
        question: 'How do you handle pressure?',
        type: 'MCQ',
        options: ['Panic', 'Stay calm and prioritize', 'Ignore it', 'Ask for help'],
        correctAnswer: 'Stay calm and prioritize'
      }
    ],
    duration: '25 minutes',
    isActive: true
  }
];

async function addSamplePracticeMaterials() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/placement-portal');
    console.log('Connected to MongoDB');

    // Clear existing practice materials
    await Practice.deleteMany({});
    console.log('Cleared existing practice materials');

    // Add sample materials
    const insertedMaterials = await Practice.insertMany(sampleMaterials);
    console.log(`Successfully added ${insertedMaterials.length} practice materials:`);
    
    insertedMaterials.forEach((material, index) => {
      console.log(`${index + 1}. ${material.title} (${material.questions.length} questions)`);
    });

    console.log('\nSample practice materials added successfully!');
    
  } catch (error) {
    console.error('Error adding sample practice materials:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
}

addSamplePracticeMaterials();
