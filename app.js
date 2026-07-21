document.addEventListener('DOMContentLoaded', () => {
    // --- Data & State ---
    let GAMES = [];
    let CREATORS = []; // For search results
    let DYNAMIC_GAMES = []; // For game search results that are not in local GAMES
    let currentUser = null;
    let currentFilter = 'home';
    let searchQuery = '';
    
    let currentFetchedVideos = [];
    let currentCreatorVideos = [];
    let currentGame = null;
    let currentCreator = null;
    let latestVideosCount = 12;
    let creatorVideosCount = 12;

    // --- DOM Elements ---
    const loginSection = document.getElementById('login-section');
    const appSection = document.getElementById('app-section');
    
    // Auth
    const loginForm = document.getElementById('login-form');
    const signupForm = document.getElementById('signup-form');
    const authToggleBtn = document.getElementById('auth-toggle-btn');
    const authToggleText = document.getElementById('auth-toggle-text');
    const authTitle = document.getElementById('auth-title');
    
    // Nav
    const navbar = document.getElementById('navbar');
    const authButtons = document.getElementById('auth-buttons');
    const userProfile = document.getElementById('user-profile');
    const navLinksList = document.getElementById('nav-links');
    const navLinks = document.querySelectorAll('.nav-links a');
    const logoutBtn = document.getElementById('logout-btn');
    
    // Search
    const searchIcon = document.getElementById('search-icon');
    const searchInput = document.getElementById('search-input');
    const searchContainer = document.querySelector('.search-container');
    const searchTypeSelect = document.getElementById('search-type');
    let searchType = 'all';

    if (searchTypeSelect) {
        searchTypeSelect.addEventListener('change', (e) => {
            searchType = e.target.value;
            searchInput.dispatchEvent(new Event('input'));
        });
    }
    
    // Content
    const contentContainer = document.getElementById('content-container');
    const heroBanner = document.getElementById('hero-banner');
    const heroTitle = document.getElementById('hero-title');
    const heroDesc = document.getElementById('hero-desc');
    const heroPlayBtn = document.getElementById('hero-play-btn');
    const heroInfoBtn = document.querySelector('.btn-info');
    
    // Game Details Section
    const gameDetailsSection = document.getElementById('game-details-section');
    const backToGamesBtn = document.getElementById('back-to-games-btn');
    const followGameBtn = document.getElementById('follow-game-btn');
    const gameDetailsTitle = document.getElementById('game-details-title');
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabLatest = document.getElementById('tab-latest');
    const tabCreators = document.getElementById('tab-creators');
    const tabLive = document.getElementById('tab-live');
    const tabNews = document.getElementById('tab-news');
    
    const gameVideosGrid = document.getElementById('game-videos-grid');
    const loadMoreLatestBtn = document.getElementById('load-more-latest-btn');
    
    const gameLiveGrid = document.getElementById('game-live-grid');
    const gameNewsGrid = document.getElementById('game-news-grid');
    
    const creatorListView = document.getElementById('creator-list-view');
    const gameCreatorsGrid = document.getElementById('game-creators-grid');
    
    const creatorVideosView = document.getElementById('creator-videos-view');
    const backToCreatorsBtn = document.getElementById('back-to-creators-btn');
    const followCreatorBtn = document.getElementById('follow-creator-btn');
    const creatorVideosTitle = document.getElementById('creator-videos-title');
    const creatorVideosGrid = document.getElementById('creator-videos-grid');
    const loadMoreCreatorBtn = document.getElementById('load-more-creator-btn');

    // Video Player Modal
    const videoModal = document.getElementById('video-modal');
    const player = document.getElementById('player'); // Now an iframe
    const closeModal = document.getElementById('close-modal');

    // --- Init ---
    checkAuthStatus();

    // --- Navbar Scroll Effect ---
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // --- Authentication Logic ---
    let isLoginView = true;
    
    authToggleText.addEventListener('click', (e) => {
        if (e.target.tagName.toLowerCase() === 'b') {
            isLoginView = !isLoginView;
            if (isLoginView) {
                authTitle.textContent = 'Sign In';
                loginForm.style.display = 'block';
                signupForm.style.display = 'none';
                authToggleText.innerHTML = 'New to Gameflix? <b>Sign up now.</b>';
            } else {
                authTitle.textContent = 'Sign Up';
                loginForm.style.display = 'none';
                signupForm.style.display = 'block';
                authToggleText.innerHTML = 'Already have an account? <b>Sign in.</b>';
            }
        }
    });

    signupForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = document.getElementById('signup-username').value;
        const password = document.getElementById('signup-password').value;
        
        try {
            const response = await fetch('http://localhost:3000/api/signup', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });
            const data = await response.json();
            
            if (response.ok) {
                alert('Signup successful! Please log in.');
                authToggleText.querySelector('b').click(); // Switch to login
            } else {
                alert(data.error || 'Signup failed');
            }
        } catch (error) {
            console.error('Error signing up:', error);
            alert('An error occurred during signup.');
        }
    });

    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = document.getElementById('login-username').value;
        const password = document.getElementById('login-password').value;
        
        try {
            const response = await fetch('http://localhost:3000/api/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });
            const data = await response.json();
            
            if (response.ok) {
                currentUser = data.user;
                localStorage.setItem('gameflix_currentUser', JSON.stringify(currentUser));
                showApp();
            } else {
                alert(data.error || 'Invalid username or password!');
            }
        } catch (error) {
            console.error('Error logging in:', error);
            alert('An error occurred during login.');
        }
    });

    document.addEventListener('click', (e) => {
        if (e.target && e.target.id === 'logout-btn') {
            currentUser = null;
            localStorage.removeItem('gameflix_currentUser');
            hideApp();
            
            isLoginView = true;
            authTitle.textContent = 'Sign In';
            loginForm.style.display = 'block';
            signupForm.style.display = 'none';
            authToggleText.innerHTML = 'New to Gameflix? <b>Sign up now.</b>';
        }
    });

    function checkAuthStatus() {
        const storedUser = localStorage.getItem('gameflix_currentUser');
        if (storedUser) {
            currentUser = JSON.parse(storedUser);
            showApp();
        } else {
            hideApp();
        }
    }

    async function showApp() {
        loginSection.style.display = 'none';
        appSection.style.display = 'block';
        gameDetailsSection.style.display = 'none';
        heroBanner.style.display = 'flex';
        contentContainer.style.display = 'block';
        
        authButtons.style.display = 'none';
        userProfile.style.display = 'flex';
        navLinksList.style.display = 'flex';
        
        await fetchGames();
        renderApp();
    }

    async function fetchGames() {
        if (GAMES.length > 0) return;
        try {
            const res = await fetch('http://localhost:3000/api/games');
            if (res.ok) {
                GAMES = await res.json();
            }
        } catch (error) {
            console.error('Failed to fetch games:', error);
        }
    }

    function hideApp() {
        loginSection.style.display = 'flex';
        appSection.style.display = 'none';
        authButtons.style.display = 'block';
        userProfile.style.display = 'none';
        navLinksList.style.display = 'none';
    }

    async function updateUserList() {
        localStorage.setItem('gameflix_currentUser', JSON.stringify(currentUser));
        try {
            await fetch('http://localhost:3000/api/mylist', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username: currentUser.username, myList: currentUser.myList })
            });
        } catch (error) {
            console.error('Error updating My List on server:', error);
        }
    }

    // --- Search Logic ---
    searchIcon.addEventListener('click', () => {
        searchContainer.classList.toggle('active');
        if (searchContainer.classList.contains('active')) {
            searchInput.focus();
        } else {
            searchInput.value = '';
            searchQuery = '';
            renderRows();
        }
    });

    let searchTimeout = null;
    searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value.toLowerCase();
        
        if (searchTimeout) clearTimeout(searchTimeout);
        
        if (searchQuery.trim().length > 0) {
            // Switch to home view to show search results
            gameDetailsSection.style.display = 'none';
            heroBanner.style.display = 'flex';
            contentContainer.style.display = 'block';
            
            searchTimeout = setTimeout(async () => {
                const fetchPromises = [];
                
                if (searchType === 'all' || searchType === 'creators') {
                    fetchPromises.push(
                        fetch(`http://localhost:3000/api/search/creators?q=${encodeURIComponent(searchQuery)}`)
                            .then(res => res.ok ? res.json() : [])
                            .then(data => CREATORS = data)
                            .catch(() => CREATORS = [])
                    );
                } else {
                    CREATORS = [];
                }
                
                if (searchType === 'all' || searchType === 'games') {
                    fetchPromises.push(
                        fetch(`http://localhost:3000/api/search/games?q=${encodeURIComponent(searchQuery)}`)
                            .then(res => res.ok ? res.json() : [])
                            .then(data => DYNAMIC_GAMES = data)
                            .catch(() => DYNAMIC_GAMES = [])
                    );
                } else {
                    DYNAMIC_GAMES = [];
                }
                
                await Promise.all(fetchPromises);
                renderRows();
            }, 500);
        } else {
            CREATORS = [];
            DYNAMIC_GAMES = [];
            renderRows();
        }
        
        // Render immediately with local games while creators fetch
        renderRows();
    });

    // --- Navigation Logic ---
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            navLinks.forEach(l => l.classList.remove('active'));
            e.target.classList.add('active');
            currentFilter = e.target.getAttribute('data-page');
            
            searchQuery = '';
            searchInput.value = '';
            searchContainer.classList.remove('active');
            
            gameDetailsSection.style.display = 'none';
            heroBanner.style.display = 'flex';
            contentContainer.style.display = 'block';
            
            renderRows();
        });
    });

    backToGamesBtn.addEventListener('click', () => {
        gameDetailsSection.style.display = 'none';
        heroBanner.style.display = 'flex';
        contentContainer.style.display = 'block';
    });

    // --- App Rendering ---
    let heroInterval = null;
    let currentHeroIndex = 0;

    function renderApp() {
        if (GAMES.length === 0) return;
        
        const heroGames = GAMES.slice(0, 5); // Top 5 games for rotation
        
        function updateHeroBanner(index) {
            const heroData = heroGames[index];
            if (!heroData) return;
            
            // Simple fade out/in effect
            heroContent = document.querySelector('.hero-content');
            heroContent.style.opacity = '0';
            
            setTimeout(() => {
                heroTitle.textContent = heroData.title;
                heroDesc.textContent = heroData.short_description || "Dive into the action with this top-rated game.";
                heroBanner.style.backgroundImage = `url('${heroData.thumbnail}')`;
                
                heroPlayBtn.onclick = () => openGameDetails(heroData);
                heroInfoBtn.onclick = () => openGameDetails(heroData);
                
                heroContent.style.opacity = '1';
            }, 300);
        }
        
        // Initial setup
        updateHeroBanner(currentHeroIndex);
        
        // Start rotation
        if (heroInterval) clearInterval(heroInterval);
        heroInterval = setInterval(() => {
            currentHeroIndex = (currentHeroIndex + 1) % heroGames.length;
            updateHeroBanner(currentHeroIndex);
        }, 8000);
        
        renderRows();
    }

    function getFilteredGames() {
        if (searchQuery) {
            const filteredGames = GAMES.filter(c => c.title.toLowerCase().includes(searchQuery));
            
            // Combine local filtered games with dynamic game from API
            const combinedGames = [...filteredGames];
            DYNAMIC_GAMES.forEach(dg => {
                if (!combinedGames.find(g => g.title.toLowerCase() === dg.title.toLowerCase())) {
                    combinedGames.push(dg);
                }
            });
            
            const rows = [];
            
            if (searchType === 'all' || searchType === 'games') {
                if (combinedGames.length > 0) {
                    rows.push({ title: 'Games', items: combinedGames, type: 'game' });
                }
            }
            if (searchType === 'all' || searchType === 'creators') {
                if (CREATORS.length > 0) {
                    rows.push({ title: 'Creators', items: CREATORS, type: 'creator' });
                }
            }
            
            if (rows.length === 0) {
                rows.push({ title: 'Search Results', items: [], type: 'game' });
            }
            return rows;
        }

        switch (currentFilter) {
            case 'mylist':
                // We map objects stored in myList
                const savedGames = (currentUser.myList || []).filter(i => i && i.type === 'game');
                const savedCreators = (currentUser.myList || []).filter(i => i && i.type === 'creator');
                
                const listRows = [];
                if (savedGames.length > 0) listRows.push({ title: 'Followed Games', items: savedGames, type: 'game' });
                if (savedCreators.length > 0) listRows.push({ title: 'Followed Creators', items: savedCreators, type: 'creator' });
                
                if (listRows.length === 0) return [{ title: 'My List (Empty)', items: [], type: 'game' }];
                return listRows;
            default:
                const defaultRows = [];
                // Add a "Popular Games" row at the very top
                defaultRows.push({
                    title: 'Popular Games',
                    items: GAMES.slice(0, 20),
                    type: 'game'
                });
                
                // Group by genre
                const genresMap = {};
                GAMES.forEach(game => {
                    const genre = game.genre || 'Other';
                    if (!genresMap[genre]) genresMap[genre] = [];
                    genresMap[genre].push(game);
                });
                
                const genreRows = Object.keys(genresMap)
                    .sort()
                    .map(genre => ({
                        title: genre,
                        items: genresMap[genre]
                    }));
                    
                return defaultRows.concat(genreRows);
        }
    }

    function renderRows() {
        contentContainer.innerHTML = '';
        const rowsData = getFilteredGames();

        if (rowsData.length === 0 || rowsData.every(r => r.items.length === 0)) {
            contentContainer.innerHTML = '<h2 style="margin-top:2rem;">No games found.</h2>';
            return;
        }

        rowsData.forEach(rowData => {
            if (rowData.items.length === 0) return;

            const row = document.createElement('div');
            row.className = 'row';
            
            const title = document.createElement('h2');
            title.className = 'row-title';
            title.textContent = rowData.title;
            
            const posters = document.createElement('div');
            posters.className = 'row-posters';
            
            rowData.items.forEach(item => {
                const itemDiv = document.createElement('div');
                itemDiv.style.display = 'inline-block';
                itemDiv.style.textAlign = 'center';
                itemDiv.style.marginRight = '10px';
                
                const img = document.createElement('img');
                img.className = 'row-poster';
                if (rowData.type === 'creator') {
                    img.style.borderRadius = '50%'; // Make creator profile circle
                    img.style.aspectRatio = '1 / 1';
                }
                const fallbackAvatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(item.title || item.name)}&background=random`;
                img.src = item.thumbnail || item.image || fallbackAvatar;
                img.alt = item.title || item.name;
                
                itemDiv.addEventListener('click', () => {
                    if (rowData.type === 'creator') {
                        // Open creator details (from My List or Search)
                        openCreatorVideos(item, null); 
                    } else {
                        openGameDetails(item);
                    }
                });
                itemDiv.style.cursor = 'pointer';
                
                itemDiv.appendChild(img);
                
                if (rowData.type === 'creator') {
                    const name = document.createElement('p');
                    name.textContent = item.title || item.name;
                    name.style.marginTop = '5px';
                    name.style.fontSize = '0.9rem';
                    itemDiv.appendChild(name);
                }
                
                posters.appendChild(itemDiv);
            });
            
            row.appendChild(title);
            row.appendChild(posters);
            contentContainer.appendChild(row);
        });
    }

    // --- Game Details View ---
    async function openGameDetails(game) {
        currentGame = game;
        latestVideosCount = 12;
        updateFollowGameButton();
        
        // Restore game-specific stuff that might have been hidden by openCreatorVideos
        document.querySelector('.tabs').style.display = 'flex';
        gameDetailsTitle.style.display = 'block';
        followGameBtn.style.display = 'flex';
        
        heroBanner.style.display = 'none';
        contentContainer.style.display = 'none';
        gameDetailsSection.style.display = 'block';
        gameDetailsTitle.textContent = game.title;
        
        gameVideosGrid.innerHTML = '<p>Loading latest videos from YouTube...</p>';
        gameCreatorsGrid.innerHTML = '<p>Loading creators...</p>';
        gameLiveGrid.innerHTML = '<p>Loading live videos...</p>';
        gameNewsGrid.innerHTML = '<p>Loading news...</p>';
        loadMoreLatestBtn.style.display = 'none';
        
        creatorListView.style.display = 'block';
        creatorVideosView.style.display = 'none';
        
        switchTab('latest');
        
        try {
            const [ytRes, liveRes, newsRes] = await Promise.all([
                fetch(`http://localhost:3000/api/youtube/${encodeURIComponent(game.title)}`),
                fetch(`http://localhost:3000/api/live/${encodeURIComponent(game.title)}`),
                fetch(`http://localhost:3000/api/news/${encodeURIComponent(game.title)}`)
            ]);
            
            if (ytRes.ok) {
                const videos = await ytRes.json();
                currentFetchedVideos = videos;
                renderVideosGrid(videos);
                renderCreatorsList(videos);
            } else {
                throw new Error('YT Network response was not ok');
            }
            
            if (liveRes.ok) {
                const liveVideos = await liveRes.json();
                renderLiveGrid(liveVideos);
            } else {
                gameLiveGrid.innerHTML = '<p style="color:var(--primary-color);">Error loading live videos.</p>';
            }
            
            if (newsRes.ok) {
                const newsArticles = await newsRes.json();
                renderNewsGrid(newsArticles);
            } else {
                gameNewsGrid.innerHTML = '<p style="color:var(--primary-color);">Error loading news.</p>';
            }
            
        } catch (error) {
            console.error('Error fetching game details:', error);
            gameVideosGrid.innerHTML = '<p style="color:var(--primary-color);">Error loading videos from YouTube.</p>';
            gameCreatorsGrid.innerHTML = '<p style="color:var(--primary-color);">Error loading creators.</p>';
        }
    }

    // --- Tabs Logic ---
    tabBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const tab = e.target.getAttribute('data-tab');
            switchTab(tab);
            if (tab === 'latest') {
                renderVideosGrid(currentFetchedVideos);
            }
        });
    });

    function switchTab(tabId) {
        tabBtns.forEach(btn => btn.classList.remove('active'));
        const activeBtn = document.querySelector(`.tab-btn[data-tab="${tabId}"]`);
        if (activeBtn) activeBtn.classList.add('active');
        
        tabLatest.style.display = tabId === 'latest' ? 'block' : 'none';
        tabCreators.style.display = tabId === 'creators' ? 'block' : 'none';
        tabLive.style.display = tabId === 'live' ? 'block' : 'none';
        tabNews.style.display = tabId === 'news' ? 'block' : 'none';
    }
    
    function renderLiveGrid(videos) {
        gameLiveGrid.innerHTML = '';
        if (videos.length === 0) {
            gameLiveGrid.innerHTML = '<p>No live videos found.</p>';
            return;
        }
        
        videos.forEach(v => {
            const card = document.createElement('div');
            card.className = 'video-card';
            card.innerHTML = `
                <div style="position: relative;">
                    <img class="video-thumb" src="${v.thumbnail}" alt="${v.title}">
                    <span class="live-badge">LIVE</span>
                </div>
                <div class="video-info">
                    <div class="video-title">${v.title}</div>
                    <div class="video-author">${v.author.name}</div>
                </div>
            `;
            card.onclick = () => playYouTubeVideo(v.videoId);
            gameLiveGrid.appendChild(card);
        });
    }

    function renderNewsGrid(articles) {
        gameNewsGrid.innerHTML = '';
        if (articles.length === 0) {
            gameNewsGrid.innerHTML = '<p>No news found for this game.</p>';
            return;
        }
        
        articles.forEach(a => {
            const card = document.createElement('div');
            card.className = 'news-card';
            
            const date = new Date(a.pubDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
            
            card.innerHTML = `
                <div class="news-source">${a.source || 'News'} &bull; ${date}</div>
                <div class="news-title">${a.title}</div>
                <a href="${a.link}" target="_blank" class="news-link">Read Full Article</a>
            `;
            gameNewsGrid.appendChild(card);
        });
    }

    function renderVideosGrid(videos) {
        gameVideosGrid.innerHTML = '';
        if (videos.length === 0) {
            gameVideosGrid.innerHTML = '<p>No videos found.</p>';
            loadMoreLatestBtn.style.display = 'none';
            return;
        }
        
        const visibleVideos = videos.slice(0, latestVideosCount);
        
        visibleVideos.forEach(v => {
            const card = document.createElement('div');
            card.className = 'video-card';
            card.innerHTML = `
                <img class="video-thumb" src="${v.thumbnail}" alt="${v.title}">
                <div class="video-info">
                    <div class="video-title">${v.title}</div>
                    <div class="video-author">${v.author.name}</div>
                </div>
            `;
            card.onclick = () => playYouTubeVideo(v.videoId);
            gameVideosGrid.appendChild(card);
        });
        
        if (latestVideosCount < videos.length) {
            loadMoreLatestBtn.style.display = 'inline-block';
        } else {
            loadMoreLatestBtn.style.display = 'none';
        }
    }

    loadMoreLatestBtn.addEventListener('click', () => {
        latestVideosCount += 12;
        renderVideosGrid(currentFetchedVideos);
    });

    function renderCreatorsList(videos) {
        gameCreatorsGrid.innerHTML = '';
        const creatorsMap = {};
        videos.forEach(v => {
            if (v.author && v.author.name) {
                if (!creatorsMap[v.author.name]) {
                    creatorsMap[v.author.name] = {
                        name: v.author.name,
                        url: v.author.url,
                        videos: []
                    };
                }
                creatorsMap[v.author.name].videos.push(v);
            }
        });
        
        const creators = Object.values(creatorsMap).sort((a, b) => b.videos.length - a.videos.length);
        
        if (creators.length === 0) {
            gameCreatorsGrid.innerHTML = '<p>No creators found.</p>';
            return;
        }
        
        creators.forEach(c => {
            const card = document.createElement('div');
            card.className = 'creator-card';
            const initial = c.name.charAt(0).toUpperCase();
            card.innerHTML = `
                <div class="creator-avatar">${initial}</div>
                <div class="creator-info">
                    <div class="creator-name">${c.name}</div>
                    <div class="creator-videos-count" style="color: var(--gray-text); font-size: 0.9rem;">${c.videos.length} Videos</div>
                </div>
            `;
            card.onclick = () => {
                const creatorObj = { id: c.url, name: c.name, title: c.name, image: null, type: 'creator' };
                openCreatorVideos(creatorObj, c.videos);
            };
            gameCreatorsGrid.appendChild(card);
        });
    }
    
    // --- Creator Videos View ---
    function openCreatorVideos(creatorObj, videosArray) {
        currentCreator = creatorObj;
        creatorVideosCount = 12;
        updateFollowCreatorButton();
        
        // Show the Game Details section, but hide game-specific stuff
        heroBanner.style.display = 'none';
        contentContainer.style.display = 'none';
        gameDetailsSection.style.display = 'block';
        
        document.querySelector('.tabs').style.display = 'none';
        gameDetailsTitle.style.display = 'none';
        followGameBtn.style.display = 'none';
        
        // Hide the latest videos tab
        tabBtns.forEach(btn => btn.classList.remove('active'));
        tabLatest.style.display = 'none';
        tabCreators.style.display = 'block';
        
        creatorListView.style.display = 'none';
        creatorVideosView.style.display = 'block';
        creatorVideosTitle.textContent = `Videos by ${creatorObj.title || creatorObj.name}`;
        
        if (!videosArray) {
            creatorVideosGrid.innerHTML = '<p>Loading creator videos...</p>';
            loadMoreCreatorBtn.style.display = 'none';
            // Append gaming to ensure we get their gaming videos
            const queryName = (creatorObj.title || creatorObj.name) + ' gaming';
            fetch(`http://localhost:3000/api/youtube/${encodeURIComponent(queryName)}`)
                .then(res => res.json())
                .then(vids => {
                    currentCreatorVideos = vids;
                    renderCreatorVideosGrid();
                })
                .catch(err => {
                    creatorVideosGrid.innerHTML = '<p>Error loading videos.</p>';
                });
        } else {
            currentCreatorVideos = videosArray;
            renderCreatorVideosGrid();
        }
    }
    
    function renderCreatorVideosGrid() {
        creatorVideosGrid.innerHTML = '';
        if (currentCreatorVideos.length === 0) {
            creatorVideosGrid.innerHTML = '<p>No videos found.</p>';
            loadMoreCreatorBtn.style.display = 'none';
            return;
        }
        
        const visibleVideos = currentCreatorVideos.slice(0, creatorVideosCount);
        
        visibleVideos.forEach(v => {
            const card = document.createElement('div');
            card.className = 'video-card';
            card.innerHTML = `
                <img class="video-thumb" src="${v.thumbnail}" alt="${v.title}">
                <div class="video-info">
                    <div class="video-title">${v.title}</div>
                </div>
            `;
            card.onclick = () => playYouTubeVideo(v.videoId);
            creatorVideosGrid.appendChild(card);
        });
        
        if (creatorVideosCount < currentCreatorVideos.length) {
            loadMoreCreatorBtn.style.display = 'inline-block';
        } else {
            loadMoreCreatorBtn.style.display = 'none';
        }
    }
    
    loadMoreCreatorBtn.addEventListener('click', () => {
        creatorVideosCount += 12;
        renderCreatorVideosGrid();
    });
    
    backToCreatorsBtn.addEventListener('click', () => {
        if (currentGame) {
            creatorVideosView.style.display = 'none';
            creatorListView.style.display = 'block';
        } else {
            gameDetailsSection.style.display = 'none';
            heroBanner.style.display = 'flex';
            contentContainer.style.display = 'block';
        }
    });

    // --- Following Logic ---
    function updateFollowGameButton() {
        if (!currentUser || !currentGame) return;
        const isFollowed = (currentUser.myList || []).find(i => i.type === 'game' && i.id === currentGame.id);
        if (isFollowed) {
            followGameBtn.innerHTML = "<i class='bx bx-bookmark-minus'></i> Unfollow Game";
            followGameBtn.classList.replace('btn-primary', 'btn-secondary');
        } else {
            followGameBtn.innerHTML = "<i class='bx bx-bookmark-plus'></i> Follow Game";
            followGameBtn.classList.replace('btn-secondary', 'btn-primary');
        }
    }

    followGameBtn.addEventListener('click', () => {
        if (!currentUser || !currentGame) return;
        const existingIdx = (currentUser.myList || []).findIndex(i => i.type === 'game' && i.id === currentGame.id);
        if (existingIdx !== -1) {
            currentUser.myList.splice(existingIdx, 1);
        } else {
            if (!currentUser.myList) currentUser.myList = [];
            currentUser.myList.push({
                type: 'game',
                id: currentGame.id,
                title: currentGame.title,
                thumbnail: currentGame.thumbnail
            });
        }
        updateFollowGameButton();
        updateUserList();
    });
    
    function updateFollowCreatorButton() {
        if (!currentUser || !currentCreator) return;
        const cid = currentCreator.id || currentCreator.name || currentCreator.title;
        const isFollowed = (currentUser.myList || []).find(i => i.type === 'creator' && (i.id === cid || i.name === cid));
        if (isFollowed) {
            followCreatorBtn.innerHTML = "<i class='bx bx-user-minus'></i> Unfollow Creator";
            followCreatorBtn.classList.replace('btn-primary', 'btn-secondary');
        } else {
            followCreatorBtn.innerHTML = "<i class='bx bx-user-plus'></i> Follow Creator";
            followCreatorBtn.classList.replace('btn-secondary', 'btn-primary');
        }
    }

    followCreatorBtn.addEventListener('click', () => {
        if (!currentUser || !currentCreator) return;
        const cid = currentCreator.id || currentCreator.name || currentCreator.title;
        const existingIdx = (currentUser.myList || []).findIndex(i => i.type === 'creator' && (i.id === cid || i.name === cid));
        if (existingIdx !== -1) {
            currentUser.myList.splice(existingIdx, 1);
        } else {
            if (!currentUser.myList) currentUser.myList = [];
            const fallbackAvatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(currentCreator.title || currentCreator.name)}&background=random`;
            currentUser.myList.push({
                type: 'creator',
                id: cid,
                name: currentCreator.name || currentCreator.title,
                title: currentCreator.title || currentCreator.name,
                thumbnail: currentCreator.image || currentCreator.thumbnail || fallbackAvatar
            });
        }
        updateFollowCreatorButton();
        updateUserList();
    });

    // --- Video Player Modal ---
    function playYouTubeVideo(videoId) {
        player.src = `https://www.youtube.com/embed/${videoId}?autoplay=1`;
        videoModal.classList.add('show');
    }

    closeModal.addEventListener('click', () => {
        videoModal.classList.remove('show');
        player.src = '';
    });

    videoModal.addEventListener('click', (e) => {
        if (e.target === videoModal) {
            closeModal.click();
        }
    });
});
