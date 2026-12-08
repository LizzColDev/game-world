import React from 'react';
import { useGamesNews } from '../../GameContext/useGamesNews';
import NewsCard from '../UI/NewsCard';

function NewsPage() {
	const { data: news = [], isLoading, error } = useGamesNews();
	if (isLoading) return <div>Loading news...</div>;
	if (error) return <div>Could not load news. Check your server and NEWS_API_KEY.</div>;

	return (
		<main className="news-page">
			<h1>Games News</h1>
			{news.length === 0 ? (
				<p>News is unavailable for this deployment.</p>
			) : (
				<div className="news-page-grid">
					{news.map((article) => (
						<NewsCard
							key={article.link}
							name={article.title}
							src={article.image}
							url={article.link}
							date={article.date}
							description={article.description}
						/>
					))}
				</div>
			)}
		</main>
	);
}

export { NewsPage };
