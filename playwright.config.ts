import {defineConfig} from '@playwright/test'

export default defineConfig({
  workers:1,timeout:45000,
  use:{
    baseURL:'http://127.0.0.1:4178/review/',
    channel:process.env.PW_CHANNEL||undefined,
    launchOptions:{args:['--enable-unsafe-swiftshader']},
    contextOptions:{reducedMotion:'reduce'}
  },
  webServer:{
    command:'npm run preview -- --base /review/ --host 127.0.0.1 --port 4178 --strictPort',
    url:'http://127.0.0.1:4178/review/'
  }
})
