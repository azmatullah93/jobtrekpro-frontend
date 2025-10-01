const express = require('express')
const path = require('path')
const dotenv = require('dotenv')

dotenv.config()

const PORT = process.env.PREVIEW_PORT || 3000

const app = express()

app.use(express.static(path.join(process.cwd(), 'dist')))
app.get('*', (_, res) => {
    res.sendFile(path.join(process.cwd(), 'dist', 'index.html'))
})

app.listen(PORT, '0.0.0.0', () => console.log(`Server is running on port ${PORT}`))
