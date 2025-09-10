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
  
  // Specific food questions
  if (msg.includes('what can i eat') || msg.includes('what should i eat') || msg.includes('foods to eat')) {
    return 'For diabetes-friendly eating, focus on: 🥗 Non-starchy vegetables (spinach, broccoli, peppers, cucumber), 🐟 Lean proteins (fish, chicken, beans, tofu), 🌾 Whole grains (quinoa, brown rice, oats), 🥑 Healthy fats (avocado, nuts, olive oil), 🍎 Fresh fruits (berries, apples, citrus), and 🥛 Low-fat dairy. Aim to fill half your plate with vegetables, one quarter with lean protein, and one quarter with whole grains.';
  }
  
  if (msg.includes('avoid') || msg.includes('bad food') || msg.includes('foods to avoid')) {
    return 'Foods to limit or avoid: 🚫 Sugary drinks (soda, fruit juice, sweet tea), 🍰 Refined carbs (white bread, pastries, cookies), 🍟 Fried foods, 🥓 Processed meats (bacon, sausage), 🧀 High-fat dairy products, 🍬 Sweets and candy, 🥫 Canned foods with added sugar, and 🍕 Fast food. These can cause blood sugar spikes and contribute to weight gain.';
  }
  
  if (msg.includes('carb') || msg.includes('carbohydrate')) {
    return 'Choose complex carbohydrates over simple ones: ✅ GOOD: Whole grains (brown rice, quinoa, oats), legumes (beans, lentils), vegetables, and fruits with fiber. ❌ LIMIT: White bread, white rice, pasta, sugary cereals, and processed snacks. Count carbs per meal: aim for 45-60g per meal for women, 60-75g for men. Spread carbs throughout the day for better blood sugar control.';
  }
  
  if (msg.includes('fruit') || msg.includes('sugar in fruit')) {
    return 'Fruits are healthy for diabetics when eaten in moderation! 🍓 Best choices: Berries (blueberries, strawberries), 🍎 apples, 🍊 citrus fruits, 🍑 cherries. 🥭 Moderate: Bananas, grapes, mangoes (smaller portions). The fiber in whole fruits helps slow sugar absorption. Aim for 2-3 servings daily. Avoid fruit juices and dried fruits which are high in concentrated sugars.';
  }
  
  if (msg.includes('meal plan') || msg.includes('meal timing') || msg.includes('when to eat')) {
    return 'Meal timing tips: 🕘 Eat every 3-4 hours to maintain stable blood sugar, 🥞 Don\'t skip breakfast, 🍽️ Keep portions consistent, 🌙 Have your last meal 2-3 hours before bed. Consider: Breakfast with protein and fiber, balanced lunch and dinner, and healthy snacks if needed. Regular timing helps your body process insulin more effectively.';
  }
  
  // Lifestyle and habits
  if (msg.includes('lifestyle') || msg.includes('habits') || msg.includes('daily routine')) {
    return 'Healthy lifestyle habits for diabetes: 💤 Get 7-9 hours of sleep nightly, 🚭 Don\'t smoke, 🍷 Limit alcohol (max 1 drink/day for women, 2 for men), 💧 Stay hydrated with water, 🧘 Manage stress through meditation or hobbies, 📅 Keep regular meal and medication schedules, 🏃 Stay active daily, and 🩺 Regular health check-ups. Small consistent changes make big differences!';
  }
  
  if (msg.includes('snack') || msg.includes('between meals')) {
    return 'Smart snack ideas: 🥜 Mixed nuts (small handful), 🍎 Apple with peanut butter, 🥒 Vegetables with hummus, 🧀 Low-fat cheese with whole grain crackers, 🥤 Greek yogurt with berries, 🥚 Hard-boiled egg, or 🥕 Baby carrots. Keep snacks under 15-20g carbs and include protein or healthy fat to prevent blood sugar spikes.';
  }
  
  // Enhanced original responses
  if (msg.includes('symptom') || msg.includes('signs') || msg.includes('warning')) {
    return '⚠️ Common diabetes symptoms include: Frequent urination (especially at night), increased thirst, unexplained weight loss, extreme fatigue, blurred vision, slow-healing cuts, frequent infections, and tingling in hands/feet. Type 1 symptoms develop quickly, Type 2 symptoms develop gradually. If you experience multiple symptoms, consult a healthcare provider promptly. Early detection is key!';
  }
  
  if (msg.includes('diet') || msg.includes('food') || msg.includes('eat') || msg.includes('nutrition')) {
    return '🍽️ Diabetes-friendly eating: Focus on complex carbs (whole grains, legumes), lean proteins (fish, poultry, tofu), healthy fats (nuts, olive oil, avocado), and lots of non-starchy vegetables. Use the plate method: 1/2 plate vegetables, 1/4 lean protein, 1/4 complex carbs. Limit refined sugars, processed foods, and sugary drinks. Regular meal timing helps maintain stable blood sugar levels.';
  }
  
  if (msg.includes('exercise') || msg.includes('physical activity') || msg.includes('workout') || msg.includes('fitness')) {
    return '🏃‍♀️ Exercise is crucial for diabetes management! Aim for: 150 minutes moderate aerobic activity weekly (brisk walking, swimming, cycling) + 2+ strength training sessions. Exercise improves insulin sensitivity, helps control weight, and lowers blood glucose. Start gradually, monitor blood sugar before/after exercise, and consult your doctor before beginning new programs.';
  }
  
  if (msg.includes('risk factor') || msg.includes('causes') || msg.includes('who gets diabetes')) {
    return '⚡ Diabetes risk factors: Family history, age 45+, obesity/overweight, physical inactivity, high blood pressure, abnormal cholesterol, previous gestational diabetes, PCOS, prediabetes, and certain ethnicities. While genetics and age can\'t be changed, lifestyle factors like weight, diet, and exercise are completely modifiable!';
  }
  
  if (msg.includes('prevention') || msg.includes('prevent') || msg.includes('avoid diabetes')) {
    return '🛡️ Type 2 diabetes prevention: Maintain healthy weight, stay physically active, eat balanced diet with limited processed foods, don\'t smoke, moderate alcohol consumption, manage stress, get adequate sleep (7-9 hours), and have regular health screenings. The Diabetes Prevention Program showed lifestyle changes can reduce diabetes risk by 58%!';
  }
  
  if (msg.includes('blood sugar') || msg.includes('glucose') || msg.includes('a1c')) {
    return '📊 Blood glucose targets: Fasting 70-100 mg/dL, 2 hours after eating <140 mg/dL. Prediabetes: Fasting 100-125 mg/dL, 2-hour 140-199 mg/dL. Diabetes: Fasting ≥126 mg/dL or 2-hour ≥200 mg/dL. A1C targets: Normal <5.7%, prediabetes 5.7-6.4%, diabetes ≥6.5%. Regular monitoring helps track progress and catch problems early.';
  }
  
  if (msg.includes('type 1') || msg.includes('type 2') || msg.includes('difference') || msg.includes('types')) {
    return '🔬 Diabetes types: Type 1 is autoimmune - body attacks insulin-producing cells. Usually starts young, always requires insulin. Type 2 involves insulin resistance, affects 90-95% of cases, often develops in adults, linked to lifestyle factors, sometimes managed with diet/exercise alone. Gestational diabetes occurs during pregnancy.';
  }
  
  if (msg.includes('complication') || msg.includes('damage') || msg.includes('problems')) {
    return '⚕️ Diabetes complications: Cardiovascular disease, stroke, kidney disease, eye problems, nerve damage, foot problems, skin conditions, increased infections. GOOD NEWS: Proper blood sugar control (A1C <7%), blood pressure management, cholesterol control, and regular medical care can significantly prevent or delay these complications!';
  }
  
  if (msg.includes('medication') || msg.includes('insulin') || msg.includes('treatment')) {
    return '💊 Diabetes medications: Metformin (first-line for Type 2), insulin (essential for Type 1, sometimes Type 2), SGLT2 inhibitors, GLP-1 agonists, and others. Treatment is personalized based on diabetes type, blood sugar control, other health conditions, and lifestyle. Always work with your healthcare provider for the best treatment plan.';
  }
  
  if (msg.includes('monitor') || msg.includes('test') || msg.includes('check')) {
    return '📱 Monitoring guidelines: Blood sugar checking varies by treatment - insulin users may check 4+ times daily. Continuous glucose monitors provide real-time data. A1C tests every 3-6 months show average blood sugar over 2-3 months. Also monitor blood pressure, cholesterol, kidney function, eye health, and foot health regularly.';
  }
  
  if (msg.includes('pregnancy') || msg.includes('gestational')) {
    return '🤱 Pregnancy and diabetes: Gestational diabetes develops during pregnancy, usually resolves after delivery but increases future Type 2 risk. Pre-existing diabetes needs careful management with tight blood sugar control. If planning pregnancy with diabetes, optimize control beforehand and work closely with healthcare providers.';
  }
  
  if (msg.includes('weight') || msg.includes('obesity') || msg.includes('bmi')) {
    return '⚖️ Weight management is crucial! Even modest weight loss (5-10% of body weight) significantly improves blood sugar, blood pressure, and cholesterol. Focus on sustainable changes: balanced nutrition, portion control, regular physical activity, and behavioral strategies rather than quick fixes or extreme diets.';
  }
  
  if (msg.includes('stress') || msg.includes('mental health') || msg.includes('depression')) {
    return '🧘 Stress affects blood sugar! Effective stress management: regular exercise, adequate sleep, relaxation techniques (meditation, deep breathing), social support, professional counseling when needed. Depression is more common with diabetes, so mental health care is an important part of overall diabetes management.';
  }
  
  // Water and hydration
  if (msg.includes('water') || msg.includes('drink') || msg.includes('hydration')) {
    return '💧 Stay hydrated! Water is the best choice - aim for 8-10 glasses daily. Other good options: unsweetened tea, sparkling water, low-fat milk. AVOID: Regular soda, fruit juices, sports drinks, energy drinks, and sweet tea. These can cause dangerous blood sugar spikes. If you want flavor, try water with lemon, cucumber, or mint!';
  }
  
  // Sleep and diabetes
  if (msg.includes('sleep') || msg.includes('tired') || msg.includes('fatigue')) {
    return '😴 Quality sleep is essential! Poor sleep can raise blood sugar and increase insulin resistance. Tips: 7-9 hours nightly, consistent bedtime, cool dark room, no screens 1 hour before bed, avoid large meals close to bedtime. Sleep apnea is common with diabetes - talk to your doctor if you snore or feel tired despite adequate sleep.';
  }
  
  // Default comprehensive response
  return '🏥 I\'m your diabetes health assistant! I can help with: 🍎 Diet and nutrition advice, 🏃 Exercise recommendations, 💊 Medication information, 📊 Blood sugar management, ⚕️ Symptoms and complications, 🛡️ Prevention strategies, and 💡 Lifestyle tips. Ask me anything about diabetes - I\'m here to help you manage your health! What specific topic interests you?';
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
