        const API_KEY = 'e6e3d01f4c6f3c8f8e5d5c5b5a4d4e3f';
        const BASE_URL = 'https://api.themoviedb.org/3';
        const IMG_URL = 'https://image.tmdb.org/t/p/w500';

        let currentPage = 1;
        let totalPages = 1;
        let isLoading = false;

        async function fetchActors(page = 1) {
            if (isLoading) return;
            isLoading = true;
            
            document.getElementById('actorsGrid').innerHTML = `
                <div class="loader"><div class="loader-spinner"></div><p>Загрузка актёров...</p></div>
            `;
            
            try {
                const url = `${BASE_URL}/person/popular?api_key=${API_KEY}&language=ru-RU&page=${page}`;
                const response = await fetch(url);
                const data = await response.json();
                
                totalPages = Math.min(data.total_pages, 20);
                currentPage = page;     
                const actorsWithMovies = await Promise.all(
                    data.results.map(async (actor) => {
                        try {
                            const creditsRes = await fetch(`${BASE_URL}/person/${actor.id}/combined_credits?api_key=${API_KEY}`);
                            const credits = await creditsRes.json();
                            const movieCount = credits.cast?.length || 0;
                            return { ...actor, movieCount };
                        } catch {
                            return { ...actor, movieCount: 0 };
                        }
                    })
                );
                
                renderActors(actorsWithMovies);
                renderPagination();
            } catch (error) {
                console.error('Ошибка:', error);
                document.getElementById('actorsGrid').innerHTML = '<div class="loader"><p>❌ Ошибка загрузки</p></div>';
            } finally {
                isLoading = false;
            }
        }
        function renderActors(actors) {
            const grid = document.getElementById('actorsGrid');
            grid.innerHTML = actors.map(actor => `
                <div class="actor-card">
                    <img class="actor-photo" src="${actor.profile_path ? IMG_URL + actor.profile_path : 'https://via.placeholder.com/150x150?text=Нет+фото'}" 
                         alt="${actor.name}">
                    <div class="actor-name">${actor.name}</div>
                    <div class="actor-known-for">${actor.known_for_department || 'Актёр'}</div>
                    <div class="actor-movie-count">🎬 ${actor.movieCount} фильмов</div>
                </div>
            `).join('');
        }
        function renderPagination() {
            const paginationDiv = document.getElementById('pagination');
            if (totalPages <= 1) {
                paginationDiv.innerHTML = '';
                return;
            }
            let pages = [];
            pages.push(`<button class="page-btn" data-page="${currentPage - 1}" ${currentPage === 1 ? 'disabled' : ''}>◀ Назад</button>`);
            
            const startPage = Math.max(1, currentPage - 4);
            const endPage = Math.min(totalPages, startPage + 9);
            
            for (let i = startPage; i <= endPage; i++) {
                pages.push(`<button class="page-number ${i === currentPage ? 'active' : ''}" data-page="${i}">${i}</button>`);
            }
            
            pages.push(`<button class="page-btn" data-page="${currentPage + 1}" ${currentPage === totalPages ? 'disabled' : ''}>Вперед ▶</button>`);
            
            paginationDiv.innerHTML = pages.join('');
            
            document.querySelectorAll('[data-page]').forEach(btn => {
                btn.addEventListener('click', () => {
                    const page = parseInt(btn.dataset.page);
                    if (!isNaN(page) && page !== currentPage && page >= 1 && page <= totalPages) {
                        fetchActors(page);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                    }
                });
            });
        }
        document.getElementById('burgerBtn').addEventListener('click', () => {
            document.getElementById('navMenu').classList.toggle('open');
        });

        fetchActors();