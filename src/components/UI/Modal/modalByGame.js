import React, { useEffect } from 'react';
import ReactDOM from 'react-dom';
import './modalByGame.css';
import { GameContain } from '../GameDetail';
function ModalByGame() {
	useEffect(() => {
		document.body.style.overflow = 'hidden';
		return () => {
			document.body.style.overflow = '';
		};
	}, []);
	const target = document.getElementById('gameById');
	if (!target) return null;
	return ReactDOM.createPortal(
		<div className="modalBackground-Game">
			<GameContain />
		</div>,
		target,
	);
}
export { ModalByGame };
