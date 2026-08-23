// ================================================================
// FitUs Agent Coordinator
// Reads SKILL.md rules and routes messages to the correct Gemini Agent
// ================================================================

import fs from 'fs';
import path from 'path';
import { ai } from '../ai/geminiClient';
// import { UserProfile } from '../types/userContext'; // Assuming this exists

export type AgentState = 'ONBOARDING' | 'ACTIVE' | 'REPLAN_REQUIRED';

/**
 * Helper to dynamically load the skill instructions for an agent
 */
function loadAgentSkill(agentName: string): string {
  try {
    const skillPath = path.join(process.cwd(), '.agents', 'skills', `${agentName}-agent`, 'SKILL.md');
    return fs.readFileSync(skillPath, 'utf8');
  } catch (error) {
    console.error(`Failed to load skill for ${agentName}:`, error);
    return `You are the ${agentName} agent for FitUs.`;
  }
}

/**
 * Main router that receives a WhatsApp message and coordinates the response
 */
export async function coordinateAgentResponse(
  userMessage: string, 
  userProfile: any, // Supabase profile row
  currentState: AgentState
): Promise<string> {
  
  let targetAgent = '';
  let additionalContext = '';

  if (currentState === 'ONBOARDING') {
    targetAgent = 'onboarding';
    additionalContext = `User Profile Data gathered so far: ${JSON.stringify(userProfile, null, 2)}`;
  } else if (currentState === 'ACTIVE') {
    // If active, it could be a logging message (Diet) or workout question (Fitness) or general (Coach).
    // For this rigorous pipeline, we default to the Coach agent which can dispatch to others, 
    // or we can route explicitly based on message intent. For now, we will use a unified Coach/Diet context.
    targetAgent = 'diet'; 
    additionalContext = `Current Target Calories: ${userProfile.calories_target}. Cravings: ${userProfile.cravings}`;
  } else if (currentState === 'REPLAN_REQUIRED') {
    targetAgent = 'goal-engine';
    additionalContext = `User missed targets. Need to run triggerReplan().`;
  }

  const systemInstruction = loadAgentSkill(targetAgent);
  
  const fullPrompt = `
User Message: "${userMessage}"
---
Context:
${additionalContext}
`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.0-flash',
      contents: fullPrompt,
      config: {
        systemInstruction: systemInstruction,
      },
    });

    return response.text || 'Error generating response.';
  } catch (error) {
    console.error(`Coordinator Error (${targetAgent}):`, error);
    return 'I am currently updating my plan. Please give me a moment.';
  }
}
