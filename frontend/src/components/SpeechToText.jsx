import { useState, useEffect, useRef } from 'react'

const SpeechToText = () => {
  const [isListening, setIsListening] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [summary, setSummary] = useState('')
  const [loadingSummary, setLoadingSummary] = useState(false)
  const [language, setLanguage] = useState('es-ES')
  const recognitionRef = useRef(null)

  const handleSummarize = async () => {
    if (!transcript.trim()) return
    setLoadingSummary(true)
    setSummary('')

    try {
      const res = await fetch('http://localhost:5000/api/summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: transcript })
      })

      const data = await res.json()
      if (data.summary) setSummary(data.summary)
      else setSummary('No se pudo generar el resumen.')
    } catch (err) {
      console.error(err)
      setSummary('Error al conectarse con el backend.')
    }

    setLoadingSummary(false)
  }

  useEffect(() => {
    if (!('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      alert('Tu navegador no soporta Web Speech API')
      return
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    const recognition = new SpeechRecognition()
    recognition.continuous = true
    recognition.interimResults = true
    recognition.lang = language

    recognition.onresult = (event) => {
      let interimTranscript = ''
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        const result = event.results[i]
        if (result.isFinal) {
          setTranscript(prev => prev + result[0].transcript + ' ')
        } else {
          interimTranscript += result[0].transcript
        }
      }
    }

    recognition.onerror = (event) => {
      console.error('Speech recognition error', event.error)
    }

    recognitionRef.current = recognition
  }, [language])

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current.stop()
      setIsListening(false)
    } else {
      recognitionRef.current.lang = language
      recognitionRef.current.start()
      setIsListening(true)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 via-white to-yellow-100 flex items-center justify-center p-6">
      <div className="w-full max-w-4xl bg-white shadow-xl rounded-xl p-8 animate-fade-in">
        <h1 className="text-4xl font-extrabold text-blue-800 text-center mb-6 animate-fade-in-down">
          🗣️ Reconocimiento de voz
        </h1>

        <div className="flex flex-col sm:flex-row items-center justify-between mb-6 gap-4">
          <label className="text-lg font-medium text-gray-700">
            Seleccionar idioma:
          </label>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="p-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400 transition-all"
          >
            <option value="es-ES">Español</option>
            <option value="en-US">Inglés</option>
          </select>
        </div>

        <div className="flex flex-col sm:flex-row justify-center gap-4 mb-6">
          <button
            onClick={toggleListening}
            className={`px-6 py-3 text-white font-semibold rounded-lg shadow-md transition-all duration-300 ${
              isListening ? 'bg-red-500 hover:bg-red-600' : 'bg-green-500 hover:bg-green-600'
            }`}
          >
            {isListening ? '🛑 Detener' : '🎙️ Iniciar Grabación'}
          </button>

          <button
            onClick={handleSummarize}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 font-semibold rounded-lg shadow-md transition duration-300"
          >
            📄 Generar resumen
          </button>
        </div>

        <div className="mb-6">
          <h2 className="text-lg font-semibold mb-2 text-gray-700">Texto transcripto:</h2>
          <div className="p-4 min-h-[150px] bg-gray-100 border rounded whitespace-pre-wrap transition-all duration-300 shadow-inner animate-fade-in">
            {transcript || 'El texto transcripto aparecerá aquí...'}
          </div>
        </div>

        {loadingSummary && (
          <p className="text-blue-600 text-lg font-medium animate-pulse">Generando resumen...</p>
        )}

        {summary && (
          <div className="mt-4 bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded-md shadow-sm animate-fade-in-up">
            <h2 className="text-lg font-bold mb-2 text-yellow-800">📝 Resumen:</h2>
            <p className="prose max-w-none whitespace-pre-wrap">{summary}</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default SpeechToText
