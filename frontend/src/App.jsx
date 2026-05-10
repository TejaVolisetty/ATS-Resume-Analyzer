import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Upload, FileText, CheckCircle, AlertCircle, RefreshCw } from 'lucide-react';
import axios from 'axios';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';

function App() {
  const [file, setFile] = useState(null);
  const [jobDescription, setJobDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return;

    setLoading(true);
    const formData = new FormData();
    formData.append('resume', file);
    formData.append('jobDescription', jobDescription);

    try {
      const response = await axios.post('http://localhost:5000/api/analyze', formData);
      setResult(response.data.analysis);
    } catch (error) {
      console.error('Error analyzing resume:', error);
      alert('Error analyzing resume. Make sure backend is running and API key is valid.');
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (score) => {
    if (score >= 80) return '#10b981'; // green
    if (score >= 60) return '#f59e0b'; // yellow
    return '#ef4444'; // red
  };

  return (
    <div className="min-h-screen p-8 max-w-6xl mx-auto">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-12">
        <h1 className="text-5xl font-extrabold mb-4 text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400">
          ATS Resume Analyzer Pro
        </h1>
        <p className="text-xl text-slate-400">Optimize your resume for applicant tracking systems and land your dream job.</p>
      </motion.div>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Upload Section */}
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="bg-slate-800 p-8 rounded-2xl shadow-xl border border-slate-700">
          <h2 className="text-2xl font-bold mb-6 flex items-center"><Upload className="mr-2" /> Upload Resume</h2>
          <form onSubmit={handleUpload}>
            <div className="mb-6">
              <label className="block text-sm font-medium text-slate-400 mb-2">Resume (PDF or DOCX)</label>
              <input 
                type="file" 
                accept=".pdf,.docx" 
                onChange={(e) => setFile(e.target.files[0])}
                className="w-full text-sm text-slate-300 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-600 file:text-white hover:file:bg-blue-700 cursor-pointer bg-slate-900 border border-slate-700 rounded-lg p-2"
                required
              />
            </div>
            <div className="mb-6">
              <label className="block text-sm font-medium text-slate-400 mb-2">Target Job Description (Optional)</label>
              <textarea 
                rows="4" 
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste the job description here..."
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500 transition-colors"
              ></textarea>
            </div>
            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-gradient-to-r from-blue-600 to-emerald-600 hover:from-blue-500 hover:to-emerald-500 text-white font-bold py-3 px-4 rounded-lg flex justify-center items-center transition-all disabled:opacity-50"
            >
              {loading ? <RefreshCw className="animate-spin mr-2" /> : <FileText className="mr-2" />}
              {loading ? 'Analyzing with AI...' : 'Analyze Resume'}
            </button>
          </form>
        </motion.div>

        {/* Results Section */}
        {result ? (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="bg-slate-800 p-8 rounded-2xl shadow-xl border border-slate-700 space-y-6 overflow-y-auto max-h-[80vh]">
            <div className="flex items-center justify-between border-b border-slate-700 pb-6">
              <div>
                <h2 className="text-3xl font-bold">ATS Score</h2>
                <p className="text-slate-400 mt-1">Based on industry standards</p>
              </div>
              <div className="w-32 h-32 relative flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={[{ value: result.atsScore }, { value: 100 - result.atsScore }]}
                      cx="50%" cy="50%"
                      innerRadius={40} outerRadius={55}
                      startAngle={90} endAngle={-270}
                      dataKey="value" stroke="none"
                    >
                      <Cell fill={getScoreColor(result.atsScore)} />
                      <Cell fill="#1e293b" />
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-3xl font-bold" style={{ color: getScoreColor(result.atsScore) }}>{result.atsScore}</span>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-xl font-semibold mb-3 flex items-center text-rose-400"><AlertCircle className="mr-2" size={20}/> Missing Keywords</h3>
              <div className="flex flex-wrap gap-2">
                {result.missingKeywords?.map((kw, i) => (
                  <span key={i} className="px-3 py-1 bg-rose-500/20 text-rose-300 rounded-full text-sm border border-rose-500/30">{kw}</span>
                ))}
                {(!result.missingKeywords || result.missingKeywords.length === 0) && <span className="text-emerald-400">No missing keywords found!</span>}
              </div>
            </div>

            <div>
              <h3 className="text-xl font-semibold mb-3 flex items-center text-amber-400"><AlertCircle className="mr-2" size={20}/> Skills Gap</h3>
              <p className="text-slate-300 bg-slate-900/50 p-4 rounded-lg border border-slate-700">{result.skillsGap}</p>
            </div>

            <div>
              <h3 className="text-xl font-semibold mb-3 flex items-center text-blue-400"><CheckCircle className="mr-2" size={20}/> AI Rewrite Suggestions</h3>
              <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-700 mb-4">
                <h4 className="font-semibold text-slate-200 mb-2">Professional Summary</h4>
                <p className="text-slate-400 italic">"{result.rewrites?.summary}"</p>
              </div>
              <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-700">
                <h4 className="font-semibold text-slate-200 mb-2">Experience Bullet Points</h4>
                <ul className="list-disc pl-5 text-slate-400 italic space-y-2">
                  {result.rewrites?.experience?.map((exp, i) => (
                    <li key={i}>{exp}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div>
              <h3 className="text-xl font-semibold mb-3">General Suggestions</h3>
              <ul className="list-disc pl-5 text-slate-300 space-y-2">
                {result.suggestions?.map((sug, i) => (
                  <li key={i}>{sug}</li>
                ))}
              </ul>
            </div>
            
          </motion.div>
        ) : (
          <div className="hidden md:flex flex-col items-center justify-center bg-slate-800/50 p-8 rounded-2xl border border-slate-700/50 border-dashed text-slate-500">
            <FileText size={64} className="mb-4 opacity-50" />
            <p className="text-lg text-center">Upload your resume to see detailed ATS analysis, AI rewrites, and keyword matching.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
