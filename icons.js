/* Família única de ícones: grade 24, área útil 18-20, traço 1.75, pontas redondas. */
(function(){
var R=function(x,y,w,h,r){return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'"/>'},C=function(x,y,r){return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'"/>'},P=function(d){return '<path d="'+d+'"/>'};
var spark=P("M11 4l1.7 4.8L17.5 10.5l-4.8 1.7L11 17l-1.7-4.8L4.500 10.500l4.800-1.700zM18.500 15.500v5M16 18h5");
var type=P("M5 7V5h14v2M12 5v14M9 19h6"),scis=C(6,6.5,2.5)+C(6,17.5,2.5)+P("M8.2 7.8L20 17M8.2 16.2L20 7");
var cc=R(3,5,18,14,3)+P("M7 11h4M14 11h3M7 15h2M12 15h5");
var sliders=P("M4 7h9M17 7h3M4 17h3M11 17h9")+C(15,7,2)+C(9,17,2);
var folder=P("M3 7a2 2 0 0 1 2-2h4l2 2.500h8a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z");
var pencil=P("M4 20l1-4L15.500 5.500a2.100 2.100 0 0 1 3 3L8 19zM13.500 7.500l3 3");
var undo=P("M9 5L4 10l5 5M4 10h10a6 6 0 0 1 0 12h-2"),redo=P("M15 5l5 5-5 5M20 10H10a6 6 0 0 0 0 12h2");
var trash=P("M4 7h16M9 7V4h6v3M6.500 7l1 13h9l1-13M10 11v5M14 11v5"),close=P("M6 6l12 12M18 6L6 18");
var split=P("M12 3v18M8 7H4v10h4M16 7h4v10h-4"),play=P("M8 5.500v13l10.500-6.500z");
var full=P("M9 4H4v5M15 4h5v5M20 15v5h-5M4 15v5h5"),stars=P("M12 3.500l2.600 5.300 5.900.900-4.300 4.100 1 5.800-5.200-2.700-5.200 2.700 1-5.800-4.300-4.100 5.900-.900z");
var wand=P("M4 20L15 9M13 7l4 4M18 3v4M16 5h4M7 4v3M5.500 5.500h3M20 13v3M18.500 14.500h3");
var audio=P("M9 18V5l10-2v13")+C(6,18,3)+C(16,16,3),mais=P("M5 12h.010M12 12h.010M19 12h.010");
var res=R(3,3,18,18,4)+P("M9 15l6-6M10 9h5v5");
var T={"início":P("M4 10.500L12 4l8 6.500V19a1 1 0 0 1-1 1h-4.500v-6h-5v6H5a1 1 0 0 1-1-1z"),"projetos":folder,"meus projetos":folder,"editor":pencil,"mais":mais,
"editar":scis,"cortar silêncios":P("M3 10v4M7.500 6v12M12 10v4M16.500 6v12M21 10v4"),"áudio":audio,"texto":type,"adicionar texto":R(3,4,18,16,3)+P("M12 8.500v7M8.500 12h7"),
"efeitos":spark,"efeitos de legenda":spark,"legendas":cc,"legendas automáticas":cc,"filtros":C(9,9,5.5)+C(15,9,5.5)+C(12,15,5.5),"ajustar":sliders,
"qualidade":P("M6 4h12l3 5-9 11L3 9zM3 9h18"),"qualidade de estúdio":P("M6 4h12l3 5-9 11L3 9zM3 9h18"),"ampliar resolução":res,
"rosto natural":C(12,12,9)+P("M8.500 14.500c2 2 5 2 7 0M9 9.500v.500M15 9.500v.500"),"modelos":R(4,4,7,7,2)+R(13,4,7,7,2)+R(4,13,7,7,2)+R(13,13,7,7,2),
"fontes":P("M3 18L8 6l5 12M5 14h6M21 11v7")+C(18,14.5,3),"estilos":P("M12 3a9 9 0 1 0 0 18c1.500 0 2-1 1.500-2.200-.600-1.500.300-2.800 2-2.800H18a3 3 0 0 0 3-3c0-5.500-4-10-9-10z")+C(7.5,11,.8)+C(10.5,7.5,.8)+C(15,7.8,.8),
"estilo":wand,"animações":P("M3 8h5M2 12h5M3 16h5")+C(15.5,12,6),"editar legendas":P("M20 11V8a3 3 0 0 0-3-3H6a3 3 0 0 0-3 3v8a3 3 0 0 0 3 3h4M7 10h8M7 14h4M13 20l.800-3 5-5a1.600 1.600 0 0 1 2.200 2.200l-5 5z"),
"ia":spark,"abrir ia":spark,"melhores momentos":stars,"capa":R(3,4,18,16,3)+C(8.5,9.5,1.5)+P("M4 18l5.500-5.500 3.500 3.500 3-3 4.500 4.500"),
"dividir":split,"dividir no cursor":split,"juntar":P("M3 12h7M7 9l3 3-3 3M21 12h-7M17 9l-3 3 3 3M12 4v3M12 17v3"),"duplicar":R(8,8,12,12,3)+P("M16 5a2 2 0 0 0-2-1H6a2 2 0 0 0-2 2v8a2 2 0 0 0 1 2"),
"excluir":trash,"apagar trecho selecionado":trash,"remover palavras extras":trash,"girar":P("M19 12a7 7 0 1 1-2.200-5.100M19 4v4h-4"),"espelhar":P("M12 3v18M8 7l-5 10h5zM16 7l5 10h-5z"),
"trechos":R(3,7,18,10,2)+P("M9 7v10M15 7v10"),"tudo":R(4,4,16,16,4)+P("M8 12l3 3 5-6"),
"desfazer":undo,"refazer":redo,"fechar":close,"voltar":P("M15 5l-7 7 7 7"),"voltar ao assistente":close,"concluir e fechar o painel":P("M5 12.500l4.500 4.500L19 7.500"),
"reproduzir":play,"pausar":P("M8 5v14M16 5v14"),"tela cheia":full,"buscar na fala":C(11,11,6.5)+P("M16 16l4.500 4.500"),"ir ao início":P("M6 5v14M18 6l-8 6 8 6z"),"ir ao fim":P("M18 5v14M6 6l8 6-8 6z"),
"atalhos e ajuda":C(12,12,9)+P("M9.500 9.500a2.500 2.500 0 1 1 3.500 2.300c-.700.300-1 .900-1 1.700M12 17v.100"),"selecionar":P("M6 3l13 9-6 1-3 6z"),"ditar pedido":R(9,3,6,11,3)+P("M5 11a7 7 0 0 0 14 0M12 18v3"),"enviar":P("M12 19V5M6 11l6-6 6 6")};
var SYM={"i-play":play,"i-pause":T["pausar"],"i-undo":undo,"i-redo":redo,"i-cur":T["selecionar"],"i-cut":scis,"i-split":split,"i-trash":trash,"i-spark":spark,"i-scis":scis,"i-type":cc,"i-wand":wand,"i-t":type,"i-up":T["enviar"],"i-send":T["enviar"],"i-mic":T["ditar pedido"],"i-x":close,"i-start":T["ir ao início"],"i-end":T["ir ao fim"],"i-full":full};
function paint(s,d){if(s.dataset.ic===d.length+"")return;s.dataset.ic=d.length;s.setAttribute("viewBox","0 0 24 24");s.innerHTML=d;s.classList.add("ic2")}
function run(){
for(var id in SYM){var y=document.getElementById(id);if(y&&!y.dataset.ic){y.dataset.ic=1;y.setAttribute("viewBox","0 0 24 24");y.innerHTML='<g fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">'+SYM[id]+'</g>'}}
document.querySelectorAll("button").forEach(function(b){var s=b.querySelector("svg");if(!s||s.querySelector("use")||b.querySelectorAll("svg:not(.hchev)").length>1)return;
var k=(b.textContent.trim()||b.getAttribute("aria-label")||"").toLowerCase();if(!T[k])k=(b.getAttribute("aria-label")||"").toLowerCase();if(T[k])paint(s,T[k])})}
var q=false;new MutationObserver(function(){if(!q){q=true;requestAnimationFrame(function(){q=false;run()})}}).observe(document.body,{childList:true,subtree:true});run();
window.CutAIIcons=T;
})();
