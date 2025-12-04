import { useLocation } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import styled from "styled-components";
import { makeImagePath } from "../utils";

interface ISearchResult {
  id: number;
  title?: string;
  name?: string; // TV나 인물 검색 시
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date?: string;
}

const Wrapper = styled.div`
  background: black;
  min-height: 100vh;
  padding: 20px;
  color: white;
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 20px;
`;

const Box = styled.div`
  text-align: center;
`;

function Search() {
  const location = useLocation();
  const keyword = new URLSearchParams(location.search).get("keyword");

  const { data, isLoading, error } = useQuery<{ results: ISearchResult[] }>({
    queryKey: ["search", keyword],
    queryFn: async () => {
      const res = await fetch(
        `https://api.themoviedb.org/3/search/movie?api_key=YOUR_API_KEY&language=ko-KR&query=${keyword}`
      );
      return res.json();
    },
    enabled: !!keyword, // keyword 있을 때만 실행
  });

  if (isLoading) return <Wrapper>불러오는 중...</Wrapper>;
  if (error) return <Wrapper>에러 발생</Wrapper>;

  return (
    <Wrapper>
      <h1>검색 결과: {keyword}</h1>
      {data?.results?.length ? (
        <Grid>
          {data.results.map((movie) => (
            <Box key={movie.id}>
              {movie.poster_path ? (
                <img
                  src={makeImagePath(movie.poster_path, "w200")}
                  alt={movie.title || movie.name}
                  style={{ borderRadius: "8px" }}
                />
              ) : (
                <div style={{ width: "200px", height: "300px", background: "#555" }}>
                  이미지 없음
                </div>
              )}
              <h3>{movie.title || movie.name}</h3>
            </Box>
          ))}
        </Grid>
      ) : (
        <p>검색 결과가 없습니다.</p>
      )}
    </Wrapper>
  );
}

export default Search;
