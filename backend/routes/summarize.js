import express from 'express'
const router = express.Router()

router.post('/', async (req, res) => {
  const { text } = req.body

  if (!text) {
    return res.status(400).json({ error: 'No text provided.' })
  }

  // Simulación de resumen
  const fakeSummary = `
  ✅ Resumen generado (simulado):
  - Este es un resumen ficticio del texto enviado.
  - Ideal para pruebas sin consumir tokens de OpenAI.
  - Agregá OpenAI más adelante para obtener resúmenes reales.
  `

  res.json({ summary: fakeSummary.trim() })
})

export default router
