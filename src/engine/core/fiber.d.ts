// Fiber 8 registers global JSX types. React's scoped JSX namespace also needs those elements.
import type {ThreeElements} from '@react-three/fiber';
declare module 'react' {
  namespace JSX { interface IntrinsicElements extends ThreeElements {} }
}
