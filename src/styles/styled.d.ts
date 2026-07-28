import 'styled-components'
import { darkTheme } from './theme'

declare module 'styled-components' {
  export interface DefaultTheme extends typeof darkTheme {}
}
