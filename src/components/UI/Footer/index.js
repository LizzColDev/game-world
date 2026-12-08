import React from 'react';
import { Link } from 'react-router-dom';
import './Footer.css';

function Footer() {
	return (
		<footer className='site-footer'>
			<div className='site-footer-inner'>
				<Link className='site-footer-brand' to='/'>Game World</Link>
				<nav className='site-footer-links' aria-label='Footer navigation'>
					<Link to='/upcoming-games'>Upcoming</Link>
					<Link to='/ranking-games'>Ranking</Link>
					<Link to='/news'>News</Link>
				</nav>
				<p className='site-footer-credit'>Game data provided by <a href='https://rawg.io/' target='_blank' rel='noreferrer'>RAWG</a>.</p>
			</div>
		</footer>
	);
}
export { Footer };
