import { useLocation } from "react-router-dom";
import { useEffect, useState } from "react";

function Search() {
  const location = useLocation();
  const keyword = new URLSearchParams(location.search).get("keyword");
  const [results, setResults] = useState<any[]>([]);

 useEffect(() => {
  if (keyword) {
    fetch(`https://api.themoviedb.org/3/search/movie?api_key=YOUR_API_KEY&language=ko-KR&query=${keyword}`)
      .then(res => res.json())
      .then(data => setResults(data.results ?? [])); // ✅ results가 없으면 빈 배열
  }
}, [keyword]);


  return (
    <div>
      <h1>검색 결과: {keyword}</h1>
      {results.length === 0 ? (
        <p>검색 결과가 없습니다.</p>
      ) : (
        <ul>
          {results.map(movie => (
            <li key={movie.id}>
              <img src={`https://image.tmdb.org/t/p/w200${movie.poster_path}`} alt={movie.title}/>
              <p>{movie.title}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default Search;
