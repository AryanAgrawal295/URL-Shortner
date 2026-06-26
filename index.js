const express = require('express')
const { connectToMongoDB } = require('./connect');
const urlRoute = require('./routes/url');
require("dotenv").config();
const URL = require('./models/url');

const app = express()
const PORT = 8001;

connectToMongoDB(process.env.MONGODB_URI)
    .then(() => console.log('Mongdb connected'))

app.use(express.json())
app.use(express.static('public'))

app.use('/url', urlRoute);

app.get('/:shortId', async (req, res) => {
    const shortId = req.params.shortId;
    const entry = await URL.findOneAndUpdate({
        shortId
    }, {
        $push: {
            visitHistory: {
                timestamp:Date.now()
            },
        },
    }
    )
    if (!entry) return res.status(404).send('Short URL not found')
    res.redirect(entry.redirectURL)
})

app.listen(PORT, () => console.log(`Server started at PORT:${PORT}`))
