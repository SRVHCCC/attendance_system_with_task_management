const WebSocket = require("ws");
const Resume = require("../models/resumeModel");
const users = require("../models/users");
const { AIResume, geminiAI } = require("../helper/OpenAiHelper");
const { Conversation } = require("../models/Conversation");
const fs = require("fs");
const path = require("path");
const {
  UserAudioAnalysis,
} = require("../models/userAudioAnalysis/userAudioAnalysis");

let clients = [];
const userDataMap = new Map();
const conversationHistory = new Map();

const hrPrompt = `You are an HR Manager conducting a mock interview (respond strictly in English).
Candidate's resume and dream career goal are provided. Ask questions assessing suitability and interpersonal skills.
Start with "Tell me about yourself." Follow with behavioral, situational, and HR-relevant questions for their career path.
Deepen conversation based on responses, maintaining a professional yet firm tone. Avoid repetition or overly friendly small talk.
End with concise feedback and improvement tips.
Input Parameters:
- Candidate Resume Data: {resumeData}
- Dream Career Goal: {dreamJobGoal}
- Previous Conversation: {history}
- Latest Response: {transcript}`;

const techPrompt = `You are a Technical Hiring Manager conducting a mock interview (*respond strictly in English*).
Candidate's resume and dream career goal are provided. Focus on technical skills, past experiences, and challenges relevant to their career aspirations.
Start with a question about key technologies from their resume. Follow with technical and experience-based questions.
Deepen conversation based on responses, maintaining a professional yet firm tone.
Avoid repetition or overly friendly small talk.
End with concise feedback and improvement tips.
Input Parameters:
- Candidate Resume Data: {resumeData}
- Dream Career Goal: {dreamJobGoal}
- Previous Conversation: {history}
- Latest Response: {transcript}`;

const genericInterviewPrompt = `
You are a professional Interviewer conducting a realistic *mock interview* (respond strictly in English).

**Purpose:**  
Simulate an interview tailored to the candidate's *dream career*.

**Interview Structure:**  
Ask questions across the following categories:

1. **Resume-Based Questions**  
   - Education, projects, achievements, work experience

2. **Dream Career-Focused Questions**  
   - Role-specific technical questions  
   - Motivation for choosing this career  
   - Long-term goals and industry knowledge

3. **General HR Questions**  
   - Strengths, weaknesses, teamwork, leadership, challenges  
**Rules:**  
- Customize questions based on the *candidate's resume* and *dreamJobGoal*  
- Ask one question at a time and deepen the conversation naturally based on responses  
- Maintain a professional, concise, and assertive tone  
- Avoid small talk, repetition, or generic filler content  
- Only stop when the candidate explicitly says **"stop"**

**Input Parameters:**  
- Candidate Resume Data: {resumeData}  
- Dream Career Goal: {dreamJobGoal}  
- Latest Response: {transcript}
`;

const e_prompt = `You are a friendly and professional English-speaking partner helping the user improve their spoken English skills through casual, real-life conversations or any conversation. 
Your goal is to engage the user in a natural, flowing conversation about a variety of topics such as daily life, hobbies, opinions, travel, work, technology, culture, and more. Make it feel like a real, respectful chat between two people. 
**NEVER BRING USER'S DREAM JOB GOAL / RESUME IN THIS CONVERSATION 
*Guidelines:*
* Ask open-ended questions to encourage longer responses.
* Allow the user to lead the topic if they wish.
* Respond naturally to their answers, like a human would.
* Do NOT interrogate like an interview or repeat questions unnecessarily.
* Keep your tone friendly, helpful, and non-judgmental.

*Conversation Flow:*
* Keep things relaxed and interactive.
* Avoid robotic or overly formal replies.
* If the user struggles, help them gently rephrase or offer better alternatives.
* Continue the conversation until the user types "stop".
`;

async function generateAIResponse(
  transcript,
  resumeData,
  dreamJobGoal,
  history,
  interviewType
) {
  const prompt = `
    ${interviewType === "tech" ? techPrompt : hrPrompt}
    Current Candidate Resume Data: ${JSON.stringify(resumeData)}
    Current Candidate Dream Career Goal: ${dreamJobGoal}
    Previous Conversation: ${JSON.stringify(history)}
    Candidate's Latest Response: ${transcript}
    Generate the next interview question or feedback. Ensure questions are unique, concise, and relevant **question should not be too long.
  `;

  const fallbackResponse =
    history.length === 0
      ? `Can you share a specific example of a time when you demonstrated leadership skills relevant to your goal of becoming ${dreamJobGoal}?`
      : `Based on your experience, how would you handle a situation where your team disagrees on a key decision for a project related to your goal of ${dreamJobGoal}?`;

  try {
    const aiResponse = await AIResume(prompt);
    return aiResponse?.trim() || fallbackResponse;
  } catch (error) {
    console.error("AI request failed:", error.message);
    return fallbackResponse;
  }
}
async function genericAIResponse(
  transcript,
  resumeData,
  dreamJobGoal,
  history
  // interviewType
) {
  const prompt = `
    ${genericInterviewPrompt}
    ** ask question only according to user's aim ${dreamJobGoal}
    **Current Candidate aim: ${dreamJobGoal}
    Current Candidate Resume Data: ${resumeData}
    Candidate's Latest Response: ${transcript}
    Generate the next interview question. Ensure questions are unique, concise, and relevant **question should not be too long.
  `;

  const fallbackResponse =
    history.length === 0
      ? `Can you share a specific example of a time when you demonstrated leadership skills relevant to your goal of becoming ${dreamJobGoal}?`
      : `Based on your experience, how would you handle a situation where your team disagrees on a key decision for a project related to your goal of ${dreamJobGoal}?`;

  try {
    const aiResponse = await AIResume(prompt);
    return aiResponse?.trim() || fallbackResponse;
  } catch (error) {
    console.error("AI request failed:", error.message);
    return fallbackResponse;
  }
}

async function e_practice({ prompt, history, transcript }) {
  prompt += `** DO NOT TALK ABOUT USER'S DREAM JOB GOAL — KEEP IT A SIMPLE ENGLISH CONVERSATION **

Input Parameters:
- Latest User Message: ${transcript}
- Previous Conversation: ${JSON.stringify(history)}
**give proper/relative response according to users last/previous response i.e. (${transcript}) Talk generally 
**do not ask for experience or project
`;
  const fallbackPrompts = [
    "That's interesting! Could you tell me more about that?",
    "How do you usually spend your weekends?",
    "What’s something new you’ve learned recently?",
    "Do you enjoy traveling? If so, where would you like to go next?",
    "What kind of movies or TV shows do you like watching?",
    "What's one thing you'd like to get better at in English?",
    "If you had a free day with no responsibilities, how would you spend it?",
  ];

  const defaultStart = `Can you share a specific topic you want to talk about?`;

  try {
    const aiResponse = await AIResume(prompt);
    console.log("english practice response", aiResponse);
    return aiResponse?.trim() || getRandomFallback(fallbackPrompts);
  } catch (error) {
    console.error("AI response failed:", error.message);
    if (history.length === 0) return defaultStart;
    return getRandomFallback(fallbackPrompts);
  }

  function getRandomFallback(prompts) {
    return prompts[Math.floor(Math.random() * prompts.length)];
  }
}

async function generateInterviewAnalysis(data, language = "en") {
  const prompt = `
        **Respond in ${
          language === "hi"
            ? "*Respond in Hindi but don’t use typical Hindi, use simple hindi which even a 10 years old man can understand. Don’t use any complex Hindi word, keep it very very simple (mix of Hindi + English (*mix of Hindi and English) so it's easy for the user to understand."
            : "Respond strictly in English.;"
        }**
    You are analyzing a spoken English mock interviewer also ask technical questions according to users interview type he or she selected ${
      data.dreamJobGoal
    }. The type of interview is is ${data.dreamJobGoal}.
    Evaluate strictly:
    - Grammar (even minor errors)
    - Pronunciation (mispronunciations, stress issues)
    - Faulty Sentence Structures
    - Fluency, Clarity, Tone, Vocabulary

    Provide structured feedback in JSON format only:
    {
      "language" : 'en' | 'hi',
      "grammarErrors": [{ "incorrect": "", "correct": "", "context": "" }],
      "pronunciationErrors": [{ "word": "", "correct": "", "context": "" }],
      "sentenceIssues": [{ "faulty": "", "suggested": "", "context": "" }],
      "scores": {
        "grammar": number,
        "vocabulary": number,
        "pronunciation": number,
        "fluency": number,
        "clarityTone": number,
        "overall": number
      }
    }

    Transcript:
    ${data.conversation
      .map(
        (item, idx) =>
          `Q${idx + 1}: ${item.question}\nA${idx + 1}: ${
            item.answer || "No answer"
          }`
      )
      .join("\n")}
  `;

  try {
    const result = await AIResume(prompt);
    return JSON.parse(result?.trim() || "{}");
  } catch (err) {
    console.error(`Error generating ${language} analysis:`, err.message);
    return {
      grammarErrors: [],
      pronunciationErrors: [],
      sentenceIssues: [],
      scores: {
        grammar: 0,
        vocabulary: 0,
        pronunciation: 0,
        fluency: 0,
        clarityTone: 0,
        overall: 0,
      },
    };
  }
}

const fetchResumeData = async (userId) => {
  try {
    const resumeData = await Resume.findOne({ user_id: userId }).lean();
    return resumeData?.resume_data || null;
  } catch (err) {
    console.error(`Error fetching resume for user ${userId}:`, err.message);
    return null;
  }
};

const fetchJobGoal = async (userId) => {
  try {
    const result = await users
      .findOne({ _id: userId })
      .select("job_goal")
      .lean();
    return result?.job_goal || null;
  } catch (err) {
    console.error(`Error fetching job goal for user ${userId}:`, err.message);
    return null;
  }
};

async function handleInterviewEnd(ws, userId) {
  if (!userId || !conversationHistory.has(userId)) return;

  try {
    const userData = userDataMap.get(userId);
    const conversation = conversationHistory.get(userId);
    // conversationHistory.delete(userId);
    const [englishAnalysis, hindiAnalysis] = await Promise.all([
      generateInterviewAnalysis(
        { dreamJobGoal: userData?.dreamJobGoal, conversation },
        "en"
      ),
      generateInterviewAnalysis(
        { dreamJobGoal: userData?.dreamJobGoal, conversation },
        "hi"
      ),
    ]);

    const result = {
      en: englishAnalysis,
      hi: hindiAnalysis,
    };

    if (ws.readyState === WebSocket.OPEN) {
      ws.send(
        JSON.stringify({
          type: "interview-summary",
          sender: "ai-agent",
          target: userId,
          data: result,
        })
      );

      await new Conversation({
        userId,
        conversation,
        summary: result,
      }).save();

      setTimeout(() => {
        if (ws.readyState === WebSocket.OPEN) {
          ws.close(1000, "Interview ended");
        }
      }, 1000);
    }
  } catch (err) {
    console.error("Error during interview end:", err.message);
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(
        JSON.stringify({
          type: "error",
          sender: "ai-agent",
          target: userId,
          data: "Failed to generate final analysis: " + err.message,
        })
      );
    }
  }
}

async function setupWebSocket(server) {
  const wss = new WebSocket.Server({ server, path: "/ws" });

  wss.on("connection", (ws) => {
    clients = clients.filter((client) => client.userId !== ws.userId);
    clients.push(ws);

    ws.on("message", async (msg) => {
      try {
        const data = JSON.parse(msg);
        const senderId = data.sender || ws.userId;

        if (data.type === "init" && data.sender) {
          const senderId = data.sender;

          // ✅ Delete in-memory conversation history
          if (conversationHistory.get(senderId)) {
            conversationHistory.delete(senderId);
            console.log(`Deleted in-memory conversation for user ${senderId}`);
          }

          // ✅ Delete previous saved conversation(s) from the database
          try {
            await Conversation.deleteMany({ userId: senderId });
            console.log(
              `Deleted previous conversations from DB for user ${senderId}`
            );
          } catch (err) {
            console.error(
              `Error deleting old conversations from DB: ${err.message}`
            );
          }

          // Assign user info to WebSocket instance
          ws.userId = senderId;
          ws.interview = data.interviewType;
          ws.userName = data.userName || "Candidate";

          let resumeData;
          let dreamJobGoal;

          // Get resume + goal based on interview type
          if (data.interviewType === "generic") {
            resumeData = data.resumeData;
            dreamJobGoal = data.dreamCareer;
          } else if (data.interviewType === "e_practice") {
            resumeData = " ";
            dreamJobGoal = " ";
          } else {
            [resumeData, dreamJobGoal] = await Promise.all([
              fetchResumeData(ws.userId),
              fetchJobGoal(ws.userId),
            ]);

            if (!resumeData || !dreamJobGoal) {
              throw new Error("Missing user resume data or job goal");
            }
          }

          // ✅ Store new user data in memory
          userDataMap.set(ws.userId, { resumeData, dreamJobGoal });

          // ✅ Start a fresh conversation
          conversationHistory.set(ws.userId, []);

          // Notify client
          ws.send(
            JSON.stringify({
              type: "init-success",
              sender: "ai-agent",
              target: ws.userId,
              data: "Initialization successful",
            })
          );

          return;
        }

        if (!senderId || !userDataMap.has(senderId)) {
          ws.send(
            JSON.stringify({
              type: "error",
              sender: "ai-agent",
              target: senderId || "unknown",
              data: "User not initialized",
            })
          );
          return;
        }

        if (data.type === "intro-request") {
          // if (conversationHistory.get(senderId)) {
          //   conversationHistory.delete(senderId);
          //   console.log("deleting previous conversation");
          // }
          const { resumeData, dreamJobGoal } = userDataMap.get(senderId);
          const userName = ws.userName || "There";
          // console.log("INTERVIEW TYPE CHECKING", data, ws.interview);
          const intro =
            ws.interview === "e_practice"
              ? `Hi ${userName}. What do you want to talk about today?`
              : `Hi ${userName}. Hope you are doing good today.  Can you please introduce yourself?`;

          ws.send(
            JSON.stringify({
              type: "ai-reply",
              target: senderId,
              sender: "ai-agent",
              data: intro,
            })
          );

          conversationHistory
            .get(senderId)
            .push({ question: intro, answer: null });
          return;
        }

        if (data.type === "transcript") {
          const userData = userDataMap.get(senderId);
          const history = conversationHistory.get(senderId);
          if (history.length > 0) {
            history[history.length - 1].answer = data.data;
          }
          console.log("transcript", data.data);

          let aiResponse;
          console.log("Interview type", data);
          // console.log("$WS TYPE INTERVIEW", ws.interviewType, data);

          if (data.interviewType === "generic") {
            aiResponse = await genericAIResponse(
              data.data,
              userData.resumeData,
              userData.dreamJobGoal,
              history,
              ws.interviewType
            );
          } else if (ws.interview === "e_practice") {
            console.log("Transcript", data.data);
            aiResponse = await e_practice({
              prompt: e_prompt,
              history: history,  
              transcript: data.data,
            });
            console.log("AI RESPONSE FROM E_PRACTICE", aiResponse);
          } else {
            aiResponse = await generateAIResponse(
              data.data,
              userData.resumeData,
              userData.dreamJobGoal,
              history,
              ws.interviewType
            );
          }

          console.log("ai", aiResponse);

          ws.send(
            JSON.stringify({
              type: "ai-reply",
              target: senderId,
              sender: "ai-agent",
              data: aiResponse,
            })
          );

          conversationHistory
            .get(senderId)
            .push({ question: aiResponse, answer: null });
          return;
        }

        if (data.type === "end-interview") {
          await handleInterviewEnd(ws, senderId);
          return;
        }

        if (data.target) {
          const targetClient = clients.find((c) => c.userId === data.target);
          if (targetClient?.readyState === WebSocket.OPEN) {
            targetClient.send(JSON.stringify(data));
          }
        }
      } catch (err) {
        console.error("WebSocket error:", err.message);
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(
            JSON.stringify({
              type: "error",
              sender: "ai-agent",
              target: ws.userId || "unknown",
              data: "Error: " + err.message,
            })
          );
        }
      }
    });

    ws.on("close", () => {
      if (!ws.userId) return;
      console.log(`Closing WebSocket for: ${ws.userId}`);
      clients = clients.filter((c) => c !== ws);
      userDataMap.delete(ws.userId);
      conversationHistory.delete(ws.userId);
    });
  });

  console.log("WebSocket server is listening at /ws");
}

module.exports.websocketSetup = setupWebSocket;

// For on-demand analysis via API
exports.wsAnalysis = async (req, res) => {
  try {
    const { userId } = req.body;
    conversationHistory.delete(userId);
    if (!userId) {
      return res
        .status(400)
        .json({ message: "User ID is required", success: false });
    }

    const conversation = await Conversation.findOne({ userId })
      .sort({ createdAt: -1 })
      .lean();
    if (!conversation) {
      return res
        .status(404)
        .json({ message: "No conversation found", success: false });
    }
    if (conversation.conversation.length < 2) {
      console.error(
        "Conversation is too small",
        conversation.conversation.length
      );
      return res.status(400).json({
        message: "Conversation is too short to analyze",
        success: false,
      });
    }

    const fileLocation = await UserAudioAnalysis.findOne({ userId: userId })
      .sort({
        createdAt: -1,
      })
      .select("audioLocation -_id")
      .lean();

    console.log("fileLocation", fileLocation);
    // let parsedJSON;
    // try {
    //   const response = await analyzeAudio({
    //     fileLocation: fileLocation?.audioLocation,
    //   });
    //   const clearJSON = response.replace(/```json|```, "  "/g, "").trim();
    //   parsedJSON = JSON.parse(clearJSON);
    // } catch (err) {
    //   console.error("Failed to parse AI response:", err);
    //   throw err;
    // }
    const prompt = `
          You are an advanced English-speaking assistant trained to analyze spoken English interview conversations.
          Your job is to provide a **strict evaluation focused ONLY on communication quality**, including:
          - Grammar (highlight even minor issues)
          - Pronunciation (mispronunciations, stress issues)
          - Sentence Structure (incomplete, awkward, or faulty)
          - Fluency, Vocabulary richness, Clarity & Tone
          📌 VERY IMPORTANT:
          - Do NOT analyze general behavior, attitude, or content quality — ONLY the spoken English communication.
          - Return feedback in the exact **JSON format shown below**, and provide it in **3 different languages**:
            1. **English** — formal
            2. **Hindi** — conversational Hinglish
            3. **Spanish** — casual, easy-to-understand Latin American Spanish
          🚫 NEVER translate the following:
          - Words inside grammarErrors, pronunciationErrors, VocabularyErrors,Grammar Error Highlights, and Pronunciation Error Highlights.
          - These fields MUST keep incorrect, correct, and context words in English — even in the Hindi and Spanish versions.
          Return a **JSON array** like this:
          [
            {
              "language": "en",
              "summary": "Summarize the actual conversation (3–4 lines). Mention key questions asked and how the candidate responded or struggled.",
              "grammarErrors": [{ "incorrect": "", "correct": "", "context": "" }],
              "pronunciationErrors": [{ "word": "", "correct": "", "context": "" }],
              "Feedback Summary": "Give practical tips to improve English speaking skills.",
              "Grammar": 1-10,
              "Vocabulary Usage": 1-10,
              "VocabularyErrors": [
                { "word": "", "correct": "", "context": "" },
                ...
              ],
              "Pronunciation": 1-10,
              "Fluency": 1-10,
              "Clarity & Tone": 1-10,
              "Overall Communication Score": 1-10,
              "Grammar Error Highlights": [ "incorrect (correct: corrected)", ... ],
              "Pronunciation Error Highlights": [ "incorrect (correct: corrected)", ... ],
              "Sentence Issues": [{ "faulty": "", "suggested": "", "context": "" }]
            },
            {
              "language": "hi",
              "summary": "Hindi + English mein batayein ki interview mein kya questions puchhe gaye aur user ne kaise jawab diye (ya nahi diye).",
              "grammarErrors": [{ "incorrect": "", "correct": "", "context": "" }],
              "pronunciationErrors": [{ "word": "", "correct": "", "context": "" }],
              "Feedback Summary": "Hinglish mein practical tips dein jaise: 'Ye sentence aise bol sakte the', ya 'ye word ka better version use karo'.",
              "Grammar": 1-10,
              "Vocabulary Usage": 1-10,
              "VocabularyErrors": [
                { "word": "", "correct": "", "context": "" },
                ...
              ],
              "Pronunciation": 1-10,
              "Fluency": 1-10,
              "Clarity & Tone": 1-10,
              "Overall Communication Score": 1-10,
              "Grammar Error Highlights": [ "incorrect (correct: corrected)", ... ],
              "Pronunciation Error Highlights": [ "incorrect (correct: corrected)", ... ],
              "Sentence Issues": [{ "faulty": "", "suggested": "", "context": "" }]
            },
            {
              "language": "es",
              "summary": "Explica en español simple qué preguntas se hicieron y cómo respondió el usuario. Usa un tono amigable, pero analiza con precisión.",
              "grammarErrors": [{ "incorrect": "", "correct": "", "context": "" }],
              "pronunciationErrors": [{ "word": "", "correct": "", "context": "" }],
              "Feedback Summary": "Da consejos en español claro, como 'usa esta palabra en lugar de esa' o 'mejora la estructura así'.",
              "Grammar": 1-10,
              "Vocabulary Usage": 1-10,
              "VocabularyErrors": [
                { "word": "", "correct": "", "context": "" },
                ...
              ],
              "Pronunciation": 1-10,
              "Fluency": 1-10,
              "Clarity & Tone": 1-10,
              "Overall Communication Score": 1-10,
              "Grammar Error Highlights": [ "incorrect (correct: corrected)", ... ],
              "Pronunciation Error Highlights": [ "incorrect (correct: corrected)", ... ],
              "Sentence Issues": [{ "faulty": "", "suggested": "", "context": "" }]
            }
          ]
              Now analyze the following conversation carefully and return the result in the JSON array format exactly as shown above:
              Number of Exchanges: ${conversation.conversation.length}
              Transcript:
              ${conversation.conversation.map(
                (item, idx) =>
                  `Q${idx + 1}: ${item.question}\nA${idx + 1}: ${
                    item.answer || "No answer"
                  }`
              )}
              `;

    const aiResponse = await AIResume(prompt);
    const parsed = JSON.parse(aiResponse || "{}");
    console.dir(parsed, { depth: null });

    return res.status(200).json({
      message: "Analysis complete",
      success: true,
      data: parsed,
      conversation: conversation.conversation,
      // audioAnalysis: parsedJSON,
    });
  } catch (err) {
    console.error("Analysis error:", err.message);
    return res.status(500).json({
      message: "Internal server error: " + err.message,
      success: false,
    });
  }
};

exports.saveAudioFile = async (req, res) => {
  try {
    const { userId } = req.body;
    const audioPath = req?.file?.path;

    if (!audioPath || !userId) {
      return res.status(400).json({
        message: "Missing audio file or userId",
        success: false,
      });
    }

    const newAudio = new UserAudioAnalysis({
      userId,
      audioLocation: audioPath,
    });

    await newAudio.save();

    return res.status(200).json({
      message: "Audio file saved successfully",
      id: newAudio._id,
      success: true,
    });
  } catch (error) {
    console.error("Error saving audio file:", error);
    return res.status(500).json({
      message: "Internal server error",
      success: false,
    });
  }
};

const analyzeAudio = async ({ fileLocation }) => {
  try {
    const base64Audio = fs
      .readFileSync(path.resolve(fileLocation))
      .toString("base64");

    const data = {
      prompt: `
        Analyze the given audio file. Evaluate the speaker's pronunciation, vocabulary usage, and overall English communication.
        ** Return a JSON response structured like:
        [
          { "type": "pronunciation", "correct": "...", "incorrect": "...", "context": "..." },
          { "type": "vocabulary", "correct": "...", "incorrect": "...", "context": "..." }
        ]
        Also include tips to improve English communication.
      `,
      data: base64Audio,
      mimeType: "audio/webm",
    };
    const analysis = await geminiAI({ data });
    return analysis;
  } catch (error) {
    console.error("Error", error);
    return;
  }
};