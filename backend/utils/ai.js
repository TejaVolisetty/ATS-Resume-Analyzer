const { GoogleGenerativeAI } = require('@google/generative-ai');

exports.getAIFeedback = async (resumeText, jobDescription) => {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

  const prompt = `
  You are an expert ATS (Applicant Tracking System) software and Resume Analyzer.
  I will provide you with a resume text and optionally a job description.
  Your job is to analyze the resume, give it an ATS score out of 100, identify missing keywords, suggest improvements, and rewrite the summary and experience sections for maximum ATS compatibility.
  
  Job Description: ${jobDescription || "Not provided (evaluate general best practices)"}
  
  Resume Text:
  ${resumeText}
  
  Please provide the result ONLY as a valid JSON object matching this structure:
  {
    "atsScore": 85,
    "missingKeywords": ["React", "Agile", "REST APIs"],
    "skillsGap": "Explain what skills are missing based on standard expectations or the job description.",
    "grammarAndFormatting": "Any issues found with formatting or grammar.",
    "rewrites": {
      "summary": "Rewritten summary here...",
      "experience": ["Rewritten bullet 1", "Rewritten bullet 2"]
    },
    "suggestions": ["Suggestion 1", "Suggestion 2"]
  }
  `;

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    let text = response.text();
    
    if (text.startsWith('\`\`\`json')) text = text.substring(7);
    if (text.endsWith('\`\`\`')) text = text.substring(0, text.length - 3);
    
    return JSON.parse(text.trim());
  } catch (err) {
    console.error("AI Error", err);
    return {
      atsScore: 0,
      missingKeywords: [],
      skillsGap: "Error fetching AI data",
      grammarAndFormatting: "Error fetching AI data",
      rewrites: { summary: "", experience: [] },
      suggestions: ["Please check your API key and try again."]
    };
  }
};
