# Mural Golden Rule (guardado)

Quadro que ficava no topo da página **Campanhas Sociais** (`/campanhas/`):
uma releitura em 3D, feita com pregos, da pintura *Golden Rule* (Norman
Rockwell, 1961). Ao clicar em "Conheça o significado desta obra", a animação
rodava e depois aparecia um texto sobre a obra e a ligação com o INKA.

Foi retirado da página, mas fica guardado aqui para uma possível volta. Nada
nesta pasta é carregado pelo site: o Django não procura templates nem
arquivos estáticos em `arquivados/`.

## O que tem aqui

| Arquivo | Onde ficava |
|---|---|
| `campanhas_mural.html` | Trechos de `forum/templates/forum/campanhas.html` (parte 1: bloco `head_extra`; parte 2: seção do mural e scripts) |
| `static/css/golden_rule_mural.css` | `forum/static/css/golden_rule_mural.css` |
| `static/js/golden_rule_mural.js` | `forum/static/js/golden_rule_mural.js` |
| `static/images/golden_rule_pregos.webp` | `forum/static/images/golden_rule_pregos.webp` |

## Como colocar de volta

1. Mova os três arquivos de `static/` para as pastas de origem:
   ```powershell
   Move-Item arquivados\mural-golden-rule\static\css\golden_rule_mural.css forum\static\css\
   Move-Item arquivados\mural-golden-rule\static\js\golden_rule_mural.js forum\static\js\
   Move-Item arquivados\mural-golden-rule\static\images\golden_rule_pregos.webp forum\static\images\
   ```
2. Em `forum/templates/forum/campanhas.html`:
   - logo abaixo de `{% extends "forum/base.html" %}`, adicione `{% load static %}`;
   - depois de `{% block titulo %}...{% endblock %}`, cole a **parte 1** de
     `campanhas_mural.html` (de `{% block head_extra %}` até o `{% endblock %}`);
   - logo depois de `{% block content %}`, antes da galeria
     (`<section class="camp-pagina" id="camp-galeria">`), cole a **parte 2**.
3. Rode os testes (`python manage.py test forum.tests` e `forum.test_e2e`)
   e abra `/campanhas/` para conferir.

## Pontos de atenção para uma volta

- O `golden_rule_mural.js` carrega o Three.js de um CDN externo
  (`https://unpkg.com/three@0.184.0/...`). Se o CDN estiver fora do ar ou
  bloqueado, o mural mostra só a imagem estática e o botão libera o texto.
- O `<style>` da parte 1 usa cores fixas (`#121314`, `#B9D188`...). A
  convenção do projeto é usar só as variáveis `--inka-*`; vale converter
  antes de trazer de volta.
- O botão "Explore as campanhas sociais" leva à âncora `#camp-galeria`, que
  continua existindo na galeria.
