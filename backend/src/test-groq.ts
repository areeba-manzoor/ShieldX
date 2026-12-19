import "dotenv/config";
import Groq from "groq-sdk";

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

async function testGroq() {
  try {
    const response = await groq.chat.completions.create({
      model: process.env.GROQ_MODEL || "openai/gpt-oss-20b",
      messages: [
        {
          role: "user",
          content: "Explain SQL injection in two simple sentences.",
        },
      ],
    });

    console.log("Groq API connected successfully!");
    console.log(response.choices[0]?.message?.content);
  } catch (error) {
    console.error("Groq API error:", error);
  }
}

testGroq();