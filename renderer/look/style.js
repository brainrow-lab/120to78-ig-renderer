// 글씨체 두 가지(제목 Noto Serif KR, 나머지 Wanted Sans)와 카드·릴스가 같이 쓰는 모양
const C = require('./tokens.js'), { file } = require('./pick.js');
module.exports = `@font-face{font-family:"Noto Serif KR";src:url("${file('assets', 'NotoSerifKR.ttf')}");font-weight:200 900}
@font-face{font-family:"Wanted Sans";src:url("${file('assets', 'WantedSans-Bold.woff2')}") format("woff2");font-weight:700}
@font-face{font-family:"Wanted Sans";src:url("${file('assets', 'WantedSans-Medium.woff2')}") format("woff2");font-weight:500}
*{margin:0;padding:0;box-sizing:border-box}
html,body{background:${C.ground}}
#root{position:relative;overflow:hidden;font-family:"Wanted Sans","Noto Sans CJK KR",sans-serif;font-weight:500;letter-spacing:-.018em;word-break:keep-all;-webkit-font-smoothing:antialiased}
.page{position:absolute;inset:0;overflow:hidden;isolation:isolate}.dark{background:${C.ground};color:${C.ivory}}.paper{background:${C.paper};color:${C.ink}}
.cam,.glow,.turn,.half,.dye{position:absolute;inset:0}
.plate{position:absolute;inset:0;overflow:hidden}.dark .plate{mix-blend-mode:screen}.paper .plate,.half{mix-blend-mode:multiply}
.sheet{position:absolute}.ink{position:absolute;inset:0}.ink img{display:block;width:100%;height:100%}
.dark .ink{filter:grayscale(1) invert(1) contrast(1.55) brightness(.98) sepia(.06)}.dark .faintink .ink{filter:grayscale(1) invert(1) brightness(1.5) contrast(1.35) sepia(.06)}
.paper .ink{filter:grayscale(1) contrast(1.55) brightness(1.16)}.paper .deep .ink{filter:grayscale(1) contrast(2.3) brightness(1.02)}
.wipe{position:absolute;border-radius:50%;background:#fff;filter:blur(4px)}
.clone{position:absolute;-webkit-mask-image:radial-gradient(circle,#000 52%,transparent 72%);mask-image:radial-gradient(circle,#000 52%,transparent 72%)}
.tint{position:absolute;mix-blend-mode:multiply}.dye{mix-blend-mode:screen}
.tint.ache{background:radial-gradient(closest-side,${C.litPain} 0%,${C.litPain} 42%,rgba(255,255,255,0) 100%)}
.tint.cause{background:radial-gradient(closest-side,${C.lit} 0%,${C.lit} 46%,rgba(255,255,255,0) 100%)}
.paper .tint{mix-blend-mode:screen}.paper .tint.cause{background:radial-gradient(closest-side,${C.paperLit} 0%,${C.paperLit} 50%,rgba(0,0,0,0) 100%)}
svg.mark{position:absolute;left:0;top:0;overflow:visible}
h1,h2,.serif{font-family:"Noto Serif KR","Noto Serif CJK KR",serif;font-weight:600;letter-spacing:-.05em}h1 span,h2 span{display:block;white-space:nowrap}
.wrap,.wrap span{white-space:normal!important;text-wrap:balance}
.old i+i{display:none}.old.wrap i{top:27%}.old.wrap i+i{display:block;top:77%}
.dark .key{color:${C.accent}}.paper .key{color:${C.paperAccent}}
p{text-wrap:pretty}.dark p{color:${C.soft}}.paper p{color:${C.paperSoft}}
.photo{position:absolute;left:0;top:0}.photo img{position:absolute}.crop{position:absolute;inset:0 0 2px;overflow:hidden}.crop::after{content:"";position:absolute;inset:0;background:${C.glow}55}.crop.warm::after{opacity:.6}.veil{position:absolute;inset:0}`;
