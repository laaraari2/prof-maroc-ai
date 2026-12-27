# Prof Maroc AI

## Run Locally

**Prerequisites:**  Node.js

1. Install dependencies:
   `npm install`
2. Create a `.env.local` file in the project root and set your Groq API key:
   `GROQ_API_KEY=your_groq_api_key`
3. Optionally select models with `GROQ_MODEL` and `GROQ_VISION_MODEL`.
4. Run the app:
   `npm run dev`

The Groq API key stays on the server and must not be exposed through a `VITE_` variable. Text generation uses `GROQ_MODEL`; image analysis uses `GROQ_VISION_MODEL` and a vision-capable Groq model. Speech playback uses the browser's built-in speech synthesis. Groq does not provide image or video generation through this integration.
