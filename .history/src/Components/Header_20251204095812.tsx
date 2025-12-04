import styled from "styled-components";
import logoImg from "../assets/Logo.png";
import { motion, useAnimation, useScroll } from "framer-motion";
import { Link, useHistory, useRouteMatch } from "react-router-dom";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";


const Nav = styled(motion.nav)`
   display: flex;
   justify-content: space-between;
   align-items: center;
   position: fixed;
   width: 100%;
   top: 0;
   left: 0;
   height: 80px;
   font-size: 12px;
   color: black;
   z-index: 99;
`;


const Col = styled.div` 
   display: flex;
   align-items: center;

     &:last-child {
    padding-right: 40px; /* ✅ 오른쪽 여백 추가 */
  }

`;

const Logo = styled.img`
  width: 100px;   /* ✅ 크기 조절 가능 */
  height: auto;
  margin-right: 50px;
    transition: transform 0.3s ease, opacity 0.3s ease;

  &:hover {
    transform: scale(1.08);
    opacity: 0.9;
  }
`;

const StyledLink = styled(Link)`
  position: relative;   /* ✅ Circle 위치 기준 */
  text-decoration: none; /* ✅ 밑줄 제거 */
  color: inherit; /* ✅ 글자색을 부모 그대로 */
  font-weight: 500;
  transition: color 0.2s ease;

  &:hover {
    color: ${(props) => props.theme.red || "#e74c3c"}; /* ✅ 살짝 강조 */
  }
`;

const Items = styled.ul`
  display: flex;
  list-style: none;
`;

const Item = styled.li`
  margin-right: 20px;
  cursor: pointer;
  position: relative; 
  display: flex;
  justify-content: center;
  flex-direction: column;
  align-items: center;
`;

const Search = styled.form`
  color: white;
  display: flex;
  align-items: center;
  position: relative;
  svg {
    height: 25px;
    z-index: 3; /* ✅ svg 클릭 안 되는 문제 해결 */
    cursor: pointer; /* ✅ 클릭 가능 시각적 표시 */
  }
`;

const Circle = styled(motion.span)`
  position: absolute;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background-color: ${(props) => props.theme.red || "red"};
  bottom: -12px; /* 텍스트 아래쪽에 살짝 띄워줌 */
  left: 50%;
  transform: translateX(-50%); /* 정확히 중앙 정렬 */
  `;

// contents "Search" 용 창
const Input = styled(motion.input)`
  transform-origin: right center;
  position:absolute;
  padding: 5px 10px;
  padding-left: 30px;
  right:0px;
  border: 1px solid ${(props) => props.theme.white};
  z-index: -1; /* ✅ svg보다 뒤로 */

  `;
const navVariants = {
  top:{
    backgroundColor:"rgba(199, 236, 238, 1)",
  },
  scroll:{
    backgroundColor:"rgba(0,0,0,0)",
  },
};

interface IForm {
  keyword: string;
}

function Header() {
  const [searchOpen,setSearchOpen] = useState(false);
  const homeMatch = useRouteMatch("/");
  const tvMatch = useRouteMatch("/tv");
  const inputAnimation = useAnimation();
  const navAnimation = useAnimation();
  const { scrollY } = useScroll();
  const toggleSearch = () => {
    if(searchOpen) {
      inputAnimation.start({
        scaleX: 0,
      });
    } else {
      inputAnimation.start({ scaleX: 1});
    }
    setSearchOpen((prev) => (!prev));
   };
     useEffect(() => {
    // scrollY는 MotionValue<number>
    const unsubscribe = scrollY.on("change", (latest) => {
      if (latest > 80) {
        navAnimation.start("scroll");
      } else {
        navAnimation.start("top");
      }
    });

    return () => unsubscribe(); // ✅ cleanup
  }, [scrollY, navAnimation]);
  const history = useHistory();
  const { register, handleSubmit } = useForm<IForm>();
 
  const onValid = (data:IForm) => {
    console.log(data)
    history.push(`/search?keyword=${data.keyword}`)
  }

    return(
        <Nav
          variants={navVariants}
          animate={navAnimation} 
         initial={"top"}>
            <Col>
            <Link to="/">
             <Logo src={logoImg} alt="Logo"/>
             </Link>
             <Items>
           <Item>
    <StyledLink to="/">
      Home {homeMatch?.isExact && <Circle layoutId="circle"/>}
    </StyledLink>
  </Item>
  <Item>
    <StyledLink to="/tv">
      Tv Shows {tvMatch && <Circle layoutId="circle"/>}
    </StyledLink>
  </Item>
  </Items>
</Col>
<Col>
<Search onSubmit={handleSubmit(onValid)}>
 <motion.svg
    onClick={toggleSearch}
    data-slot="icon"
    fill="none"
    strokeWidth="1.5"
    stroke="black"
    viewBox="0 0 24 24"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    animate={{ x: searchOpen ? -155 : 0 }}
    transition={{ type: "tween", ease: "linear", duration: 0.3 }}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z"
    />
  </motion.svg>
   <Input
   {...register("keyword", {required: true, minLength: 2})}
    initial= {{ scaleX:0 }} // 돋보기 icon 눌러야만 나오게
    animate={inputAnimation}
    transition={{ duration: 0.3 }}
    placeholder="Search for movie or tv show..."
    // onClick={(e) => e.stopPropagation()} // ✅ 부모 클릭 이벤트 차단
    autoFocus={searchOpen}              // ✅ 열리면 자동 focus
   ></Input>
</Search>

            </Col>
        </Nav>
    );
}


export default Header;