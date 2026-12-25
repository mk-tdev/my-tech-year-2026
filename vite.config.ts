import {defineConfig} from 'vite'
import {checkData} from './src/data'
checkData()
export default defineConfig({base:'./',build:{target:'es2022',assetsInlineLimit:1024}})
