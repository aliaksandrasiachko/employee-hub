import {defineConfig,devices} from '@playwright/test';
// Run npm run build first. Use an isolated production server without Supabase credentials.
export default defineConfig({
 testDir:'./tests/e2e',fullyParallel:true,workers:2,retries:0,expect:{timeout:15000},
 use:{baseURL:'http://127.0.0.1:3100',...devices['Desktop Chrome'],launchOptions:process.env.CHROMIUM_EXECUTABLE?{executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox','--disable-dev-shm-usage']}:{}},
 webServer:{command:'npm run start -- --hostname 127.0.0.1 --port 3100',url:'http://127.0.0.1:3100/en/preview',reuseExistingServer:false,timeout:120000,env:{NEXT_PUBLIC_SUPABASE_URL:'',NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:''}}
});
