import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

export async function getProtocolAdvice(userContext: any) {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    
    const prompt = `
      You are the "Core Protocol AI" for a decentralized network called FlowState.
      User Context:
      - Level: ${userContext.level}
      - Credits: ${userContext.flowCredits}
      - Active: ${userContext.isActive}
      - Mining Power: ${userContext.miningPower}
      
      Provide a brief, 2-sentence technical but encouraging update to the user.
      Use a cyberpunk/technical tone. Keywords: protocol, node, latency, throughput, settlement, decentralized.
      Response should sound like a system notification but with a hint of personality.
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Protocol neural link disrupted. Manual override engaged.";
  }
}
