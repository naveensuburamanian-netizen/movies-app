import React, { useState, useEffect } from 'react';
import './App.css';

const TMDB_IMG = 'https://image.tmdb.org/t/p/w500';

function formatRuntime(minutes) {
  if (!minutes) return 'N/A';
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

function formatDate(dateStr) {
  if (!dateStr) return 'N/A';
  return new Date(dateStr).toLocaleDateString(undefined, {
    year: 'numeric', month: 'long', day: 'numeric',
  });
}

function parseJSON(str) {
  try {
    return JSON.parse(str.replace(/'/g, '"'));
  } catch {
    return [];
  }
}

function MovieCard({ movie, onClick }) {
  const src = movie.poster_path ? `${TMDB_IMG}${movie.poster_path}` : null;
  return (
    <div className="card" onClick={() => onClick(movie.id)} tabIndex={0}
      onKeyDown={e => e.key === 'Enter' && onClick(movie.id)}>
      <div className="card-poster">
        {src
          ? <img src={src} alt={movie.title} loading="lazy" />
          : <div className="card-placeholder">{movie.title[0]}</div>
        }
        <div className="card-score">{Number(movie.vote_average).toFixed(1)}<small>/10</small></div>
      </div>
      <div className="card-body">
        <h3>{movie.title}</h3>
        {movie.tagline && <p className="tagline">"{movie.tagline}"</p>}
      </div>
    </div>
  );
}

function MovieDetail({ movieId, onBack }) {
  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/movies/${movieId}`)
      .then(r => { if (!r.ok) throw new Error('Not found'); return r.json(); })
      .then(data => { setMovie(data); setLoading(false); })
      .catch(err => { setError(err.message); setLoading(false); });
  }, [movieId]);

  if (loading) return <div className="state-msg">Loading...</div>;
  if (error) return <div className="state-msg error">{error}</div>;
  if (!movie) return null;

  const genres = parseJSON(movie.genres || '[]').map(g => g.name);
  const companies = parseJSON(movie.production_companies || '[]').map(c => c.name);
  const languages = parseJSON(movie.spoken_languages || '[]').map(l => l.name);

  return (
    <div className="detail">
      <button className="back-btn" onClick={onBack}>← Back to movies</button>

      <div className="detail-hero">
        <div className="detail-poster">
          {movie.poster_path
            ? <img src={`${TMDB_IMG}${movie.poster_path}`} alt={movie.title} />
            : <div className="card-placeholder large">{movie.title[0]}</div>
          }
        </div>
        <div className="detail-info">
          <h1>{movie.title}</h1>
          {movie.original_title && movie.original_title !== movie.title && (
            <p className="original-title">{movie.original_title}</p>
          )}
          {movie.tagline && <p className="detail-tagline">"{movie.tagline}"</p>}
          <p className="detail-score">⭐ {Number(movie.vote_average).toFixed(1)} / 10
            <span className="vote-count">({Number(movie.vote_count).toLocaleString()} votes)</span>
          </p>
          {genres.length > 0 && (
            <div className="genres">
              {genres.map(g => <span key={g} className="genre-tag">{g}</span>)}
            </div>
          )}
          {movie.overview && <p className="overview">{movie.overview}</p>}
        </div>
      </div>

      <div className="facts">
        {[
          ['Release Date', formatDate(movie.release_date)],
          ['Runtime', formatRuntime(movie.runtime)],
          ['Status', movie.status],
          ['Language', movie.original_language?.toUpperCase()],
          ['Budget', movie.budget > 0 ? `$${Number(movie.budget).toLocaleString()}` : null],
          ['Revenue', movie.revenue > 0 ? `$${Number(movie.revenue).toLocaleString()}` : null],
          ['Popularity', movie.popularity ? Number(movie.popularity).toFixed(1) : null],
          ['Spoken Languages', languages.join(', ') || null],
          ['Production Companies', companies.join(', ') || null],
          ['Homepage', movie.homepage ? 'link' : null],
        ].filter(([, v]) => v).map(([label, val]) => (
          <div key={label} className="fact">
            <dt>{label}</dt>
            <dd>
              {label === 'Homepage'
                ? <a href={movie.homepage} target="_blank" rel="noreferrer">Visit site</a>
                : val}
            </dd>
          </div>
        ))}
      </div>
    </div>
  );
}

function MoviesList({ onSelect }) {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetch('/api/movies')
      .then(r => { if (!r.ok) throw new Error('Failed to load'); return r.json(); })
      .then(data => { setMovies(data); setLoading(false); })
      .catch(err => { setError(err.message); setLoading(false); });
  }, []);

  const filtered = movies.filter(m =>
    m.title.toLowerCase().includes(search.toLowerCase()) ||
    (m.tagline || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <header className="site-header">
        <h1 className="site-title">🎬 CineVault</h1>
        <input
          className="search-input"
          type="search"
          placeholder="Search movies..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </header>
      <main className="list-main">
        {loading && <div className="state-msg">Loading movies...</div>}
        {error && <div className="state-msg error">{error}</div>}
        {!loading && !error && filtered.length === 0 && (
          <div className="state-msg">No movies found for "{search}"</div>
        )}
        {!loading && !error && (
          <div className="movie-grid">
            {filtered.map(m => <MovieCard key={m.id} movie={m} onClick={onSelect} />)}
          </div>
        )}
      </main>
    </div>
  );
}

export default function App() {
  const [selectedId, setSelectedId] = useState(null);
  return selectedId
    ? <MovieDetail movieId={selectedId} onBack={() => setSelectedId(null)} />
    : <MoviesList onSelect={setSelectedId} />;
}