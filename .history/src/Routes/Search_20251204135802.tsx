import { useLocation, useHistory, useRouteMatch } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import styled from "styled-components";
import { makeImagePath } from "../utils";
import { searchMovies, getMovieDetail, getMovieReviews, getMovieProviders } from "../api";
import { motion, AnimatePresence } from "framer-motion";
import { useScroll } from "framer-motion";
import type { IMovie, IGetMoviesResult } from "../api";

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

const ExtraInfo = styled.div`
  padding: 20px;
  color: ${(props) => props.theme.white.lighter};
`;

const Review = styled.div`
  padding: 12px;
  margin: 8px 10px;
  background: rgba(255,255,255,0.08);
  border-radius: 10px;
  color: ${(props) => props.theme.white.lighter};
  font-size: 14px;
  h4 {
    margin-bottom: 6px;
    font-size: 15px;
    color: gold;
  }
  p {
    font-style: italic;
  }
`;

function Search() {
  const location = useLocation();
  const history = useHistory();
  const bigMovieMatch = useRouteMatch<{ movieId: string }>("/search/:movieId");
const { scrollY } = useScroll();
const keyword = new URLSearchParams(location.search).get("keyword") || "";

const { data, isLoading } = useQuery<IGetMoviesResult>({
  queryKey: ["search", keyword],
  queryFn: () => searchMovies(keyword),
  enabled: keyword.length > 0,
});


  const movieId = bigMovieMatch?.params.movieId;

  const { data: detailData } = useQuery({
    queryKey: ["movieDetail", movieId],
    queryFn: () => getMovieDetail(Number(movieId)),
    enabled: !!movieId,
  });

  const { data: reviewData } = useQuery({
    queryKey: ["movieReviews", movieId],
    queryFn: () => getMovieReviews(Number(movieId)),
    enabled: !!movieId,
  });

  const { data: providersData } = useQuery({
    queryKey: ["movieProviders", movieId],
    queryFn: () => getMovieProviders(Number(movieId)),
    enabled: !!movieId,
  });

  const onBoxClicked = (movieId: number) => {
    history.push(`/search/${movieId}`);
  };

  const onOverlayClick = () => history.push(`/search?keyword=${keyword}`);

  const clickedMovie =
    movieId && data?.results.find((movie) => movie.id === +movieId);

  return (
    <Wrapper>
      <h1>검색 결과: {keyword}</h1>
      {isLoading ? (
        <p>불러오는 중...</p>
      ) : (
        <Grid>
          {data?.results.map((movie) => (
           <Box
             layoutId={movie.id + ""}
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
  {bigMovieMatch ? <div style={{color:"white"}}>모달 테스트</div> : null}
</AnimatePresence>


    </Wrapper>
  );
}

export default Search;
