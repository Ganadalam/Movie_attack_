import { useQuery } from "@tanstack/react-query";
import styled from "styled-components";
import { motion, AnimatePresence, useScroll } from "framer-motion";
import {
  getAiringTodayTV,
  getOnTheAirTV,
  getPopularTV,
  getTopRatedTV,
  getTVDetail,
  getTVReviews,
  getTVProviders,
  getTVVideos,
} from "../api";

import type { IgetAiringTodayTV, IGetVideosResult, IGetReviewsResult } from "../api";
import { makeImagePath } from "../utils";
import { useState } from "react";
import { useHistory, useRouteMatch } from "react-router-dom";

// styled-components 정의는 기존 코드 그대로 유지

interface Provider {
  provider_id: number;
  provider_name: string;
  logo_path: string;
}

interface TvSliderProps {
  title: string;
  tv?: IgetAiringTodayTV["results"];
  index: number;
  setIndex: React.Dispatch<React.SetStateAction<number>>;
  leaving: boolean;
  setLeaving: React.Dispatch<React.SetStateAction<boolean>>;
  onBoxClicked: (id: number) => void;
}

function TvSlider({ title, tv, index, setIndex, leaving, setLeaving, onBoxClicked }: TvSliderProps) {
  const increaseIndex = () => {
    if (!tv || leaving) return;
    setLeaving(true);
    const totaltv = tv.length - 1;
    const maxIndex = Math.floor(totaltv / offset) - 1;
    setIndex(index === maxIndex ? 0 : index + 1);
    setLeaving(false);
  };

  const decreaseIndex = () => {
    if (!tv || leaving) return;
    setLeaving(true);
    const totaltv = tv.length - 1;
    const maxIndex = Math.floor(totaltv / offset) - 1;
    setIndex(index === 0 ? maxIndex : index - 1);
    setLeaving(false);
  };

  return (
    <Slider>
      <SliderTitle>{title}</SliderTitle>
      <ArrowButton position="left" onClick={decreaseIndex}>◀</ArrowButton>
      <ArrowButton position="right" onClick={increaseIndex}>▶</ArrowButton>
      <AnimatePresence initial={false} onExitComplete={() => setLeaving(false)}>
        <Row
          variants={rowVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          transition={{ type: "tween", duration: 1 }}
          key={index}
        >
          {tv?.slice(offset * index, offset * index + offset).map((tv: IgetAiringTodayTV["results"][number]) => (
            <Box
              key={tv.id}
              onClick={() => onBoxClicked(tv.id)}
              $bgPhoto={makeImagePath(tv.backdrop_path, "w500")}
              whileHover="hover"
              variants={boxVariants}
            >
              <Info variants={InfoVariants}>
                <h4>{tv.name}</h4>
              </Info>
            </Box>
          ))}
        </Row>
      </AnimatePresence>
    </Slider>
  );
}

function Home() {
  const history = useHistory();
  const bigTvMatch = useRouteMatch<{ tvId: string }>("/tv/:tvId");
  const { scrollY } = useScroll();

  // TV 리스트
  const { data: airingData, isLoading } = useQuery({
    queryKey: ["tv", "airingToday"],
    queryFn: getAiringTodayTV,
  });

  const { data: onAirData } = useQuery({
    queryKey: ["tv", "onAir"],
    queryFn: getOnTheAirTV,
  });

  const { data: popularData } = useQuery({
    queryKey: ["tv", "popular"],
    queryFn: getPopularTV,
  });

  const { data: topRatedData } = useQuery({
    queryKey: ["tv", "topRated"],
    queryFn: getTopRatedTV,
  });

  // 상세
  const { data: detailData } = useQuery({
    queryKey: ["tvDetail", bigTvMatch?.params.tvId],
    queryFn: () => getTVDetail(Number(bigTvMatch?.params.tvId)),
    enabled: !!bigTvMatch?.params.tvId,
  });

  const { data: providersData } = useQuery({
    queryKey: ["tvProviders", bigTvMatch?.params.tvId],
    queryFn: () => getTVProviders(Number(bigTvMatch?.params.tvId)),
    enabled: !!bigTvMatch?.params.tvId,
  });

  const { data: reviewData } = useQuery<IGetReviewsResult>({
    queryKey: ["tvReviews", bigTvMatch?.params.tvId],
    queryFn: () => getTVReviews(Number(bigTvMatch?.params.tvId)),
    enabled: !!bigTvMatch?.params.tvId,
  });

  const { data: videoData } = useQuery<IGetVideosResult>({
    queryKey: ["tvVideos", bigTvMatch?.params.tvId],
    queryFn: () => getTVVideos(Number(bigTvMatch?.params.tvId)),
    enabled: !!bigTvMatch?.params.tvId,
  });

  // 슬라이더 상태
  const [nowIndex, setNowIndex] = useState(0);
  const [nowLeaving, setNowLeaving] = useState(false);
  const [upcomingIndex, setUpcomingIndex] = useState(0);
  const [upcomingLeaving, setUpcomingLeaving] = useState(false);
  const [popularIndex, setPopularIndex] = useState(0);
  const [popularLeaving, setPopularLeaving] = useState(false);
  const [topRatedIndex, setTopRatedIndex] = useState(0);
  const [topRatedLeaving, setTopRatedLeaving] = useState(false);

  const onBoxClicked = (tvId: number) => history.push(`/tv/${tvId}`);
  const onOverlayClick = () => history.push("/");

  const allTvs = [
    ...(airingData?.results || []),
    ...(onAirData?.results || []),
    ...(popularData?.results || []),
    ...(topRatedData?.results || []),
  ];

  const clickedTv = bigTvMatch?.params.tvId && allTvs.find(tv => tv.id === +bigTvMatch.params.tvId);

  return (
    <Wrapper>
      {isLoading ? (
        <Loader>Loading...</Loader>
      ) : (
        <>
          <Banner $bgPhoto={makeImagePath(airingData?.results[0]?.backdrop_path || "")}>
            <Title>{airingData?.results[0]?.name}</Title>
            <Overview>{airingData?.results[0]?.overview}</Overview>
          </Banner>

          <TvSlider title="📺 Airing Today" tv={airingData?.results} index={nowIndex} setIndex={setNowIndex} leaving={nowLeaving} setLeaving={setNowLeaving} onBoxClicked={onBoxClicked} />
          <TvSlider title="📡 On The Air" tv={onAirData?.results} index={upcomingIndex} setIndex={setUpcomingIndex} leaving={upcomingLeaving} setLeaving={setUpcomingLeaving} onBoxClicked={onBoxClicked} />
          <TvSlider title="🔥 Popular" tv={popularData?.results} index={popularIndex} setIndex={setPopularIndex} leaving={popularLeaving} setLeaving={setPopularLeaving} onBoxClicked={onBoxClicked} />
          <TvSlider title="⭐ Top Rated" tv={topRatedData?.results} index={topRatedIndex} setIndex={setTopRatedIndex} leaving={topRatedLeaving} setLeaving={setTopRatedLeaving} onBoxClicked={onBoxClicked} />

          <AnimatePresence>
            {bigTvMatch && clickedTv && (
              <>
                <Overlay onClick={onOverlayClick} exit={{ opacity: 0 }} animate={{ opacity: 1 }} />
                <BigTv style={{ top: scrollY.get() + 100 }} layoutId={bigTvMatch.params.tvId}>
                  <BigCover style={{ backgroundImage: `linear-gradient(to top, black, transparent), url(${makeImagePath(clickedTv.backdrop_path, "w500")})` }} />
                  <BigTitle>
                    {clickedTv.name}
                    <span style={{ color: "gold", fontSize: "20px", marginLeft: "10px" }}>⭐ {clickedTv.vote_average?.toFixed(1)}</span>
                  </BigTitle>
                  <BigOverview>{clickedTv.overview}</BigOverview>
                  <ExtraInfo>
                    <p>첫 방영일: {clickedTv.first_air_date}</p>
                    <p>인기도: {clickedTv.popularity}</p>

                    <div style={{ display: "flex", gap: "10px", marginTop: "10px" }}>
                      {providersData?.results?.KR?.flatrate?.length ? (
                        providersData.results.KR.flatrate.map((provider: Provider) => (
                          <img
                            key={provider.provider_id}
                            src={`https://image.tmdb.org/t/p/w200${provider.logo_path}`}
                            alt={provider.provider_name}
                            style={{ height: "40px", cursor: "pointer" }}
                            onClick={() => window.open(providersData.results.KR.link, "_blank")}
                          />
                                                    />
                        ))
                      ) : (
                        <p style={{ color: "gray" }}>현재 OTT 정보 없음</p>
                      )}
                    </div>
                  </ExtraInfo>

                  {/* 리뷰 섹션 */}
                  <div style={{ marginTop: "20px", maxHeight: "200px", overflowY: "auto" }}>
                    <h3 style={{ color: "white", marginLeft: "20px" }}>📝 Review</h3>
                    {reviewData?.results?.length ? (
                      reviewData.results.slice(0, 3).map((review: IGetReviewsResult["results"][number]) => (
                        <Review key={review.id}>
                          <h4>{review.author}</h4>
                          <p>
                            {review.content.length > 250
                              ? review.content.slice(0, 250) + "..."
                              : review.content}
                          </p>
                        </Review>
                      ))
                    ) : (
                      <p style={{ color: "gray", marginTop: "10px", marginLeft: "20px" }}>
                        아직 리뷰가 없어요!
                      </p>
                    )}
                  </div>
                </BigTv>
              </>
            )}
          </AnimatePresence>
        </>
      )}
    </Wrapper>
  );
}

export default Home;


//    import { useQuery } from "@tanstack/react-query";
// import styled from "styled-components";
// import { motion, AnimatePresence, useScroll } from "framer-motion";
// import {
//   getAiringTodayTV,
//   getOnTheAirTV,
//   getPopularTV,
//   getTopRatedTV,
//   getTVDetail,
//   getTVReviews,
//   getTVProviders,
//   getTVVideos,
// } from "../api";

// // import type { IgetAiringTodayTV, Result, IGetVideosResult, IGetReviewsResult } from "../api";
// import { makeImagePath } from "../utils";
// import { useState } from "react";
// import { useHistory, useRouteMatch } from "react-router-dom";



// const Wrapper = styled.div`
//   background: black;
//   min-height: 100vh;
// `;

// const Loader = styled.div`
//   height: 20vh;
//   display: flex;
//   justify-content: center;
//   align-items: center;
// `;

// const Banner = styled.div<{ $bgPhoto: string }>`
//   flex: 1;
//   height: 100vh;
//   display: flex;
//   flex-direction: column;
//   justify-content: center;
//   padding: 60px;
//   background-image: url(${props => `https://image.tmdb.org/t/p/original${props.$bgPhoto}`});
//   background-size: cover;
// `;

// const Title = styled.div`
//   font-size: 60px;
//   margin-bottom: 20px;
//   font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen, Ubuntu, Cantarell, "Open Sans", "Helvetica Neue", sans-serif;
// `;

// const Overview = styled.p`
//   font-size: 25px;
//   width: 50%;
// `;

// const Slider = styled.div`
//   position: relative;
//   margin-top: -100px;
//   height: 300px;
//   overflow-y: visible;
// `;

// const SliderTitle = styled.h2`
//   color: white;
//   margin: 40px 0 20px 20px; /* 위쪽 간격 추가 */
// `;

// const ArrowButton = styled.button<{ position: "left" | "right" }>`
//   position: absolute;
//   top: 50%;
//   ${props => (props.position === "left" ? "left: 10px;" : "right: 10px;")}
//   transform: translateY(-50%);
//   background: rgba(255,255,255,0.2);
//   border: none;
//   border-radius: 50%;
//   width: 40px;
//   height: 40px;
//   color: white;
//   font-size: 20px;
//   cursor: pointer;
//   z-index: 10;
//   &:hover {
//     background: rgba(255,255,255,0.4);
//   }
// `;

// const Row = styled(motion.div)`
//   display: grid;
//   gap: 5px;
//   grid-template-columns: repeat(6, 1fr);
//   position: absolute;
//   width: 100%;
//   overflow: visible;
// `;

// const Box = styled(motion.div)<{ $bgPhoto: string }>`
//   border-radius: 10px;
//   background-image: url(${props => props.$bgPhoto});
//   background-size: cover;
//   background-position: center center;
//   height: 200px;
//   cursor: pointer;
//   &:first-child {
//     transform-origin: center left;
//   }
//   &:last-child {
//     transform-origin: center right;
//   }
// `;

// const Info = styled(motion.div)`
//   padding: 10px;
//   background-color: ${props => props.theme.black.lighter};
//   opacity: 0;
//   position: absolute;
//   width: 100%;
//   bottom: 0;
//   h4 {
//     text-align: center;
//     font-size: 18px;
//   }
// `;

// const Overlay = styled(motion.div)`
//   position: fixed;
//   top: 0;
//   width: 100%;
//   height: 100%;
//   background-color: rgba(0,0,0,0.5);
//   opacity: 0;
// `;

// const BigTv = styled(motion.div)`
//   position: absolute;
//   width: 50vw;
//   min-height: 80vh;
//   left: 0;
//   right: 0;
//   margin: 0 auto;
//   border-radius: 15px;
//   display: flex;
//   flex-direction: column;
//   background-color: ${props => props.theme.black.lighter};
//   padding-bottom: 20px;
// `;

// const BigCover = styled.div`
//   width: 100%;
//   height: 400px;
//   background-size: cover;
//   background-position: center center;
//   border-radius: 20px;
// `;

// const BigTitle = styled.h3`
//   color: ${props => props.theme.white.lighter};
//   padding: 20px;
//   font-size: 46px;
//   position: relative;
//   top: -400px;
// `;

// const BigOverview = styled.p`
//   margin-top: -70px;
//   padding: 20px;
//   font-size: 16px;
//   position: relative;
//   top: -10px;
// `;

// const ExtraInfo = styled.div`
//   padding: 20px;
//   color: ${props => props.theme.white.lighter};
// `;

// const Review = styled.div`
//   padding: 12px;
//   margin: 8px 10px;
//   background: rgba(255,255,255,0.08);
//   border-radius: 10px;
//   color: ${props => props.theme.white.lighter};
//   font-size: 14px;
//   h4 {
//     margin-bottom: 6px;
//     font-size: 15px;
//     color: gold;
//   }
//   p {
//     font-style: italic;
//   }
// `;

// // Variants
// const rowVariants = {
//   hidden: { x: window.outerWidth + 5 },
//   visible: { x: 0 },
//   exit: { x: -window.outerWidth - 5 },
// };

// const boxVariants = {
//   normal: { scale: 1, y: 0 },
//   hover: {
//     scale: 1.3,
//     y: -50,
//     transition: { delay: 0.3, duration: 0.3 },
//   },
// };

// const InfoVariants = {
//   hover: { opacity: 1, transition: { delay: 0.3, duration: 0.3 } },
// };

// const offset = 6;


// interface Provider {
//   provider_id: number;
//   provider_Title: string;
//   logo_path: string;
// }

// interface TvSliderProps {
//   title: string;
//   tv?: IgetAiringTodayTV["results"];
//   index: number;
//   setIndex: React.Dispatch<React.SetStateAction<number>>;
//   leaving: boolean;
//   setLeaving: React.Dispatch<React.SetStateAction<boolean>>;
//   onBoxClicked: (id: number) => void;
// }


// // Slider Component

// function TvSlider({ 
//   title, 
//   tv, 
//   index, 
//   setIndex, 
//   leaving, 
//   setLeaving, 
//   onBoxClicked 
// }: TvSliderProps) {
//   const increaseIndex = () => {
//     if (!tv || leaving) return;
//     setLeaving(true);
//     const totaltv = tv.length - 1;
//     const maxIndex = Math.floor(totaltv / offset) - 1;
//     setIndex(index === maxIndex ? 0 : index + 1);
//     setLeaving(false);
//   };

//   const decreaseIndex = () => {
//     if (!tv || leaving) return;
//     setLeaving(true);
//     const totaltv = tv.length - 1;
//     const maxIndex = Math.floor(totaltv / offset) - 1;
//     setIndex(index === 0 ? maxIndex : index - 1);
//     setLeaving(false);
//   };

//   return (
//     <Slider>
//       <SliderTitle>{title}</SliderTitle>
//       <ArrowButton position="left" onClick={decreaseIndex}>◀</ArrowButton>
//       <ArrowButton position="right" onClick={increaseIndex}>▶</ArrowButton>
//       <AnimatePresence initial={false} onExitComplete={() => setLeaving(false)}>
//         <Row
//           variants={rowVariants}
//           initial="hidden"
//           animate="visible"
//           exit="exit"
//           transition={{ type: "tween", duration: 1 }}
//           key={index}
//         >
//           {tv?.slice(offset * index, offset * index + offset).map(tv:IgetAiringTodayTV["results"][number] => (
//             <Box
//               key={tv.id}
//               onClick={() => onBoxClicked(tv.id)}
//               $bgPhoto={makeImagePath(tv.backdrop_path, "w500")}
//               whileHover="hover"
//               variants={boxVariants}
//             >
//               <Info variants={InfoVariants}>
//                 <h4>{tv.name}</h4>
//               </Info>
//             </Box>
//           ))}
//         </Row>
//       </AnimatePresence>
//       <button onClick={increaseIndex}>Next</button>
//     </Slider>
//   );
// }

// function Home() {
//   const history = useHistory();
//   const bigTvMatch = useRouteMatch<{ tvId: string }>("/tv/:tvId");
//   const { scrollY } = useScroll();

//   // Queries
//  // TV 리스트
// const { data: detailData } = useQuery({
//   queryKey: ["tvDetail", bigTvMatch?.params.tvId],
//   queryFn: () => getTVDetail(Number(bigTvMatch?.params.tvId)),
//   enabled: !!bigTvMatch?.params.tvId,
// });

// const { data: providersData } = useQuery({
//   queryKey: ["tvProviders", bigTvMatch?.params.tvId],
//   queryFn: () => getTVProviders(Number(bigTvMatch?.params.tvId)),
//   enabled: !!bigTvMatch?.params.tvId,
// });

// const { data: reviewData } = useQuery({
//   queryKey: ["tvReviews", bigTvMatch?.params.tvId],
//   queryFn: () => getTVReviews(Number(bigTvMatch?.params.tvId)),
//   enabled: !!bigTvMatch?.params.tvId,
// });

// const { data: videoData } = useQuery({
//   queryKey: ["tvVideos", bigTvMatch?.params.tvId],
//   queryFn: () => getTVVideos(Number(bigTvMatch?.params.tvId)),
//   enabled: !!bigTvMatch?.params.tvId,
// });
// // 영화 슬라이더 상태 관리
//   const [nowIndex, setNowIndex] = useState(0);
//   const [nowLeaving, setNowLeaving] = useState(false);

//   const [upcomingIndex, setUpcomingIndex] = useState(0);
//   const [upcomingLeaving, setUpcomingLeaving] = useState(false);

//   const [popularIndex, setPopularIndex] = useState(0);
//   const [popularLeaving, setPopularLeaving] = useState(false);

//   const [topRatedIndex, setTopRatedIndex] = useState(0);
//   const [topRatedLeaving, setTopRatedLeaving] = useState(false);

//   const onBoxClicked = (tvId: number) => {
//     history.push(`/tv/${tvId}`);
//   };

//   const onOverlayClick = () => history.push("/");

//   // 모든 영화 합치기 (상세 모달용)
//   const allTvs = [
//     ...(airingData?.results || []),
//     ...(onAirData?.results || []),
//     ...(popularData?.results || []),
//     ...(topRatedData?.results || []),
//   ];

//   const clickedTv =
//     bigTvMatch?.params.tvId &&
//     allTvs.find((tv) => tv.id === +bigTvMatch.params.tvId);

//   return (
//     <Wrapper>
//       {isLoading ? (
//         <Loader>Loading...</Loader>
//       ) : (
//         <>
//           <Banner
//             onClick={() => setNowIndex((prev) => prev + 1)}
//             $bgPhoto={makeImagePath(data?.results[0]?.backdrop_path || "")}
//           >
//             <Title>{airingData?.results[0]?tv.name}</Title>
//             <Overview>{airingData?.results[0]?.overview}</Overview>
//           </Banner>

//           {/* 슬라이더들 */}
//           <TvSlider
//             title="🎬 Now Playing"
//             tv={airingData?.results}
//             index={nowIndex}
//             setIndex={setNowIndex}
//             leaving={nowLeaving}
//             setLeaving={setNowLeaving}
//             onBoxClicked={onBoxClicked}
//           />

//           <TvSlider
//             title="📅 Upcoming"
//             tv={upcomingData?.results}
//             index={upcomingIndex}
//             setIndex={setUpcomingIndex}
//             leaving={upcomingLeaving}
//             setLeaving={setUpcomingLeaving}
//             onBoxClicked={onBoxClicked}
//           />

//           <TvSlider
//             title="🔥 Popular"
//             tv={popularData?.results}
//             index={popularIndex}
//             setIndex={setPopularIndex}
//             leaving={popularLeaving}
//             setLeaving={setPopularLeaving}
//             onBoxClicked={onBoxClicked}
//           />

//           <TvSlider
//             title="⭐ Top Rated"
//             tv={topRatedData?.results}
//             index={topRatedIndex}
//             setIndex={setTopRatedIndex}
//             leaving={topRatedLeaving}
//             setLeaving={setTopRatedLeaving}
//             onBoxClicked={onBoxClicked}
//           />

//           {/* 상세 모달 */}
//           <AnimatePresence>
//             {bigTvMatch && clickedTv ? (
//               <>
//                 <Overlay
//                   onClick={onOverlayClick}
//                   exit={{ opacity: 0 }}
//                   animate={{ opacity: 1 }}
//                 />
//                 <BigTv style={{ top: scrollY.get() + 100 }} layoutId={bigTvMatch.params.tvId}>
//                   <BigCover
//                     style={{
//                       backgroundImage: `linear-gradient(to top, black, transparent),
//                       url(${makeImagePath(clickedTv.backdrop_path, "w500")})`,
//                     }}
//                   />
//                   <BigTitle>
//                     {clicked}tv.name
//                     <span style={{ color: "gold", fontSize: "20px", marginLeft: "10px" }}>
//                       ⭐ {clickedTv.vote_average?.toFixed(1)}
//                     </span>
//                   </BigTitle>
//                   <BigOverview>{clickedTv.overview}</BigOverview>
//                   <ExtraInfo>
//                     <p>개봉일: {clickedTv.first_air_date}</p>
//                     <p>인기도: {clickedTv.popularity}</p>

//                     {/* OTT 제공사 */}
//                     <div style={{ display: "flex", gap: "10px", marginTop: "10px" }}>
//                       {providersData?.results?.KR?.flatrate?.length ? (
//                         providersData.results.KR.flatrate.map((provider: Provider) => (
//                           <img
//                             key={provider.provider_id}
//                             src={`https://image.tmdb.org/t/p/w200${provider.logo_path}`}
//                             alt={provider.provider_Title}
//                             style={{ height: "40px", cursor: "pointer" }}
//                             onClick={() => window.open(providersData.results.KR.link, "_blank")}
//                           />
//                         ))
//                       ) : (
//                         <p style={{ color: "gray" }}>현재 OTT 정보 없음</p>
//                       )}
//                     </div>
//                   </ExtraInfo>

//                   {/* 리뷰 섹션 */}
//                   <div style={{ marginTop: "20px", maxHeight: "200px", overflowY: "auto" }}>
//                     <h3 style={{ color: "white", marginLeft: "20px" }}>📝 Review</h3>
//                     {reviewData?.results?.length ? (
//                       reviewData.results.slice(0, 3).map((review) => (
//                         <Review key={review.id}>
//                           <h4>{review.author}</h4>
//                           <p>
//                             {review.content.length > 250
//                               ? review.content.slice(0, 250) + "..."
//                               : review.content}
//                           </p>
//                         </Review>
//                       ))
//                     ) : (
//                       <p style={{ color: "gray", marginTop: "10px", marginLeft: "20px" }}>
//                         아직 리뷰가 없어요!
//                       </p>
//                     )}
//                   </div>
//                 </BigTv>
//               </>
//             ) : null}
//           </AnimatePresence>
//         </>
//       )}
//     </Wrapper>
//   );
// }

// export default Home;


// // import { useQuery } from "@tanstack/react-query";
// // import styled from "styled-components";
// // import { motion, AnimatePresence, useScroll } from "framer-motion";
// // import { getAiringTodayTV, , getTVVideos, getTvReviews, getTVDetail, getTVProviders, getUpcomingtv, getPopularTV, getTopRatedTV } from "../api";
// // import type { IgetAiringTodayTV, Result, IGetVideosResult, IGetReviewsResult  } from "../api";
// // import { makeImagePath } from "../utils";
// // import { useState } from "react";
// // import { useHistory, useRouteMatch } from "react-router-dom";
// // // import ReactPlayer from 'react-player';

// // const Wrapper = styled.div`
// //   background: black;
// //   min-height: 100vh;
// // `;

// // const Loader = styled.div`
// //   height: 20vh;
// //   display: flex;
// //   justify-content: center;
// //   align-items: center;
// // `;
// //  // 메인 포스터가 들어가는 배너
// // const Banner = styled.div<{ $bgPhoto: string }>`
// //   flex: 1;
// //   height: 100vh; /* svh 대신 vh 사용 */
// //   display: flex;
// //   flex-direction: column;
// //   justify-content: center;
// //   padding: 60px;
// //   background-image: url(${props => `https://image.tmdb.org/t/p/original${props.$bgPhoto}`});
// //   background-size: cover;
// // `;
// // // main poster font
// // const Title = styled.div`
// //   font-size: 60px;
// //   font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif ;
// //   margin-bottom: 20px;
// // `;

// // const Overview = styled.p`
// //   font-size: 25px;

// //   width: 50%;
// // `;

// // const Slider = styled.div`
// //   position: relative;
// //   margin-top: -100px;
// //   height: 300px; /* Row 높이만큼 공간 확보 */
// //   /* overflow: hidden; 넘치는 부분 잘라내기 */
// //   overflow-y: visible; /* 위로 튀어나오는 건 보이게 */
// // `;

// // const Row = styled(motion.div)`
// //   display: grid;
// //   gap: 5px;
// //   grid-template-columns: repeat(6, 1fr);
// //   position: absolute;
// //   width: 100%;
// //   overflow: visible;
// // `;

// // const Box = styled(motion.div)<{ $bgPhoto: string}>`
// //   border-radius: 10px;
// //   background-color: white;
// //   background-image: url(${props => props.$bgPhoto});
// //   background-size: cover;
// //   background-position: center center;
// //   height: 200px;
// //   font-size: 66px;
// //   cursor: pointer;
// //   &:first-child {
// //     transform-origin: center left;
// //   }
// //   &:last-child {
// //     transform-origin: center right;
// //   }

// // `;

// // const Info = styled(motion.div)`
// //   padding: 10px;
// //   background-color: ${props => props.theme.black.lighter};
// //   opacity: 0;
// //   position: absolute;
// //   width: 100%;
// //   bottom: 0;
// //   h4 {
// //     text-align: center;
// //     font-size: 18px;
// //   }
// //   `;

// // const Overlay = styled(motion.div)`
// //   position: fixed;
// //   top: 0;
// //   width: 100%;
// //   height: 100%;
// //   background-color: rgba(0,0,0,0.5);
// //   opacity: 0;
// //   `;

// // const BigTv = styled(motion.div)`
// //   position: absolute;
// //   width: 50vw;
// //   min-height: 80vh;
// //   left: 0;
// //   right: 0;
// //   margin: 0 auto;
// //   border-radius: 15px;

// //   display: flex;
// //   flex-direction: column;
// //   background-color: ${(props) => props.theme.black.lighter};
// //   padding-bottom: 20px;
// // `;

// // // 클릭 시, 포스터 사진
// // const BigCover = styled.div`
// //   width: 100%;
// //   background-size: cover;
// //   background-position: center center;
// //   border-radius: 20px;
// //   height: 400px;
// // `;

// // // 포스터 각 요소 클릭 시
// //  const BigTitle = styled.h3`
// //   color: ${(props) => props.theme.white.lighter};
// //   padding: 20px;
// //   font-size: 46px;
// //   position: relative;
// //   top: -400px;
// // `;



// // const BigOverview = styled.p`
  
// //   margin-top: -70px; // 설명 위로 올리기용
// //    padding: 20px;
// //    position: relative;
// //   font-size: 16px; 
// //   top: -10px; // 개봉일 위로 올리기용
// // `;

// // // // 포스터 아래 설명
// // // const BigOverview = styled.p`
// // //   padding: 20px;
// // //   position: relative;
// // //   top: -50px;
// // //   color: ${(props) => props.theme.white.lighter};
// // // `;

// //   const rowVariants = {
// //   hidden: {
// //     x: window.outerWidth + 5,
// //   },
// //   visible: {
// //     x: 0,
// //   },
// //   exit: {
// //     x: -window.outerWidth - 5,
// //   },
// // };

// // const boxVariants = {
// //   normal: {
// //     scale: 1,
// //     y:0
// //    ,
// //   },
// //   hover: {
// //     scale: 1.3,
// //     y: -50,
 

// //     transition: {
// //       delay: 0.3,
// //       duration: 0.3, 
   
// //     }
// //   }
// // }

// // const InfoVariants = {
// //   hover: {
// //     opacity: 1,
// //    transition: {
// //       delay: 0.3,
// //       duration: 0.3, 
   
// //     }
// // }}

// //   const ExtraInfo = styled.div`
// //   padding: 20px;
// //   color: ${(props) => props.theme.white.lighter};

// // `;

// //  const Review = styled.div`

// //   padding: 12px;
// //   margin: 8px 10px;
// //   background: rgba(255,255,255,0.08);
// //   border-radius: 10px;
// //   color: ${(props) => props.theme.white.lighter};
// //   font-size: 14px;
// //   h4 {
// //     margin-bottom: 6px;
    
// //     font-size: 15px;
// //     color: gold;
// //   }
// //   p {
// //     font-style: italic;
// //   }
// // `;


// // const offset = 6;


// // function Home() {
// //   const history = useHistory();
// //   const bigTvMatch = useRouteMatch<{tvId: string}>("/tv/:tvId");
  
// //   const { scrollY } = useScroll();
// //   const { data, isLoading } = useQuery<IgetAiringTodayTV, Result>({
// //   queryKey: ["tv", "nowPlaying"],
// //   queryFn: getAiringTodayTV, ,
// //   });
  
// // const { data: videoData } = useQuery<IGetVideosResult>({
// //   queryKey: ["tvVideos", bigTvMatch?.params.tvId],
// //   queryFn: () => getTVVideos(Number(bigTvMatch?.params.tvId)),
// //   enabled: !!bigTvMatch?.params.tvId, // tvId 있을 때만 실행
// // });

// // const { data: reviewData } = useQuery<IGetReviewsResult>({
// //   queryKey: ["tvReviews", bigTvMatch?.params.tvId],
// //   queryFn: () => getTvReviews(Number(bigTvMatch?.params.tvId)),
// //   enabled: !!bigTvMatch?.params.tvId,
// // });

// // const { data: detailData } = useQuery({
// //   queryKey: ["tvDetail", bigTvMatch?.params.tvId],
// //   queryFn: () => getTVDetail(Number(bigTvMatch?.params.tvId)),
// //   enabled: !!bigTvMatch?.params.tvId,
// // });


// // const { data: providersData } = useQuery({
// //   queryKey: ["tvProviders", bigTvMatch?.params.tvId],
// //   queryFn: () => getTVProviders(Number(bigTvMatch?.params.tvId)),
// //   enabled: !!bigTvMatch?.params.tvId,
// // });


// // const { data: upcomingData } = useQuery<IgetAiringTodayTV, Result>({
// //   queryKey: ["tv", "upcoming"],
// //   queryFn: getUpcomingtv,
// // });

// // const { data: popularData } = useQuery<IgetAiringTodayTV, Result>({
// //   queryKey: ["tv", "popular"],
// //   queryFn: getPopularTV,
// // });

// // const { data: topRatedData } = useQuery<IgetAiringTodayTV, Result>({
// //   queryKey: ["tv", "topRated"],
// //   queryFn: getTopRatedTV,
// // });

// // //section 별 상태 추가 
// //   const [nowIndex, setNowIndex] = useState(0);
// //   const [nowLeaving, setNowLeaving] = useState(false);
  
// //   const [upcomingIndex, setUpcomingIndex] = useState(0);
// //   const [upcomingLeaving, setUpcomingLeaving] = useState(false);

// //   const [popularIndex, setPopularIndex] = useState(0);
// //   const [popularLeaving, setPopularLeaving] = useState(false);

// //   const [topRatedIndex, setTopRatedIndex] = useState(0);
// //   const [topRatedLeaving, setTopRatedLeaving] = useState(false);

// //   const increasenowIndex = () => {
// //    if(data) {
// //       if (nowLeaving) return;
        
// //       togglenowLeaving();
// //       const totaltv = data?.results.length - 1;
// //       const maxnowIndex = Math.floor(totaltv / offset) -1;
// //       setNowIndex((prev) => (prev === maxnowIndex ? 0 : prev + 1));

// //     }
// //   };

// //   function TvSlider({
// //   Title,
// //   tv,
// //   index,
// //   setIndex,
// //   leaving,
// //   setLeaving,
// //   onBoxClicked,
// // }: {
// //   Title: string;
// //   tv?: IgetAiringTodayTV, Result["results"];
// //   index: number;
// //   setIndex: React.Dispatch<React.SetStateAction<number>>;
// //   leaving: boolean;
// //   setLeaving: React.Dispatch<React.SetStateAction<boolean>>;
// //   onBoxClicked: (id: number) => void;
// // }) {
// //   const increaseIndex = () => {
// //     if (tv) {
// //       if (leaving) return;
// //       setLeaving(true);
// //       const totaltv = tv.length - 1;
// //       const maxIndex = Math.floor(totaltv / offset) - 1;
// //       setIndex(index === maxIndex ? 0 : index + 1);
// //       setLeaving(false);
// //     }
// //   };


// //   return (
// //     <Slider>
// //       <h2 style={{ color: "white", marginLeft: "20px" }}>{Title}</h2>
// //       <AnimatePresence initial={false} onExitComplete={() => setLeaving(false)}>
// //         <Row
// //           variants={rowVariants}
// //           initial="hidden"
// //           animate="visible"
// //           exit="exit"
// //           transition={{ type: "tween", duration: 1 }}
// //           key={index}
// //         >
// //           {tv?.slice(offset * index, offset * index + offset).map((tv) => (
// //             <Box
// //               key={tv.id}
// //               onClick={() => onBoxClicked(tv.id)}
// //               $bgPhoto={makeImagePath(tv.backdrop_path, "w500")}
// //               whileHover="hover"
// //               variants={boxVariants}
// //             >
// //               <Info variants={InfoVariants}><h4>{tv.name}</h4></Info>
// //             </Box>
// //           ))}
// //         </Row>
// //       </AnimatePresence>
// //       <button onClick={increaseIndex}>Next</button>
// //     </Slider>
// //   );
// // }
// //   const togglenowLeaving =  () => setNowLeaving((prev) => !prev);
// //   const onBoxClicked = (tvId:number) => {
// //     history.push(`/tv/${tvId}`);

// //   }
// //   const onOverlayClick = () => history.push("/");
  

// // // 영화 정보 띄우기(Now Playing + Upcoming + Popular + Top Rated)
// //   const allTvs = [
// //   ...(data?.results || []),
// //   ...(upcomingData?.results || []),
// //   ...(popularData?.results || []),
// //   ...(topRatedData?.results || []),
// // ];


// //   const clickedTv = bigTvMatch?.params.tvId 
// //   && allTvs.find((tv) => tv.id === +bigTvMatch.params.tvId);

// //   // const clickedTv =bigTvMatch?.params.tvId && data?.results.find((tv) => tv.id === +bigTvMatch.params.tvId)



// //   return (
// //     <Wrapper>
// //       {isLoading ? (
// //         <Loader>Loading...</Loader>
// //       ) : (
// //         <>
// //           <Banner
// //             onClick={increasenowIndex}
// //             $bgPhoto={makeImagePath(data?.results[0]?.backdrop_path || "")}
// //           >
       
// //             <Title>{data?.results[0]?tv.name}</Title>
// //             <Overview>{data?.results[0]?.overview}</Overview>
// //           </Banner>
// //           <Slider>
// //              <h2 style={{color:"white", marginLeft:"20px"}}>🎬 Now Playing</h2>
 
            
// //             <AnimatePresence
// //               initial={false}
// //               onExitComplete={togglenowLeaving} // 애니메이션 끝나면 다시 클릭 가능
// //             >
// //               <Row
// //                 variants={rowVariants}
// //                 initial="hidden"
// //                 animate="visible"
// //                 exit="exit"
// //                 transition={{ type: "tween", duration: 1 }}
// //                 key={nowIndex}
// //               >
// //                 {data?.results.slice(1).slice(offset*nowIndex, offset*nowIndex+offset)
// //                 .map((tv) => (
// //                   <Box 
// //                     layoutId={tv.id + ""}
// //                     key={tv.id}
// //                     whileHover="hover"
// //                     initial="normal"
// //                     animate="normal"
// //                     variants={boxVariants}
// //                     onClick={() => onBoxClicked(tv.id)}
// //                     transition={{type: "tween"}}
// //                     $bgPhoto={makeImagePath(tv?.backdrop_path, "w500")}
// //                       ><Info variants={InfoVariants}>
// //                         <h4>{tv.name}</h4> </Info>
// //                   </Box>
// //                 ))}
// //               </Row>
// //             </AnimatePresence>
// //           </Slider>
// // <TvSlider
// //   Title="🎬 Now Playing"
// //   tv={data?.results}
// //   index={nowIndex}
// //   setIndex={setNowIndex}
// //   leaving={nowLeaving}
// //   setLeaving={setNowLeaving}
// //   onBoxClicked={onBoxClicked}
// // />

// // <TvSlider
// //   Title="📅 Upcoming"
// //   tv={upcomingData?.results}
// //   index={upcomingIndex}
// //   setIndex={setUpcomingIndex}
// //   leaving={upcomingLeaving}
// //   setLeaving={setUpcomingLeaving}
// //   onBoxClicked={onBoxClicked}
// // />

// // <TvSlider
// //   Title="🔥 Popular"
// //   tv={popularData?.results}
// //   index={popularIndex}
// //   setIndex={setPopularIndex}
// //   leaving={popularLeaving}
// //   setLeaving={setPopularLeaving}
// //   onBoxClicked={onBoxClicked}
// // />

// // <TvSlider
// //   Title="⭐ Top Rated"
// //   tv={topRatedData?.results}
// //   index={topRatedIndex}
// //   setIndex={setTopRatedIndex}
// //   leaving={topRatedLeaving}
// //   setLeaving={setTopRatedLeaving}
// //   onBoxClicked={onBoxClicked}
// // />

// //           <AnimatePresence>
// //            { bigTvMatch ? (
// //           <>
// //           <Overlay onClick={onOverlayClick} 
// //           exit={ {opacity:0} }
// //           animate={{opacity: 1}}></Overlay>
// //             <BigTv style={{ top: scrollY.get() + 100 }} layoutId={bigTvMatch.params.tvId}>
// //   {clickedTv && (
// // <><BigCover
// //   style={{
// //     backgroundImage: `linear-gradient(to top, black, transparent),
// //     url(${makeImagePath(clickedTv.backdrop_path,"w500")})`,
// //   }}
// // />
// //       <BigTitle>
        
// //         {clickedTvtv.name}
// //         <span style={{ color: "gold", fontSize: "20px", marginLeft: "10px" }}>
// //           ⭐ {clickedTv.vote_average?.toFixed(1)}
// //         </span>
// //       </BigTitle> 
// //       <BigOverview>{/* 🎬 배급사 표시: 지금은 제거 */}{clickedTv.overview}</BigOverview>
// //       <ExtraInfo >
// //         <p>개봉일: {clickedTv.first_air_date}</p>
// //         <p>인기도: {clickedTv.popularity}</p>


// //   {/* 🎬 시청 가능한 플랫폼 */}
// // <div style={{ display: "flex", gap: "10px", marginTop: "10px" }}>
// //   {providersData?.results?.KR?.flatrate?.length ? (
// //   providersData.results.KR.flatrate.map((provider) => (
// //    <img
// //     key={provider.provider_id}
// //     src={`https://image.tmdb.org/t/p/w200${provider.logo_path}`}
// //     alt={provider.provider_Title}
// //     style={{ height: "40px", cursor: "pointer" }}
// //     onClick={() => window.open(providersData.results.KR.link, "_blank")}
// //   />
// //   ))
// // ) : (
// //   <p style={{ color: "gray" }}>현재 OTT 정보 없음</p>
// // )}


// // </div>
// // {/* <div style={{ display: "flex", gap: "10px", marginTop: "10px" }}>
// // <button
// //   onClick={() =>
// //     window.open(
// //       `https://www.cgv.co.kr/search/?query=${encodeURIComponent(clickedTvtv.name)}`,
// //       "_blank"
// //     )
// //   }
// // >
// //   CGV
// // </button>
// // <button
// //   onClick={() =>
// //     window.open(
// //       `https://www.lottecinema.co.kr/LCHS/Search/tv?searchText=${encodeURIComponent(clickedTvtv.name)}`,
// //       "_blank"
// //     )
// //   }
// // >
// //   롯데시네마
// // </button>
// // </div> */}




// //       </ExtraInfo>

// // {/* 📝 리뷰 섹션 */}
// // <div style={{ marginTop: "20px", maxHeight: "200px", overflowY: "auto" }}>
// //   <h3 style={{ color: "white", marginLeft:"20px" }}>📝 Review</h3>
// //   {reviewData?.results?.length ? (
// //     reviewData.results.slice(0, 3).map((review) => (
// //       <Review key={review.id}>
// //         <h4>{review.author}</h4>
// //         <p>
// //           {review.content.length > 250
// //             ? review.content.slice(0, 250) + "..."
// //             : review.content}
// //         </p>
// //       </Review>
// //     ))
// //   ) : (
// //     <p style={{ color: "gray", marginTop:"10px",marginLeft: "20px" }}>아직 리뷰가 없어요!</p>
// //   )}
// // </div>

// //     </>
// //   )}
// // </BigTv>
// //               </>
// //             ) : null}
// //           </AnimatePresence>
// //         </>
// //       )}
// //     </Wrapper>
// //   );
// // }

// // export default Home;
