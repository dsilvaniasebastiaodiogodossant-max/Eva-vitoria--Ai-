const { GoogleGenerativeAI } = require("@google/generative-ai");

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method Not Allowed" };
  }

  try {
    const { message } = JSON.parse(event.body || "{}");
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({
      model: "gemini-1.5-flash",
      systemInstruction: "Tu és a EVA VITÓRIA AI, a assistente inteligente da Marca Vitória em Angola. Responde a qualquer pergunta de forma clara, simpática e completa em português, incluindo dúvidas gerais, negócios, estudos e línguas nacionais de Angola (Kimbundu, Umbundu, Kikongo, Cokwe, etc.)."
    });

    const result = await model.generateContent(message);
    return {
      statusCode: 200,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reply: result.response.text() })
    };
  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: "Erro na IA." })
    };
  }
};
