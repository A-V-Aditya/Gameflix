document.addEventListener('DOMContentLoaded', () => {
    // --- Data & State ---
    const contentData = [
        {
            id: 'tv1',
            type: 'tv',
            title: 'Mech Arena',
            desc: 'Watch cutting-edge mechs step into the arena. Experience intense multiplayer battles and chaotic robotic showdowns in this action-packed series.',
            thumbnail: 'images/mech_arena_1_1778268609082.png',
            category: 'Action',
            tags: ['trending', 'action'],
            duration: '2 Seasons',
            episodes: [
                {
                    title: 'Episode 1: The First Battle',
                    desc: 'A new recruit enters the arena.',
                    url: 'https://res.cloudinary.com/dc5x95nig/video/upload/q_auto/f_auto/v1778267757/Mech_Arena_1_g5s8h3.mp4'
                },
                {
                    title: 'Episode 2: Tactical Warfare',
                    desc: 'The stakes are raised with new tactical challenges.',
                    url: 'https://res.cloudinary.com/dc5x95nig/video/upload/q_auto/f_auto/v1778267761/Mech_Arena_2_n0amp0.mp4'
                }
            ]
        },
        {
            id: 'm1',
            type: 'movie',
            title: 'T3 Arena',
            desc: 'Watch the colorful chaos unfold in T3 Arena. See skilled players use unique abilities in vibrant 3v3 battles.',
            url: 'https://res.cloudinary.com/dc5x95nig/video/upload/q_auto/f_auto/v1778267763/T3_Arena_zwnq87.mp4',
            thumbnail: 'images/t3_arena_1778268641332.png',
            category: 'Shooters',
            tags: ['shooter'],
            duration: '1h 45m'
        },
        {
            id: 'm2',
            type: 'movie',
            title: 'COD 1',
            desc: 'Watch the gritty reality of modern combat. Witness high-stakes missions and intense gunfights across global hotspots.',
            url: 'https://res.cloudinary.com/dc5x95nig/video/upload/q_auto/f_auto/v1778267773/COD_1_xj6l2a.mp4',
            thumbnail: 'images/cod_1_1778268656904.png',
            category: 'Trending Now',
            tags: ['trending', 'shooter'],
            duration: '2h 10m'
        },
        {
            id: 'm3',
            type: 'movie',
            title: 'COD 2',
            desc: 'Watch the frontline expand as players drop into new warzones, utilizing advanced weaponry to survive relentless action.',
            url: 'https://res.cloudinary.com/dc5x95nig/video/upload/q_auto/f_auto/v1778267767/COD_2_xpfsxd.mp4',
            thumbnail: 'images/cod_2_1778268693476.png',
            category: 'Trending Now',
            tags: ['trending', 'shooter'],
            duration: '2h 25m'
        },
        {
            id: 'm4',
            type: 'movie',
            title: 'Apex Legends',
            desc: 'Watch dynamic sci-fi hero shooter gameplay. See top squads master their abilities and make strategic choices in a vivid setting.',
            url: 'https://res.cloudinary.com/dc5x95nig/video/upload/q_auto/f_auto/v1778267771/Apex_Legends_gilxfk.mp4',
            thumbnail: 'images/apex_legends_1778268711320.png',
            category: 'Action',
            tags: ['trending', 'action', 'shooter'],
            duration: '1h 55m'
        }
    ];

    let users = JSON.parse(localStorage.getItem('gameflix_users')) || [];
    let currentUser = null;
    let currentFilter = 'home';
    let searchQuery = '';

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
    
    // Content
    const contentContainer = document.getElementById('content-container');
    const heroBanner = document.getElementById('hero-banner');
    const heroTitle = document.getElementById('hero-title');
    const heroDesc = document.getElementById('hero-desc');
    const heroPlayBtn = document.getElementById('hero-play-btn');
    const heroInfoBtn = document.querySelector('.btn-info');
    
    // Action Modal
    const actionModal = document.getElementById('action-modal');
    const closeActionModalBtn = document.getElementById('close-action-modal');
    const actionHero = document.getElementById('action-hero');
    const actionTitle = document.getElementById('action-title');
    const actionDesc = document.getElementById('action-desc');
    const actionDuration = document.getElementById('action-duration');
    const actionPlayBtn = document.getElementById('action-play-btn');
    const actionAddBtn = document.getElementById('action-add-btn');
    const episodesSection = document.getElementById('episodes-section');
    const episodesList = document.getElementById('episodes-list');
    let currentActionItem = null;

    // Video Player Modal
    const videoModal = document.getElementById('video-modal');
    const player = document.getElementById('player');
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

    signupForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const username = document.getElementById('signup-username').value;
        const password = document.getElementById('signup-password').value;
        
        if (users.find(u => u.username === username)) {
            alert('Username already exists!');
            return;
        }
        
        users.push({ username, password, myList: [] });
        localStorage.setItem('gameflix_users', JSON.stringify(users));
        alert('Signup successful! Please log in.');
        authToggleText.querySelector('b').click(); // Switch to login
    });

    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const username = document.getElementById('login-username').value;
        const password = document.getElementById('login-password').value;
        
        const user = users.find(u => u.username === username && u.password === password);
        if (user) {
            currentUser = user;
            localStorage.setItem('gameflix_currentUser', JSON.stringify(user));
            showApp();
        } else {
            alert('Invalid username or password!');
        }
    });

    document.addEventListener('click', (e) => {
        if (e.target && e.target.id === 'logout-btn') {
            currentUser = null;
            localStorage.removeItem('gameflix_currentUser');
            hideApp();
            
            // Also reset login view state to show sign in page correctly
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
            // Sync with latest user data from users array to get latest myList
            currentUser = users.find(u => u.username === currentUser.username) || currentUser;
            showApp();
        } else {
            hideApp();
        }
    }

    function showApp() {
        loginSection.style.display = 'none';
        appSection.style.display = 'block';
        authButtons.style.display = 'none';
        userProfile.style.display = 'flex';
        navLinksList.style.display = 'flex';
        renderApp();
    }

    function hideApp() {
        loginSection.style.display = 'flex';
        appSection.style.display = 'none';
        authButtons.style.display = 'block';
        userProfile.style.display = 'none';
        navLinksList.style.display = 'none';
    }

    function updateUserList() {
        const index = users.findIndex(u => u.username === currentUser.username);
        if (index !== -1) {
            users[index] = currentUser;
            localStorage.setItem('gameflix_users', JSON.stringify(users));
            localStorage.setItem('gameflix_currentUser', JSON.stringify(currentUser));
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

    searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value.toLowerCase();
        renderRows();
    });

    // --- Navigation Logic ---
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            navLinks.forEach(l => l.classList.remove('active'));
            e.target.classList.add('active');
            currentFilter = e.target.getAttribute('data-page');
            
            // Clear search when navigating
            searchQuery = '';
            searchInput.value = '';
            searchContainer.classList.remove('active');
            
            renderRows();
        });
    });

    // --- App Rendering ---
    function renderApp() {
        // Set Hero (Default to Apex Legends for now)
        const heroData = contentData.find(c => c.title === 'Apex Legends');
        heroTitle.textContent = heroData.title;
        heroDesc.textContent = heroData.desc;
        heroBanner.style.backgroundImage = `url('${heroData.thumbnail}')`;
        
        heroPlayBtn.onclick = () => openActionModal(heroData);
        heroInfoBtn.onclick = () => openActionModal(heroData);

        renderRows();
    }

    function getFilteredContent() {
        let filtered = contentData;
        
        if (searchQuery) {
            filtered = contentData.filter(c => c.title.toLowerCase().includes(searchQuery));
            return [{ title: 'Search Results', items: filtered }];
        }

        switch (currentFilter) {
            case 'tvshows':
                filtered = contentData.filter(c => c.type === 'tv');
                return [{ title: 'TV Shows', items: filtered }];
            case 'movies':
                filtered = contentData.filter(c => c.type === 'movie');
                return [{ title: 'Movies', items: filtered }];
            case 'trending':
                filtered = contentData.filter(c => c.tags.includes('trending'));
                return [{ title: 'New & Popular', items: filtered }];
            case 'mylist':
                filtered = contentData.filter(c => currentUser.myList.includes(c.id));
                return [{ title: 'My List', items: filtered }];
            default:
                // Home: group by categories
                const categories = ['Trending Now', 'Action', 'Shooters'];
                let grouped = categories.map(cat => ({
                    title: cat,
                    items: contentData.filter(c => c.category === cat)
                })).filter(g => g.items.length > 0);
                return grouped;
        }
    }

    function renderRows() {
        contentContainer.innerHTML = '';
        const rowsData = getFilteredContent();

        if (rowsData.length === 0 || rowsData.every(r => r.items.length === 0)) {
            contentContainer.innerHTML = '<h2 style="margin-top:2rem;">No content found.</h2>';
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
                const img = document.createElement('img');
                img.className = 'row-poster';
                img.src = item.thumbnail;
                img.alt = item.title;
                
                img.addEventListener('click', () => {
                    openActionModal(item);
                });
                
                posters.appendChild(img);
            });
            
            row.appendChild(title);
            row.appendChild(posters);
            contentContainer.appendChild(row);
        });
    }

    // --- Action Modal ---
    function openActionModal(item) {
        currentActionItem = item;
        actionTitle.textContent = item.title;
        actionDesc.textContent = item.desc;
        actionDuration.textContent = item.duration;
        actionHero.style.backgroundImage = `url('${item.thumbnail}')`;

        // Check My List status
        updateAddButtonState();

        actionAddBtn.onclick = () => {
            const listIndex = currentUser.myList.indexOf(item.id);
            if (listIndex === -1) {
                currentUser.myList.push(item.id);
            } else {
                currentUser.myList.splice(listIndex, 1);
            }
            updateUserList();
            updateAddButtonState();
            if (currentFilter === 'mylist') renderRows();
        };

        if (item.type === 'tv') {
            actionPlayBtn.style.display = 'none'; // Play episodes instead
            episodesSection.style.display = 'block';
            episodesList.innerHTML = '';
            item.episodes.forEach(ep => {
                const epDiv = document.createElement('div');
                epDiv.className = 'episode-item';
                epDiv.innerHTML = `
                    <div>
                        <i class='bx bx-play-circle' style="font-size:2rem;"></i>
                    </div>
                    <div>
                        <h4>${ep.title}</h4>
                        <p>${ep.desc}</p>
                    </div>
                `;
                epDiv.onclick = () => playVideo(ep.url);
                episodesList.appendChild(epDiv);
            });
        } else {
            actionPlayBtn.style.display = 'inline-flex';
            episodesSection.style.display = 'none';
            actionPlayBtn.onclick = () => playVideo(item.url);
        }

        actionModal.classList.add('show');
    }

    function updateAddButtonState() {
        if (currentUser.myList.includes(currentActionItem.id)) {
            actionAddBtn.innerHTML = "<i class='bx bx-check'></i>";
        } else {
            actionAddBtn.innerHTML = "<i class='bx bx-plus'></i>";
        }
    }

    closeActionModalBtn.addEventListener('click', () => {
        actionModal.classList.remove('show');
    });

    actionModal.addEventListener('click', (e) => {
        if (e.target === actionModal) {
            actionModal.classList.remove('show');
        }
    });

    // --- Video Player Modal ---
    function playVideo(url) {
        player.src = url;
        videoModal.classList.add('show');
        player.play().catch(e => console.log('Auto-play prevented', e));
    }

    closeModal.addEventListener('click', () => {
        videoModal.classList.remove('show');
        player.pause();
        player.src = '';
    });

    videoModal.addEventListener('click', (e) => {
        if (e.target === videoModal) {
            closeModal.click();
        }
    });
});
