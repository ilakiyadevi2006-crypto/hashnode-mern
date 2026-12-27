import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { randomUUID } from 'node:crypto'

const api = 'http://127.0.0.1:5098/api'
const widths = [1440,1024,768,390,320]
const button = (p,name)=>p.getByRole('button',{name,exact:true})
const link = (p,name)=>p.getByRole('link',{name,exact:true})
const field = (p,name)=>p.getByLabel(name,{exact:true})
const main = p=>p.getByRole('main')
const credentials = ()=>({email:randomUUID()+'@example.org',password:randomUUID()})
const title = 'A small guide to array mapping'
const source = '## Transform each item\n\nUse **map** to create a new array from a list of values.\n\n- Keep the original array\n- Return a new value\n\n```javascript\nconst doubled = [1, 2].map(n => n * 2)\n```'
async function login(p,user,register=false){
  await p.goto(register?'/register':'/login')
  if(register) await field(p,'Name').fill(user.name)
  await field(p,'Email').fill(user.email)
  await field(p,'Password').fill(user.password)
  await button(p,register?'Create account':'Log in').click()
}

async function checkPage(p,name,marker){
  await expect(marker).toBeVisible()
  await p.evaluate(()=>document.fonts.ready)
  for(const width of widths){
    await p.setViewportSize({width,height:900})
    await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))))
    const overflow = await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth)
    expect.soft(overflow,name+' '+width).toBeLessThanOrEqual(0)
    const audit = await new AxeBuilder({page:p}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze()
    const issues = audit.violations.map(v=>[v.id,v.nodes.slice(0,3).map(n=>[n.target,n.failureSummary])])
    expect.soft(issues,name+' '+width+' accessibility').toEqual([])
    if (process.env.CAPTURE && (width===1440 || width===390)){
      await p.screenshot({path:'../docs/screenshots/'+name+'-'+width+'.png',animations:'disabled'})
    }
  }
  await p.setViewportSize({width:1440,height:900})
  console.log(name, 'checked', widths.join('/'))
}

test('two accounts, publishing workflow and responsive routes',async({browser,page:a})=>{
  const second = await browser.newContext({baseURL:'http://127.0.0.1:5198'})
  const b = await second.newPage()
  const alice = {...credentials(),name:'River Lane'}
  const bob = {...credentials(),name:'Casey Lee'}
  await a.goto('/login')
  await checkPage(a,'login',field(a,'Email'))
  await a.goto('/register')
  await checkPage(a,'register',field(a,'Name'))
  await login(a,alice,true)
  await expect(a).toHaveURL(/\/$/)
  await login(b,alice,true)
  await expect(b.getByRole('alert')).toContainText('registered')
  await login(b,{...alice,password:randomUUID()})
  await expect(b.getByRole('alert')).toContainText('Invalid')
  await login(b,bob,true)
  await expect(b).toHaveURL(/\/$/)
  await b.getByRole('banner').getByRole('button',{name:'Log out'}).click()
  await login(b,bob)
  await expect(b).toHaveURL(/\/$/)
  await a.getByRole('banner').getByRole('button',{name:'Log out'}).click()
  await login(a,alice)
  await expect(a).toHaveURL(/\/$/)
  await a.goto('/dashboard')
  await a.reload()
  await expect(link(a,'Create New Article')).toBeVisible()
  await link(a,'Create New Article').click()
  await button(a,'Save as Draft').click()
  await expect(a.getByRole('alert')).toContainText('title')
  await field(a,'Article title').fill(title)
  await field(a,'Cover image URL').fill('http://127.0.0.1:5198/js.svg')
  await a.getByRole('combobox').fill('javascript')
  await button(a,'Add').click()
  await field(a,'Markdown content').fill(source)
  await checkPage(a,'editor',button(a,'Copy'))
  await main(a).getByRole('link',{name:'Dashboard'}).click()
  await button(a,'Keep editing').click()
  await expect(field(a,'Article title')).toHaveValue(title)
  const created = a.waitForResponse(r=>r.url()===api+'/posts' && r.request().method()==='POST')
  await button(a,'Save as Draft').click()
  const {post} = await (await created).json()
  const path = '/post/'+post.slug
  const profile = '/profile/'+post.author._id
  await expect(button(a,'Drafts 1')).toBeVisible()
  await b.goto('/editor/'+post._id)
  await expect(main(b)).toContainText('unavailable')
  for(const endpoint of ['/posts','/posts?search=array','/posts?tag=javascript','/tags/javascript/posts','/users/'+post.author._id]){
    const r = await b.request.get(api+endpoint)
    expect(r.status()).toBe(200)
    expect((await r.json()).posts).toHaveLength(0)
  }
  expect((await b.request.get(api+'/posts/'+post.slug)).status()).toBe(404)
  await link(a,'Edit').click()
  await expect(field(a,'Markdown content')).toHaveValue(source)
  await checkPage(a,'edit',button(a,'Publish'))
  await field(a,'Markdown content').fill(source+'\n\n*Each result is twice the input.*')
  await button(a,'Publish').click()
  await checkPage(a,'dashboard',button(a,'Published 1'))
  await a.goto('/settings')
  await field(a,'Display name').fill('River Stone')
  await field(a,'Biography').fill('Writing about JavaScript and web development.')
  await field(a,'Avatar URL').fill('http://127.0.0.1:5198/react.svg')
  await button(a,'Save changes').click()
  await checkPage(a,'settings',a.getByText('Profile saved.'))
  await b.goto('/')
  await checkPage(b,'feed',link(b,title))
  await field(b,'Search articles').fill('mapping')
  await field(b,'Search articles').press('Enter')
  await expect(main(b)).toContainText('Search results')
  await expect(link(b,title)).toBeVisible()
  await b.goto('/tags')
  await checkPage(b,'tags',link(b,'#javascript 1 published article'))
  await link(b,'#javascript 1 published article').click()
  await checkPage(b,'tag',link(b,title))
  await link(b,title).click()
  await checkPage(b,'article',button(b,'Copy'))
  await expect(b.locator('pre span').first()).toBeVisible()
  await expect(b.locator('.prose em')).toContainText('twice')
  await link(b,'River Stone').click()
  await checkPage(b,'profile',link(b,title))
  await expect(main(b)).not.toContainText(alice.email)
  await expect(main(b)).toContainText('Writing about')
  await b.setViewportSize({width:320,height:800})
  await button(b,'Open navigation').click()
  await expect(b.getByRole('dialog')).toBeVisible()
  await b.keyboard.press('Escape')
  await expect(b.getByRole('dialog')).toBeHidden()
  await a.goto('/dashboard')
  await button(a,'Delete').click()
  await button(a,'Cancel').click()
  await button(a,'Delete').click()
  await button(a,'Delete article').click()
  await expect(button(a,'All Posts 0')).toBeVisible()
  await b.goto(path)
  await expect(main(b)).toContainText('Post not found')
  await a.getByRole('banner').getByRole('button',{name:'Log out'}).click()
  for(const path of ['/dashboard','/editor/new','/editor/'+post._id,'/settings']){
    await a.goto(path)
    await expect(a).toHaveURL(/\/login$/)
  }
  await second.close()
})

test('network delay, retry, keyboard, invalid session and empty search',async({page})=>{
  let release
  const hold = new Promise(resolve=>{release=resolve})
  await page.route(api+'/posts',async route=>{await hold;await route.abort()},{times:1})
  await page.goto('/')
  await expect(main(page).getByRole('status')).toBeVisible()
  release()
  await expect(main(page).getByRole('alert')).toBeVisible()
  await button(main(page),'Retry').click()
  await expect(main(page).getByRole('alert')).toHaveCount(0)
  await page.keyboard.press('Control+k')
  await expect(field(page,'Search articles')).toBeFocused()
  await expect(page.getByRole('search')).toHaveCSS('box-shadow', /rgb/)
  await field(page,'Search articles').fill(randomUUID())
  await page.keyboard.press('Enter')
  await expect(main(page)).toContainText('No matching articles')
  await page.evaluate(()=>localStorage.setItem('hashnode.token','invalid'))
  await page.goto('/dashboard')
  await expect(page).toHaveURL(/\/login$/)
  await expect(page.getByRole('status')).toContainText('Session expired')
})

test('safe Markdown and broken image fallbacks', async({page})=>{
  await login(page,{...credentials(),name:'Editor'},true)
  await expect(page).toHaveURL(/\/$/)
  await page.goto('/editor/new')
  await field(page,'Cover image URL').fill('http://127.0.0.1:5198/missing.png')
  await expect(page.getByText('Image unavailable')).toBeVisible()
  await field(page,'Markdown content').fill('<script>void 0</script>\n\n[unsafe](javascript:void(0))\n\n![Missing diagram](http://127.0.0.1:5198/missing.png)')
  await expect(page.locator('.prose')).toContainText('Missing diagram')
  await expect(page.locator('.prose script, .prose [href^="javascript:"]')).toHaveCount(0)
})



