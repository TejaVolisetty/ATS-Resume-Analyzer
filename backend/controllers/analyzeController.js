const fs = require('fs');
const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');
const { getAIFeedback } = require('../utils/ai');

exports.analyzeResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const { jobDescription } = req.body;
    
    const filePath = req.file.path;
    let text = '';

    if (req.file.mimetype === 'application/pdf') {
      const dataBuffer = fs.readFileSync(filePath);
      const data = await pdfParse(dataBuffer);
      text = data.text;
    } else if (req.file.mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
      const result = await mammoth.extractRawText({ path: filePath });
      text = result.value;
    } else {
      fs.unlinkSync(filePath);
      return res.status(400).json({ error: 'Unsupported file type. Use PDF or DOCX.' });
    }

    fs.unlinkSync(filePath);

    const aiResponse = await getAIFeedback(text, jobDescription);

    res.json({
      success: true,
      analysis: aiResponse
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error during analysis' });
  }
};
