import { useLocation } from "react-router-dom";
import { useEffect, useState } from "react";

interface Movie {
  id: number;
  title: string;
  overview: string;
  poster_path: string | null;
  release_date: string;
}

function Search() {
  const location = useLocation();
  const keyword = new URLSearchParams(location.search).get("keyword");
  const [results, setResults] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (keyword) {
      setLoading(true);
      setError(null);

      fetch(
        `https://api.themoviedb.org/3/search/movie?api_key=YOUR_API_KEY&language=ko-KR&query=${keyword}`
      )
        .then((res) => res.json())
        .then((data) => {
          // results가 없을 경우 방어 처리
          setResults(data.results ?? []);
        })
        .catch(() => {
          setError("검색 중 오류가 발생했습니다.");
        })
        .finally(() => {
          setLoading(false);
        });
    }
  }, [keyword]);

  return (
    <div style={{ padding: "20px" }}>
      <h1>검색 결과: {keyword}</h1>

      {loading && <p>불러오는 중...</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      {!loading && !error && results.length === 0 && (
        <p>검색 결과가 없습니다.</p>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "20px" }}>
        {results.map((movie) => (
          <div key={movie.id} style={{ textAlign: "center" }}>
            {movie.poster_path ? (
              <img
                src={`https://image.tmdb.org/t/p/w200${movie.poster_path}`}
                alt={movie.title}
                style={{ borderRadius: "8px" }}
              />
            ) : (
              <div style={{ width: "200px", height: "300px", background: "#ccc" }}>
                이미지 없음
              </div>
            )}
            <h3>{movie.title}</h3>
            <p style={{ fontSize: "12px", color: "#555" }}>
              {movie.release_date}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Search;
