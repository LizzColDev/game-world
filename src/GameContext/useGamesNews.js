import { useQuery } from 'react-query';
import { API_NEWS_VIDEOGAMES } from '../services/api';
async function fetchNews() {
	const { data } = await API_NEWS_VIDEOGAMES.get();
	return Array.isArray(data) ? data : [];
}
function useGamesNews() {
	return useQuery('gamesNews', fetchNews, { staleTime: 600000 });
}
export { useGamesNews };
