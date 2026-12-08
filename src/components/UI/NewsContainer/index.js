import React from 'react';
import PropTypes from 'prop-types';
import './NewsCotainer.css';

function NewsContainer({ children, hasMore, onLoadMore }) {
	return (
		<section className='news-container' id='news'>
			<div className='news-header'>
				<h2 className='news-title'>News</h2>
			</div>
			<article className='news-contain'>{children}</article>
			{hasMore && (
				<button className='btn upcoming-btn news-load-more' type='button' onClick={onLoadMore}>
					See more
				</button>
			)}
		</section>
	);
}
NewsContainer.propTypes = {
	children: PropTypes.node,
	hasMore: PropTypes.bool,
	onLoadMore: PropTypes.func,
};
export { NewsContainer };
