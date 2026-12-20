import {visits} from './visits.js'
const install=server=>{server.middlewares.use(visits)}
export default {
  server:{watch:{ignored:['**/.visits/**']},fs:{deny:['.env','.env.*','*.{crt,pem}','**/.git/**','**/.visits/**']}},
  plugins:[{name:'visits',configureServer:install,configurePreviewServer:install}]
}
