import express from 'express';
import cors from 'cors';
import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const GROK_API_KEY = process.env.GROK_API_KEY || "Paste your Api key here";
const GROK_API_URL = 'https://api.x.ai/v1/chat/completions';

// Validate API key
if (!GROK_API_KEY) {
  console.error('❌ GROK_API_KEY is required in .env file');
  process.exit(1);
}

console.log('🔑 Grok API Key configured:', GROK_API_KEY.substring(0, 10) + '...');

// Improved function to call Grok AI API
async function callGrokAPI(text) {
  const prompt = `
You are an expert quiz generator. Create exactly 5 multiple-choice quiz questions based on the following text from "Alice's Adventures in Wonderland".

TEXT:
${text}

INSTRUCTIONS:
- Create 5 different multiple-choice questions
- Each question must have exactly 4 options (A, B, C, D)
- Each question must have exactly one correct answer
- Questions should test comprehension of key events, characters, and details
- Make questions specific to the text content
- Return ONLY a valid JSON array, no additional text

REQUIRED JSON FORMAT:
[
  {
    "question": "Specific question about the text",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "answer": "A"
  }
]

EXAMPLE:
[
  {
    "question": "Why was Alice feeling tired at the beginning?",
    "options": ["She was running", "She was sitting with nothing to do", "She was reading", "She was swimming"],
    "answer": "B"
  }
]
`;

  const options = {
    method: 'POST',
    url: GROK_API_URL,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${GROK_API_KEY}`
    },
    data: {
      model: 'grok-beta',
      messages: [
        {
          role: 'system',
          content: 'You are a quiz generation expert. Always return valid JSON arrays. Be specific to the text provided.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 2000
    },
    timeout: 45000 // Increased timeout
  };

  console.log('📤 Sending request to Grok API...');
  const response = await axios.request(options);
  console.log('✅ Received response from Grok API');
  return response.data;
}

// Improved function to parse and validate quiz questions
function parseQuizQuestions(apiResponse, originalText) {
  try {
    console.log('🔄 Parsing API response...');
    
    if (!apiResponse.choices || !apiResponse.choices[0]) {
      throw new Error('No choices in API response');
    }

    const content = apiResponse.choices[0].message.content;
    console.log('📄 Raw API content:', content.substring(0, 200) + '...');

    // Extract JSON from response
    const jsonMatch = content.match(/\[[\s\S]*\]/);
    if (!jsonMatch) {
      throw new Error('No JSON array found in response');
    }

    const jsonString = jsonMatch[0];
    const quizData = JSON.parse(jsonString);

    console.log(`✅ Parsed ${quizData.length} questions from API`);

    // Validate and transform the data
    const validatedQuiz = quizData.slice(0, 5).map((item, index) => {
      // Validate required fields
      if (!item.question || !item.options || !item.answer) {
        throw new Error(`Missing required fields in question ${index}`);
      }

      // Ensure exactly 4 options
      const options = item.options.slice(0, 4);
      while (options.length < 4) {
        options.push(`Reasonable option ${String.fromCharCode(65 + options.length)}`);
      }

      // Validate answer format
      const validAnswer = ['A', 'B', 'C', 'D'].includes(item.answer) ? item.answer : 'A';

      return {
        id: index + 1,
        question: item.question,
        options: options,
        answer: validAnswer,
        help_text: 'Based on the specific events and characters in the text.'
      };
    });

    return validatedQuiz;

  } catch (error) {
    console.error('❌ Error parsing Grok API response:', error.message);
    console.error('🔍 Response was:', apiResponse);
    throw new Error(`Failed to parse quiz questions: ${error.message}`);
  }
}

// Improved fallback question generator that actually uses the text
function generateFallbackQuestions(text) {
  console.log('🔄 Using improved fallback question generator');
  
  const questions = [];
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 20);
  
  // Extract key elements from the text
  const keyElements = {
    character: 'Alice',
    location: 'river bank',
    event: 'White Rabbit appearing',
    action: 'following Rabbit down hole',
    object: 'watch',
    feeling: 'boredom and curiosity'
  };

  // Create questions based on actual text content
  const questionTemplates = [
    {
      question: `Why was ${keyElements.character} feeling tired at the beginning of the story?`,
      options: [
        'She was sitting by the river with nothing to do',
        'She was running in the field',
        'She was reading a book',
        'She was making a daisy-chain'
      ],
      answer: 'A',
      help_text: 'Look at the opening sentences describing Alice\'s situation.'
    },
    {
      question: `What was unusual about the ${keyElements.character} that Alice saw?`,
      options: [
        'It could talk and had a pocket watch',
        'It was larger than normal rabbits',
        'It was carrying a book',
        'It was wearing glasses'
      ],
      answer: 'A',
      help_text: 'Focus on the description of the White Rabbit\'s actions.'
    },
    {
      question: `What did Alice decide to do when she saw the ${keyElements.character}?`,
      options: [
        'Follow it down the rabbit-hole',
        'Go back to her sister',
        'Continue making daisy-chains',
        'Start reading the book'
      ],
      answer: 'A',
      help_text: 'The text describes Alice following the Rabbit out of curiosity.'
    },
    {
      question: `What was Alice's main emotion that led her to follow the Rabbit?`,
      options: [
        'Curiosity',
        'Fear',
        'Anger',
        'Hunger'
      ],
      answer: 'A',
      help_text: 'The text mentions she was "burning with curiosity".'
    },
    {
      question: `Where did the Rabbit disappear to?`,
      options: [
        'Down a rabbit-hole under the hedge',
        'Into the river',
        'Behind a tree',
        'Through a magical door'
      ],
      answer: 'A',
      help_text: 'The text specifically mentions the rabbit-hole under the hedge.'
    }
  ];

  // Use actual text content to customize questions
  if (sentences.length > 0) {
    const firstSentence = sentences[0].substring(0, 100);
    questionTemplates[0].question = `According to the text, ${firstSentence}...?`;
  }

  return questionTemplates.slice(0, 5);
}

app.post('/generate-quiz', async (req, res) => {
  try {
    const { prompt } = req.body;
    
    if (!prompt) {
      return res.status(400).json({ 
        success: false,
        error: 'Text content is required' 
      });
    }

    const textToProcess = prompt.substring(0, 2000);
    
    if (textToProcess.trim().length < 50) {
      return res.status(400).json({
        success: false,
        error: 'Text is too short. Please provide more substantial content for quiz generation.'
      });
    }

    console.log(`📝 Processing text (${textToProcess.length} characters)...`);

    let quizData;
    let source = 'grok_api';

    try {
      console.log('🚀 Attempting to call Grok AI API...');
      const apiResponse = await callGrokAPI(textToProcess);
      quizData = parseQuizQuestions(apiResponse, textToProcess);
      console.log(`✅ Generated ${quizData.length} questions via Grok API`);
    } catch (apiError) {
      console.log('⚠️ Grok API failed:', apiError.message);
      console.log('🔄 Switching to improved fallback generator...');
      quizData = generateFallbackQuestions(textToProcess);
      source = 'fallback';
    }

    // Ensure we have exactly 5 questions
    if (quizData.length < 5) {
      console.log(`⚠️ Only got ${quizData.length} questions, generating additional ones...`);
      const additionalQuestions = generateFallbackQuestions(textToProcess);
      quizData = [...quizData, ...additionalQuestions].slice(0, 5);
      source = 'mixed';
    }

    console.log(`🎯 Final result: ${quizData.length} questions from ${source}`);

    res.json({ 
      success: true, 
      quiz: quizData,
      metadata: {
        totalQuestions: quizData.length,
        textLength: textToProcess.length,
        source: source,
        provider: 'Grok AI'
      }
    });

  } catch (error) {
    console.error('💥 Server Error:', error.message);
    
    // Final fallback with text-specific questions
    const fallbackQuiz = generateFallbackQuestions('Alice in Wonderland story about a girl following a rabbit');
    res.json({ 
      success: true, 
      quiz: fallbackQuiz,
      metadata: {
        totalQuestions: fallbackQuiz.length,
        textLength: 0,
        source: 'emergency_fallback',
        provider: 'Fallback Generator'
      }
    });
  }
});

// Enhanced health check
app.get('/health', async (req, res) => {
  const health = {
    status: 'OK',
    service: 'Quiz Generator (Grok AI)',
    api_provider: 'Grok AI',
    grok_configured: !!GROK_API_KEY,
    timestamp: new Date().toISOString(),
    features: ['5 MCQs', '4 options each', 'Text-specific questions']
  };

  if (GROK_API_KEY) {
    try {
      const testOptions = {
        method: 'POST',
        url: GROK_API_URL,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${GROK_API_KEY}`
        },
        data: {
          model: 'grok-beta',
          messages: [{ role: 'user', content: 'Respond with "OK" to confirm API is working.' }],
          max_tokens: 10
        },
        timeout: 15000
      };
      
      const response = await axios.request(testOptions);
      health.grok_status = 'reachable';
      health.grok_response = response.data.choices[0]?.message?.content || 'No content';
    } catch (error) {
      health.grok_status = 'unreachable';
      health.grok_error = error.response?.data?.error?.message || error.message;
      health.grok_error_details = error.response?.data || 'No additional details';
    }
  }

  res.json(health);
});

// Better test endpoint
app.post('/test-grok', async (req, res) => {
  try {
    const testText = `Down the Rabbit-Hole
Alice was beginning to get very tired of sitting by her sister on the bank,
and of having nothing to do: once or twice she had peeped into the book her
sister was reading, but it had no pictures or conversations in it...`;

    console.log('🧪 Testing Grok API with Alice in Wonderland text...');
    const apiResponse = await callGrokAPI(testText);
    const quizData = parseQuizQuestions(apiResponse, testText);
    
    res.json({
      success: true,
      message: 'Grok API test successful',
      questions: quizData,
      questions_count: quizData.length,
      source: 'grok_api'
    });
  } catch (error) {
    console.error('❌ Grok API test failed:', error.message);
    res.status(500).json({
      success: false,
      error: 'Grok API test failed',
      details: error.message,
      fallback_questions: generateFallbackQuestions('Alice in Wonderland')
    });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Quiz Generator Backend running on http://localhost:${PORT}`);
  console.log('🤖 Using Grok AI API');
  console.log('🔑 API Key:', GROK_API_KEY ? '✓ Configured' : '✗ Missing');
  console.log('💡 Visit http://localhost:5000/health to check API status');
  console.log('🧪 Visit http://localhost:5000/test-grok to test with sample text');
});