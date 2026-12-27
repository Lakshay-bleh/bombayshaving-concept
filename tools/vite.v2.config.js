import {defineConfig} from 'vite'
// version 2 (preview): source in tools/src-v2/, built into v2/ so the first version at "/" stays exactly as it was
export default defineConfig({base:'./',build:{outDir:'../../v2',emptyOutDir:true,assetsDir:'assets',modulePreload:{polyfill:false}}})
