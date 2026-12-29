import {test,expect} from '@playwright/test';
test('home, service search, article and language navigation',async({page})=>{
 await page.goto('/en/preview');
 await expect(page.getByRole('heading',{name:'How can we help you?'})).toBeVisible();
 await page.getByRole('link',{name:/Housing & Relocation/}).click();
 await expect(page.getByRole('heading',{name:'Housing & Relocation'})).toBeVisible();
 await page.getByRole('link',{name:'Home',exact:true}).click();
 await page.getByRole('searchbox').fill('housing');
 await page.getByRole('button',{name:'Search'}).click();
 await expect(page.getByRole('heading',{name:'Housing & Relocation'})).toBeVisible();
 await expect(page.getByRole('heading',{name:'Accounting & Payroll'})).toHaveCount(0);
 await page.getByRole('link',{name:'Knowledge',exact:true}).click();
 await page.getByRole('link',{name:/Your first day/}).click();
 await expect(page.getByRole('heading',{name:'Your first day'})).toBeVisible();
 await page.getByRole('link',{name:'Русский'}).click();
 await expect(page.getByRole('heading',{name:'Ваш первый день'})).toBeVisible();
});
test('unconfigured login and protected workspace fail closed',async({page})=>{
 await page.goto('/en/login');
 await expect(page.getByText('Configuration required')).toBeVisible();
 await page.goto('/en/w/10000000-0000-0000-0000-000000000001');
 await expect(page).toHaveURL(/\/en\/login$/);
});
test('responsive mobile width and preview does not create real request',async({page})=>{
 await page.setViewportSize({width:375,height:812});
 await page.goto('/en/preview');
 await expect(page.getByRole('heading',{name:'How can we help you?'})).toBeVisible();
 const width=await page.evaluate(()=>({body:document.documentElement.scrollWidth,viewport:innerWidth}));
 expect(width.body).toBeLessThanOrEqual(width.viewport);
 await page.getByRole('link',{name:'New request'}).click();
 await expect(page).toHaveURL(/\/en\/login$/);
});
