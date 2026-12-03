import React, { useContext, useState } from 'react';
import {
	Navbar,
	Nav,
	NavDropdown,
	Form,
	Button,
	Container,
	Offcanvas,
	InputGroup,
} from 'react-bootstrap';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import './styles.css';
import { useDataByMenu } from '../../../GameContext/useDataByMenu';
import { GameContext } from '../../../GameContext/GameProvider';
function NavHeader() {
	const { query, setQuery } = useContext(GameContext),
		{ data, isLoading } = useDataByMenu(),
		navigate = useNavigate();
	const [expanded, setExpanded] = useState(false);
	const submit = (e) => {
		e.preventDefault();
		const search = query.trim();
		if (!search) return;
		navigate(`/search/${encodeURIComponent(search)}`);
		setExpanded(false);
	};
	return (
		<header>
			<Navbar variant="dark" expand="lg" key="lg" className="mb-3">
				<Container fluid>
					<Navbar.Brand as={Link} to="/">
						<img
							alt="Game World logo"
							src="https://cdn-icons-png.flaticon.com/512/7205/7205615.png"
							className="d-inline-block align-top logo"
						/>{' '}
						Game World
					</Navbar.Brand>
					<Navbar.Toggle
						aria-controls="offcanvasNavbar-expand-lg"
						onClick={() => setExpanded(!expanded)}
					>
						<img
							src="https://cdn-icons-png.flaticon.com/512/8367/8367536.png"
							className="menu-icon-bar"
							alt="menu icon"
						/>
					</Navbar.Toggle>
					<Navbar.Offcanvas
						show={expanded}
						onHide={() => setExpanded(false)}
						id="offcanvasNavbar-expand-lg"
						aria-labelledby="offcanvasNavbarLabel-expand-lg"
						placement="end"
					>
						<Offcanvas.Header closeButton>
							<Offcanvas.Title
								id="offcanvasNavbarLabel-expand-lg"
								className="title"
							>
								Game World
							</Offcanvas.Title>
						</Offcanvas.Header>
						<Offcanvas.Body>
							<Nav className="navbar-center justify-content-end flex-grow-1 pe-3">
								{[
									['/ranking-games', 'Ranking Games'],
									['/upcoming-games', 'Upcoming Games'],
									['/popular-games', 'Popular Games'],
									['/news', 'News'],
								].map(([to, label]) => (
									<Nav.Link
										key={to}
										as={NavLink}
										end
										to={to}
										onClick={() => setExpanded(false)}
									>
										{label}
									</Nav.Link>
								))}
								<NavDropdown
									title="Genres"
									id="offcanvasNavbarDropdown-expand-lg"
								>
									{isLoading ? (
										<div>Loading ...</div>
									) : (
										(data?.genresGames || []).map((g) => (
											<NavDropdown.Item
												key={g.id}
												as={NavLink}
												to={`/genres/${g.slug || g.name.toLowerCase()}`}
												onClick={() => setExpanded(false)}
											>
												{g.name}
											</NavDropdown.Item>
										))
									)}
								</NavDropdown>
							</Nav>
							<form onSubmit={submit}>
								<InputGroup
									className="d-flex"
									style={{
										maxWidth: '360px',
										alignContent: 'center',
										marginTop: '12px',
									}}
								>
									<Form.Control
										type="search"
										placeholder="Search"
										aria-label="Search"
										value={query}
										onChange={(e) => setQuery(e.target.value)}
									/>
									<Button
										type="submit"
										variant="outline-secondary"
										id="button-addon2"
									>
										🔍
									</Button>
								</InputGroup>
							</form>
						</Offcanvas.Body>
					</Navbar.Offcanvas>
				</Container>
			</Navbar>
		</header>
	);
}
export { NavHeader };
