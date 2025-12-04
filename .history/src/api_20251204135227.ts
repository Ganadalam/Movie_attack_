const API_KEY = "10923b261ba94d897ac6b81148314a3f";
const BASE_PATH = "https://api.themoviedb.org/3";

export interface IMovie {
  id: number;
  backdrop_path: string;
  poster_path: string;
  title: string;
  overview: string; vote_average?: number;   // ⭐ add this
  release_date?: string;   // 📅 add this
  popularity?: number;     // 🔥 add this
}

export interface IVideo {
  id: string;
  key: string;       // YouTube video key
  name: string;
  site: string;      // "YouTube"
  type: string;      // "Trailer", "Teaser" 등
}

export interface IGetVideosResult {
  id: number;
  results: IVideo[];
}

export interface IReview {
  id: string;
  author: string;
  content: string;
}

export interface IGetReviewsResult {
  id: number;
  page: number;
  results: IReview[];
  total_pages: number;
  total_results: number;
}


export interface IGetMoviesResult {
  dates: {
    maximum: string;
    minimum: string;
  };
  page: number;
  results: IMovie[];
  total_pages: number;
  total_results: number;
}

export function getMovies() {
  return fetch(`${BASE_PATH}/movie/now_playing?api_key=${API_KEY}`).then(
    (response) => response.json()
  );
}

export function getMovieVideos(movieId: number) {
  return fetch(`${BASE_PATH}/movie/${movieId}/videos?api_key=${API_KEY}`)
    .then((response) => response.json());
}


export function getMovieReviews(movieId: number) {
  return fetch(`${BASE_PATH}/movie/${movieId}/reviews?api_key=${API_KEY}`)
    .then((response) => response.json());
}

export function getMovieDetail(movieId: number) {
  return fetch(`${BASE_PATH}/movie/${movieId}?api_key=${API_KEY}`)
  .then((response) => response.json());
}

export function getMovieProviders(movieId: number) {
  return fetch(`${BASE_PATH}/movie/${movieId}/watch/providers?api_key=${API_KEY}`)
    .then((response) => response.json());
}



// 나올 영화
export function getUpcomingMovies() {
  return fetch(`${BASE_PATH}/movie/upcoming?api_key=${API_KEY}&language=ko-KR&page=1`)
    .then((response) => response.json());
}
// 인기작
export function getPopularMovies() {
  return fetch(`${BASE_PATH}/movie/popular?api_key=${API_KEY}&language=ko-KR&page=1`)
    .then((response) => response.json());
}
// 순위 up
export function getTopRatedMovies() {
  return fetch(`${BASE_PATH}/movie/top_rated?api_key=${API_KEY}&language=ko-KR&page=1`)
    .then((response) => response.json());
}

//  TV
interface ITV {
  id: number;
  backdrop_path: string;
  poster_path: string;
  name: string;          // TV는 title 대신 name
  overview: string;
  vote_average?: number;
  first_air_date?: string;
  popularity?: number;
}

export interface IGetTVsResult {
  page: number;
  results: ITV[];
  total_pages: number;
  total_results: number;
}

// 현재 방영 중인 TV
export function getAiringTodayTV() {
  return fetch(`${BASE_PATH}/tv/airing_today?api_key=${API_KEY}&language=ko-KR&page=1`)
    .then((response) => response.json());
}

// 현재 인기 있는 TV
export function getPopularTV() {
  return fetch(`${BASE_PATH}/tv/popular?api_key=${API_KEY}&language=ko-KR&page=1`)
    .then((response) => response.json());
}

// 최고 평점 TV
export function getTopRatedTV() {
  return fetch(`${BASE_PATH}/tv/top_rated?api_key=${API_KEY}&language=ko-KR&page=1`)
    .then((response) => response.json());
}

// 방영 중인 TV (On the Air) (예정)
export function getOnTheAirTV() {
  return fetch(`${BASE_PATH}/tv/on_the_air?api_key=${API_KEY}&language=ko-KR&page=1`)
    .then((response) => response.json());
}

// TV 상세
export function getTVDetail(tvId: number) {
  return fetch(
    `${BASE_PATH}/tv/${tvId}?api_key=${API_KEY}&language=ko-KR`
  ).then((response) => response.json());
}

// TV 리뷰
export function getTVReviews(tvId: number) {
  return fetch(
    `${BASE_PATH}/tv/${tvId}/reviews?api_key=${API_KEY}&language=ko-KR&page=1`
  ).then((response) => response.json());
}

// TV 영상 (예고편 등)
export function getTVVideos(tvId: number) {
  return fetch(
    `${BASE_PATH}/tv/${tvId}/videos?api_key=${API_KEY}&language=ko-KR`
  ).then((response) => response.json());
}

// TV 제공사 (OTT 플랫폼)
export function getTVProviders(tvId: number) {
  return fetch(
    `${BASE_PATH}/tv/${tvId}/watch/providers?api_key=${API_KEY}`
  ).then((response) => response.json());
}



// 검색 
// 영화 검색
export function searchMovies(keyword: string) {
  return fetch(
    `${BASE_PATH}/search/movie?api_key=${API_KEY}&language=ko-KR&query=${keyword}`
  ).then((response) => response.json());
}

// TV 검색
export function searchTV(keyword: string) {
  return fetch(
    `${BASE_PATH}/search/tv?api_key=${API_KEY}&language=ko-KR&query=${keyword}`
  ).then((response) => response.json());
}

// 영화+TV+인물 통합 검색
export function searchMulti(keyword: string) {
  return fetch(
    `${BASE_PATH}/search/multi?api_key=${API_KEY}&language=ko-KR&query=${keyword}`
  ).then((response) => response.json());
}
