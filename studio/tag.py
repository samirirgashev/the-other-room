# adds data-t keys to every translatable element of index.html and writes en.tsv
import re,sys,html
D=sys.argv[1]; s=open(D+'/index.html').read()
out=[];cnt={};cur=['x'];EN=[]
def key(k):
    cnt[k]=cnt.get(k,0)+1; return f'{k}.{cnt[k]}'
def norm(t): return html.unescape(re.sub(r'\s+',' ',t).replace('<em>','*').replace('</em>','*').replace('<br>','/')).strip()
stop=s.index('<ul class="src"'); end=s.index('</ul>',stop)
def rep(m):
    g=m.group(0)
    if m.start()>stop and m.start()<end: return g
    if g.startswith('<section'):
        i=re.search(r'id="([^"]+)"',g); cur[0]=i.group(1) if i else 'post'; return g
    if g.startswith('<figure'):
        cur[0]=re.search(r'id="p-([^"]+)"',g).group(1) if 'id="p-' in g else 't0'; return g
    if g.startswith('</figure'): cur[0]+= '+'; return g
    if g.startswith('<img'):
        a=re.search(r' alt="([^"]*)"',g).group(1); k=cur[0]+'.alt'; EN.append((k,html.unescape(a))); return g.replace(' alt=',f' data-t="{k}" alt=')
    tag=m.group('tag'); k=key(cur[0]); EN.append((k,norm(m.group('body')))); return f'<{tag}{m.group("at")} data-t="{k}">{m.group("body")}</{tag}>'
s=re.sub(r'<section[^>]*>|<figure[^>]*>|</figure>|<img[^>]*>|<(?P<tag>p|cite|h1|h2|dt|dd)(?P<at>(?: class="[^"]*")?)>(?P<body>.*?)</(?P=tag)>',rep,s,flags=re.S)
open(D+'/index.html','w').write(s)
open('en.tsv','w').write('\n'.join(f'{a}\t{b}' for a,b in EN))
