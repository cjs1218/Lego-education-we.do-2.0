import re
B='node_modules/blockly/'
parts=[]
for f in ['blockly_compressed.js','blocks_compressed.js','javascript_compressed.js','msg/en.js']:
    js=open(B+f).read()
    js=re.sub(r'//# sourceMappingURL=.*','',js)
    assert '</script' not in js.lower(), f
    parts.append('<script>\n'+js+'\n</script>')
import base64, json
media={}
for f,mt in [('sprites.png','image/png'),('delete-icon.svg','image/svg+xml'),('foldout-icon.svg','image/svg+xml'),('resize-handle.svg','image/svg+xml'),('dropdown-arrow.svg','image/svg+xml'),('quote0.png','image/png'),('quote1.png','image/png'),('1x1.gif','image/gif')]:
    media[f]='data:%s;base64,%s'%(mt,base64.b64encode(open(B+'media/'+f,'rb').read()).decode())
parts.append('<script>window.HUB_MEDIA='+json.dumps(media)+';</script>')
s=open('src/app.html').read().replace('<!--BLOCKLY-->','\n'.join(parts))
open('index.html','w').write(s)
print(len(s))
