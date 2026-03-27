const express = require("express");
const bodyParser = require("body-parser");
const fs = require("fs");
const axios = require("axios");

const app = express();
const PORT = 3000;

app.use(bodyParser.json());
app.use(express.static("public"));

app.post("/chat", async (req, res) => {
    try {
        const userMessage = req.body.message.toLowerCase();

        function isHealthRelated(text) {
            const healthKeywords = [
                "dengue", "fever", "sick", "cough",
                "diarrhea", "malaria", "tb", "tuberculosis",
                "leptospirosis", "symptom", "tonsilitis", "tonsillitis"
            ];

            return healthKeywords.some(word =>
                text.includes(word)
            );
        }

        // ❌ BLOCK NON-HEALTH FIRST
        if (!isHealthRelated(userMessage)) {
            return res.json({
                reply: "I'm sorry, but I can only provide information related to health topics from the provided document."
            });
        }

        // ✅ Load context only if health
        const context = fs.readFileSync("datasets.txt", "utf-8");

        const prompt = `
You are a STRICT HEALTH-ONLY assistant.

RULES:
1. Answer ONLY using the document.
2. If not found, say:
"I'm sorry, but I can only answer based on the provided health document."

Context:
${context}

User:
${userMessage}

Answer:
`;

        const response = await axios.post("http://localhost:11434/api/generate", {
            model: "mistral",
            prompt: prompt,
            stream: false
        });

        res.json({ reply: response.data.response });

    } catch (error) {
        console.error(error);
        res.status(500).json({ reply: "Error processing request." });
    }
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});