import 'styled-components';

declare module 'styled-components' {
  export interface DefaultTheme {
    black: {
      lighter: string;
      darker: string;
    };
    white: {
      lighter: string;
      darker: string;
    };
    red: {
      lighter: string;
      darker: string;
    };
  }
}