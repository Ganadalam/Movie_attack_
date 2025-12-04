import { useLocation } from "react-router-dom";

function Search() {
    const location = useLocation();
    const keyword = new URLSearchParams(location.search).get("keyword");

    console.log(keyword);

    return (
        <div>
            <h1>검색 결과 페이지</h1>
            <p>검색어: {keyword}</p>
        </div>
    );
}

export default Search;
