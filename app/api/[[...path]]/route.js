import { NextResponse } from 'next/server';
import { MongoClient, ObjectId } from 'mongodb';
import { v4 as uuidv4 } from 'uuid';

const MONGO_URL = process.env.MONGO_URL;
const DB_NAME = process.env.DB_NAME || 'estes_ai_db';
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

let cachedClient = null;

async function connectToDatabase() {
  if (cachedClient) {
    return cachedClient.db(DB_NAME);
  }
  const client = await MongoClient.connect(MONGO_URL);
  cachedClient = client;
  return client.db(DB_NAME);
}

// Helper function to call Gemini API
async function callGemini(prompt, imageBase64 = null) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`;
  
  const parts = [{ text: prompt }];
  
  if (imageBase64) {
    // Remove data:image/...;base64, prefix if present
    const base64Data = imageBase64.includes('base64,') 
      ? imageBase64.split('base64,')[1] 
      : imageBase64;
    
    parts.push({
      inline_data: {
        mime_type: 'image/jpeg',
        data: base64Data
      }
    });
  }
  
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      contents: [{ parts }]
    })
  });
  
  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Gemini API error: ${error}`);
  }
  
  const data = await response.json();
  return data.candidates[0].content.parts[0].text;
}

export async function GET(request, { params }) {
  const path = params.path ? params.path.join('/') : '';
  
  try {
    const db = await connectToDatabase();
    const { searchParams } = new URL(request.url);
    
    if (path === 'study-sets') {
      const userId = searchParams.get('userId');
      if (!userId) {
        return NextResponse.json({ error: 'User ID required' }, { status: 400 });
      }
      
      const studySets = await db.collection('study_sets')
        .find({ userId })
        .sort({ createdAt: -1 })
        .toArray();
      
      return NextResponse.json({ studySets });
    }
    
    if (path.startsWith('study-sets/')) {
      const id = path.split('/')[1];
      const studySet = await db.collection('study_sets').findOne({ id });
      
      if (!studySet) {
        return NextResponse.json({ error: 'Study set not found' }, { status: 404 });
      }
      
      return NextResponse.json({ studySet });
    }
    
    if (path === 'users/me') {
      const userId = searchParams.get('userId');
      if (!userId) {
        return NextResponse.json({ error: 'User ID required' }, { status: 400 });
      }
      
      let user = await db.collection('users').findOne({ userId });
      if (!user) {
        // Create default user
        user = {
          userId,
          name: 'Student',
          email: 'student@example.com',
          studySetsCount: 0,
          quizzesCompleted: 0,
          totalStudyTime: 0,
          createdAt: new Date()
        };
        await db.collection('users').insertOne(user);
      }
      
      return NextResponse.json({ user });
    }
    
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  } catch (error) {
    console.error('GET Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request, { params }) {
  const path = params.path ? params.path.join('/') : '';
  
  try {
    const db = await connectToDatabase();
    const body = await request.json();
    
    if (path === 'auth/login') {
      const { email, password } = body;
      
      let user = await db.collection('users').findOne({ email });
      if (!user) {
        // Create new user for demo
        const userId = uuidv4();
        user = {
          userId,
          email,
          name: email.split('@')[0],
          studySetsCount: 0,
          quizzesCompleted: 0,
          totalStudyTime: 0,
          createdAt: new Date()
        };
        await db.collection('users').insertOne(user);
      }
      
      return NextResponse.json({ 
        user: { userId: user.userId, email: user.email, name: user.name },
        token: user.userId 
      });
    }
    
    if (path === 'auth/signup') {
      const { email, password, name } = body;
      
      const existing = await db.collection('users').findOne({ email });
      if (existing) {
        return NextResponse.json({ error: 'User already exists' }, { status: 400 });
      }
      
      const userId = uuidv4();
      const user = {
        userId,
        email,
        name,
        studySetsCount: 0,
        quizzesCompleted: 0,
        totalStudyTime: 0,
        createdAt: new Date()
      };
      
      await db.collection('users').insertOne(user);
      
      return NextResponse.json({ 
        user: { userId, email, name },
        token: userId 
      });
    }
    
    if (path === 'extract-text') {
      const { imageBase64, text, type } = body;
      
      let extractedText = '';
      
      if (type === 'text') {
        extractedText = text;
      } else if (type === 'image' && imageBase64) {
        // Use Gemini Vision to extract text from image
        const prompt = 'Extract all text from this image. If it\'s a study material, preserve the structure and formatting. Return only the extracted text, nothing else.';
        extractedText = await callGemini(prompt, imageBase64);
      } else if (type === 'pdf' && text) {
        // PDF text is already extracted on frontend
        extractedText = text;
      }
      
      return NextResponse.json({ extractedText });
    }
    
    if (path === 'generate-content') {
      const { text, type, userId } = body;
      
      if (!text) {
        return NextResponse.json({ error: 'Text is required' }, { status: 400 });
      }
      
      let result = {};
      
      if (type === 'summary') {
        const prompt = `Create a comprehensive summary of the following text in bullet points. Focus on key concepts, important facts, and main ideas. Format as clean bullet points:\n\n${text}`;
        const summary = await callGemini(prompt);
        result.summary = summary;
      }
      
      if (type === 'flashcards') {
        const prompt = `Based on the following text, create 8-10 flashcards for studying. Format each flashcard as:\nQ: [Question]\nA: [Answer]\n\nFocus on key concepts and important facts:\n\n${text}`;
        const flashcardsText = await callGemini(prompt);
        
        // Parse flashcards
        const flashcards = [];
        const cards = flashcardsText.split(/\n\n+/);
        cards.forEach(card => {
          const lines = card.trim().split('\n');
          let question = '';
          let answer = '';
          lines.forEach(line => {
            if (line.startsWith('Q:')) question = line.substring(2).trim();
            if (line.startsWith('A:')) answer = line.substring(2).trim();
          });
          if (question && answer) {
            flashcards.push({ id: uuidv4(), question, answer });
          }
        });
        result.flashcards = flashcards;
      }
      
      if (type === 'quiz') {
        const prompt = `Based on the following text, create a quiz with 5 multiple choice questions and 3 fill-in-the-blank questions. Format:\n\nMCQ:\nQ: [Question]\nA) [Option]\nB) [Option]\nC) [Option]\nD) [Option]\nCorrect: [Letter]\n\nFILL:\nQ: [Question with ____ for blank]\nA: [Answer]\n\nText to create quiz from:\n${text}`;
        const quizText = await callGemini(prompt);
        
        // Parse quiz
        const mcqs = [];
        const fillBlanks = [];
        
        const sections = quizText.split(/\n\n+/);
        let currentType = null;
        let currentQ = {};
        
        sections.forEach(section => {
          const lines = section.trim().split('\n');
          if (section.includes('MCQ:')) {
            currentType = 'mcq';
          } else if (section.includes('FILL:')) {
            currentType = 'fill';
          } else if (lines[0].startsWith('Q:')) {
            if (currentType === 'mcq') {
              const question = lines[0].substring(2).trim();
              const options = [];
              let correct = '';
              lines.slice(1).forEach(line => {
                if (line.match(/^[A-D]\)/)) {
                  options.push(line.substring(2).trim());
                } else if (line.startsWith('Correct:')) {
                  correct = line.substring(8).trim();
                }
              });
              if (question && options.length === 4 && correct) {
                mcqs.push({ id: uuidv4(), question, options, correct: correct[0] });
              }
            } else if (currentType === 'fill') {
              const question = lines[0].substring(2).trim();
              let answer = '';
              lines.slice(1).forEach(line => {
                if (line.startsWith('A:')) {
                  answer = line.substring(2).trim();
                }
              });
              if (question && answer) {
                fillBlanks.push({ id: uuidv4(), question, answer });
              }
            }
          }
        });
        
        result.quiz = { mcqs, fillBlanks };
      }
      
      if (type === 'all') {
        // Generate all content types
        const summaryPrompt = `Create a comprehensive summary of the following text in bullet points. Focus on key concepts, important facts, and main ideas. Format as clean bullet points:\n\n${text}`;
        const summary = await callGemini(summaryPrompt);
        result.summary = summary;
        
        const flashcardsPrompt = `Based on the following text, create 8-10 flashcards for studying. Format each flashcard as:\nQ: [Question]\nA: [Answer]\n\nFocus on key concepts and important facts:\n\n${text}`;
        const flashcardsText = await callGemini(flashcardsPrompt);
        
        const flashcards = [];
        const cards = flashcardsText.split(/\n\n+/);
        cards.forEach(card => {
          const lines = card.trim().split('\n');
          let question = '';
          let answer = '';
          lines.forEach(line => {
            if (line.startsWith('Q:')) question = line.substring(2).trim();
            if (line.startsWith('A:')) answer = line.substring(2).trim();
          });
          if (question && answer) {
            flashcards.push({ id: uuidv4(), question, answer });
          }
        });
        result.flashcards = flashcards;
        
        const quizPrompt = `Based on the following text, create a quiz with 5 multiple choice questions and 3 fill-in-the-blank questions. Format:\n\nMCQ:\nQ: [Question]\nA) [Option]\nB) [Option]\nC) [Option]\nD) [Option]\nCorrect: [Letter]\n\nFILL:\nQ: [Question with ____ for blank]\nA: [Answer]\n\nText to create quiz from:\n${text}`;
        const quizText = await callGemini(quizPrompt);
        
        const mcqs = [];
        const fillBlanks = [];
        
        const sections = quizText.split(/\n\n+/);
        let currentType = null;
        
        sections.forEach(section => {
          const lines = section.trim().split('\n');
          if (section.includes('MCQ:')) {
            currentType = 'mcq';
          } else if (section.includes('FILL:')) {
            currentType = 'fill';
          } else if (lines[0].startsWith('Q:')) {
            if (currentType === 'mcq') {
              const question = lines[0].substring(2).trim();
              const options = [];
              let correct = '';
              lines.slice(1).forEach(line => {
                if (line.match(/^[A-D]\)/)) {
                  options.push(line.substring(2).trim());
                } else if (line.startsWith('Correct:')) {
                  correct = line.substring(8).trim();
                }
              });
              if (question && options.length === 4 && correct) {
                mcqs.push({ id: uuidv4(), question, options, correct: correct[0] });
              }
            } else if (currentType === 'fill') {
              const question = lines[0].substring(2).trim();
              let answer = '';
              lines.slice(1).forEach(line => {
                if (line.startsWith('A:')) {
                  answer = line.substring(2).trim();
                }
              });
              if (question && answer) {
                fillBlanks.push({ id: uuidv4(), question, answer });
              }
            }
          }
        });
        
        result.quiz = { mcqs, fillBlanks };
      }
      
      return NextResponse.json(result);
    }
    
    if (path === 'study-sets') {
      const { userId, title, content, originalText } = body;
      
      if (!userId || !title || !content) {
        return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
      }
      
      const studySet = {
        id: uuidv4(),
        userId,
        title,
        content,
        originalText,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      await db.collection('study_sets').insertOne(studySet);
      
      // Update user stats
      await db.collection('users').updateOne(
        { userId },
        { $inc: { studySetsCount: 1 } }
      );
      
      return NextResponse.json({ studySet });
    }
    
    if (path === 'quiz-result') {
      const { userId, score, total } = body;
      
      await db.collection('quiz_results').insertOne({
        id: uuidv4(),
        userId,
        score,
        total,
        createdAt: new Date()
      });
      
      await db.collection('users').updateOne(
        { userId },
        { $inc: { quizzesCompleted: 1 } }
      );
      
      return NextResponse.json({ success: true });
    }
    
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  } catch (error) {
    console.error('POST Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  const path = params.path ? params.path.join('/') : '';
  
  try {
    const db = await connectToDatabase();
    
    if (path.startsWith('study-sets/')) {
      const id = path.split('/')[1];
      const { searchParams } = new URL(request.url);
      const userId = searchParams.get('userId');
      
      const result = await db.collection('study_sets').deleteOne({ id, userId });
      
      if (result.deletedCount === 0) {
        return NextResponse.json({ error: 'Study set not found' }, { status: 404 });
      }
      
      await db.collection('users').updateOne(
        { userId },
        { $inc: { studySetsCount: -1 } }
      );
      
      return NextResponse.json({ success: true });
    }
    
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  } catch (error) {
    console.error('DELETE Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}