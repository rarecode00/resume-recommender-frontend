import React, { useState } from 'react';
import { Upload, FileText, Briefcase, TrendingUp, AlertCircle, CheckCircle, Loader } from 'lucide-react';
import axios from 'axios';

const API_URL = 'https://resume-recommender-backend.onrender.com/api';

export default function App() {
  const [resumes, setResumes] = useState([]);
  const [jobDescription, setJobDescription] = useState('');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [sessionId, setSessionId] = useState('');

  const handleResumeUpload = (e) => {
    const files = Array.from(e.target.files);
    setResumes([...resumes, ...files]);
    setError('');
  };

  const handleJobDescriptionChange = (e) => {
    setJobDescription(e.target.value);
    setError('');
  };

  const analyzeResumes = async () => {
    if (resumes.length === 0) {
      setError('Please upload at least one resume');
      return;
    }
    if (!jobDescription.trim()) {
      setError('Please enter a job description');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const formData = new FormData();
      resumes.forEach(resume => formData.append('resumes', resume));
      formData.append('jobDescription', jobDescription);

      const response = await axios.post(`${API_URL}/analyze`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      setSessionId(response.data.sessionId);
      setResults(response.data.results);
      
    } catch (err) {
      console.error('Error:', err);
      setError(err.response?.data?.error || 'Failed to analyze resumes. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (score) => {
    if (score >= 0.8) return 'text-green-600';
    if (score >= 0.6) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreBackground = (score) => {
    if (score >= 0.8) return 'bg-green-100';
    if (score >= 0.6) return 'bg-yellow-100';
    return 'bg-red-100';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Briefcase className="w-10 h-10 text-indigo-600" />
            <h1 className="text-4xl font-bold text-gray-800">AI Resume Recommender</h1>
          </div>
          <p className="text-gray-600">Upload resumes and job description to find the best matches</p>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Upload Section */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="flex items-center gap-2 mb-4">
              <Upload className="w-5 h-5 text-indigo-600" />
              <h2 className="text-xl font-semibold text-gray-800">Upload Resumes</h2>
            </div>
            
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-indigo-500 transition-colors">
              <input
                type="file"
                multiple
                accept=".pdf"
                onChange={handleResumeUpload}
                className="hidden"
                id="resume-upload"
              />
              <label htmlFor="resume-upload" className="cursor-pointer">
                <FileText className="w-12 h-12 mx-auto mb-3 text-gray-400" />
                <p className="text-gray-600 mb-2">Click to upload PDF resumes</p>
                <p className="text-sm text-gray-400">Supports multiple files</p>
              </label>
            </div>

            {resumes.length > 0 && (
              <div className="mt-4">
                <p className="text-sm font-medium text-gray-700 mb-2">
                  {resumes.length} file(s) selected:
                </p>
                <div className="space-y-1 max-h-40 overflow-y-auto">
                  {resumes.map((file, index) => (
                    <div key={index} className="flex items-center gap-2 text-sm text-gray-600">
                      <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                      <span className="truncate">{file.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Job Description Section */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="flex items-center gap-2 mb-4">
              <Briefcase className="w-5 h-5 text-indigo-600" />
              <h2 className="text-xl font-semibold text-gray-800">Job Description</h2>
            </div>
            
            <textarea
              value={jobDescription}
              onChange={handleJobDescriptionChange}
              placeholder="Paste the job description here...

Example:
Looking for a Full Stack Developer with 3+ years experience in React, Node.js, and MongoDB. Must have strong problem-solving skills and experience with REST APIs..."
              className="w-full h-64 p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
            />
          </div>
        </div>

        {/* Analyze Button */}
        <div className="text-center mb-8">
          <button
            onClick={analyzeResumes}
            disabled={loading}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-8 py-3 rounded-lg shadow-lg transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center gap-2 mx-auto"
          >
            {loading ? (
              <>
                <Loader className="w-5 h-5 animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <TrendingUp className="w-5 h-5" />
                Analyze Resumes
              </>
            )}
          </button>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg flex items-center gap-2 mb-6">
            <AlertCircle className="w-5 h-5" />
            <span>{error}</span>
          </div>
        )}

        {/* Results Section */}
        {results && (
          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-6 h-6 text-indigo-600" />
                <h2 className="text-2xl font-semibold text-gray-800">Ranked Results</h2>
              </div>
              <span className="text-sm text-gray-500">Session: {sessionId}</span>
            </div>

            <div className="space-y-4">
              {results.map((result, index) => (
                <div
                  key={index}
                  className={`border-l-4 ${
                    result.rank === 1 ? 'border-green-500' : 
                    result.rank === 2 ? 'border-blue-500' : 
                    'border-gray-300'
                  } bg-gray-50 p-4 rounded-lg hover:shadow-md transition-shadow`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="text-2xl font-bold text-gray-700">#{result.rank}</span>
                        <h3 className="text-lg font-medium text-gray-800 truncate">{result.filename}</h3>
                      </div>
                      
                      <div className="flex items-center gap-4 mb-3">
                        <div className={`${getScoreBackground(result.score)} px-3 py-1 rounded-full`}>
                          <span className={`${getScoreColor(result.score)} font-semibold`}>
                            Match: {(result.score * 100).toFixed(1)}%
                          </span>
                        </div>
                      </div>

                      {result.keywords && result.keywords.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {result.keywords.map((keyword, kidx) => (
                            <span
                              key={kidx}
                              className="bg-indigo-100 text-indigo-800 text-xs font-medium px-2.5 py-1 rounded"
                            >
                              {keyword}
                            </span>
                          ))}
                        </div>
                      )}

                      {result.error && (
                        <p className="text-red-600 text-sm mt-2">Error: {result.error}</p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="text-center mt-8 text-gray-500 text-sm">
          <p>Made by Krishna Sharma</p>
        </div>
      </div>
    </div>
  );
}