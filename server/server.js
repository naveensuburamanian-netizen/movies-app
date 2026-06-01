const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();

const moviesData = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'movies_metadata.json'), 'utf-8')
);

app.get('/api/ping', (req, res) => {
  res.send('pong!');
});

app.get('/api/movies', (req, res) => {
  const movies = moviesData.map(({ id, title, tagline, vote_average, poster_path, release_date }) => ({
    id, title, tagline, vote_average, poster_path, release_date,
  }));
  res.json(movies);
});

app.get('/api/movies/:id', (req, res) => {
  const movie = moviesData.find((m) => String(m.id) === String(req.params.id));
  if (!movie) return res.status(404).json({ error: 'Movie not found' });
  res.json(movie);
});

let port;
if (process.env.NODE_ENV === 'production') {
  port = process.env.PORT || 3000;
  app.use(express.static(path.join(__dirname, '../build')));
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../build', 'index.html'));
  });
} else {
  port = 3001;
}

const listener = app.listen(port, () => {
  console.log('✅ Express server is running on port', listener.address().port);
});