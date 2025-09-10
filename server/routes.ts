import type { Express } from "express";
import { createServer, type Server } from "http";
import { setupAuth } from "./auth";
import { storage } from "./storage";
import { insertAssessmentSchema, insertChatSessionSchema, insertChatMessageSchema } from "@shared/schema";

function calculateRiskScore(data: { age: number; bmi: number; glucose: number; insulin: number }): number {
  let score = 0;
  
  // Age factor (0-25 points)
  if (data.age > 60) score += 25;
  else if (data.age > 45) score += 20;
  else if (data.age > 35) score += 10;
  else if (data.age > 25) score += 5;
  
  // BMI factor (0-30 points)
  if (data.bmi > 35) score += 30;
  else if (data.bmi > 30) score += 25;
  else if (data.bmi > 27) score += 20;
  else if (data.bmi > 25) score += 15;
  else if (data.bmi > 23) score += 10;
  
  // Glucose factor (0-35 points)
  if (data.glucose > 140) score += 35;
  else if (data.glucose > 125) score += 30;
  else if (data.glucose > 110) score += 20;
  else if (data.glucose > 100) score += 15;
  else if (data.glucose > 90) score += 5;
  
  // Insulin factor (0-20 points)
  if (data.insulin > 30) score += 20;
  else if (data.insulin > 25) score += 15;
  else if (data.insulin > 20) score += 10;
  else if (data.insulin > 15) score += 5;
  
  return Math.min(score, 100);
}

function getRiskLevel(score: number): string {
  if (score < 30) return 'Low';
  else if (score < 60) return 'Medium';
  else return 'High';
}

function generateRecommendations(data: { age: number; bmi: number; glucose: number; insulin: number }, score: number): string[] {
  const recommendations: string[] = [];
  
  if (data.bmi > 30) {
    recommendations.push('Focus on weight management through a balanced, calorie-controlled diet and regular physical activity.');
  } else if (data.bmi > 25) {
    recommendations.push('Maintain a healthy weight through balanced nutrition and regular exercise.');
  } else {
    recommendations.push('Continue maintaining your healthy weight with balanced nutrition.');
  }
  
  if (data.glucose > 125) {
    recommendations.push('Monitor blood glucose levels regularly and limit refined sugar and carbohydrate intake.');
  } else if (data.glucose > 100) {
    recommendations.push('Be mindful of blood sugar levels and consider reducing processed foods and sugary drinks.');
  } else {
    recommendations.push('Your glucose levels are healthy - continue with your current dietary habits.');
  }
  
  if (data.insulin > 25) {
    recommendations.push('Consider consulting with a healthcare provider about insulin sensitivity and metabolic health.');
  } else if (data.insulin > 15) {
    recommendations.push('Focus on foods with low glycemic index to help maintain healthy insulin levels.');
  }
  
  // Age-based recommendations
  if (data.age > 45) {
    recommendations.push('Regular health screenings are important - schedule annual check-ups with your healthcare provider.');
  }
  
  // General recommendations based on risk level
  if (score > 60) {
    recommendations.push('Your risk is elevated - strongly consider consulting with a healthcare provider for personalized advice.');
    recommendations.push('Focus on comprehensive lifestyle changes including diet, exercise, stress management, and adequate sleep.');
  } else if (score > 30) {
    recommendations.push('Consider implementing preventive measures now to reduce your future diabetes risk.');
  }
  
  // Universal healthy lifestyle recommendations
  recommendations.push('Engage in at least 150 minutes of moderate-intensity aerobic activity per week.');
  recommendations.push('Include strength training exercises at least twice per week.');
  recommendations.push('Eat a diet rich in whole grains, vegetables, lean proteins, and healthy fats.');
  recommendations.push('Stay hydrated and limit alcohol consumption.');
  recommendations.push('Manage stress through relaxation techniques, adequate sleep, and social support.');
  
  return recommendations;
}

function generateChatResponse(message: string): string {
  const msg = message.toLowerCase();
  
  // Symptoms and signs
  if (msg.includes('symptom') || msg.includes('signs') || msg.includes('warning')) {
    return 'Common diabetes symptoms include frequent urination (especially at night), increased thirst, unexplained weight loss, extreme fatigue, blurred vision, slow-healing cuts or wounds, frequent infections, and tingling in hands or feet. Type 1 symptoms often develop quickly, while Type 2 symptoms may develop gradually. If you experience multiple symptoms, consult a healthcare provider promptly.';
  }
  
  // Diet and nutrition
  if (msg.includes('diet') || msg.includes('food') || msg.includes('eat') || msg.includes('nutrition')) {
    return 'A diabetes-friendly diet should focus on: complex carbohydrates (whole grains, legumes), lean proteins (fish, poultry, tofu), healthy fats (nuts, olive oil, avocado), and plenty of non-starchy vegetables. Limit refined sugars, processed foods, sugary beverages, and white bread/rice. Consider the plate method: 1/2 plate vegetables, 1/4 lean protein, 1/4 complex carbs. Regular meal timing also helps maintain stable blood sugar.';
  }
  
  // Exercise and physical activity
  if (msg.includes('exercise') || msg.includes('physical activity') || msg.includes('workout') || msg.includes('fitness')) {
    return 'Regular exercise is crucial for diabetes prevention and management. Aim for 150 minutes of moderate aerobic activity weekly (like brisk walking, swimming, cycling) plus 2+ strength training sessions. Exercise improves insulin sensitivity, helps control weight, and lowers blood glucose. Start gradually if you\'re new to exercise, and always consult your doctor before beginning a new fitness program.';
  }
  
  // Risk factors
  if (msg.includes('risk factor') || msg.includes('causes') || msg.includes('who gets diabetes')) {
    return 'Diabetes risk factors include: family history, age 45+, obesity/overweight, physical inactivity, high blood pressure, abnormal cholesterol, previous gestational diabetes, PCOS, prediabetes, and certain ethnicities (African American, Hispanic, Native American, Asian American). While you can\'t change genetics or age, lifestyle factors like weight, diet, and exercise are modifiable.';
  }
  
  // Prevention
  if (msg.includes('prevention') || msg.includes('prevent') || msg.includes('avoid')) {
    return 'Type 2 diabetes is largely preventable through: maintaining healthy weight, regular physical activity, balanced diet with limited processed foods, not smoking, moderate alcohol consumption, stress management, adequate sleep (7-9 hours), and regular health screenings. The Diabetes Prevention Program showed that lifestyle changes can reduce diabetes risk by 58%.';
  }
  
  // Blood sugar/glucose
  if (msg.includes('blood sugar') || msg.includes('glucose') || msg.includes('a1c')) {
    return 'Normal blood glucose levels: Fasting 70-100 mg/dL, 2 hours after eating <140 mg/dL. Prediabetes: Fasting 100-125 mg/dL, 2-hour 140-199 mg/dL. Diabetes: Fasting ≥126 mg/dL or 2-hour ≥200 mg/dL. A1C normal <5.7%, prediabetes 5.7-6.4%, diabetes ≥6.5%. Regular monitoring helps track progress and catch problems early.';
  }
  
  // Types of diabetes
  if (msg.includes('type 1') || msg.includes('type 2') || msg.includes('difference')) {
    return 'Type 1 diabetes is autoimmune - the body attacks insulin-producing cells. It usually starts in childhood/young adults and always requires insulin. Type 2 diabetes involves insulin resistance and is more common (90-95% of cases). It often develops in adults, is linked to lifestyle factors, and can sometimes be managed with diet/exercise alone. Gestational diabetes occurs during pregnancy.';
  }
  
  // Complications
  if (msg.includes('complication') || msg.includes('damage') || msg.includes('problems')) {
    return 'Diabetes complications can include cardiovascular disease, stroke, kidney disease (nephropathy), eye problems (retinopathy), nerve damage (neuropathy), foot problems, skin conditions, and increased infection risk. However, good blood sugar control (A1C <7% for most adults), blood pressure management, cholesterol control, and regular medical care can significantly prevent or delay these complications.';
  }
  
  // Medication
  if (msg.includes('medication') || msg.includes('insulin') || msg.includes('treatment')) {
    return 'Diabetes medications include: Metformin (first-line for Type 2), insulin (essential for Type 1, sometimes needed for Type 2), SGLT2 inhibitors, GLP-1 agonists, and others. Treatment is individualized based on type of diabetes, blood sugar control, other health conditions, and lifestyle factors. Always work with your healthcare provider to determine the best treatment plan for you.';
  }
  
  // Monitoring
  if (msg.includes('monitor') || msg.includes('test') || msg.includes('check')) {
    return 'Blood sugar monitoring varies by treatment type. Those on insulin may check 4+ times daily, while others might check less frequently. Continuous glucose monitors (CGMs) provide real-time data. Regular A1C tests (every 3-6 months) show average blood sugar over 2-3 months. Also monitor blood pressure, cholesterol, kidney function, eye health, and foot health regularly.';
  }
  
  // Pregnancy
  if (msg.includes('pregnancy') || msg.includes('gestational')) {
    return 'Gestational diabetes develops during pregnancy and usually resolves after delivery, but increases future Type 2 diabetes risk. Pre-existing diabetes requires careful management during pregnancy with tight blood sugar control. If planning pregnancy with diabetes, optimize control beforehand and work closely with healthcare providers throughout pregnancy.';
  }
  
  // Weight management
  if (msg.includes('weight') || msg.includes('obesity') || msg.includes('bmi')) {
    return 'Weight management is crucial for diabetes prevention and control. Even modest weight loss (5-10% of body weight) can significantly improve blood sugar, blood pressure, and cholesterol. Focus on sustainable changes: balanced nutrition, portion control, regular physical activity, and behavioral strategies rather than quick fixes or extreme diets.';
  }
  
  // Stress management
  if (msg.includes('stress') || msg.includes('mental health') || msg.includes('depression')) {
    return 'Stress can raise blood sugar levels and make diabetes management harder. Effective stress management includes regular exercise, adequate sleep, relaxation techniques (meditation, deep breathing), social support, and professional counseling when needed. Depression is more common in people with diabetes, so mental health care is an important part of overall diabetes management.';
  }
  
  // Default comprehensive response
  return 'I\'m here to help with any diabetes-related questions! I can provide information about symptoms, prevention strategies, diet and nutrition, exercise recommendations, risk factors, blood sugar management, types of diabetes, complications, and general health advice. Please feel free to ask about any specific aspect of diabetes that interests or concerns you.';
}

export async function registerRoutes(app: Express): Promise<Server> {
  setupAuth(app);

  // Health assessment endpoints
  app.post("/api/assessments", async (req, res, next) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: "Authentication required" });
      }

      const validatedData = insertAssessmentSchema.parse(req.body);
      const assessmentData = {
        age: validatedData.age,
        bmi: parseFloat(validatedData.bmi.toString()),
        glucose: validatedData.glucose,
        insulin: parseFloat(validatedData.insulin.toString())
      };
      const riskScore = calculateRiskScore(assessmentData);
      const riskLevel = getRiskLevel(riskScore);
      const recommendations = generateRecommendations(assessmentData, riskScore);

      const assessment = await storage.createAssessment({
        ...validatedData,
        userId: req.user!.id,
        riskScore,
        riskLevel,
        recommendations,
      });

      res.status(201).json(assessment);
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/assessments", async (req, res, next) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: "Authentication required" });
      }

      const assessments = await storage.getUserAssessments(req.user!.id);
      res.json(assessments);
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/assessments/latest", async (req, res, next) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: "Authentication required" });
      }

      const latest = await storage.getLatestAssessment(req.user!.id);
      if (!latest) {
        return res.status(404).json({ message: "No assessments found" });
      }

      res.json(latest);
    } catch (error) {
      next(error);
    }
  });

  // Chat endpoints
  app.post("/api/chat/sessions", async (req, res, next) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: "Authentication required" });
      }

      const validatedData = insertChatSessionSchema.parse(req.body);
      const session = await storage.createChatSession({
        ...validatedData,
        userId: req.user!.id,
      });

      res.status(201).json(session);
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/chat/sessions", async (req, res, next) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: "Authentication required" });
      }

      const sessions = await storage.getUserChatSessions(req.user!.id);
      res.json(sessions);
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/chat/sessions/:sessionId/messages", async (req, res, next) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: "Authentication required" });
      }

      const { sessionId } = req.params;
      const session = await storage.getChatSession(sessionId);
      
      if (!session || session.userId !== req.user!.id) {
        return res.status(404).json({ message: "Chat session not found" });
      }

      const validatedData = insertChatMessageSchema.parse(req.body);
      
      // Store user message
      const userMessage = await storage.createChatMessage({
        ...validatedData,
        sessionId,
      });

      // Generate AI response
      const aiResponse = generateChatResponse(validatedData.message);
      const aiMessage = await storage.createChatMessage({
        sessionId,
        sender: 'ai',
        message: aiResponse,
      });

      res.status(201).json({ userMessage, aiMessage });
    } catch (error) {
      next(error);
    }
  });

  app.get("/api/chat/sessions/:sessionId/messages", async (req, res, next) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ message: "Authentication required" });
      }

      const { sessionId } = req.params;
      const session = await storage.getChatSession(sessionId);
      
      if (!session || session.userId !== req.user!.id) {
        return res.status(404).json({ message: "Chat session not found" });
      }

      const messages = await storage.getSessionMessages(sessionId);
      res.json(messages);
    } catch (error) {
      next(error);
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
