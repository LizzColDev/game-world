import React, { lazy, Suspense } from 'react';
import './App.css';
import { UpcomingContainer } from '../UI/UpcomingContainer';
import { GameContext } from '../../GameContext/GameProvider';
import { PopularContainer } from '../UI/PopularContainer';
import { MainContain } from '../UI/MainContain';
import { SectionNewsUpcoming } from '../UI/SectionNewsUpcoming';
import { useGames } from '../../GameContext/useDataGames';
import { useGamesNews } from '../../GameContext/useGamesNews';
import { NewsContainer } from '../UI/NewsContainer';
const LazyGameCard = lazy(() => import('../common/GameCard'));
const LazyNewsImage = lazy(() => import('../UI/NewsCard'));
function AppUI() {
	const [visibleNewsCount, setVisibleNewsCount] = React.useState(5);
	const { setOpenModalByGame } = React.useContext(GameContext);
	const { data, isLoading, error } = useGames();
	const {
		data: news = [],
		isLoading: loadingNews,
		error: errorNews,
	} = useGamesNews();
	if (isLoading) return <div>Loading games...</div>;
	if (error)
		return <div>Could not load games. Check your server and RAWG API key.</div>;
	const { upcomingGames = [], popularGames = [] } = data || {};
	return (
		<MainContain>
			<PopularContainer className="most-popular-preview">
				{popularGames.map((game) => (
					<Suspense key={game.id} fallback={<div>Loading...</div>}>
						<LazyGameCard
							className="ranking-img"
							id={game.id}
							name={game.name}
							src={game.background_image}
							setOpenModalByGame={setOpenModalByGame}
						/>
					</Suspense>
				))}
			</PopularContainer>
			<SectionNewsUpcoming>
				<NewsContainer
					hasMore={news.length > visibleNewsCount}
					onLoadMore={() => setVisibleNewsCount((count) => count + 5)}
				>
					{loadingNews ? (
						<div>Loading...</div>
					) : errorNews ? (
						<div>Could not load news. Check NEWS_API_KEY.</div>
					) : news.length === 0 ? (
						<p className='news-empty'>News is unavailable for this deployment.</p>
					) : (
						news.slice(0, visibleNewsCount).map((article) => (
							<Suspense
								key={article.link}
								fallback={<div className="skeleton">Loading...</div>}
							>
								<LazyNewsImage
									name={article.title}
									src={article.image}
									url={article.link}
									date={article.date}
									description={article.description}
								/>
							</Suspense>
						))
					)}
				</NewsContainer>
				<UpcomingContainer>
					{upcomingGames.map((game) => (
						<Suspense
							key={game.id}
							fallback={<div className="skeleton">Loading...</div>}
						>
							<LazyGameCard
								className="upcoming-img"
								id={game.id}
								name={game.name}
								src={game.background_image}
								setOpenModalByGame={setOpenModalByGame}
							/>
						</Suspense>
					))}
				</UpcomingContainer>
			</SectionNewsUpcoming>
		</MainContain>
	);
}
export { AppUI };
