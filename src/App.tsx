import { BrowserRouter as Router, Switch, Route } from "react-router-dom";
import Header from "./Components/Header";
import Home from "./Routes/Home";
import Search from "./Routes/Search";
import Tv from "./Routes/Tv";
import { ThemeProvider } from "styled-components";
import { theme } from "./theme";

function App() {
  return (
    <Router>
      <ThemeProvider theme={theme}><Header />
     <Switch>
  <Route path="/tv">
    <Tv />
  </Route>
  <Route path="/search/:movieId">
    <Search />
  </Route>
  <Route path="/search">
    <Search />
  </Route>
  <Route path={["/", "/movies/:movieId"]}>
    <Home />
  </Route>
</Switch>

      </ThemeProvider>
      
    </Router>
  );
}

export default App;