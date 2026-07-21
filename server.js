const express = require('express');
const cors = require('cors');
const path = require('path');
const db = require('./database');
const yts = require('yt-search');
const https = require('https');
const Parser = require('rss-parser');
const parser = new Parser();

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json()); // Parse JSON bodies
app.use(express.static(path.join(__dirname, '.'))); // Serve frontend files statically

// Signup Endpoint
app.post('/api/signup', (req, res) => {
    const { username, password } = req.body;
    
    if (!username || !password) {
        return res.status(400).json({ error: 'Username and password are required' });
    }

    const sql = `INSERT INTO users (username, password, myList) VALUES (?, ?, '[]')`;
    db.run(sql, [username, password], function(err) {
        if (err) {
            if (err.message.includes('UNIQUE constraint failed')) {
                return res.status(409).json({ error: 'Username already exists' });
            }
            return res.status(500).json({ error: 'Database error' });
        }
        res.status(201).json({ message: 'Signup successful', userId: this.lastID });
    });
});

// Login Endpoint
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    
    if (!username || !password) {
        return res.status(400).json({ error: 'Username and password are required' });
    }

    const sql = `SELECT * FROM users WHERE username = ? AND password = ?`;
    db.get(sql, [username, password], (err, row) => {
        if (err) {
            return res.status(500).json({ error: 'Database error' });
        }
        if (!row) {
            return res.status(401).json({ error: 'Invalid username or password' });
        }
        
        // Parse the myList JSON string back to an array
        row.myList = JSON.parse(row.myList);
        // Don't send the password back to the client
        delete row.password; 
        
        res.json({ message: 'Login successful', user: row });
    });
});

// Update MyList Endpoint
app.post('/api/mylist', (req, res) => {
    const { username, myList } = req.body;
    
    if (!username || !myList) {
        return res.status(400).json({ error: 'Username and myList are required' });
    }

    const sql = `UPDATE users SET myList = ? WHERE username = ?`;
    const myListStr = JSON.stringify(myList);
    
    db.run(sql, [myListStr, username], function(err) {
        if (err) {
            return res.status(500).json({ error: 'Database error' });
        }
        if (this.changes === 0) {
            return res.status(404).json({ error: 'User not found' });
        }
        res.json({ message: 'List updated successfully' });
    });
});

// Games API Endpoint (Proxy to FreeToGame)
let gamesCache = null;
let lastCacheTime = 0;
app.get('/api/games', (req, res) => {
    // Cache for 1 hour
    if (gamesCache && Date.now() - lastCacheTime < 3600000) {
        return res.json(gamesCache);
    }

    const options = {
        hostname: 'www.freetogame.com',
        path: '/api/games?sort-by=popularity',
        method: 'GET',
        headers: {
            'User-Agent': 'Gameflix-App'
        }
    };

    const request = https.request(options, (response) => {
        let data = '';
        response.on('data', (chunk) => {
            data += chunk;
        });
        response.on('end', () => {
            try {
                const parsedData = JSON.parse(data);
                gamesCache = parsedData;
                lastCacheTime = Date.now();
                res.json(parsedData);
            } catch (error) {
                res.status(500).json({ error: 'Failed to parse game data' });
            }
        });
    });

    request.on('error', (error) => {
        console.error('Error fetching games:', error);
        res.status(500).json({ error: 'Failed to fetch games' });
    });

    request.end();
});

// YouTube Game Videos Endpoint
const ytCache = {};
app.get('/api/youtube/:game', async (req, res) => {
    const game = req.params.game;
    if (ytCache[game]) {
        return res.json(ytCache[game]);
    }
    
    try {
        // Fetch multiple variations to gather a large pool of videos for endless pagination
        const [r1, r2, r3] = await Promise.all([
            yts(game + ' gameplay'),
            yts(game + ' walkthrough'),
            yts(game + ' lets play')
        ]);
        
        // Combine and deduplicate by videoId
        const allVideos = [...r1.videos, ...r2.videos, ...r3.videos];
        const uniqueMap = {};
        const uniqueVideos = [];
        for (const v of allVideos) {
            if (!uniqueMap[v.videoId]) {
                uniqueMap[v.videoId] = true;
                uniqueVideos.push(v);
            }
        }
        
        ytCache[game] = uniqueVideos;
        res.json(uniqueVideos);
    } catch (error) {
        console.error('Error fetching YouTube videos:', error);
        res.status(500).json({ error: 'Failed to fetch videos' });
    }
});

// YouTube Creator Search Endpoint
const creatorSearchCache = {};
app.get('/api/search/creators', async (req, res) => {
    const q = req.query.q;
    if (!q) return res.json([]);
    
    if (creatorSearchCache[q]) {
        return res.json(creatorSearchCache[q]);
    }
    
    try {
        // Append gaming to ensure we find gaming creators
        const r = await yts({ query: q + ' gaming', type: 'channel' });
        const channels = r.channels.slice(0, 10);
        creatorSearchCache[q] = channels;
        res.json(channels);
    } catch (error) {
        console.error('Error searching creators:', error);
        res.status(500).json({ error: 'Failed to search creators' });
    }
});

// YouTube Game Search Endpoint (Dynamic Game Cards)
const dynamicGameCache = {};
app.get('/api/search/games', async (req, res) => {
    const q = req.query.q;
    if (!q) return res.json([]);
    
    const normalizedQ = q.toLowerCase().trim();
    if (dynamicGameCache[normalizedQ]) {
        return res.json(dynamicGameCache[normalizedQ]);
    }
    
    try {
        // Fetch top video to use as the game thumbnail
        const r = await yts(normalizedQ + ' game trailer');
        if (r.videos.length > 0) {
            const topVideo = r.videos[0];
            // Format title: capitalize words
            const title = normalizedQ.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
            const dynamicGame = {
                id: 'dynamic-' + encodeURIComponent(normalizedQ),
                title: title,
                thumbnail: topVideo.thumbnail, // Use youtube thumbnail
                short_description: `Explore videos, gameplay, and creators for ${title}.`
            };
            dynamicGameCache[normalizedQ] = [dynamicGame];
            res.json([dynamicGame]);
        } else {
            dynamicGameCache[normalizedQ] = [];
            res.json([]);
        }
    } catch (error) {
        console.error('Error searching dynamic games:', error);
        res.status(500).json({ error: 'Failed to search games' });
    }
});

// Live Videos Endpoint (YouTube)
const liveCache = {};
app.get('/api/live/:game', async (req, res) => {
    const game = req.params.game;
    if (liveCache[game]) {
        return res.json(liveCache[game]);
    }
    
    try {
        // Wrap the game name in quotes to ensure exact match, and use sp: 'EgJAAQ%3D%3D' for Live filter
        const r = await yts({ search: `"${game}"`, sp: 'EgJAAQ%3D%3D' });
        // Filter for any videos that might have slipped through, though the SP parameter usually enforces this
        const liveVideos = r.videos.slice(0, 20); // Get top 20
        liveCache[game] = liveVideos;
        res.json(liveVideos);
    } catch (error) {
        console.error('Error fetching live videos:', error);
        res.status(500).json({ error: 'Failed to fetch live videos' });
    }
});

// News Endpoint (Google News RSS)
const newsCache = {};
app.get('/api/news/:game', async (req, res) => {
    const game = req.params.game;
    if (newsCache[game] && Date.now() - newsCache[game].time < 3600000) { // Cache for 1 hour
        return res.json(newsCache[game].data);
    }
    
    try {
        const feed = await parser.parseURL(`https://news.google.com/rss/search?q=${encodeURIComponent(game + ' game')}&hl=en-US&gl=US&ceid=US:en`);
        const articles = feed.items.slice(0, 15).map(item => ({
            title: item.title,
            link: item.link,
            pubDate: item.pubDate,
            source: item.source
        }));
        
        newsCache[game] = {
            time: Date.now(),
            data: articles
        };
        res.json(articles);
    } catch (error) {
        console.error('Error fetching news:', error);
        res.status(500).json({ error: 'Failed to fetch news' });
    }
});

// Start Server
app.listen(PORT, () => {
    console.log(`Server is running at http://localhost:${PORT}`);
});
