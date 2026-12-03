import { useEffect, useState } from 'react';
import { API_RAWG } from '../services/api';
function useGameById(id) {
	const [gameById, setGame] = useState(null);
	useEffect(() => {
		let active = true;
		if (!id) {
			setGame(null);
			return () => {
				active = false;
			};
		}
		setGame(null);
		API_RAWG.get(`games/${encodeURIComponent(id)}`)
			.then(({ data }) => {
				if (active) setGame(data);
			})
			.catch((error) => {
				console.error('Could not load game details:', error.message);
				if (active) setGame(null);
			});
		return () => {
			active = false;
		};
	}, [id]);
	return { gameById };
}
export { useGameById };
