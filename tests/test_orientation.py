"""Read-only browser regressions. Run against a local static server or an authorized preview."""
import os,re
from playwright.sync_api import sync_playwright,expect
URL=os.environ.get('OSOKI_URL','http://127.0.0.1:8765/')
cases={
'es':[('Dermatología','Dermatología (consulta)','Referencia de 2013','sin confirmar','Planta 5',1),('Admisión de Consultas Externas','Admisión de Consultas Externas','Plan de 2011','sin confirmar','Planta 0',1),('Hematología','Hematología (consulta)','Ubicación documental','verifica tu cita','Planta 4',2)],
'eu':[('Dermatologia','Dermatologia (kontsulta)','2013ko erreferentzia','baieztatu gabe','5. solairua',1),('Kanpo-kontsultetako onarpena','Kanpo-kontsultetako onarpena','2011ko plana','baieztatu gabe','0. solairua',1),('Hematologia','Hematologia (kontsulta)','Agiriko kokapena','egiaztatu hitzorduan','4. solairua',2)]}
with sync_playwright() as pw:
    for webgl in (False,True):
        args=['--no-sandbox','--disable-dev-shm-usage']+(['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] if webgl else ['--disable-webgl'])
        browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),headless=True,args=args)
        for width in (320,390,1366):
            for lang,queries in cases.items():
                ctx=browser.new_context(viewport={'width':width,'height':844 if width<500 else 900},reduced_motion='reduce')
                page=ctx.new_page();errors=[];page.on('pageerror',lambda e: errors.append(str(e)))
                page.goto(URL,wait_until='domcontentloaded');page.locator('#'+lang).click();page.locator('#sites [data-b=ce]').click()
                for query,name,evidence,qualifier,floor,nsteps in queries:
                    page.locator('#q').fill(query)
                    row=page.locator('#body button.row').filter(has_text=name).filter(has_text='Consultas Externas' if lang=='es' else 'Kanpo-kontsultak').first
                    expect(row).to_contain_text(evidence);expect(row).to_contain_text(floor);expect(row).to_contain_text(qualifier)
                    row.click();expect(page.locator('#body .hero')).to_contain_text(name);expect(page.locator('#body')).to_contain_text('2013' if 'Dermat' in name else '2011' if 'onarp' in name or 'Admisión' in name else '2024')
                    link=page.url;assert '#servicio-' in link,(name,link)
                    expect(page.locator('.steps li')).to_have_count(nsteps)
                    if nsteps==1: expect(page.locator('.steps')).to_contain_text('No se ha verificado el destino interior' if lang=='es' else 'Barruko helmuga ez dago egiaztatuta')
                    # exact selection survives reload and language selection.
                    page.reload(wait_until='domcontentloaded');expect(page.locator('#body .hero')).to_contain_text(name);assert page.url==link
                    expect(page.locator('.steps li')).to_have_count(nsteps)
                    if nsteps==1 and webgl:
                        expect(page.locator('#go')).to_contain_text('Recorrido hasta la entrada' if lang=='es' else 'Sarrerarainoko ibilbidea')
                    if not webgl: expect(page.locator('#go')).to_have_count(0)
                    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1')
                # old zone link and numbered floor list clearly distinguish evidence.
                page.goto(URL+'#consultas-k0');expect(page.locator('#body')).to_contain_text('Plantas de referencia' if lang=='es' else 'Erreferentziazko solairuak')
                expect(page.locator('#body')).to_contain_text('2011');expect(page.locator('#body')).to_contain_text('2013')
                page.locator('#floors [data-f="5"]').click();expect(page.locator('#body')).to_contain_text('Plantas de referencia' if lang=='es' else 'Erreferentziazko solairuak')
                expect(page.locator('#body')).to_contain_text('2013')
                assert not errors,errors
                print(f'PASS {lang} {width}px WebGL={webgl}',flush=True)
                ctx.close()
        browser.close()
