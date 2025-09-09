"use server";

import { db } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

export async function generateQuiz() {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
    select: {
      industry: true,
    },
  });

  if (!user) throw new Error("User not found");

  // Extract the industry ID from the combined industry string (e.g., "tech-software-development" -> "tech")
  const industryId = user.industry.split('-')[0];
  
  // Import the industries data to get round2Type
  const { industries } = await import('@/data/industries.js');
  const industryData = industries.find(ind => ind.id === industryId);
  
  if (!industryData) {
    throw new Error("Industry not found");
  }

  const round2Type = industryData.round2Type;
  const industryName = industryData.name;

  // Generate random seed for variety
  const randomSeed = Math.random().toString(36).substring(7);
  const timestamp = Date.now();

  const prompt = `
    Generate 10 ${round2Type} questions for a ${
      user.industry
    } professional in the ${industryName} industry.
    
    IMPORTANT: Use the random seed "${randomSeed}" and timestamp "${timestamp}" to ensure completely different questions each time.
    
    The questions should be based on the round2Type: ${round2Type}
    
    Focus on:
    - ${round2Type === 'coding' ? 'Programming problems, algorithms, data structures, and coding challenges' : ''}
    - ${round2Type === 'case_study' ? 'Business case studies, financial analysis, and strategic thinking' : ''}
    - ${round2Type === 'scenario_based' ? 'Healthcare scenarios, patient care situations, and medical decision making' : ''}
    - ${round2Type === 'technical_mcq' ? 'Technical multiple choice questions, engineering principles, and industry-specific knowledge' : ''}
    - ${round2Type === 'business_scenario' ? 'Retail and e-commerce business scenarios, customer service, and market analysis' : ''}
    - ${round2Type === 'creative_task' ? 'Creative problem solving, content creation, and media production scenarios' : ''}
    - ${round2Type === 'lesson_plan' ? 'Educational scenarios, teaching methodologies, and learning assessment' : ''}
    - ${round2Type === 'technical_case' ? 'Energy and utilities technical cases, environmental impact, and sustainability' : ''}
    - ${round2Type === 'technical_scenario' ? 'Transportation and logistics technical scenarios, supply chain optimization' : ''}
    - ${round2Type === 'practical_scenario' ? 'Agricultural and food production practical scenarios, farming techniques' : ''}
    - ${round2Type === 'project_scenario' ? 'Construction and real estate project scenarios, building management' : ''}
    - ${round2Type === 'service_scenario' ? 'Hospitality and tourism service scenarios, customer experience' : ''}
    - ${round2Type === 'impact_scenario' ? 'Non-profit and social impact scenarios, community development' : ''}
    
    Each question should be multiple choice with 4 options.
    
    Return the response in this JSON format only, no additional text:
    {
      "questions": [
        {
          "question": "string",
          "options": ["string", "string", "string", "string"],
          "correctAnswer": "string",
          "explanation": "string"
        }
      ]
    }
  `;

  try {
    // Get user's previous quiz questions to avoid duplicates
    const previousAssessments = await db.assessment.findMany({
      where: {
        userId: user.id,
        category: "Technical"
      },
      orderBy: {
        createdAt: "desc"
      },
      take: 5 // Get last 5 assessments
    });

    // Extract previous questions to avoid duplicates
    const previousQuestions = previousAssessments.flatMap(assessment => 
      assessment.questions.map(q => q.question)
    );

    // Add previous questions to prompt to avoid duplicates
    const duplicateAvoidance = previousQuestions.length > 0 ? 
      `\nIMPORTANT: Avoid generating questions similar to these previous questions: ${previousQuestions.slice(0, 10).join(' | ')}. Create completely different and unique questions.` : '';

    const finalPrompt = prompt + duplicateAvoidance;

    const result = await model.generateContent(finalPrompt);
    const response = result.response;
    const text = response.text();
    const cleanedText = text.replace(/```(?:json)?\n?/g, "").trim();
    const quiz = JSON.parse(cleanedText);

    return quiz.questions;
  } catch (error) {
    console.error("Error generating quiz:", error);
    throw new Error("Failed to generate quiz questions");
  }
}

export async function generateAptitudeQuiz() {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
    select: {
      industry: true,
    },
  });

  if (!user) throw new Error("User not found");

  // Extract the industry ID from the combined industry string (e.g., "tech-software-development" -> "tech")
  const industryId = user.industry.split('-')[0];
  
  // Import the industries data to get industry name
  const { industries } = await import('@/data/industries.js');
  const industryData = industries.find(ind => ind.id === industryId);
  const industryName = industryData ? industryData.name : user.industry;

  // Generate random seed for variety
  const randomSeed = Math.random().toString(36).substring(7);
  const timestamp = Date.now();
  
  // Create varied aptitude topics
  const aptitudeTopics = [
    "logical reasoning and problem-solving",
    "analytical thinking and data interpretation",
    "numerical reasoning and mathematical logic",
    "verbal reasoning and language comprehension",
    "pattern recognition and sequence analysis",
    "critical thinking and decision making",
    "spatial reasoning and visualization",
    "abstract reasoning and conceptual thinking",
    "deductive and inductive reasoning",
    "quantitative analysis and statistical reasoning"
  ];
  
  // Create varied technical topics
  const technicalTopics = [
    "basic technical concepts and fundamentals",
    "industry-specific terminology and principles",
    "fundamental technical knowledge and best practices",
    "basic problem-solving in industry context",
    "core technical skills and methodologies",
    "essential industry tools and technologies",
    "basic technical processes and workflows",
    "fundamental technical standards and protocols",
    "core technical concepts and applications",
    "basic technical problem-solving approaches"
  ];
  
  // Randomly select topics for variety
  const selectedAptitudeTopics = aptitudeTopics
    .sort(() => 0.5 - Math.random())
    .slice(0, 5)
    .join(", ");
    
  const selectedTechnicalTopics = technicalTopics
    .sort(() => 0.5 - Math.random())
    .slice(0, 4)
    .join(", ");

  const prompt = `
    Generate exactly 25 unique aptitude and technical questions for a ${
      user.industry
    } professional in the ${industryName} industry.
    
    IMPORTANT: Use the random seed "${randomSeed}" and timestamp "${timestamp}" to ensure completely different questions each time. Vary the question types, difficulty levels, and scenarios.
    
    The questions should be divided into two categories:
    
    1. First 15 questions: Aptitude and logical reasoning
    Focus on: ${selectedAptitudeTopics}
    - Include a mix of easy, medium, and hard questions
    - Vary between numerical, verbal, logical, and analytical questions
    - Use different scenarios and contexts
    - Include word problems, sequence problems, and pattern recognition
    
    2. Last 10 questions: Technical questions specific to ${industryName}
    Focus on: ${selectedTechnicalTopics}
    - Include questions about current industry trends
    - Cover both theoretical and practical aspects
    - Vary the technical depth and complexity
    - Include scenario-based technical questions
    
    Each question should be multiple choice with 4 options.
    Ensure all questions are completely different from typical textbook questions.
    Use real-world scenarios and practical applications where possible.
    
    Return the response in this JSON format only, no additional text:
    {
      "questions": [
        {
          "question": "string",
          "options": ["string", "string", "string", "string"],
          "correctAnswer": "string",
          "explanation": "string"
        }
      ]
    }
  `;

  try {
    // Get user's previous quiz questions to avoid duplicates
    const previousAssessments = await db.assessment.findMany({
      where: {
        userId: user.id,
        category: "Aptitude"
      },
      orderBy: {
        createdAt: "desc"
      },
      take: 5 // Get last 5 assessments
    });

    // Extract previous questions to avoid duplicates
    const previousQuestions = previousAssessments.flatMap(assessment => 
      assessment.questions.map(q => q.question)
    );

    // Add previous questions to prompt to avoid duplicates
    const duplicateAvoidance = previousQuestions.length > 0 ? 
      `\nIMPORTANT: Avoid generating questions similar to these previous questions: ${previousQuestions.slice(0, 10).join(' | ')}. Create completely different and unique questions.` : '';

    const finalPrompt = prompt + duplicateAvoidance;

    // Helper to validate and normalize questions
    const normalizeQuestions = (maybeQuestions) => {
      if (!Array.isArray(maybeQuestions)) return [];
      return maybeQuestions
        .filter(q => q && typeof q.question === "string" && Array.isArray(q.options) && q.options.length === 4 && typeof q.correctAnswer === "string")
        .map(q => ({
          question: String(q.question).trim(),
          options: q.options.map(o => String(o).trim()).slice(0, 4),
          correctAnswer: String(q.correctAnswer).trim(),
          explanation: typeof q.explanation === "string" ? q.explanation.trim() : ""
        }));
    };

    const requestQuestions = async (basePrompt) => {
      const res = await model.generateContent(basePrompt);
      const text = res.response.text();
      const cleanedText = text.replace(/```(?:json)?\n?/g, "").trim();
      const json = JSON.parse(cleanedText);
      return normalizeQuestions(json.questions);
    };

    // First attempt
    let questions = await requestQuestions(finalPrompt);

    // If more than 25, trim
    if (questions.length > 25) {
      questions = questions.slice(0, 25);
    }

    // If fewer than 25, try to top up up to 2 more attempts
    let attempts = 0;
    while (questions.length < 25 && attempts < 2) {
      attempts += 1;
      const needed = 25 - questions.length;
      const existingSet = new Set(questions.map(q => q.question));
      const topUpPrompt = `
Generate exactly ${needed} additional unique questions continuing the same format and rules below. Do not repeat any existing questions. Only return JSON with a "questions" array.

Existing questions to avoid: ${Array.from(existingSet).join(" | ")}

Keep the previously stated structure and topics. ${prompt}
`;
      try {
        const more = await requestQuestions(topUpPrompt);
        for (const q of more) {
          if (!existingSet.has(q.question) && questions.length < 25) {
            questions.push(q);
            existingSet.add(q.question);
          }
        }
      } catch (e) {
        // Ignore and break if topping up fails
        break;
      }
    }

    // As a final guard, ensure the array is exactly 25 (trim if still more somehow)
    if (questions.length > 25) questions = questions.slice(0, 25);

    return questions;
  } catch (error) {
    console.error("Error generating aptitude quiz:", error);
    throw new Error("Failed to generate aptitude quiz questions");
  }
}

export async function generateCommunicationQuiz() {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
    select: {
      industry: true,
    },
  });

  if (!user) throw new Error("User not found");

  // Generate random seed for variety
  const randomSeed = Math.random().toString(36).substring(7);
  const timestamp = Date.now();

  const prompt = `
    Generate 15 communication and behavioral interview questions for a ${
      user.industry
    } professional.
    
    IMPORTANT: Use the random seed "${randomSeed}" and timestamp "${timestamp}" to ensure completely different questions each time.
    
    The questions should be divided into two categories:
    
    1. First 10 questions: Multiple Choice Questions (MCQ)
    Focus on:
    - Communication skills and techniques
    - Teamwork and collaboration strategies
    - Conflict resolution approaches
    - Leadership and management principles
    - Professional etiquette and behavior
    - Interpersonal skills and emotional intelligence
    - Workplace communication scenarios
    
    Each MCQ should have 4 options with one correct answer.
    
    2. Last 5 questions: Written Response Questions
    - Questions 11-13: Personal/About Yourself Questions
      * "Tell me about yourself"
      * "What are your strengths and weaknesses?"
      * "Why do you want to work in this industry?"
      * "What motivates you professionally?"
      * "Describe a challenging situation you overcame"
    
    - Questions 14-15: Scenario-based Questions
      * "How would you handle a difficult team member?"
      * "Describe a time when you had to deliver bad news"
      * "How do you handle workplace conflicts?"
      * "Tell me about a time you had to work under pressure"
      * "How would you communicate a complex idea to a non-technical audience?"
    
    For written questions, provide evaluation criteria.
    
    Return the response in this JSON format only, no additional text:
    {
      "mcqQuestions": [
        {
          "question": "string",
          "options": ["string", "string", "string", "string"],
          "correctAnswer": "string",
          "explanation": "string"
        }
      ],
      "writtenQuestions": [
        {
          "question": "string",
          "type": "personal" or "scenario",
          "evaluationCriteria": ["string", "string", "string"]
        }
      ]
    }
  `;

  try {
    // Get user's previous quiz questions to avoid duplicates
    const previousAssessments = await db.assessment.findMany({
      where: {
        userId: user.id,
        category: "Communication"
      },
      orderBy: {
        createdAt: "desc"
      },
      take: 5 // Get last 5 assessments
    });

    // Extract previous questions to avoid duplicates
    const previousQuestions = previousAssessments.flatMap(assessment => 
      assessment.questions.map(q => q.question)
    );

    // Add previous questions to prompt to avoid duplicates
    const duplicateAvoidance = previousQuestions.length > 0 ? 
      `\nIMPORTANT: Avoid generating questions similar to these previous questions: ${previousQuestions.slice(0, 10).join(' | ')}. Create completely different and unique questions.` : '';

    const finalPrompt = prompt + duplicateAvoidance;

    const result = await model.generateContent(finalPrompt);
    const response = result.response;
    const text = response.text();
    const cleanedText = text.replace(/```(?:json)?\n?/g, "").trim();
    const quiz = JSON.parse(cleanedText);

    // Combine MCQ and written questions into a single array
    const allQuestions = [
      ...quiz.mcqQuestions.map(q => ({ ...q, type: 'mcq' })),
      ...quiz.writtenQuestions.map(q => ({ ...q, type: 'written' }))
    ];

    return allQuestions;
  } catch (error) {
    console.error("Error generating communication quiz:", error);
    throw new Error("Failed to generate communication quiz questions");
  }
}

export async function saveQuizResult(questions, answers, score, category = "Technical") {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
  });

  if (!user) throw new Error("User not found");

  const questionResults = questions.map((q, index) => ({
    question: q.question,
    answer: q.correctAnswer,
    userAnswer: answers[index],
    isCorrect: q.correctAnswer === answers[index],
    explanation: q.explanation,
  }));

  // Get wrong answers
  const wrongAnswers = questionResults.filter((q) => !q.isCorrect);

  // Only generate improvement tips if there are wrong answers
  let improvementTip = null;
  if (wrongAnswers.length > 0) {
    const wrongQuestionsText = wrongAnswers
      .map(
        (q) =>
          `Question: "${q.question}"\nCorrect Answer: "${q.answer}"\nUser Answer: "${q.userAnswer}"`
      )
      .join("\n\n");

    const improvementPrompt = `
      The user got the following ${user.industry} ${category.toLowerCase()} interview questions wrong:

      ${wrongQuestionsText}

      Based on these mistakes, provide a concise, specific improvement tip.
      Focus on the knowledge gaps revealed by these wrong answers.
      Keep the response under 2 sentences and make it encouraging.
      Don't explicitly mention the mistakes, instead focus on what to learn/practice.
    `;

    try {
      const tipResult = await model.generateContent(improvementPrompt);

      improvementTip = tipResult.response.text().trim();
      console.log(improvementTip);
    } catch (error) {
      console.error("Error generating improvement tip:", error);
      // Continue without improvement tip if generation fails
    }
  }

  try {
    const assessment = await db.assessment.create({
      data: {
        userId: user.id,
        quizScore: score,
        questions: questionResults,
        category: category,
        improvementTip,
      },
    });

    return assessment;
  } catch (error) {
    console.error("Error saving quiz result:", error);
    throw new Error("Failed to save quiz result");
  }
}

export async function getAssessments() {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
  });

  if (!user) throw new Error("User not found");

  try {
    const assessments = await db.assessment.findMany({
      where: {
        userId: user.id,
      },
      orderBy: {
        createdAt: "asc",
      },
    });

    return assessments;
  } catch (error) {
    console.error("Error fetching assessments:", error);
    throw new Error("Failed to fetch assessments");
  }
}

export async function createCompleteTest() {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
  });

  if (!user) throw new Error("User not found");

  try {
    const completeTest = await db.completeTest.create({
      data: {
        userId: user.id,
        status: "in_progress",
      },
    });

    return completeTest;
  } catch (error) {
    console.error("Error creating complete test:", error);
    throw new Error("Failed to create complete test");
  }
}

export async function updateCompleteTest(testId, round, score, passed) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  try {
    const updateData = {};
    
    if (round === 'aptitude') {
      updateData.aptitudeScore = score;
    } else if (round === 'domain') {
      updateData.domainScore = score;
    } else if (round === 'communication') {
      updateData.communicationScore = score;
    }

    if (!passed) {
      updateData.status = "failed";
      updateData.failedRound = round;
    } else if (round === 'communication') {
      // Calculate overall score when all rounds are complete
      const test = await db.completeTest.findUnique({
        where: { id: testId },
      });
      
      const validScores = [test.aptitudeScore, test.domainScore, score].filter(s => s !== null);
      const overallScore = validScores.reduce((sum, s) => sum + s, 0) / validScores.length;
      
      updateData.overallScore = overallScore;
      updateData.status = "completed";
    }

    const updatedTest = await db.completeTest.update({
      where: { id: testId },
      data: updateData,
    });

    return updatedTest;
  } catch (error) {
    console.error("Error updating complete test:", error);
    throw new Error("Failed to update complete test");
  }
}

export async function getCompleteTests() {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
  });

  if (!user) throw new Error("User not found");

  try {
    const completeTests = await db.completeTest.findMany({
      where: {
        userId: user.id,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return completeTests;
  } catch (error) {
    console.error("Error fetching complete tests:", error);
    throw new Error("Failed to fetch complete tests");
  }
}

export async function generateDomainQuestion(difficulty = "easy", questionHistory = [], preferredLanguage = null) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
    select: {
      industry: true,
    },
  });

  if (!user) throw new Error("User not found");

  // Extract the industry ID and sub-industry from the combined industry string
  const industryId = user.industry.split('-')[0];
  const subIndustry = user.industry.split('-').slice(1).join('-');
  
  // Find the industry data
  const { industries } = await import('@/data/industries.js');
  const industryData = industries.find(ind => ind.id === industryId);
  
  if (!industryData) {
    throw new Error("Industry not found");
  }

  const round2Type = industryData.round2Type;
  const industryName = industryData.name;

  // Generate random seed for variety
  const randomSeed = Math.random().toString(36).substring(7);
  const timestamp = Date.now();

  // Fetch previous Domain assessment questions to avoid duplicates
  let previousQuestions = [];
  try {
    const previousAssessments = await db.assessment.findMany({
      where: { userId: user.id, category: "Domain" },
      orderBy: { createdAt: "desc" },
      take: 15,
    });
    previousQuestions = previousAssessments.flatMap((a) => a.questions?.map((q) => q.question) || []);
  } catch (e) {}

  const combinedHistory = Array.from(new Set([...(questionHistory || []), ...previousQuestions]));

  // Create specific prompts based on round2Type and difficulty for interactive questions
  const getRound2Prompt = (round2Type, industryName, subIndustry, difficulty) => {
    const difficultyText = difficulty === "easy" ? "easy and straightforward" : 
                          difficulty === "medium" ? "moderately challenging" : 
                          "difficult and complex";
    
    const basePrompt = `Generate 1 ${difficultyText} interactive question for a ${subIndustry} professional in the ${industryName} industry.
    
    IMPORTANT: Use the random seed "${randomSeed}" and timestamp "${timestamp}" to ensure completely different questions each time.`;
    
    // Add instruction to avoid duplicate questions
    const avoidDuplicates = combinedHistory.length > 0 ? 
      `\nIMPORTANT: Avoid generating questions similar to these previous questions: ${combinedHistory.slice(0, 15).join(' | ')}. Create a completely different and unique question.` : '';
    
    const typeSpecificPrompts = {
      coding: `${basePrompt}
Create a ${difficulty} coding problem that requires:
- Programming solution in any language (JavaScript, Python, Java, C++, C#)
- Clear problem statement with input/output examples
- ${difficulty === "easy" ? "Basic programming concepts and simple algorithms" : 
        difficulty === "medium" ? "Intermediate algorithms, data structures, and problem-solving" : 
        "Advanced algorithms, complex data structures, and system design"}
- Focus on ${difficulty === "easy" ? "fundamental programming skills" : 
            difficulty === "medium" ? "problem-solving and optimization" : 
            "advanced problem-solving, optimization, and architectural thinking"}
- Include test cases or examples

${difficulty === "easy" ? "Keep it beginner-friendly with basic logic and simple data structures." : 
  difficulty === "medium" ? "Make it moderately challenging with some complexity and edge cases." : 
  "Make it highly challenging with complex scenarios, multiple constraints, and advanced concepts."}

Format the question as a coding challenge with:
- Problem description
- Input/output specifications
- Example test cases
- Hints for solving${avoidDuplicates}
Format the response as JSON: { "title": ..., "question": ..., "hints": [...] }`,
      
      case_study: `${basePrompt}
Create a ${difficulty} business case study that requires:
- Analysis of a business scenario or problem
- Strategic thinking and decision making
- ${difficulty === "easy" ? "Basic financial or market analysis" : 
        difficulty === "medium" ? "Complex financial modeling and market analysis" : 
        "Advanced financial modeling, competitive analysis, and strategic planning"}
- Recommendations and solutions
- Real-world business context

${difficulty === "easy" ? "Focus on straightforward business scenarios with clear options." : 
  difficulty === "medium" ? "Include multiple variables and competing priorities." : 
  "Include complex market dynamics, multiple stakeholders, and strategic implications."}

Format as a case study with:
- Business scenario description
- Key facts and data
- Questions to analyze
- Expected analysis points${avoidDuplicates}
Format the response as JSON: { "title": ..., "question": ..., "hints": [...] }`,
      
      scenario_based: `${basePrompt}
Create a ${difficulty} healthcare scenario that requires:
- Medical decision making
- Patient care situations
- Clinical reasoning
- ${difficulty === "easy" ? "Basic healthcare protocols" : 
        difficulty === "medium" ? "Complex medical protocols and ethical considerations" : 
        "Advanced medical protocols, complex ethical dilemmas, and interdisciplinary care"}
- ${difficulty === "easy" ? "Standard patient care" : 
        difficulty === "medium" ? "Multi-faceted patient care with complications" : 
        "Complex patient cases with multiple comorbidities and ethical challenges"}

${difficulty === "easy" ? "Focus on common medical situations with clear protocols." : 
  difficulty === "medium" ? "Include complex cases with multiple considerations." : 
  "Include highly complex cases requiring advanced clinical judgment and ethical decision-making."}

Format as a healthcare scenario with:
- Patient case description
- Clinical situation
- Required decisions
- Key considerations${avoidDuplicates}
Format the response as JSON: { "title": ..., "question": ..., "hints": [...] }`,
      
      technical_mcq: `${basePrompt}
Create a ${difficulty} technical problem that requires:
- Engineering or technical analysis
- Problem-solving approach
- ${difficulty === "easy" ? "Basic technical calculations or design" : 
        difficulty === "medium" ? "Complex technical calculations and advanced design" : 
        "Advanced technical calculations, complex design, and system integration"}
- Industry-specific knowledge
- Practical application

${difficulty === "easy" ? "Focus on fundamental engineering principles." : 
  difficulty === "medium" ? "Include advanced concepts and multi-step analysis." : 
  "Include highly complex technical scenarios requiring deep expertise and innovative solutions."}

Format as a technical problem with:
- Technical scenario description
- Problem statement
- Required analysis
- Expected solution approach${avoidDuplicates}
Format the response as JSON: { "title": ..., "question": ..., "hints": [...] }`,
      
      business_scenario: `${basePrompt}
Create a ${difficulty} retail/e-commerce scenario that requires:
- Business analysis and strategy
- Customer experience optimization
- Market analysis
- ${difficulty === "easy" ? "Basic operational decisions" : 
        difficulty === "medium" ? "Complex operational and strategic decisions" : 
        "Advanced strategic decisions with market disruption and digital transformation"}
- Digital transformation

${difficulty === "easy" ? "Focus on straightforward business situations." : 
  difficulty === "medium" ? "Include complex market dynamics and competitive analysis." : 
  "Include disruptive market scenarios requiring innovative business models and strategies."}

Format as a business scenario with:
- Business situation description
- Market context
- Required analysis
- Strategic recommendations${avoidDuplicates}
Format the response as JSON: { "title": ..., "question": ..., "hints": [...] }`,
      
      creative_task: `${basePrompt}
Create a ${difficulty} creative problem that requires:
- Creative thinking and ideation
- Content creation or design
- Audience engagement strategy
- ${difficulty === "easy" ? "Basic creative concepts" : 
        difficulty === "medium" ? "Advanced creative concepts and innovation" : 
        "Revolutionary creative concepts and breakthrough innovation"}
- Media production concepts

${difficulty === "easy" ? "Focus on straightforward creative tasks." : 
  difficulty === "medium" ? "Include complex creative challenges with multiple constraints." : 
  "Include highly innovative creative challenges requiring breakthrough thinking and execution."}

Format as a creative challenge with:
- Creative brief or problem
- Target audience
- Required deliverables
- Creative approach needed${avoidDuplicates}
Format the response as JSON: { "title": ..., "question": ..., "hints": [...] }`,
      
      lesson_plan: `${basePrompt}
Create a ${difficulty} educational scenario that requires:
- Teaching methodology
- Curriculum development
- Student engagement
- ${difficulty === "easy" ? "Basic assessment strategy" : 
        difficulty === "medium" ? "Complex assessment and differentiated instruction" : 
        "Advanced assessment, personalized learning, and educational innovation"}
- Educational technology integration

${difficulty === "easy" ? "Focus on standard teaching situations." : 
  difficulty === "medium" ? "Include diverse learning needs and complex classroom dynamics." : 
  "Include highly complex educational scenarios requiring innovative teaching approaches and technology integration."}

Format as an educational scenario with:
- Teaching situation
- Learning objectives
- Student context
- Required approach${avoidDuplicates}
Format the response as JSON: { "title": ..., "question": ..., "hints": [...] }`,
      
      technical_case: `${basePrompt}
Create a ${difficulty} energy/utilities technical case that requires:
- Technical analysis of energy systems
- Environmental impact assessment
- Infrastructure planning
- ${difficulty === "easy" ? "Basic regulatory compliance" : 
        difficulty === "medium" ? "Complex regulatory and sustainability considerations" : 
        "Advanced regulatory frameworks, sustainability innovation, and energy transformation"}
- Technical problem-solving

${difficulty === "easy" ? "Focus on fundamental energy concepts." : 
  difficulty === "medium" ? "Include complex environmental and regulatory factors." : 
  "Include highly complex energy scenarios requiring innovative solutions and sustainable transformation."}

Format as a technical case with:
- Technical situation
- Energy/environmental context
- Required analysis
- Technical solutions needed${avoidDuplicates}
Format the response as JSON: { "title": ..., "question": ..., "hints": [...] }`,
      
      technical_scenario: `${basePrompt}
Create a ${difficulty} transportation/logistics scenario that requires:
- Supply chain optimization
- Route planning and logistics
- Technical problem solving
- ${difficulty === "easy" ? "Basic operational efficiency" : 
        difficulty === "medium" ? "Complex operational optimization and technology integration" : 
        "Advanced operational innovation, AI integration, and supply chain transformation"}
- Technology integration

${difficulty === "easy" ? "Focus on straightforward logistics problems." : 
  difficulty === "medium" ? "Include complex supply chain dynamics and optimization." : 
  "Include highly complex logistics scenarios requiring innovative solutions and digital transformation."}

Format as a logistics scenario with:
- Transportation/logistics situation
- Operational challenges
- Required solutions
- Technical considerations${avoidDuplicates}
Format the response as JSON: { "title": ..., "question": ..., "hints": [...] }`,
      
      practical_scenario: `${basePrompt}
Create a ${difficulty} agricultural/food production scenario that requires:
- Farming techniques and management
- Food safety and quality control
- Agricultural technology
- ${difficulty === "easy" ? "Basic sustainable practices" : 
        difficulty === "medium" ? "Advanced sustainable practices and optimization" : 
        "Revolutionary sustainable practices, precision agriculture, and food security innovation"}
- Production optimization

${difficulty === "easy" ? "Focus on fundamental agricultural practices." : 
  difficulty === "medium" ? "Include complex production systems and sustainability challenges." : 
  "Include highly complex agricultural scenarios requiring innovative solutions and sustainable transformation."}

Format as an agricultural scenario with:
- Farming/production situation
- Agricultural context
- Required solutions
- Practical considerations${avoidDuplicates}
Format the response as JSON: { "title": ..., "question": ..., "hints": [...] }`,
      
      project_scenario: `${basePrompt}
Create a ${difficulty} construction/real estate project scenario that requires:
- Project planning and management
- Building design and construction
- Safety and quality control
- ${difficulty === "easy" ? "Basic cost management" : 
        difficulty === "medium" ? "Complex cost management and regulatory compliance" : 
        "Advanced project management, sustainable construction, and smart building integration"}
- Regulatory compliance

${difficulty === "easy" ? "Focus on standard construction projects." : 
  difficulty === "medium" ? "Include complex projects with multiple stakeholders and constraints." : 
  "Include highly complex construction scenarios requiring innovative approaches and sustainable development."}

Format as a project scenario with:
- Construction/real estate situation
- Project context
- Required planning
- Management considerations${avoidDuplicates}
Format the response as JSON: { "title": ..., "question": ..., "hints": [...] }`,
      
      service_scenario: `${basePrompt}
Create a ${difficulty} hospitality/tourism service scenario that requires:
- Customer service excellence
- Service quality management
- Tourism planning and operations
- ${difficulty === "easy" ? "Basic guest experience optimization" : 
        difficulty === "medium" ? "Complex guest experience and operational efficiency" : 
        "Revolutionary guest experience, digital transformation, and sustainable tourism innovation"}
- Hospitality management

${difficulty === "easy" ? "Focus on standard hospitality situations." : 
  difficulty === "medium" ? "Include complex service scenarios with multiple guest needs." : 
  "Include highly complex hospitality scenarios requiring innovative solutions and digital transformation."}

Format as a service scenario with:
- Hospitality/tourism situation
- Service context
- Required approach
- Quality considerations${avoidDuplicates}
Format the response as JSON: { "title": ..., "question": ..., "hints": [...] }`,
      
      impact_scenario: `${basePrompt}
Create a ${difficulty} non-profit/social impact scenario that requires:
- Community development
- Social responsibility
- Impact measurement
- ${difficulty === "easy" ? "Basic resource management" : 
        difficulty === "medium" ? "Complex resource management and advocacy" : 
        "Advanced impact measurement, social innovation, and systemic change"}
- Advocacy and change

${difficulty === "easy" ? "Focus on straightforward community projects." : 
  difficulty === "medium" ? "Include complex social impact challenges with multiple stakeholders." : 
  "Include highly complex social impact scenarios requiring innovative solutions and systemic transformation."}

Format as an impact scenario with:
- Social impact situation
- Community context
- Required approach
- Impact considerations${avoidDuplicates}
Format the response as JSON: { "title": ..., "question": ..., "hints": [...] }`
    };

    return typeSpecificPrompts[round2Type] || `${basePrompt}
Create a ${difficulty} problem that requires:
- Industry-specific knowledge
- Problem-solving approach
- Practical application
- ${difficulty === "easy" ? "Basic technical or analytical thinking" : 
        difficulty === "medium" ? "Advanced technical or analytical thinking" : 
        "Highly advanced technical or analytical thinking with innovation"}
- Real-world context

${difficulty === "easy" ? "Focus on fundamental concepts and straightforward applications." : 
  difficulty === "medium" ? "Include complex scenarios with multiple considerations." : 
  "Include highly complex scenarios requiring innovative solutions and breakthrough thinking."}

Format as a professional scenario with:
- Situation description
- Problem statement
- Required analysis
- Expected approach${avoidDuplicates}
Format the response as JSON: { "title": ..., "question": ..., "hints": [...] }`;
  };

  const prompt = `
    ${getRound2Prompt(round2Type, industryName, subIndustry, difficulty)}

    Return the response in this JSON format only, no additional text:
    {
      "title": "Question Title",
      "question": "Detailed question description with HTML formatting allowed",
      "hints": ["Hint 1", "Hint 2", "Hint 3"],
      "round2Type": "${round2Type}",
      "industry": "${industryName}",
      "subIndustry": "${subIndustry}",
      "difficulty": "${difficulty}"
    }
  `;

  try {
    const result = await model.generateContent(prompt);
    const response = result.response;
    const text = response.text();
    const cleanedText = text.replace(/```(?:json)?\n?/g, "").trim();
    const questionObj = JSON.parse(cleanedText);
    return questionObj;
  } catch (error) {
    console.error("Error generating domain question:", error);
    throw new Error("Failed to generate domain question");
  }
}

export async function evaluateDomainAnswer(question, userAnswer, userIndustry) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  if (!question || !userAnswer || !userIndustry) {
    throw new Error("Missing required parameters");
  }

  const industryId = userIndustry.split('-')[0];
  const subIndustry = userIndustry.split('-').slice(1).join('-');
  
  // Import the industries data to get round2Type
  const { industries } = await import('@/data/industries.js');
  const industryData = industries.find(ind => ind.id === industryId);
  const round2Type = industryData?.round2Type || "general";

  const getEvaluationPrompt = (round2Type, question, userAnswer, subIndustry) => {
    const basePrompt = `Evaluate the following answer for a ${subIndustry} professional question.\n\nIMPORTANT: If the answer is blank, irrelevant, or nonsense, give a score of 0 and explain why. Only give high scores for truly correct, high-quality, and relevant answers. Be strict in your evaluation. Do not give partial credit for answers that do not address the question meaningfully.`;
    
    const typeSpecificPrompts = {
      coding: `${basePrompt}
Question: ${question.question}
User's Code/Answer: ${userAnswer}

Evaluate the coding solution considering:
- Code correctness and logic
- Algorithm efficiency
- Code quality and best practices
- Problem-solving approach
- Edge case handling
- Code readability and structure

Provide:
- Score (0-100)
- Detailed feedback on the solution
- Corrections if there are errors
- Improvement tips for better coding practices`,
      
      case_study: `${basePrompt}
Question: ${question.question}
User's Analysis: ${userAnswer}

Evaluate the business case analysis considering:
- Analytical thinking and reasoning
- Strategic approach
- Financial/market understanding
- Problem identification
- Solution quality
- Business acumen

Provide:
- Score (0-100)
- Detailed feedback on the analysis
- Corrections if there are misconceptions
- Improvement tips for better case analysis`,
      
      scenario_based: `${basePrompt}
Question: ${question.question}
User's Response: ${userAnswer}

Evaluate the healthcare scenario response considering:
- Medical reasoning and decision making
- Patient care approach
- Clinical knowledge application
- Ethical considerations
- Safety awareness
- Professional judgment

Provide:
- Score (0-100)
- Detailed feedback on the response
- Corrections if there are medical errors
- Improvement tips for better clinical reasoning`,
      
      technical_mcq: `${basePrompt}
Question: ${question.question}
User's Answer: ${userAnswer}

Evaluate the technical response considering:
- Technical knowledge and understanding
- Problem-solving approach
- Engineering principles
- Practical application
- Accuracy of technical concepts
- Solution methodology

Provide:
- Score (0-100)
- Detailed feedback on the technical approach
- Corrections if there are technical errors
- Improvement tips for better technical analysis`,
      
      business_scenario: `${basePrompt}
Question: ${question.question}
User's Answer: ${userAnswer}

Evaluate the business scenario response considering:
- Business understanding and strategy
- Market analysis approach
- Customer-centric thinking
- Operational considerations
- Strategic planning
- Business acumen

Provide:
- Score (0-100)
- Detailed feedback on the business approach
- Corrections if there are business misconceptions
- Improvement tips for better business analysis`,
      
      creative_task: `${basePrompt}
Question: ${question.question}
User's Answer: ${userAnswer}

Evaluate the creative response considering:
- Creative thinking and originality
- Audience understanding
- Content quality and relevance
- Innovation and uniqueness
- Strategic approach
- Creative execution

Provide:
- Score (0-100)
- Detailed feedback on the creative approach
- Suggestions for improvement
- Tips for better creative thinking`,
      
      lesson_plan: `${basePrompt}
Question: ${question.question}
User's Answer: ${userAnswer}

Evaluate the educational approach considering:
- Teaching methodology
- Learning objectives alignment
- Student engagement strategies
- Assessment approach
- Educational technology integration
- Pedagogical effectiveness

Provide:
- Score (0-100)
- Detailed feedback on the educational approach
- Corrections if there are pedagogical errors
- Improvement tips for better teaching`,
      
      technical_case: `${basePrompt}
Question: ${question.question}
User's Answer: ${userAnswer}

Evaluate the technical case analysis considering:
- Technical understanding
- Environmental awareness
- Regulatory knowledge
- Infrastructure planning
- Sustainability considerations
- Technical problem-solving

Provide:
- Score (0-100)
- Detailed feedback on the technical analysis
- Corrections if there are technical errors
- Improvement tips for better technical case analysis`,
      
      technical_scenario: `${basePrompt}
Question: ${question.question}
User's Answer: ${userAnswer}

Evaluate the logistics/transportation response considering:
- Supply chain understanding
- Operational efficiency
- Technical problem-solving
- Route optimization
- Technology integration
- Logistics management

Provide:
- Score (0-100)
- Detailed feedback on the logistics approach
- Corrections if there are operational errors
- Improvement tips for better logistics management`,
      
      practical_scenario: `${basePrompt}
Question: ${question.question}
User's Answer: ${userAnswer}

Evaluate the agricultural response considering:
- Farming knowledge and techniques
- Food safety awareness
- Sustainable practices
- Agricultural technology
- Production optimization
- Practical application

Provide:
- Score (0-100)
- Detailed feedback on the agricultural approach
- Corrections if there are farming errors
- Improvement tips for better agricultural practices`,
      
      project_scenario: `${basePrompt}
Question: ${question.question}
User's Answer: ${userAnswer}

Evaluate the construction/real estate response considering:
- Project management understanding
- Construction knowledge
- Safety awareness
- Cost management
- Regulatory compliance
- Planning and execution

Provide:
- Score (0-100)
- Detailed feedback on the project approach
- Corrections if there are project management errors
- Improvement tips for better project planning`,
      
      service_scenario: `${basePrompt}
Question: ${question.question}
User's Answer: ${userAnswer}

Evaluate the hospitality/tourism response considering:
- Customer service excellence
- Service quality understanding
- Tourism management
- Guest experience focus
- Operational efficiency
- Hospitality best practices

Provide:
- Score (0-100)
- Detailed feedback on the service approach
- Corrections if there are service errors
- Improvement tips for better hospitality management`,
      
      impact_scenario: `${basePrompt}
Question: ${question.question}
User's Answer: ${userAnswer}

Evaluate the social impact response considering:
- Community development understanding
- Social responsibility awareness
- Impact measurement approach
- Resource management
- Advocacy and change
- Social innovation

Provide:
- Score (0-100)
- Detailed feedback on the social impact approach
- Corrections if there are impact assessment errors
- Improvement tips for better social impact work`
    };

    return typeSpecificPrompts[round2Type] || `${basePrompt}
Question: ${question.question}
User's Answer: ${userAnswer}

Evaluate the response considering:
- Knowledge and understanding
- Problem-solving approach
- Professional judgment
- Practical application
- Quality of analysis
- Industry relevance

Provide:
- Score (0-100)
- Detailed feedback on the response
- Corrections if there are errors
- Improvement tips for better performance`;
  };

  const prompt = `
    ${getEvaluationPrompt(round2Type, question, userAnswer, subIndustry)}
    
    Return the response in this JSON format only, no additional text:
    {
      "score": number,
      "feedback": "Detailed feedback with HTML formatting allowed",
      "corrections": "Any corrections or errors found with HTML formatting",
      "improvementTips": ["Tip 1", "Tip 2", "Tip 3"]
    }
  `;

  try {
    const result = await model.generateContent(prompt);
    const response = result.response;
    const text = response.text();
    const cleanedText = text.replace(/```(?:json)?\n?/g, "").trim();
    const evaluation = JSON.parse(cleanedText);

    return evaluation;
  } catch (error) {
    console.error("Error evaluating domain answer:", error);
    throw new Error("Failed to evaluate answer");
  }
}
