import { useQuery, useQueryClient } from 'react-query';
import { API_RAWG } from '../services/api';

const fetchGames = async () => {
	const date = new Date();
	const formatDate = (value) => {
		const year = value.getFullYear();
		const month = String(value.getMonth() + 1).padStart(2, '0');
		const day = String(value.getDate()).padStart(2, '0');
		return `${year}-${month}-${day}`;
	};
	const currentDate = formatDate(date);
	const upcomingLimit = new Date(date);
	upcomingLimit.setMonth(upcomingLimit.getMonth() + 12);
	const popularStart = new Date(date);
	popularStart.setMonth(popularStart.getMonth() - 4);

	try {
		const upcomingGamesResponse = await API_RAWG.get('games', {
			params: {
				ordering: 'released',
				dates: `${currentDate},${formatDate(upcomingLimit)}`,
			},
		});
		const rankingGamesResponse = await API_RAWG.get('games', {
			params: {
				ordering: '-rating_top',
			},
		});
		const popularGamesResponse = await API_RAWG.get('games', {
			params: {
				ordering: '-rating',
				dates: `${formatDate(popularStart)},${currentDate}`,
			},
		});


		const upcomingGames = upcomingGamesResponse.data.results;
		const rankingGames = rankingGamesResponse.data.results;
		const popularGames = popularGamesResponse.data.results;

		return {
			upcomingGames,
			rankingGames,
			popularGames,
		};
	} catch (error) {
		console.error(error);
		throw new Error('Error retrieving the games');
	}
};

const useGames = () => {
	const queryClient = useQueryClient();

	return useQuery('games', fetchGames, {
		initialData:() =>{
			return queryClient.getQueryData('games');
		},
		onSuccess: (data) =>{
			queryClient.setQueryData('games', data);
		},
		staleTime: 300000,

	});
};
export  {useGames};