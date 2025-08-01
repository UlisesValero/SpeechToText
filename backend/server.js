
import express from 'express'
import cors from 'cors'
import summarizeRoute from './routes/summarize.js'

const app = express()
app.use(cors({
  origin: 'http://localhost:5173'
}))
app.use(express.json())
app.use('/api/summarize', summarizeRoute)

app.get('/', (req, res) => {
  res.send('Estás corriendo el backend con éxito.')
})

const PORT = process.env.PORT || 5000
app.listen(PORT, () => console.log(`Servidor backend en http://localhost:${PORT}`))
