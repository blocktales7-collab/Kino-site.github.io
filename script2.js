    const API_KEY = 'e6e3d01f4c6f3c8f8e5d5c5b5a4d4e3f';
        const BASE_URL = 'https://api.themoviedb.org/3';
        const IMG_URL = 'https://image.tmdb.org/t/p/w500';

        let currentPage = 1;
        let totalPages = 1;
        let isLoading = false;

        async function fetchTop250(page = 1) {
            if (isLoading) return;
            isLoading = true;
            
            document.getElementById('moviesGrid').innerHTML = `
                <div class="loader"><div class="loader-spinner"></div><p>Загрузка...</p></div>
            `;
            
            try {
                const url = `${BASE_URL}/movie/top_rated?api_key=${API_KEY}&language=ru-RU&page=${page}`;
                const response = await fetch(url);
                const data = await response.json();
                
                totalPages = Math.min(data.total_pages, 25);
                currentPage = page;
                
                renderMovies(data.results, (page - 1) * 20 + 1);
                renderPagination();
            } catch (error) {
                console.error('Ошибка:', error);
                document.getElementById('moviesGrid').innerHTML = '<div class="loader"><p>❌ Ошибка загрузки</p></div>';
            } finally {
                isLoading = false;
            }
        }

        function renderMovies(movies, startRank) {
            const grid = document.getElementById('moviesGrid');
            grid.innerHTML = movies.map((movie, index) => `
                <a href="film.html?id=${movie.id}" class="movie-card">
                    <div class="movie-poster">
                        <img src="${movie.poster_path ? IMG_URL + movie.poster_path : 'https://via.placeholder.com/300x450?text=Нет+постера'}" 
                             alt="${movie.title}">
                        <div class="movie-rank">#${startRank + index}</div>
                        <div class="movie-rating">⭐ ${movie.vote_average?.toFixed(1)}</div>
                    </div>
                    <div class="movie-info">
                        <div class="movie-title">${movie.title}</div>
                        <div class="movie-year">${movie.release_date?.split('-')[0] || '—'}</div>
                    </div>
                </a>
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
            
            for (let i = 1; i <= Math.min(totalPages, 10); i++) {
                pages.push(`<button class="page-number ${i === currentPage ? 'active' : ''}" data-page="${i}">${i}</button>`);
            }
            
            pages.push(`<button class="page-btn" data-page="${currentPage + 1}" ${currentPage === totalPages ? 'disabled' : ''}>Вперед ▶</button>`);
            
            paginationDiv.innerHTML = pages.join('');
            
            document.querySelectorAll('[data-page]').forEach(btn => {
                btn.addEventListener('click', () => {
                    const page = parseInt(btn.dataset.page);
                    if (!isNaN(page) && page !== currentPage && page >= 1 && page <= totalPages) {
                        fetchTop250(page);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                    }
                });
            });
        }
        document.getElementById('burgerBtn').addEventListener('click', () => {
            document.getElementById('navMenu').classList.toggle('open');
        });

        fetchTop250();