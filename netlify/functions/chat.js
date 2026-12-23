
exports.handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method Not Allowed" };
  }

  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return {
        statusCode: 200,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reply: "Aviso: Chave GEMINI_API_KEY não configurada no Netlify." })
      };
    }

    const { message } = JSON.parse(event.body || "{}");
    const host = ["generativelanguage", "googleapis", "com"].join(".");
    const path = "/v1beta/models/gemini-2.5-flash:generateContent?key=";
    const url = "https://" + host + path + apiKey;

    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: "Tu és a EVA VITÓRIA AI, a assistente inteligente da Marca Vitória em Angola. Responde a qualquer pergunta de forma clara, simpática e completa em português, incluindo dúvidas gerais, negócios, estudos e línguas nacionais de Angola (Kimbundu, Umbundu, Kikongo, Cokwe, etc.)." }]
        },
        contents: [{ role: "user", parts: [{ text: message }] }]
      })
    });

    const data = await response.json();
    const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!reply) {
      return {
        statusCode: 200,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reply: "Erro da API: " + JSON.stringify(data.error || data) })
      };
    }

    return {
      statusCode: 200,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reply })
    };
  } catch (error) {
    return {
      statusCode: 200,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reply: "Erro interno: " + error.message })
    };
  }
};
