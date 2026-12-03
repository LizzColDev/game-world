import React, { createContext, useState } from 'react';
import PropTypes from 'prop-types';
import { useGameById } from './useGameById';
import { useGamesBySearch } from './useGamesBySearch';
const GameContext = createContext();
function GameProvider({ children }) {
	const [query, setQuery] = useState('');
	const [id, setId] = useState(null);
	const [openModalByGame, setOpenModalByGame] = useState(false);
	const [isActive, setIsActive] = useState(false);
	const [loading, setLoading] = useState(true);
	const [showSubMenu, setShowSubMenu] = useState(false);
	const [selectedOption, setSelectedOption] = useState('');
	const [toValue, setToValue] = useState('');
	const [openModal, setOpenModal] = useState(false);
	const { data: gamesBySearch = [] } = useGamesBySearch(query);
	const { gameById } = useGameById(id);
	const value = {
		openModal,
		setOpenModal,
		openModalByGame,
		setOpenModalByGame,
		gameById,
		getId: setId,
		gamesBySearch,
		setQuery,
		setIsActive,
		isActive,
		setLoading,
		loading,
		query,
		showSubMenu,
		setShowSubMenu,
		selectedOption,
		setSelectedOption,
		toValue,
		setToValue,
	};
	return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}
GameProvider.propTypes = { children: PropTypes.node.isRequired };
export { GameContext, GameProvider };
