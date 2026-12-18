import { predict } from './physics'
self.onmessage = ({ data }) => self.postMessage({ ...predict(data.u, data.id), version: data.version })
