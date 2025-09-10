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
  const msg = message.toLowerCase().trim();
  console.log('Processing chat message:', msg);
  
  // Helper function to check multiple patterns
  const matchesAny = (patterns: string[]) => patterns.some(pattern => msg.includes(pattern));
  
  // Greetings and basic interactions
  if (matchesAny(['hello', 'hi', 'hey', 'good morning', 'good afternoon', 'good evening'])) {
    return '👋 Hello! I\'m your diabetes health assistant. I can help you with questions about diabetes prevention, diet, exercise, symptoms, blood sugar management, and healthy lifestyle tips. What would you like to know about today?';
  }
  
  if (matchesAny(['thank you', 'thanks', 'thx'])) {
    return '😊 You\'re welcome! I\'m always here to help with your diabetes and health questions. Feel free to ask me anything else!';
  }
  
  if (matchesAny(['how are you', 'how do you do'])) {
    return '🤖 I\'m doing great and ready to help you with any diabetes-related questions! What health topic can I assist you with today?';
  }
  
  // SPECIFIC FOOD QUESTIONS (more patterns)
  if (matchesAny(['what can i eat', 'what should i eat', 'what foods can i eat', 'foods to eat', 'good foods', 'safe foods', 'recommended foods', 'best foods for diabetes'])) {
    return '🥗 **Best foods for diabetes:** Non-starchy vegetables (spinach, broccoli, peppers), lean proteins (fish, chicken, beans, tofu), whole grains (quinoa, brown rice, oats), healthy fats (avocado, nuts, olive oil), fresh fruits (berries, apples, citrus), and low-fat dairy. **Plate method:** Fill 1/2 with vegetables, 1/4 lean protein, 1/4 complex carbs.';
  }
  
  if (matchesAny(['avoid', 'bad food', 'foods to avoid', 'not eat', 'harmful food', 'dangerous food', 'foods that spike blood sugar'])) {
    return '🚫 **Foods to limit/avoid:** Sugary drinks (soda, fruit juice), refined carbs (white bread, pastries, cookies), fried foods, processed meats (bacon, sausage), high-fat dairy, sweets and candy, canned foods with added sugar, and fast food. These cause blood sugar spikes and weight gain.';
  }
  
  // CARBOHYDRATE QUESTIONS
  if (matchesAny(['carb', 'carbohydrate', 'carbs', 'starch', 'bread', 'rice', 'pasta', 'potato'])) {
    return '🌾 **Carb choices:** ✅ GOOD: Whole grains (brown rice, quinoa, oats), legumes (beans, lentils), vegetables with fiber. ❌ LIMIT: White bread, white rice, pasta, sugary cereals, processed snacks. **Carb counting:** Aim for 45-60g per meal (women), 60-75g (men). Spread throughout the day for better control.';
  }
  
  // FRUIT QUESTIONS
  if (matchesAny(['fruit', 'fruits', 'sugar in fruit', 'apple', 'banana', 'berries', 'orange'])) {
    return '🍎 **Fruits and diabetes:** Fruits are healthy in moderation! **Best choices:** Berries, apples, citrus fruits, cherries. **Moderate portions:** Bananas, grapes, mangoes. **Avoid:** Fruit juices and dried fruits (concentrated sugars). Aim for 2-3 servings daily. Fiber in whole fruits helps slow sugar absorption.';
  }
  
  // MEAL PLANNING
  if (matchesAny(['meal plan', 'meal timing', 'when to eat', 'eating schedule', 'breakfast', 'lunch', 'dinner'])) {
    return '🕘 **Meal timing tips:** Eat every 3-4 hours for stable blood sugar, never skip breakfast, keep portions consistent, last meal 2-3 hours before bed. **Ideal meals:** Breakfast with protein + fiber, balanced lunch and dinner, healthy snacks if needed. Regular timing helps insulin processing.';
  }
  
  // SNACK QUESTIONS
  if (matchesAny(['snack', 'snacks', 'between meals', 'healthy snacks', 'what to snack on'])) {
    return '🥜 **Smart snacks:** Mixed nuts (small handful), apple with peanut butter, vegetables with hummus, low-fat cheese with whole grain crackers, Greek yogurt with berries, hard-boiled egg, baby carrots. Keep under 15-20g carbs and include protein/healthy fat to prevent spikes.';
  }
  
  // SYMPTOMS AND SIGNS
  if (matchesAny(['symptom', 'symptoms', 'signs', 'warning signs', 'how do i know', 'do i have diabetes'])) {
    return '⚠️ **Common diabetes symptoms:** Frequent urination (especially at night), increased thirst, unexplained weight loss, extreme fatigue, blurred vision, slow-healing cuts, frequent infections, tingling in hands/feet. **Type 1:** Symptoms develop quickly. **Type 2:** Gradual development. If you have multiple symptoms, see a healthcare provider promptly!';
  }
  
  // EXERCISE QUESTIONS
  if (matchesAny(['exercise', 'workout', 'physical activity', 'fitness', 'gym', 'walking', 'running', 'swimming'])) {
    return '🏃‍♀️ **Exercise for diabetes:** Aim for 150 minutes moderate aerobic activity weekly (brisk walking, swimming, cycling) + 2+ strength training sessions. **Benefits:** Improves insulin sensitivity, helps control weight, lowers blood glucose. **Tips:** Start gradually, monitor blood sugar before/after exercise, consult your doctor first.';
  }
  
  // BLOOD SUGAR QUESTIONS
  if (matchesAny(['blood sugar', 'glucose', 'a1c', 'blood glucose', 'sugar level', 'normal range'])) {
    return '📊 **Blood glucose targets:** Fasting 70-100 mg/dL, 2 hours after eating <140 mg/dL. **Prediabetes:** Fasting 100-125, 2-hour 140-199. **Diabetes:** Fasting ≥126 or 2-hour ≥200. **A1C targets:** Normal <5.7%, prediabetes 5.7-6.4%, diabetes ≥6.5%. Regular monitoring catches problems early!';
  }
  
  // DIABETES TYPES
  if (matchesAny(['type 1', 'type 2', 'difference', 'types of diabetes', 'gestational'])) {
    return '🔬 **Diabetes types:** **Type 1:** Autoimmune condition, body attacks insulin cells, usually starts young, always needs insulin. **Type 2:** Insulin resistance, 90-95% of cases, often adults, linked to lifestyle, sometimes managed with diet/exercise. **Gestational:** During pregnancy only.';
  }
  
  // RISK FACTORS
  if (matchesAny(['risk factor', 'risk factors', 'causes', 'who gets diabetes', 'family history', 'genetics'])) {
    return '⚡ **Diabetes risk factors:** Family history, age 45+, obesity/overweight, physical inactivity, high blood pressure, abnormal cholesterol, previous gestational diabetes, PCOS, prediabetes, certain ethnicities. **Good news:** Lifestyle factors like weight, diet, and exercise are completely modifiable!';
  }
  
  // PREVENTION
  if (matchesAny(['prevention', 'prevent', 'avoid diabetes', 'how to prevent', 'stop diabetes'])) {
    return '🛡️ **Type 2 diabetes prevention:** Maintain healthy weight, stay physically active, eat balanced diet with limited processed foods, don\'t smoke, moderate alcohol, manage stress, get adequate sleep (7-9 hours), regular health screenings. **Great news:** Lifestyle changes reduce risk by 58%!';
  }
  
  // WEIGHT MANAGEMENT
  if (matchesAny(['weight', 'obesity', 'bmi', 'lose weight', 'weight loss', 'overweight'])) {
    return '⚖️ **Weight management:** Even modest weight loss (5-10% of body weight) significantly improves blood sugar, blood pressure, and cholesterol. Focus on sustainable changes: balanced nutrition, portion control, regular physical activity, behavioral strategies. Avoid quick fixes or extreme diets.';
  }
  
  // STRESS AND MENTAL HEALTH
  if (matchesAny(['stress', 'mental health', 'depression', 'anxiety', 'emotional', 'mood'])) {
    return '🧘 **Stress and diabetes:** Stress raises blood sugar! **Management:** Regular exercise, adequate sleep, relaxation techniques (meditation, deep breathing), social support, professional counseling when needed. Depression is more common with diabetes, so mental health care is crucial.';
  }
  
  // WATER AND HYDRATION
  if (matchesAny(['water', 'drink', 'drinks', 'hydration', 'beverages', 'what to drink'])) {
    return '💧 **Stay hydrated:** Water is best - aim for 8-10 glasses daily. **Good options:** Unsweetened tea, sparkling water, low-fat milk. **AVOID:** Regular soda, fruit juices, sports drinks, energy drinks, sweet tea. These cause dangerous blood sugar spikes! Try water with lemon, cucumber, or mint.';
  }
  
  // SLEEP
  if (matchesAny(['sleep', 'tired', 'fatigue', 'sleepy', 'insomnia', 'sleep quality'])) {
    return '😴 **Sleep and diabetes:** Poor sleep raises blood sugar and increases insulin resistance. **Tips:** 7-9 hours nightly, consistent bedtime, cool dark room, no screens 1 hour before bed, avoid large meals before sleep. Sleep apnea is common with diabetes - see a doctor if you snore.';
  }
  
  // MEDICATION AND TREATMENT
  if (matchesAny(['medication', 'medicine', 'insulin', 'treatment', 'metformin', 'pills', 'drugs'])) {
    return '💊 **Diabetes medications:** Metformin (first-line for Type 2), insulin (essential for Type 1, sometimes Type 2), SGLT2 inhibitors, GLP-1 agonists, and others. Treatment is personalized based on diabetes type, blood sugar control, other conditions, and lifestyle. Always work with your healthcare provider!';
  }
  
  // MONITORING
  if (matchesAny(['monitor', 'monitoring', 'test', 'testing', 'check', 'meter', 'cgm'])) {
    return '📱 **Blood sugar monitoring:** Varies by treatment - insulin users may check 4+ times daily. Continuous glucose monitors (CGMs) provide real-time data. A1C tests every 3-6 months show 2-3 month averages. Also monitor blood pressure, cholesterol, kidney function, eye health, and foot health regularly.';
  }
  
  // COMPLICATIONS
  if (matchesAny(['complication', 'complications', 'damage', 'problems', 'heart', 'kidney', 'eyes', 'feet'])) {
    return '⚕️ **Diabetes complications:** Cardiovascular disease, stroke, kidney disease, eye problems, nerve damage, foot problems, skin conditions, increased infections. **GOOD NEWS:** Proper blood sugar control (A1C <7%), blood pressure management, cholesterol control, and regular medical care can significantly prevent or delay these!';
  }
  
  // PREGNANCY
  if (matchesAny(['pregnancy', 'pregnant', 'gestational diabetes', 'baby', 'birth'])) {
    return '🤱 **Pregnancy and diabetes:** Gestational diabetes develops during pregnancy, usually resolves after delivery but increases future Type 2 risk. Pre-existing diabetes needs careful management with tight blood sugar control. If planning pregnancy, optimize control beforehand and work closely with healthcare providers.';
  }
  
  // LIFESTYLE GENERAL
  if (matchesAny(['lifestyle', 'habits', 'daily routine', 'healthy living', 'tips'])) {
    return '💡 **Healthy lifestyle for diabetes:** Get 7-9 hours sleep, don\'t smoke, limit alcohol (max 1 drink/day for women, 2 for men), stay hydrated, manage stress through meditation/hobbies, keep regular meal and medication schedules, stay active daily, get regular check-ups. Small consistent changes make big differences!';
  }
  
  // GENERAL DIET/FOOD (broader pattern)
  if (matchesAny(['diet', 'food', 'eat', 'eating', 'nutrition', 'meal', 'hungry'])) {
    return '🍽️ **Diabetes-friendly eating:** Focus on complex carbs (whole grains, legumes), lean proteins (fish, poultry, tofu), healthy fats (nuts, olive oil, avocado), and lots of non-starchy vegetables. **Plate method:** 1/2 vegetables, 1/4 lean protein, 1/4 complex carbs. Limit refined sugars, processed foods, and sugary drinks. Regular meal timing helps maintain stable blood sugar.';
  }
  
  // Emergency/urgent questions
  if (matchesAny(['emergency', 'urgent', 'high blood sugar', 'low blood sugar', 'sick', 'ketones', 'dka'])) {
    return '🚨 **IMPORTANT:** For medical emergencies, call 911 or contact your healthcare provider immediately! **High blood sugar signs:** Extreme thirst, frequent urination, fatigue, fruity breath. **Low blood sugar signs:** Shaking, sweating, confusion, fast heartbeat. Always have a diabetes emergency plan and glucose tablets/snacks available.';
  }
  
  // If no pattern matches, provide an intelligent default
  console.log('No specific pattern matched for:', msg);
  return '🏥 I\'m your diabetes health assistant! I can help with: 🍎 **Diet & nutrition** (what to eat/avoid), 🏃 **Exercise** recommendations, 💊 **Medications** & treatments, 📊 **Blood sugar** management, ⚕️ **Symptoms** & complications, 🛡️ **Prevention** strategies, and 💡 **Lifestyle** tips. \n\nCould you be more specific about what you\'d like to know? For example: "What foods should I avoid?" or "How much exercise do I need?"';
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
