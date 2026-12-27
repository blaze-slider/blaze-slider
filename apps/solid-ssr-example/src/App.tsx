import { createRouter } from '@solidjs/router'
import { Loading } from 'solid-js'
import 'blaze-slider/dist/blaze.css'
import '../../style.css'
import Home from './routes/index'
import More from './routes/more'

const Router = createRouter({
  routes: [
    { path: '/', component: Home },
    { path: '/more', component: More },
  ],
})

export default function App() {
  return (
    <Router>
      {(props) => (
        <>
          <nav>
            <a href="/">One</a> <a href="/more">More</a>
          </nav>
          <Loading>{props.children}</Loading>
        </>
      )}
    </Router>
  )
}
