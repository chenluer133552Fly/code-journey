from pathlib import Path
from zipfile import ZipFile, ZIP_STORED, ZIP_DEFLATED
from base64 import b64encode
site=Path('whale-site')
assets=['index.html','cover.jpg','film.mp4','m/index.html','m/lite.mp4']
with ZipFile('鲸跃星河-网页发布包.zip','w') as output:
    for name in assets:
        output.write(site/name,name,compress_type=ZIP_DEFLATED if name=='index.html' else ZIP_STORED)
with ZipFile('鲸跃星河-网页发布包.zip') as output:
    assert output.namelist()==assets and output.testzip() is None
html=(site/'m/index.html').read_text(encoding='utf8')
film='data:video/mp4;base64,'+(b64encode((site/'m/lite.mp4').read_bytes()).decode())
html=html.replace('url(../cover.jpg?v=31)','var(--image)').replace('content="../cover.jpg"','content=""')
html=html.replace('href="lite.mp4"','href="#cinema"').replace('<label class="quality">','<label class="quality" hidden>')
html=html.replace("const liteURL='lite.mp4?v=31';","const liteURL='"+film+"';").replace("const hdURL='../film.mp4?v=31';","const hdURL=liteURL;")
out=Path('鲸跃星河-打开即看.html')
out.write_text(html,encoding='utf8')
for p in (out,Path('鲸跃星河-网页发布包.zip')):
    print(p.name,p.stat().st_size)
