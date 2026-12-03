import React from 'react';
import { useParams } from 'react-router-dom';
import { useGamesBySearch } from '../../GameContext/useGamesBySearch';
import { GamesByRankingPage } from './GamesByRankingPage';
function GamesSearchPage() {
	const { search = '' } = useParams();
	const { data: games = [], isLoading, error } = useGamesBySearch(search);
	if (isLoading) return <div>Loading...</div>;
	if (error)
		return (
			<div>Could not search games. Check your server and RAWG API key.</div>
		);
	return (
		<GamesByRankingPage title={`Games matching “${search}”`} games={games} />
	);
}
export { GamesSearchPage };
