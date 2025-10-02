import { useState } from "react";
import Tesseract from "tesseract.js";

export default function App() {
  const [inputText, setInputText] = useState("");
  const [quiz, setQuiz] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [showResults, setShowResults] = useState(false);
  const [quizStarted, setQuizStarted] = useState(false);
  const [score, setScore] = useState(0);

  const handleImageUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setLoading(true);
    try {
      const { data: { text } } = await Tesseract.recognize(file, "eng");
      setInputText(text);
    } catch (err) {
      console.error("OCR Error:", err);
      alert("Failed to extract text from image.");
    }
    setLoading(false);
  };

  const generateQuiz = async () => {
    if (!inputText.trim()) {
      alert("Please enter or upload text first.");
      return;
    }

    setLoading(true);
    setQuiz([]);
    setCurrentQuestion(0);
    setSelectedAnswers({});
    setShowResults(false);
    setQuizStarted(false);
    setScore(0);

    try {
      const backendUrl = 'http://localhost:5000/generate-quiz';
      
      const response = await fetch(backendUrl, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ 
          prompt: inputText
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate quiz');
      }

      if (data.success && data.quiz) {
        setQuiz(data.quiz);
      } else {
        throw new Error('No quiz questions received');
      }

    } catch (err) {
      console.error("Error:", err);
      alert(`Error: ${err.message}`);
    }

    setLoading(false);
  };

  const startQuiz = () => {
    if (quiz.length === 0) return;
    setQuizStarted(true);
    setCurrentQuestion(0);
    setSelectedAnswers({});
    setShowResults(false);
    setScore(0);
  };

  const handleAnswerSelect = (questionIndex, answer) => {
    setSelectedAnswers(prev => ({
      ...prev,
      [questionIndex]: answer
    }));
  };

  const nextQuestion = () => {
    if (currentQuestion < quiz.length - 1) {
      setCurrentQuestion(prev => prev + 1);
    }
  };

  const prevQuestion = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(prev => prev - 1);
    }
  };

  const submitQuiz = () => {
    let correctCount = 0;
    quiz.forEach((question, index) => {
      if (selectedAnswers[index] === question.answer) {
        correctCount++;
      }
    });
    setScore(correctCount);
    setShowResults(true);
  };

  const resetQuiz = () => {
    setQuizStarted(false);
    setCurrentQuestion(0);
    setSelectedAnswers({});
    setShowResults(false);
    setScore(0);
  };

  const getOptionStyle = (questionIndex, optionIndex, optionLetter) => {
    if (!showResults) {
      return selectedAnswers[questionIndex] === optionLetter 
        ? "bg-indigo-100 border-indigo-500 text-indigo-700 shadow-md"
        : "bg-white border-gray-200 text-gray-700 hover:bg-gray-50";
    }
    
    const isSelected = selectedAnswers[questionIndex] === optionLetter;
    const isCorrect = optionLetter === quiz[questionIndex].answer;
    
    if (isCorrect) {
      return "bg-green-100 border-green-500 text-green-700 shadow-md";
    } else if (isSelected && !isCorrect) {
      return "bg-red-100 border-red-500 text-red-700 shadow-md";
    } else {
      return "bg-white border-gray-200 text-gray-400";
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex flex-col items-center p-4">
      <div className="w-full max-w-4xl">
        {/* Header */}
        <div className="text-center mb-8 pt-6">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-purple-500 to-indigo-600 rounded-full mb-4 shadow-lg">
            <span className="text-2xl text-white">🧠</span>
          </div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent mb-2">
            Smart Quiz Generator
          </h1>
          <p className="text-gray-600 text-lg">
            Transform any text into an interactive quiz experience
          </p>
        </div>

        {/* Input Section */}
        {!quizStarted && (
          <div className="bg-white rounded-2xl shadow-xl p-8 mb-8 border border-gray-100">
            <div className="grid md:grid-cols-2 gap-8">
              {/* Left Side - Input */}
              <div>
                <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
                  <span className="w-2 h-2 bg-indigo-500 rounded-full mr-2"></span>
                  Enter Your Content
                </h2>
                <textarea
                  className="w-full h-48 p-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all resize-none"
                  placeholder="Paste your text here or upload an image below... (Max 2000 characters)"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                />
                
                <div className="mt-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    📷 Upload Image (OCR)
                  </label>
                  <input 
                    type="file" 
                    accept="image/*" 
                    onChange={handleImageUpload}
                    className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 transition-colors"
                    disabled={loading}
                  />
                </div>
              </div>

              {/* Right Side - Info */}
              <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl p-6 border border-indigo-100">
                <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center">
                  <span className="w-2 h-2 bg-purple-500 rounded-full mr-2"></span>
                  How It Works
                </h3>
                <ul className="space-y-3 text-gray-600">
                  <li className="flex items-start">
                    <span className="text-green-500 mr-2">✓</span>
                    Paste text or upload an image with text
                  </li>
                  <li className="flex items-start">
                    <span className="text-green-500 mr-2">✓</span>
                    AI generates 5 multiple-choice questions
                  </li>
                  <li className="flex items-start">
                    <span className="text-green-500 mr-2">✓</span>
                    Take the quiz question by question
                  </li>
                  <li className="flex items-start">
                    <span className="text-green-500 mr-2">✓</span>
                    Get instant results with explanations
                  </li>
                </ul>

                <div className="mt-6 p-4 bg-white rounded-lg border border-indigo-200">
                  <div className="flex items-center text-sm text-gray-600">
                    <span className="text-indigo-500 mr-2">⚡</span>
                    Powered by Grok AI • 5 Questions • 4 Options Each
                  </div>
                </div>
              </div>
            </div>

            {/* Generate Button */}
            <div className="mt-6 flex justify-center">
              <button
                className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-8 py-4 rounded-xl hover:from-indigo-700 hover:to-purple-700 disabled:from-gray-400 disabled:to-gray-500 font-semibold text-lg shadow-lg hover:shadow-xl transition-all transform hover:scale-105 disabled:transform-none disabled:hover:scale-100 flex items-center"
                onClick={generateQuiz}
                disabled={loading}
              >
                {loading ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Generating Quiz Questions...
                  </>
                ) : (
                  '🎯 Generate Quiz Questions'
                )}
              </button>
            </div>
          </div>
        )}

        {/* Warning Message */}
        {inputText.length > 2000 && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mb-6">
            <div className="flex items-center">
              <div className="text-yellow-600 mr-3 text-xl">⚠️</div>
              <div>
                <p className="text-yellow-800 text-sm">
                  <strong>Note:</strong> Your text exceeds 2000 characters. Only the first 2000 characters will be used.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Quiz Ready but Not Started */}
        {quiz.length > 0 && !quizStarted && (
          <div className="bg-white rounded-2xl shadow-xl p-8 mb-8 border border-green-200">
            <div className="text-center">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl text-green-600">🎉</span>
              </div>
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Quiz Ready!</h2>
              <p className="text-gray-600 mb-6">
                We've generated {quiz.length} questions based on your text. Are you ready to test your knowledge?
              </p>
              <button
                onClick={startQuiz}
                className="bg-gradient-to-r from-green-500 to-emerald-600 text-white px-8 py-4 rounded-xl hover:from-green-600 hover:to-emerald-700 font-semibold text-lg shadow-lg hover:shadow-xl transition-all transform hover:scale-105"
              >
                🚀 Start Quiz
              </button>
            </div>
          </div>
        )}

        {/* Quiz Interface */}
        {quizStarted && quiz.length > 0 && (
          <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
            {/* Progress Bar */}
            <div className="mb-8">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium text-gray-600">
                  Question {currentQuestion + 1} of {quiz.length}
                </span>
                <span className="text-sm font-medium text-indigo-600">
                  {Math.round(((currentQuestion + 1) / quiz.length) * 100)}% Complete
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div 
                  className="bg-gradient-to-r from-indigo-500 to-purple-600 h-3 rounded-full transition-all duration-500"
                  style={{ width: `${((currentQuestion + 1) / quiz.length) * 100}%` }}
                ></div>
              </div>
            </div>

            {/* Current Question */}
            {!showResults && (
              <div className="mb-8">
                <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl p-6 mb-6 border border-indigo-100">
                  <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
                    <span className="bg-indigo-500 text-white rounded-full w-8 h-8 flex items-center justify-center mr-3 text-sm">
                      {currentQuestion + 1}
                    </span>
                    {quiz[currentQuestion].question}
                  </h3>
                </div>

                {/* Options */}
                <div className="space-y-3">
                  {quiz[currentQuestion].options.map((option, index) => {
                    const optionLetter = String.fromCharCode(65 + index);
                    return (
                      <button
                        key={index}
                        onClick={() => handleAnswerSelect(currentQuestion, optionLetter)}
                        className={`w-full p-4 border-2 rounded-xl text-left transition-all duration-200 ${getOptionStyle(currentQuestion, index, optionLetter)}`}
                      >
                        <div className="flex items-center">
                          <span className={`font-semibold mr-4 w-8 h-8 flex items-center justify-center rounded-full ${
                            selectedAnswers[currentQuestion] === optionLetter 
                              ? 'bg-indigo-500 text-white' 
                              : 'bg-gray-100 text-gray-600'
                          }`}>
                            {optionLetter}
                          </span>
                          <span className="flex-1">{option}</span>
                          {selectedAnswers[currentQuestion] === optionLetter && (
                            <span className="text-indigo-500 text-xl">✓</span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Navigation Buttons */}
                <div className="flex justify-between mt-8">
                  <button
                    onClick={prevQuestion}
                    disabled={currentQuestion === 0}
                    className="bg-gray-500 text-white px-6 py-3 rounded-xl hover:bg-gray-600 disabled:bg-gray-300 disabled:cursor-not-allowed font-medium transition-colors"
                  >
                    ← Previous
                  </button>

                  {currentQuestion < quiz.length - 1 ? (
                    <button
                      onClick={nextQuestion}
                      disabled={!selectedAnswers[currentQuestion]}
                      className="bg-indigo-600 text-white px-6 py-3 rounded-xl hover:bg-indigo-700 disabled:bg-indigo-300 disabled:cursor-not-allowed font-medium transition-colors"
                    >
                      Next Question →
                    </button>
                  ) : (
                    <button
                      onClick={submitQuiz}
                      disabled={!selectedAnswers[currentQuestion]}
                      className="bg-green-600 text-white px-8 py-3 rounded-xl hover:bg-green-700 disabled:bg-green-300 disabled:cursor-not-allowed font-medium transition-colors"
                    >
                      ✅ Submit Quiz
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Results */}
            {showResults && (
              <div className="text-center">
                {/* Score Card */}
                <div className="bg-gradient-to-br from-green-50 to-emerald-100 rounded-2xl p-8 mb-8 border border-green-200">
                  <div className="w-24 h-24 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                    <span className="text-2xl text-white font-bold">{score}/{quiz.length}</span>
                  </div>
                  <h2 className="text-3xl font-bold text-gray-800 mb-2">
                    {score === quiz.length ? "Perfect Score! 🎉" : 
                     score >= quiz.length * 0.7 ? "Great Job! 👏" :
                     score >= quiz.length * 0.5 ? "Good Effort! 👍" : "Keep Learning! 📚"}
                  </h2>
                  <p className="text-gray-600 text-lg">
                    You got {score} out of {quiz.length} questions correct
                  </p>
                  <div className="mt-4 bg-white rounded-xl p-4 inline-block">
                    <span className="text-2xl font-bold text-green-600">
                      {Math.round((score / quiz.length) * 100)}%
                    </span>
                  </div>
                </div>

                {/* Questions Review */}
                <div className="space-y-6">
                  {quiz.map((question, index) => (
                    <div key={index} className="border border-gray-200 rounded-xl p-6 bg-white">
                      <div className="flex items-start mb-4">
                        <span className={`rounded-full w-8 h-8 flex items-center justify-center mr-3 text-sm font-semibold ${
                          selectedAnswers[index] === question.answer 
                            ? 'bg-green-100 text-green-700' 
                            : 'bg-red-100 text-red-700'
                        }`}>
                          {index + 1}
                        </span>
                        <p className="font-semibold text-gray-800 text-lg flex-1">{question.question}</p>
                      </div>
                      
                      <div className="space-y-2 ml-11">
                        {question.options.map((option, optIndex) => {
                          const optionLetter = String.fromCharCode(65 + optIndex);
                          const isSelected = selectedAnswers[index] === optionLetter;
                          const isCorrect = optionLetter === question.answer;
                          
                          return (
                            <div 
                              key={optIndex}
                              className={`p-3 rounded-lg border-2 transition-colors ${
                                isCorrect 
                                  ? 'bg-green-50 border-green-200 shadow-sm' 
                                  : isSelected 
                                    ? 'bg-red-50 border-red-200 shadow-sm'
                                    : 'bg-gray-50 border-gray-200'
                              }`}
                            >
                              <div className="flex items-center">
                                <span className={`font-medium mr-3 w-6 h-6 flex items-center justify-center rounded ${
                                  isCorrect 
                                    ? 'bg-green-500 text-white' 
                                    : isSelected 
                                      ? 'bg-red-500 text-white'
                                      : 'bg-gray-300 text-gray-600'
                                }`}>
                                  {optionLetter}
                                </span> 
                                <span className={
                                  isCorrect 
                                    ? 'text-green-800 font-medium' 
                                    : isSelected 
                                      ? 'text-red-800 font-medium'
                                      : 'text-gray-700'
                                }>
                                  {option}
                                </span>
                                {isCorrect && (
                                  <span className="ml-auto bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium">
                                    ✓ Correct
                                  </span>
                                )}
                                {isSelected && !isCorrect && (
                                  <span className="ml-auto bg-red-100 text-red-800 px-3 py-1 rounded-full text-sm font-medium">
                                    ✗ Your Answer
                                  </span>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                      
                      {question.help_text && (
                        <div className="mt-4 ml-11 p-3 bg-blue-50 rounded-lg border border-blue-200">
                          <p className="text-sm text-blue-800">
                            <span className="font-medium">💡 Explanation:</span> {question.help_text}
                          </p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Restart Button */}
                <div className="mt-8">
                  <button
                    onClick={resetQuiz}
                    className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-8 py-4 rounded-xl hover:from-indigo-700 hover:to-purple-700 font-semibold text-lg shadow-lg hover:shadow-xl transition-all transform hover:scale-105"
                  >
                    🔄 Take Quiz Again
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}