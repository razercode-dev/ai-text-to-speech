import { useState, useEffect} from 'react'
import './App.css'


function App() {

  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [aiReady, setAiReady] = useState(false);
  const [error, setError] = useState("");
  const [language, setLanguage] = useState("en-US");
  const [currentAudio, setCurrentAudio] = useState(null);

  

  const languages = [
  { code: "en-US", label: "English (US)" },
  { code: "en-GB", label: "English (UK)" },
  { code: "ja-JP", label: "Japanese" },
  { code: "ko-KR", label: "Korean" },
  { code: "fr-FR", label: "French" },
  { code: "de-DE", label: "German" },
];

  useEffect (() => {
    const checkReady = setInterval (() => {
      if(
        window.puter &&
        window.puter.ai &&
        typeof window.puter.ai.txt2speech === "function"

      ) {
        setAiReady(true);
        clearInterval(checkReady);
      }

    }, 300)
    return () => clearInterval(checkReady);
  }, []);

  const speakText = async () => {
    if(text.length > 3000){
      setError("Text must be under 300 characters !")
      return;
    }

    setLoading(true);
    setError("");

    if(currentAudio){
      currentAudio.pause()
      currentAudio.currentTime = 0;
    }

    try{
      const audio =  await window.puter.ai.txt2speech(text, {
        engine: "standard",
        language: language,
      });
      setCurrentAudio(audio);
      audio.play();
      audio.onended = () => setLoading(false);
      audio.onerror = () => setLoading(false);
    }catch(err){
      setError(err.message || "Services has not found and wrong !")
      setLoading(false);
    }
  }

  const stopAudio = () => {
    if(currentAudio){
      currentAudio.pause();
      currentAudio.currentTime = 0;
      setCurrentAudio(null);
      setLoading(false);
    }
  }

  return (
    <>
     <div className="min-h-screen bg-gradient-to-br from-sky-700 via-black to-blue-900 flex flex-col items-center justify-center p-3 gap-6">
      <h1 className="text-6xl sm:text-7xl md:text-8xl bg-gradient-to-br from-cyan-500 to-indigo-600 bg-clip-text text-transparent text-center">Text to Speech</h1>

      <div className={`px-4 py-2 rounded-full text-sm font-medium ${aiReady 
  ? "bg-blue-500/20 text-blue-300 border border-blue-500/20"
  : "bg-gray-500/20 text-gray-300 border border-gray-500/20"
}`}>
  {aiReady ? "AI Loaded" : "Initialize AI..."}
        </div>

        <div className="w-full max-w-2xl bg-gradient-to-r 
        from-gray-800/90 to-gray-700/90 backdrop-blur-md 
        border border-gray-600 rounded-3xl p-6 shadow-2xl  ">
          <div className="w-full mb-3">
  <select
    className="w-full p-3 rounded-xl bg-gray-700 text-white border border-gray-600 focus:outline-none focus:ring-2 focus:ring-indigo-500"
    value={language}
    onChange={(e) => setLanguage(e.target.value)}
  >
    {languages.map((lang) => (
      <option key={lang.code} value={lang.code}>
        {lang.label}
      </option>
    ))}
  </select>
</div>
          <textarea className="w-full bg-gray-700/80 h-40 p-4 border 
          border-gray-600 rounded-2xl placeholder-gray-400 text-white 
          focus:outline-none focus:ring-2 focus:ring-indigo-700 
          transition duration-300 disabled:opacity-50 resize-none 
          shadow-xl focus:shadow-indigo-900/70
          "
          placeholder="Please enter text to convert to speech... (Max 300 characters)"
          value={text}
          onChange={((e) => setText(e.target.value))}
          disabled={!aiReady}
          maxLength={3000}>

          </textarea>

          <div className="flex items-center justify-between mt-4">
            <span className="text-sm text-gray-500">
              {text.length}/3000 characters

            </span>

          </div>

          <div className="flex gap-3 mt-4">
            <button className="flex-1 px-6 py-3 bg-gradient-to-r 
            from-sky-500 to-blue-600 hover:opacity-80 text-white 
            font-semibold rounded-2xl transition disabled:opacity-50  disabled:cursor-not-allowed"
            onClick={speakText}
            disabled={!aiReady || loading || !text.trim()}>
              {
                loading ? (
                  <div className="flex items-center justify-center gap-2">
                    <div className="animate-spin w-4 h-4 border-2 border-white/30 border-t-white rounded-full"></div>
                    <span>Speaking...</span>                  
                    </div>
                ) : (
                  <div className="flex items-center justify-center text-white gap-2 cursor-pointer">
                    Speech
                  </div>
                )
              }
            </button>

            {currentAudio && (
              <button className="px-6 py-3 bg-gradient-to-r from-gray-600 to-gray-700 
              hover:opacity-80 text-white font-semibold rounded-2xl border border-neutral-500/30 transition 
              cursor-pointer"
              onClick={stopAudio}>

                Stop 

              </button>
            )}

          </div>

          <div className="mt-6 space-y-4 text-white">
            {
              error && (
                <div className="p-4 bg-blue-100 text-blue-700 border 
                border-blue-300 rounded-2xl">
                  {error}
                </div>
              )
            }
          </div>

        </div>

     </div>
    </>
  )
}

export default App
