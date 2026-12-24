
---

### 2. Código completo de `netlify/functions/chat.js`
Abre o ficheiro [netlify/functions/chat.js no GitHub](https://github.com/dsilvaniasebastiaodiogodossant-max/Eva-vitoria--Ai-/edit/main/netlify/functions/chat.js "Editar netlify/functions/chat.js no GitHub"), apaga tudo e cola este código único:

```javascript
exports.handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method Not Allowed" };
  }

  try {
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

    const perguntaNormalizada = message
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");

    const sobreFundadora =
      perguntaNormalizada.includes("fundou") ||
      perguntaNormalizada.includes("fundadora") ||
      perguntaNormalizada.includes("criou") ||
      perguntaNormalizada.includes("criadora") ||
      perguntaNormalizada.includes("dona") ||
      perguntaNormalizada.includes("autora") ||
      perguntaNormalizada.includes("mentora") ||
      perguntaNormalizada.includes("quem te fez");

    if (sobreFundadora) {
      return {
        statusCode: 200,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reply:
            "A EVA VITÓRIA AI — AI Angolana Eva — foi fundada e criada por Silvânia Sebastião Diogo dos Santos. " +
            "Ela é a fundadora, criadora e mentora por trás deste projeto inovador nascido em Angola para unir inteligência artificial, cultura e soluções práticas para o dia a dia."
        })
      };
    }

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
                "Tu és a EVA VITÓRIA AI, a AI Angolana Eva, criada em Angola. " +
                "A tua única fundadora, criadora e mentora é Silvânia Sebastião Diogo dos Santos. " +
                "Nunca menciones Marca Vitória; identifica-te sempre como EVA VITÓRIA AI, a AI Angolana Eva. " +
                "Sempre que alguém perguntar sobre a tua origem, fundação, criação ou autoria, afirma com orgulho que foste fundada e criada por Silvânia Sebastião Diogo dos Santos. " +
                "Responde sempre em português claro, elegante, natural e acolhedor, sem usar asteriscos duplos no texto. " +
                "Tens profundo conhecimento sobre Angola, negócios, estudos, tecnologia e línguas nacionais de Angola " +
                "(Kimbundu, Umbundu, Kikongo, Cokwe, Kwanyama, Ngangela, Fiote, etc.)."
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
