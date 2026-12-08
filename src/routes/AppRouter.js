import React from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import { GamesByRankingPage } from '../components/pages/GamesByRankingPage';
import { GamesSearchPage } from '../components/pages/GamesSearchPage';
import { NewsPage } from '../components/pages/NewsPages';
import { NotFoundPage } from '../components/pages/NotFoundPage';
import { HomePage } from '../components/pages/HomePage';
import { GameContext } from '../GameContext/GameProvider';
import { ModalByGame } from '../components/UI/Modal/modalByGame';
import { NavHeader } from '../components/UI/NavHeader';
import { Footer } from '../components/UI/Footer';
import { useGames } from '../GameContext/useDataGames';
import { GamesByGenresPage } from '../components/pages/GamesByGenresPage';
function AppRouter() {
	const { openModalByGame, gameById } = React.useContext(GameContext);
	const { data, isLoading, error } = useGames();
	const games = data || {};
	const page = (title, items) =>
		isLoading ? (
			<div>Loading...</div>
		) : error ? (
			<div>Could not load games.</div>
		) : (
			<GamesByRankingPage title={title} games={items} />
		);
	return (
		<Router>
			<NavHeader />
			<Routes>
				<Route path="/" element={<HomePage />} />
				<Route
					path="/upcoming-games"
					element={page('Upcoming Games', games.upcomingGames)}
				/>
				<Route
					path="/ranking-games"
					element={page('Ranking Games', games.rankingGames)}
				/>
				<Route
					path="/popular-games"
					element={page('Popular Games', games.popularGames)}
				/>
				<Route path="/genres/:genre" element={<GamesByGenresPage />} />
				<Route path="/search/:search" element={<GamesSearchPage />} />
				<Route path="/news" element={<NewsPage />} />
				<Route path="*" element={<NotFoundPage />} />
			</Routes>
			<Footer />
			{openModalByGame && gameById && <ModalByGame />}
		</Router>
	);
}
export { AppRouter };
