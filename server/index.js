require("dotenv").config();
const { OpenAI } = require("openai");
const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");

// Initialize express app
const app = express();
const port = 4000;

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Middleware
app.use(bodyParser.json());
app.use(cors());

// Route to handle POST requests
// app.post("/respond", async (req, res) => {
//   try {
//     const { message } = req.body;
//     console.log("MESSAGE: ", message);
//     const chatCompletion = await openai.chat.completions.create({
//       model: "gpt-3.5-turbo",
//       messages: [{ role: "user", content: message }],
//     });

//     console.log("PASSED");
//     console.log("OpenAI Response:", chatCompletion.choices[0].message.content);

//     // Send the ChatGPT response back to the client
//     res.json({ botResponse: chatCompletion.choices[0].message.content });
//   } catch (error) {
//     console.error("Error calling OpenAI:", error);
//     res.status(500).json({ error: "Failed to generate response from OpenAI" });
//   }
// });

app.post("/respond", async (req, res) => {
  try {
    const { message } = req.body;
    console.log("Received message from frontend:", message);
    console.log(
      "Using API Key:",
      process.env.OPENAI_API_KEY?.slice(0, 8) + "..."
    );

    const chatCompletion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [{ role: "user", content: message }],
    });

    console.log("OpenAI response:", chatCompletion.choices[0].message.content);

    res.json({ botResponse: chatCompletion.choices[0].message.content });
  } catch (error) {
    if (error.response) {
      console.error("OpenAI error status:", error.response.status);
      console.error("OpenAI error data:", error.response.data);
    } else {
      console.error("OpenAI error message:", error.message);
    }
    res.status(500).json({ error: "Failed to generate response from OpenAI" });
  }
});

// Start the server
app.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});
