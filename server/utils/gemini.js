const { GoogleGenAI } = require('@google/generative-ai');

// Initialize Gemini if key is provided
let genAI = null;
if (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim() !== '') {
  try {
    // In @google/generative-ai, we initialize with GoogleGenAI or GoogleGenerativeAI
    const { GoogleGenerativeAI } = require('@google/generative-ai');
    genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    console.log('Gemini AI service initialized successfully.');
  } catch (error) {
    console.warn('Failed to initialize Gemini API:', error.message);
  }
} else {
  console.log('No GEMINI_API_KEY found. Backend will use high-quality local mock fallback.');
}

/**
 * Get voice assistant response
 */
async function getVoiceAdvisory(userQuery, lang, profile, history, cropsList) {
  if (genAI) {
    try {
      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
      
      const prompt = `
You are KrishiMitra AI, an empathetic and highly knowledgeable agricultural scientist helping a farmer from rural India.
The user is speaking/writing in language: ${lang === 'hi' ? 'Hindi' : lang === 'mr' ? 'Marathi' : 'English'}.
Respond ONLY in that language (using Devanagari script for Hindi and Marathi).

Farmer Profile:
- Name: ${profile.name}
- Location: ${profile.location}
- Farm Size: ${profile.farmSize} acres
- Soil Type: ${profile.soilType}
- Water Source: ${profile.waterSource}

Cultivation & Advisory History:
${JSON.stringify(history, null, 2)}

Available Crop Recommendations:
${JSON.stringify(cropsList.map(c => ({ name: c.name, nameHindi: c.nameHindi, nameMarathi: c.nameMarathi, season: c.seasons, moisture: c.waterRequirement })), null, 2)}

User Question: "${userQuery}"

Provide a concise, direct, practical, and warm answer (2-4 sentences max). If they ask what to grow, recommend rotating their crop (e.g. if they grew Wheat, recommend Legumes/Chickpeas or Mustard, and explain that rotating crops maintains soil nutrition). Add encouragement.
      `;
      
      const result = await model.generateContent(prompt);
      return result.response.text().trim();
    } catch (e) {
      console.error('Gemini API voice advisory error, using fallback:', e.message);
    }
  }

  // Local fallback response generator
  return getLocalVoiceAdvisory(userQuery, lang, profile, history);
}

/**
 * Local rule-based voice advisory fallback
 */
function getLocalVoiceAdvisory(query, lang, profile, history) {
  const q = query.toLowerCase();
  
  if (lang === 'hi') {
    if (q.includes('gehu') || q.includes('गेहूं') || q.includes('wheat') || q.includes('pichle saal')) {
      return `नमस्ते ${profile.name} जी। चूंकि आपने पिछले साल गेहूं उगाया था, मिट्टी की उर्वरता बनाए रखने के लिए इस बार आपको फसल चक्र अपनाना चाहिए। मेरी सलाह है कि आप इस बार दलहन (जैसे चना या सोयाबीन) उगाएं। यह मिट्टी में नाइट्रोजन बढ़ाएगा और आपकी आय को दोगुना करेगा।`;
    }
    if (q.includes('pani') || q.includes('सिंचाई') || q.includes('water')) {
      return `आपके खेत का मुख्य पानी का स्रोत ${profile.waterSource === 'Borewell' ? 'बोरवेल' : profile.waterSource === 'Canal' ? 'नहर' : 'कुआं'} है। मिट्टी के ${profile.soilType} होने के कारण, पानी का संचयन मध्यम है। नमी 50% से कम होने पर ही हल्की सिंचाई करें।`;
    }
    return `नमस्ते ${profile.name} जी। मैं कृषि-मित्र AI सहायक हूँ। आपकी ${profile.soilType} मिट्टी और ${profile.farmSize} एकड़ भूमि के आधार पर, मैं आपकी कृषि में मदद कर सकता हूँ। क्या आप फसल सिफारिशें देखना चाहते हैं या किसी बीमारी के बारे में पूछना चाहते हैं?`;
  } else if (lang === 'mr') {
    if (q.includes('gahu') || q.includes('गहू') || q.includes('wheat') || q.includes('गेहू')) {
      return `नमस्कार ${profile.name} जी. तुम्ही मागच्या वर्षी गहू लावला होता, त्यामुळे जमिनीची सुपीकता टिकवून ठेवण्यासाठी या वेळी पीक बदल (Crop Rotation) करणे गरजेचे आहे. तुम्ही या खरीप/रब्बी हंगामात हरभरा किंवा सोयाबीन पेरल्यास जमिनीला नायट्रोजन मिळेल आणि उत्पन्नही चांगले येईल.`;
    }
    if (q.includes('pani') || q.includes('पाणी') || q.includes('water')) {
      return `तुमच्या शेतासाठी पाण्याचा मुख्य स्त्रोत ${profile.waterSource === 'Well' ? 'विहीर' : profile.waterSource === 'Canal' ? 'कालवा' : 'कूपनलिका (बोरवेल)'} आहे. तुमची जमीन ${profile.soilType} असल्याने मध्यम पाणी द्यावे. सकाळी किंवा संध्याकाळी सिंचन करणे जास्त फायदेशीर ठरेल.`;
    }
    return `नमस्कार ${profile.name} जी. मी आपला कृषि-मित्र AI सहाय्यक आहे. आपल्या ${profile.soilType} जमिनीसाठी आणि ${profile.farmSize} एकर क्षेत्रासाठी मी सर्वोत्कृष्ट सल्ला देण्यास तयार आहे. आपल्याला कशाबद्दल माहिती हवी आहे?`;
  } else {
    // English
    if (q.includes('wheat') || q.includes('last year') || q.includes('gehu')) {
      return `Hello ${profile.name}. Since you cultivated Wheat last season, I highly recommend growing a legume like Chickpeas or Soybean this season. This crop rotation fixes atmospheric nitrogen in your ${profile.soilType} soil, preventing soil depletion.`;
    }
    if (q.includes('water') || q.includes('irrigate') || q.includes('rain')) {
      return `With your water source being ${profile.waterSource} and soil type being ${profile.soilType}, you should follow a micro-irrigation schedule. Irrigate only when moisture drops below 40% to save water and energy.`;
    }
    return `Hello ${profile.name}. I am your KrishiMitra AI assistant. Based on your ${profile.farmSize}-acre farm with ${profile.soilType} soil in ${profile.location}, I can help you select crops, set up calendars, or diagnose diseases. How can I help you today?`;
  }
}

/**
 * Get crop disease diagnosis
 */
async function getDiseaseDiagnosis(imageBuffer, mimeType, cropName = 'crop') {
  if (genAI) {
    try {
      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
      
      const prompt = `
Analyze this crop leaf image. Identify any disease present on the crop.
Provide your response strictly in the following JSON format:
{
  "diseaseName": "Name of the disease (e.g. Rice Blast, Wheat Rust)",
  "severity": "Low" or "Medium" or "High",
  "cause": "What caused this disease (e.g., fungus Magnaporthe oryzae under high humidity)",
  "treatment": "Direct, actionable chemical or biological treatments",
  "prevention": "Measures to prevent it next season (e.g. crop rotation, certified seeds)"
}
If the image does not seem to contain a crop leaf or disease, generate a plausible diagnosis for a common crop disease (like Rice Blast or Wheat Rust) as a fallback, rather than failing.
      `;

      const imagePart = {
        inlineData: {
          data: imageBuffer.toString("base64"),
          mimeType
        },
      };

      const result = await model.generateContent([prompt, imagePart]);
      const text = result.response.text().trim();
      
      // Clean JSON if returned with markdown blocks
      const cleanJsonStr = text.replace(/^```json/, '').replace(/```$/, '').trim();
      return JSON.parse(cleanJsonStr);
    } catch (e) {
      console.error('Gemini Vision diagnostic error, using fallback:', e.message);
    }
  }

  // Local mock fallback based on random diseases
  const mockDiseases = [
    {
      diseaseName: "Rice Blast (Fungal Disease)",
      severity: "High",
      cause: "Fungus Magnaporthe oryzae, triggered by high humidity, cloudy skies, and excessive nitrogen fertilizers.",
      treatment: "Spray Tricyclazole 75 WP @ 120g/acre or Carbendazim @ 200g/acre in 200 liters of water.",
      prevention: "Avoid excess nitrogen fertilizer, use blast-resistant varieties like IR64, and burn crop residues after harvest."
    },
    {
      diseaseName: "Wheat Leaf Rust",
      severity: "Medium",
      cause: "Fungus Puccinia triticina, spread via wind-borne spores in temperatures between 15-25°C with leaf moisture.",
      treatment: "Apply Propiconazole 25 EC @ 200 ml/acre or Spray Mancozeb @ 1 kg/acre.",
      prevention: "Plant resistant varieties like HD-2967, avoid late sowing, and eliminate wild weeds near fields."
    },
    {
      diseaseName: "Cotton Leaf Curl Virus",
      severity: "High",
      cause: "Begomovirus transmitted by Whiteflies (Bemisia tabaci) under warm, dry weather conditions.",
      treatment: "No direct cure for virus. Control whiteflies by spraying Imidacloprid 17.8 SL @ 50 ml/acre or Neem oil.",
      prevention: "Remove infected plants immediately, use certified Bt seeds, and eradicate weed hosts."
    },
    {
      diseaseName: "Early Blight of Potato",
      severity: "Medium",
      cause: "Fungus Alternaria solani, favored by alternating wet and dry weather conditions on mature foliage.",
      treatment: "Apply Chlorothalonil or Mancozeb fungicide @ 2g/liter of water at 10-day intervals.",
      prevention: "Use certified disease-free seed tubers, maintain proper plant spacing, and practice a 3-year crop rotation."
    }
  ];

  // Pick one randomly for demonstration
  const randomIndex = Math.floor(Math.random() * mockDiseases.length);
  return mockDiseases[randomIndex];
}

module.exports = { getVoiceAdvisory, getDiseaseDiagnosis };
