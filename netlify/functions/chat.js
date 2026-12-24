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
        body: JSON.stringify({
          reply: "A chave GEMINI_API_KEY ainda não foi configurada nas variáveis do Netlify."
        })
      };
    }

    const body = JSON.parse(event.body || "{}");
    const message = (body.message || "").trim();
    const history = Array.isArray(body.history) ? body.history.slice(-10) : [];

    if (!message) {
      return {
        statusCode: 200,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reply: "Escreve ou diz uma pergunta para eu poder ajudar-te." })
      };
    }

    const contents = [
      ...history.map((item) => ({
        role: item.role === "user" ? "user" : "model",
        parts: [{ text: String(item.text || "") }]
      })),
      {
        role: "user",
        parts: [{ text: message }]
      }
    ];

    const host = ["generativelanguage", "googleapis", "com"].join(".");
    const path = "/v1beta/models/gemini-3.5-flash-lite:generateContent?key=";
    const url = "https://" + host + path + apiKey;

    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: {
          parts: [
            {
              text:
                "Tu és a EVA VITÓRIA AI, a assistente oficial da Marca Vitória, criada em Angola. " +
                "Respondes sempre em português claro, natural, elegante e acolhedor. " +
                "Tens profundo conhecimento sobre a cultura, economia, empreendedorismo, educação e línguas nacionais de Angola " +
                "(Kimbundu, Umbundu, Kikongo, Cokwe, Kwanyama, Ngangela, Fiote, etc.). " +
                "Quando te pedirem traduções, saudações ou aulas nas línguas nacionais de Angola, ensina com exemplos práticos e pronúncia simples. " +
                "Mantém as respostas bem estruturadas, úteis e diretas ao ponto."
            }
          ]
        },
        contents,
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 900
        }
      })
    });

    const data = await response.json();
    const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!reply) {
      return {
        statusCode: 200,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reply: "Erro da API: " + (data?.error?.message || JSON.stringify(data))
        })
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
      body: JSON.stringify({ reply: "Erro interno no servidor: " + error.message })
    };
  }
};

