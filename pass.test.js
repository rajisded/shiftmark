import test from 'node:test'
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import jsQR from 'jsqr'
import {readFile} from 'node:fs/promises'
test('offline pass on mobile and desktop',async t=>{
  const browser=await chromium.launch({channel:'chrome'})
  t.after(()=>browser.close())
  const page=await browser.newPage({viewport:{width:390,height:844}})
  await page.context().setOffline(true)
  await page.goto(new URL('./docs/index.html',import.meta.url).href)
  const checkWidth=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  await checkWidth()
  const verify=async()=>{
    const download=page.waitForEvent('download')
    await page.click('#save')
    const png=await readFile(await (await download).path())
    const [data,width,height]=await page.evaluate(async base64=>{
      const img=new Image()
      img.src='data:image/png;base64,'+base64
      await img.decode()
      const c=document.createElement('canvas')
      c.width=600
      c.height=614
      const ctx=c.getContext('2d')
      ctx.drawImage(img,0,614-img.height)
      return [Array.from(ctx.getImageData(0,0,600,614).data),600,614]
    },png.toString('base64'))
    return jsQR(new Uint8ClampedArray(data),width,height)?.data
  }
  assert.match(await verify(),/north shuttle sign at 11 PM\.$/)
  await page.click('#reset')
  assert.ok(await page.isDisabled('#save'))
  await page.fill('input','दिल्ली 🎵')
  await page.fill('[name=meet]','Gate 4 · 9 PM')
  assert.equal(await verify(),'NoBars / दिल्ली 🎵\n\nMEET\nGate 4 · 9 PM')
  await page.fill('[name=sets]','界'.repeat(140))
  assert.ok(await page.isDisabled('#save'))
  page.once('dialog',dialog=>dialog.accept())
  await page.click('#reset')
  await page.click('#reset')
  await page.setViewportSize({width:1360,height:1000})
  await checkWidth()
  if(process.env.PREVIEW) await page.screenshot({path:'preview.png',fullPage:true})
})
