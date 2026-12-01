# Yggdrasil browser check. Loads a real SillyTavern with the extension in a headless Chrome, fills a
# chat with sample messages and prints what the page ended up with (classes, sheets, failed files,
# console errors), then saves a screenshot beside this file. See dev/README.md for the set-up.
#   python3 test.py desktop|phone ["<js to run in the page>"] [messages=60] [screenshot suffix]
import sys, json, asyncio
from playwright.async_api import async_playwright
MODE=sys.argv[1] if len(sys.argv)>1 else 'desktop'
EXTRA=sys.argv[2] if len(sys.argv)>2 else ''
N=int(sys.argv[3]) if len(sys.argv)>3 else 60
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':390,'height':844} if MODE=='phone' else {'width':1400,'height':900}, is_mobile=(MODE=='phone'), has_touch=(MODE=='phone'), device_scale_factor=1)
        pg=await ctx.new_page()
        errs=[]
        pg.on('console', lambda m: errs.append(m.type+': '+m.text[:300]) if m.type in('error','warning') and ('ggdrasil' in m.text or 'lrt' in m.text) else None)
        pg.on('pageerror', lambda e: errs.append('PAGEERROR: '+str(e)[:300]))
        await pg.goto('http://127.0.0.1:8123/', wait_until='load')
        await pg.wait_for_selector('#lrt-panel', state='attached', timeout=60000)
        await pg.wait_for_timeout(4000)
        # dismiss any popups (onboarding etc.)
        for _ in range(4):
            btn=pg.locator('dialog[open] .popup-button-ok')
            if await btn.count():
                txt=await pg.locator('dialog[open]').first.inner_text()
                print('POPUP:', txt[:160].replace('\n',' | '))
                inp=pg.locator('dialog[open] input.popup-input')
                if await inp.count(): await inp.first.fill('Tester')
                await btn.first.click(); await pg.wait_for_timeout(600)
            else: break
        await pg.evaluate("""async (n)=>{ const c=SillyTavern.getContext(); const i=c.characters.findIndex(x=>x.name==='Seraphina'); await c.selectCharacterById? c.selectCharacterById(i) : 0; }""", N)
        await pg.wait_for_timeout(3000)
        await pg.evaluate("""async (n)=>{ const c=SillyTavern.getContext(); const lorem='The lantern light *flickers softly* across the glade. "Stay close," she says, her voice low. '; for(let k=0;k<n;k++){ const m={name:k%2?'Seraphina':c.name1,is_user:k%2===0,is_system:false,send_date:new Date().toISOString(),mes:lorem.repeat(1+k%4),extra:{}}; c.chat.push(m); c.addOneMessage(m,{scroll:false}); } }""", N)
        await pg.wait_for_timeout(1500)
        if EXTRA: 
            r=await pg.evaluate(EXTRA); print('EXTRA:', json.dumps(r)[:1500]); await pg.wait_for_timeout(1500)
        info=await pg.evaluate("""()=>{ const cs=(s,ps)=>{const e=document.querySelector(s); return e?getComputedStyle(e,ps||null):null};
          const mb=cs('#chat .mes:nth-child(5) .mes_block'); const bb=cs('body','::before');
          const sheets=[...document.querySelectorAll('link[id^=lrt-css]')].map(l=>l.id+'='+l.getAttribute('href').split('SillyTavern-Yggdrasil/')[1]);
          const failed=performance.getEntriesByType('resource').filter(e=>e.name.includes('Yggdrasil')&&e.responseStatus>=400).map(e=>e.name.split('Yggdrasil/')[1]);
          return {html:[...document.documentElement.classList].filter(c=>/lite|noblur|frost|ic-no|look-|lrt-on|mpanel|cv/.test(c)), sheets, failed, mes:document.querySelectorAll('#chat .mes').length,
            bf:mb&&mb.backdropFilter, shadow:mb&&mb.boxShadow.slice(0,60), cvis:cs('#chat .mes:nth-child(5)')?.contentVisibility, bodyBefore:bb&&bb.display+'/'+bb.content.slice(0,20), amb:cs('#lrt-ambient')?.display,
            old:!!SillyTavern.getContext().extensionSettings.asgardRail, v:SillyTavern.getContext().extensionSettings.yggdrasil.v323, phone:SillyTavern.getContext().extensionSettings.yggdrasil.ui.phone, pm:SillyTavern.getContext().extensionSettings.yggdrasil.ui.phoneMotion.noBlur }}""")
        print(json.dumps(info,indent=1))
        print('ERRS', errs[:10])
        await pg.screenshot(path=f'{__import__("os").path.dirname(__import__("os").path.abspath(__file__))}/{MODE}{sys.argv[4] if len(sys.argv)>4 else ""}.png')
        await b.close()
asyncio.run(main())
