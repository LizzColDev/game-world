import { useQuery } from 'react-query';
import { API_RAWG } from '../services/api';
function useGamesBySearch(query) {
	const search = query.trim();
	return useQuery(
		['gamesBySearch', search],
		async () => {
			const { data } = await API_RAWG.get('games', {
				params: { search, ordering: '-added' },
			});
			return data.results || [];
		},
		{ enabled: Boolean(search), staleTime: 300000 },
	);
}
export { useGamesBySearch };
