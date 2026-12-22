import { renderToStaticMarkup } from 'react-dom/server'
import { prerenderToNodeStream } from 'react-dom/static'
import { StaticRouter } from 'react-router-dom'
import { text } from 'node:stream/consumers'
import App from './App'
import { StaticHead } from './components/PageHead'

export const head = (path, privateView = false) =>
  renderToStaticMarkup(<StaticHead path={path} privateView={privateView} />)

// Wait for the same lazy route components used in the browser. A broken
// route fails the release instead of publishing a loading placeholder.
export async function render(path) {
  const { prelude } = await prerenderToNodeStream(
    <StaticRouter location={path}>
      <App />
    </StaticRouter>,
    {
      progressiveChunkSize: 1024 * 1024,
      onError(error) {
        throw error
      },
    },
  )
  return text(prelude)
}
