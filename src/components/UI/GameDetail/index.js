import React, { useContext } from 'react';
import { AddFavoriteButton } from '../../common/LikeButton';
import './GameById.css';
import { GameContext } from '../../../GameContext/GameProvider';
import parse from 'html-react-parser';
import { CloseBtn } from '../../common/CloseBtn';
import { Link } from 'react-router-dom';
import { Badge, Button } from 'react-bootstrap';
function GameContain() {
	const { gameById, setOpenModalByGame } = useContext(GameContext);
	if (!gameById) return <div className="game-id">Loading game details...</div>;
	const {
		id,
		name,
		rating,
		released,
		description,
		background_image,
		stores = [],
		genres = [],
	} = gameById;
	const ratingText = Number.isFinite(Number(rating))
		? Number(rating).toFixed(1)
		: 'N/A';
	return (
		<div key={id} className="game-id">
			<CloseBtn setOpenModalByGame={setOpenModalByGame} />
			<div className="contain-img">
				<AddFavoriteButton />
				<img
					id={id}
					className="game-img"
					src={background_image || undefined}
					alt={name || 'Game'}
					loading="lazy"
				/>
				<div className="contain-rating-name">
					<p>{ratingText} 🏅</p>
					<h1>{name}</h1>
				</div>
			</div>
			<p className="released">Released: {released || 'Unknown'}</p>
			<div className="description-game">
				<p>Description:</p>
				{parse(description || '')}
			</div>
			<div className="stores-genres-game">
				<div>
					<h5 style={{ backgroundColor: 'var(--clr-primary-2)' }}>Genres:</h5>
					{genres.map((g) => (
						<Button
							onClick={() => setOpenModalByGame(false)}
							as={Link}
							key={g.id}
							to={`/genres/${g.slug || g.name.toLowerCase()}`}
						>
							{g.name}
						</Button>
					))}
				</div>
				<div>
					<h5 style={{ backgroundColor: 'var(--clr-primary-2)' }}>Stores:</h5>
					{stores.map((s) => (
						<h2 key={s.store.id}>
							<Badge className="fs-6" bg="light" text="dark">
								{s.store.name}
							</Badge>
						</h2>
					))}
				</div>
			</div>
		</div>
	);
}
export { GameContain };
