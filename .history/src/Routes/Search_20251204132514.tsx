import { useLocation } from "react-router-dom";
import { useEffect, useState } from "react";

function Search() {
  const location = useLocation();
  const keyword = new URLSearchParams(location.search).get("keyword");
  const [results, setResults] = useState<any[]>([]);

  useEffect(() => {
    if (keyword) {
      // TMDB 검색 API 호출
      fetch(`https://api.themoviedb.org/3/search/movie?api_key=YOUR_API_KEY&language=ko-KR&query=${keyword}`)
        .then(res => res.json())
        .then(data => setResults(data.results));
    }
  }, [keyword]);

  return (
    <div>
      <h1>검색 결과: {keyword}</h1>
      <ul>
        {results.map(movie => (
          <li key={movie.id}>
            {movie.title} ({movie.release_date})
          </li>
        ))}
      </ul>
    </div>
  );
}

export default Search;
