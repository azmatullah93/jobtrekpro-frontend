import Pusher from 'pusher-js'
import api from './axios'

// Pusher.logToConsole = true

const pusher = new Pusher(import.meta.env.VITE_PUSHER_APP_KEY, {
  cluster: import.meta.env.VITE_PUSHER_APP_CLUSTER,
  authorizer: (channel, options) => ({
    authorize: (socketId, callback) => {
      console.log('Authorizing channel', { channel })

      api
        .post('pusher', {
          socketId: socketId,
          channel: channel.name
        })
        .then((res: { data: { auth: string } }) => {
          callback(null, res.data.auth as any)
        })
        .catch((err) => {
          callback(err, null)
        })
    }
  })
})

export default pusher
