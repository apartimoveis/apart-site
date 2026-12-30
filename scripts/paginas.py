#!/usr/bin/env python3
"""Cria a página de cada imóvel publicado no CRM (título, descrição, dados para o Google e mapa do site).
Roda sozinho pelo GitHub Actions. Usa index.html como modelo e só mexe nas páginas que ele mesmo criou."""
import html, json, os, re, sys, urllib.request

SITE = "https://apartimoveisimob.com.br/"
CRM = "https://crm.apartimoveisimob.com.br"
FIXAS = ["atlanta-ii", "life-residence", "acqua-venture-america"]  # feitas à mão, não são tocadas
RESERVADAS = set(FIXAS) | {"index", "obrigado"}
MANIFESTO = "paginas-geradas.json"
TEXTOS = {  # título e descrição escritos à mão
    "vertex-getulio": ["Apartamento de 2 quartos no Centro, Feira de Santana/BA | Vertex Getúlio", "Apartamento de 2 quartos, com vaga e opção com varanda, no Vertex Getúlio, Centro de Feira de Santana/BA. A partir de 39,13 m², com piscina e academia. Fale com a Apart Imóveis."],
    "mon-jardin": ["Lotes em condomínio de alto padrão no Papagaio, Feira de Santana/BA | Mon Jardin", "Lotes a partir de 210 m² no Mon Jardin, condomínio fechado de alto padrão próximo à Av. Fraga Maia, Feira de Santana/BA. Financiamento direto com a construtora. Fale com a Apart Imóveis."],
    "smart-artemia": ["Apartamento de 2 quartos com varanda no SIM, Feira de Santana/BA | Smart Artêmia", "Apartamento de 2 quartos com varanda e vaga no Smart Artêmia, bairro SIM, a cerca de 100 m da Av. Artêmia Pires, Feira de Santana/BA. Piscina, academia e coworking. Fale com a Apart Imóveis."],
}

def txt(v):
    return " ".join(v.split()) if isinstance(v, str) else ""

def fotos(c):
    return [int(x) for x in (c.get("ordem") or []) if str(x).isdigit() and int(x) > 0]

def dados(item):
    c = item.get("conteudo") or {}
    card = c.get("card") or {}
    slug = item["slug"]
    codigo = txt(str(item.get("codigo") or ""))
    nome = txt(card.get("nome")) or txt(item.get("nome")) or txt(c.get("titulo"))
    if card.get("nome") == "":  # o site esconde o nome deste imóvel
        nome = "Cód. " + codigo
    selo = txt(card.get("selo")) or "Apartamento em condomínio"
    if selo == "Aluguel":
        selo = "Imóvel para alugar"
    bairro = txt(card.get("bairro")) or txt(item.get("bairro"))
    onde = (f" no bairro {bairro}" if bairro else "") + ", Feira de Santana/BA"
    titulo, desc = TEXTOS.get(slug, (None, None))
    if not titulo:
        titulo = f"{selo}{onde} | {nome}"
        texto = c.get("texto") or []
        frase = txt(texto[0]) if texto and card.get("nome") != "" else ""
        frase = frase or f"{nome}: {selo.lower()}{onde}."
        if len(frase) > 160:
            frase = frase[:160].rsplit(" ", 1)[0].rstrip(",;:.") + "..."
        desc = f"{frase} Fale com a Apart Imóveis."
    capa = str(c.get("capa") or "")
    capa = int(capa) if capa.isdigit() and int(capa) > 0 else fotos(c)[0]
    end = c.get("end") or []
    return {"slug": slug, "nome": nome, "titulo": titulo, "desc": desc, "img": f"{CRM}/public/catalogo/foto/{capa}",
            "rua": txt(end[0]) if end else ""}

def script_json(v):
    return json.dumps(v, ensure_ascii=False).replace("<", "\\u003c")

def trocar(s, padrao, novo):
    s, n = re.subn(padrao, lambda m: novo, s)
    if n != 1:
        sys.exit(f"index.html mudou: esperava 1 trecho {padrao!r}, achei {n}")
    return s

def pagina(base, d):
    url = SITE + d["slug"] + ".html"
    e = html.escape
    s = trocar(base, r"<title>[^<]*</title>", f"<title>{e(d['titulo'])}</title>")
    for attr, chave, valor in [("name", "description", d["desc"]), ("property", "og:url", url), ("property", "og:image", d["img"]),
                               ("property", "og:title", d["titulo"]), ("property", "og:description", d["desc"])]:
        s = trocar(s, rf'<meta {attr}="{chave}" content="[^"]*">', f'<meta {attr}="{chave}" content="{e(valor)}">')
    s = re.sub(r'<meta property="og:image:(width|height)" content="[^"]*">\n?', "", s)
    s = trocar(s, r'<link rel="canonical" href="[^"]*">', f'<link rel="canonical" href="{url}">')
    endereco = {"@type": "PostalAddress", "addressLocality": "Feira de Santana", "addressRegion": "BA", "addressCountry": "BR"}
    if d["rua"]:
        endereco["streetAddress"] = d["rua"]
    ld = {"@context": "https://schema.org", "@type": "RealEstateListing", "name": d["nome"], "url": url, "image": d["img"],
          "description": d["desc"], "about": {"@type": "Residence", "name": d["nome"], "address": endereco},
          "provider": {"@type": "RealEstateAgent", "name": "Apart Imóveis"}}
    i = s.index("<style>")
    s = s[:i] + f'<script type="application/ld+json">{script_json(ld)}</script>\n' + s[i:]
    seo = {d["slug"]: [d["titulo"], d["desc"]]}
    i = s.index("</head>")
    return (s[:i].rstrip("\n") + f'<script>window.APART_SEO={script_json(seo)};if(!location.hash)location.hash="#imovel-{d["slug"]}"</script>\n' + s[i:])

def main():
    if len(sys.argv) > 1:
        with open(sys.argv[1], encoding="utf-8") as f:
            resposta = json.load(f)
    else:
        req = urllib.request.Request(CRM + "/public/site/imoveis", headers={"User-Agent": "apart-site-paginas"})
        with urllib.request.urlopen(req, timeout=60) as r:
            resposta = json.load(r)
    itens = [i for i in resposta["items"]
             if re.fullmatch(r"[a-z0-9][a-z0-9-]{0,59}", i.get("slug") or "") and i["slug"] not in RESERVADAS
             and not i["slug"].startswith("google") and fotos(i.get("conteudo") or {})]
    if not itens:
        print("CRM não devolveu imóveis; nada foi alterado.")
        return
    try:
        with open(MANIFESTO) as f:
            antigas = json.load(f)
    except FileNotFoundError:
        antigas = []
    with open("index.html", encoding="utf-8") as f:
        base = f.read()
    novas = sorted(i["slug"] for i in itens)
    for i in itens:
        with open(i["slug"] + ".html", "w", encoding="utf-8") as f:
            f.write(pagina(base, dados(i)))
    for slug in set(antigas) - set(novas):  # imóvel que saiu do site
        if re.fullmatch(r"[a-z0-9-]+", slug) and slug not in RESERVADAS and os.path.exists(slug + ".html"):
            os.remove(slug + ".html")
    with open(MANIFESTO, "w") as f:
        json.dump(novas, f, indent=1)
        f.write("\n")
    urls = [SITE] + [SITE + s + ".html" for s in FIXAS + novas]
    with open("sitemap.xml", "w") as f:
        f.write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
                + "".join(f"<url><loc>{u}</loc></url>\n" for u in urls) + "</urlset>\n")
    print(f"{len(novas)} páginas: {', '.join(novas)}")

if __name__ == "__main__":
    main()
