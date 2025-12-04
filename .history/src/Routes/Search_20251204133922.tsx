import { useLocation, useHistory, useRouteMatch } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import styled from "styled-components";
import { makeImagePath } from "../utils";
import { searchMovies } from "../api";
import { motion, AnimatePresence } from "framer-motion";

const Wrapper = styled.div`
  background: black;
  min-height: 100vh;
  padding: 20px;
  color: white;
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 15px;
`;

const Box = styled(motion.div)`
  border-radius: 10px;
  overflow: hidden;
  cursor: pointer;
  background: #222;
  img {
    width: 100%;
    height: 220px;
    object-fit: cover;
    transition: transform 0.3s ease;
  }
  &:hover img {
    transform: scale(1.05);
  }
  h3 {
    font-size: 14px;
    margin: 8px 0;
    color: #ddd;
  }
`;

const Overlay = styled(motion.div)`
  position: fixed;
  top: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0,0,0,0.5);
`;

const BigMovie = styled(motion.div)`
  position: absolute;
  width: 50vw;
  min-height: 70vh;
  left: 0;
  right: 0;
  margin: 0 auto;
  border-radius: 15px;
  background-color: ${(props) => props.theme.black.lighter};
  overflow: hidden;
`;

const BigCover = styled.div<{ bgPhoto: string }>`
  width: 100%;
  height: 300px;
  background-image: url(${(props) => props.bgPhoto});
  background-size: cover;
  background-position: center center;
`;

const BigTitle = styled.h3`
  color: white;
  padding: 20px;
  font-size: 28px;
`;

const BigOverview = styled.p`
  padding: 20px;
  font-size: 14px;
  color: #ccc;
`;

function Search() {
  const location = useLocation();
  const keyword = new URLSearchParams(location.search).get("keyword");
  const history = useHistory();
  const bigMovieMatch = useRouteMatch<{ movieId: string }>("/search/:movieId");

  const { data, isLoading } = useQuery({
    queryKey: ["search", keyword],
    queryFn: () => searchMovies(keyword || ""),
    enabled: !!keyword,
  });

  const onBoxClicked = (movieId: number) => {
    history.push(`/search/${movieId}`);
  };

  const onOverlayClick = () => history.push(`/search?keyword=${keyword}`);

  const clickedMovie =
    bigMovieMatch?.params.movieId &&
    data?.results.find((movie) => movie.id === +bigMovieMatch.params.movieId);

  return (
    <Wrapper>
      <h1>검색 결과: {keyword}</h1>
      {isLoading ? (
        <p>불러오는 중...</p>
      ) : (
        <Grid>
          {data?.results.map((movie) => (
            <Box
              key={movie.id}
              onClick={() => onBoxClicked(movie.id)}
              whileHover={{ scale: 1.05 }}
            >
              <img
                src={
                  movie.poster_path
                    ? makeImagePath(movie.poster_path, "w200")
                    : "https://via.placeholder.com/200x300?text=No+Image"
                }
                alt={movie.title}
              />
              <h3>{movie.title}</h3>
            </Box>
          ))}
        </Grid>
      )}

      <AnimatePresence>
        {bigMovieMatch && clickedMovie ? (
          <>
            <Overlay
              onClick={onOverlayClick}
              exit={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            />
            <BigMovie layoutId={bigMovieMatch.params.movieId}>
              <BigCover
                bgPhoto={makeImagePath(clickedMovie.backdrop_path, "w500")}
              />
              <BigTitle>{clickedMovie.title}</BigTitle>
              <BigOverview>{clickedMovie.overview}</BigOverview>
            </BigMovie>
          </>
        ) : null}
      </AnimatePresence>
    </Wrapper>
  );
}

export default Search;
