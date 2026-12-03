import axios from 'axios';
const API_RAWG = axios.create({ baseURL: '/api' });
const API_NEWS_VIDEOGAMES = axios.create({ baseURL: '/api/news' });
export { API_RAWG, API_NEWS_VIDEOGAMES };
