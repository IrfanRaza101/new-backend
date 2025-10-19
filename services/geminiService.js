const { GoogleGenerativeAI } = require('@google/generative-ai');

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Get Gemini model
const getModel = (modelName = 'gemini-1.5-pro') => {
  return genAI.getGenerativeModel({ model: modelName });
};

// Convert file buffer to Gemini format
const fileToGenerativePart = (buffer, mimeType) => {
  return {
    inlineData: {
      data: buffer.toString('base64'),
      mimeType: mimeType
    }
  };
};

// Analyze medical report with Gemini
const analyzeReport = async (fileBuffer, mimeType, reportType, userInfo = {}) => {
  try {
    const model = getModel();
    
    // Create the prompt for medical report analysis
    const prompt = `
You are a medical AI assistant analyzing a ${reportType} report. Please provide a comprehensive analysis in the following JSON format:

{
  "summary": {
    "english": "Brief summary of the report in simple English",
    "romanUrdu": "Report ka mukhtasar khulasa Roman Urdu mein"
  },
  "keyFindings": [
    {
      "parameter": "Test parameter name",
      "value": "Test result value",
      "normalRange": "Normal range for this parameter",
      "status": "normal/high/low/critical/abnormal",
      "significance": {
        "english": "What this result means",
        "romanUrdu": "Is result ka matlab Roman Urdu mein"
      }
    }
  ],
  "abnormalValues": [
    {
      "parameter": "Abnormal parameter name",
      "value": "Abnormal value",
      "normalRange": "Normal range",
      "severity": "mild/moderate/severe/critical",
      "explanation": {
        "english": "Explanation of why this is concerning",
        "romanUrdu": "Is ki wajah se kya pareshani ho sakti hai"
      }
    }
  ],
  "doctorQuestions": {
    "english": [
      "Question 1 to ask your doctor",
      "Question 2 to ask your doctor",
      "Question 3 to ask your doctor"
    ],
    "romanUrdu": [
      "Doctor se puchne wala sawal 1",
      "Doctor se puchne wala sawal 2", 
      "Doctor se puchne wala sawal 3"
    ]
  },
  "recommendations": {
    "foodsToAvoid": {
      "english": ["Food item 1", "Food item 2"],
      "romanUrdu": ["Khane ki cheez 1", "Khane ki cheez 2"]
    },
    "recommendedFoods": {
      "english": ["Healthy food 1", "Healthy food 2"],
      "romanUrdu": ["Sehatmand khana 1", "Sehatmand khana 2"]
    },
    "homeRemedies": {
      "english": ["Home remedy 1", "Home remedy 2"],
      "romanUrdu": ["Gharelu nuskha 1", "Gharelu nuskha 2"]
    },
    "lifestyle": {
      "english": ["Lifestyle advice 1", "Lifestyle advice 2"],
      "romanUrdu": ["Zindagi mein tabdeeli 1", "Zindagi mein tabdeeli 2"]
    }
  },
  "riskFactors": [
    {
      "factor": {
        "english": "Risk factor description",
        "romanUrdu": "Khatre ki wajah"
      },
      "severity": "low/medium/high/critical"
    }
  ],
  "followUpSuggestions": {
    "english": [
      "Follow-up suggestion 1",
      "Follow-up suggestion 2"
    ],
    "romanUrdu": [
      "Aage ka mashwara 1",
      "Aage ka mashwara 2"
    ]
  },
  "confidence": 85
}

Important guidelines:
1. Provide accurate medical information based on the report
2. Use simple, easy-to-understand language
3. Always emphasize consulting a doctor for medical decisions
4. Be conservative with interpretations - don't overstate concerns
5. Provide practical, actionable advice
6. Roman Urdu should be natural and commonly used phrases
7. Confidence should be between 0-100 based on clarity of the report
8. If you cannot read the report clearly, mention it in the summary

Please analyze this medical report and provide the response in the exact JSON format specified above.
`;

    // Convert file to generative part
    const imagePart = fileToGenerativePart(fileBuffer, mimeType);
    
    // Generate content
    const result = await model.generateContent([prompt, imagePart]);
    const response = await result.response;
    const text = response.text();
    
    // Try to parse JSON response
    let analysisData;
    try {
      // Clean the response text (remove markdown formatting if present)
      const cleanText = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      analysisData = JSON.parse(cleanText);
    } catch (parseError) {
      console.error('JSON parse error:', parseError);
      // Fallback response if JSON parsing fails
      analysisData = {
        summary: {
          english: "Report analysis completed, but formatting issue occurred. Please consult your doctor for detailed interpretation.",
          romanUrdu: "Report ka analysis ho gaya, lekin formatting mein masla hai. Tafseel ke liye doctor se milein."
        },
        keyFindings: [],
        abnormalValues: [],
        doctorQuestions: {
          english: ["What do these results mean for my health?", "Do I need any follow-up tests?", "Should I be concerned about any values?"],
          romanUrdu: ["Ye results meri sehat ke liye kya matlab rakhte hain?", "Kya mujhe aur tests karane ki zarurat hai?", "Kya koi values ki wajah se pareshani hai?"]
        },
        recommendations: {
          foodsToAvoid: { english: [], romanUrdu: [] },
          recommendedFoods: { english: [], romanUrdu: [] },
          homeRemedies: { english: [], romanUrdu: [] },
          lifestyle: { english: [], romanUrdu: [] }
        },
        riskFactors: [],
        followUpSuggestions: {
          english: ["Consult your doctor for detailed interpretation"],
          romanUrdu: ["Tafseel ke liye doctor se milein"]
        },
        confidence: 50
      };
    }
    
    return {
      success: true,
      data: analysisData,
      rawResponse: text
    };
    
  } catch (error) {
    console.error('Gemini analysis error:', error);
    return {
      success: false,
      error: error.message,
      data: null
    };
  }
};

// Generate health summary from multiple reports
const generateHealthSummary = async (reports, vitals = []) => {
  try {
    const model = getModel();
    
    const prompt = `
Based on the following medical reports and vital signs data, provide a comprehensive health summary:

Reports: ${JSON.stringify(reports, null, 2)}
Vitals: ${JSON.stringify(vitals, null, 2)}

Please provide a health summary in this JSON format:
{
  "overallHealth": {
    "status": "excellent/good/fair/poor/critical",
    "summary": {
      "english": "Overall health assessment",
      "romanUrdu": "Mukammal sehat ka jaiza"
    }
  },
  "trends": [
    {
      "parameter": "Parameter name",
      "trend": "improving/stable/declining",
      "description": {
        "english": "Trend description",
        "romanUrdu": "Trend ki tafseelat"
      }
    }
  ],
  "priorities": {
    "english": ["Priority 1", "Priority 2"],
    "romanUrdu": ["Awwal darje ki zarurat 1", "Awwal darje ki zarurat 2"]
  },
  "recommendations": {
    "english": ["Recommendation 1", "Recommendation 2"],
    "romanUrdu": ["Sifaarish 1", "Sifaarish 2"]
  }
}
`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    let summaryData;
    try {
      const cleanText = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      summaryData = JSON.parse(cleanText);
    } catch (parseError) {
      summaryData = {
        overallHealth: {
          status: "fair",
          summary: {
            english: "Health summary generated with limited data analysis.",
            romanUrdu: "Sehat ka khulasa محدود ڈیٹا کے ساتھ تیار کیا گیا۔"
          }
        },
        trends: [],
        priorities: {
          english: ["Regular health checkups"],
          romanUrdu: ["Muntazim sehat ki janch"]
        },
        recommendations: {
          english: ["Maintain healthy lifestyle", "Consult doctor regularly"],
          romanUrdu: ["Sehatmand zindagi guzarein", "Doctor se muntazim milte rahein"]
        }
      };
    }
    
    return {
      success: true,
      data: summaryData,
      rawResponse: text
    };
    
  } catch (error) {
    console.error('Health summary generation error:', error);
    return {
      success: false,
      error: error.message,
      data: null
    };
  }
};

// Ask health-related questions
const askHealthQuestion = async (question, userContext = {}) => {
  try {
    const model = getModel();
    
    const prompt = `
You are a helpful medical AI assistant. A user has asked: "${question}"

User context: ${JSON.stringify(userContext, null, 2)}

Please provide a helpful response in this JSON format:
{
  "answer": {
    "english": "Answer in English",
    "romanUrdu": "Jawab Roman Urdu mein"
  },
  "disclaimer": {
    "english": "This is for informational purposes only. Always consult your doctor for medical advice.",
    "romanUrdu": "Ye sirf maloomat ke liye hai. Medical mashware ke liye hamesha doctor se milein."
  },
  "relatedTopics": {
    "english": ["Related topic 1", "Related topic 2"],
    "romanUrdu": ["Mutalliq mauzu 1", "Mutalliq mauzu 2"]
  }
}

Guidelines:
1. Provide accurate, helpful information
2. Always emphasize consulting healthcare professionals
3. Use simple, understandable language
4. Be empathetic and supportive
5. Don't provide specific medical diagnoses or treatment recommendations
`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    let answerData;
    try {
      const cleanText = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      answerData = JSON.parse(cleanText);
    } catch (parseError) {
      answerData = {
        answer: {
          english: "I understand your question, but I recommend consulting with a healthcare professional for personalized advice.",
          romanUrdu: "Main aapka sawal samajh gaya, lekin behtar hai ke aap kisi healthcare professional se mashwara lein."
        },
        disclaimer: {
          english: "This is for informational purposes only. Always consult your doctor for medical advice.",
          romanUrdu: "Ye sirf maloomat ke liye hai. Medical mashware ke liye hamesha doctor se milein."
        },
        relatedTopics: {
          english: ["General health", "Medical consultation"],
          romanUrdu: ["Aam sehat", "Medical mashwara"]
        }
      };
    }
    
    return {
      success: true,
      data: answerData,
      rawResponse: text
    };
    
  } catch (error) {
    console.error('Health question error:', error);
    return {
      success: false,
      error: error.message,
      data: null
    };
  }
};

module.exports = {
  analyzeReport,
  generateHealthSummary,
  askHealthQuestion,
  getModel
};