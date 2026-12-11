/* Ask AI // Microscope Lab - Neubrutalist interface for OpenFlexure Connect.
 * Drop-in replacement for /assets/ask-ai-ui.js served by 192.168.0.23:5000.
 *
 * The microscope keeps its Vue controls and API calls. This asset applies one
 * Neubrutalist grammar across every tab: 3px black strokes, square corners,
 * flat fills and hard offset shadows. Buttons are ghost by default in light
 * mode and flip to inverted (black + yellow + red shadow) on hover; in dark
 * mode they are neo blue with a black hard shadow. Holding any button sinks
 * it in, releasing springs it back. Live previews use a dotted black field.
 * Ask AI, QR Share and Report are added to the rail as normal .ofm-tab panels.
 * There is no region selection - the live frame itself is sent to the Jetson
 * backend. The default URL is the free Tailscale Funnel, so the same tab works
 * on the LAN and from another state without changing settings.
 */
(() => {
  "use strict";

  /* qrcode-generator 1.4.4 - MIT License - Kazuhiko Arase
     https://github.com/kazuhikoarase/qrcode-generator
     Embedded so the QR tab works offline, with no server plugin. */
  var qrcode=function(){function i(t,r){function a(t,r){g=function(t){for(var r=new Array(t),e=0;e<t;e+=1){r[e]=new Array(t);for(var n=0;n<t;n+=1)r[e][n]=null}return r}(l=4*u+17),e(0,0),e(l-7,0),e(0,l-7),i(),o(),v(t,r),7<=u&&h(t),null==n&&(n=w(u,f,c)),d(n,r)}var u=t,f=y[r],g=null,l=0,n=null,c=[],s={},e=function(t,r){for(var e=-1;e<=7;e+=1)if(!(t+e<=-1||l<=t+e))for(var n=-1;n<=7;n+=1)r+n<=-1||l<=r+n||(g[t+e][r+n]=0<=e&&e<=6&&(0==n||6==n)||0<=n&&n<=6&&(0==e||6==e)||2<=e&&e<=4&&2<=n&&n<=4)},o=function(){for(var t=8;t<l-8;t+=1)null==g[t][6]&&(g[t][6]=t%2==0);for(var r=8;r<l-8;r+=1)null==g[6][r]&&(g[6][r]=r%2==0)},i=function(){for(var t=B.getPatternPosition(u),r=0;r<t.length;r+=1)for(var e=0;e<t.length;e+=1){var n=t[r],o=t[e];if(null==g[n][o])for(var i=-2;i<=2;i+=1)for(var a=-2;a<=2;a+=1)g[n+i][o+a]=-2==i||2==i||-2==a||2==a||0==i&&0==a}},h=function(t){for(var r=B.getBCHTypeNumber(u),e=0;e<18;e+=1){var n=!t&&1==(r>>e&1);g[Math.floor(e/3)][e%3+l-8-3]=n}for(e=0;e<18;e+=1){n=!t&&1==(r>>e&1);g[e%3+l-8-3][Math.floor(e/3)]=n}},v=function(t,r){for(var e=f<<3|r,n=B.getBCHTypeInfo(e),o=0;o<15;o+=1){var i=!t&&1==(n>>o&1);o<6?g[o][8]=i:o<8?g[o+1][8]=i:g[l-15+o][8]=i}for(o=0;o<15;o+=1){i=!t&&1==(n>>o&1);o<8?g[8][l-o-1]=i:o<9?g[8][15-o-1+1]=i:g[8][15-o-1]=i}g[l-8][8]=!t},d=function(t,r){for(var e=-1,n=l-1,o=7,i=0,a=B.getMaskFunction(r),u=l-1;0<u;u-=2)for(6==u&&(u-=1);;){for(var f=0;f<2;f+=1)if(null==g[n][u-f]){var c=!1;i<t.length&&(c=1==(t[i]>>>o&1)),a(n,u-f)&&(c=!c),g[n][u-f]=c,-1==(o-=1)&&(i+=1,o=7)}if((n+=e)<0||l<=n){n-=e,e=-e;break}}},w=function(t,r,e){for(var n=b.getRSBlocks(t,r),o=M(),i=0;i<e.length;i+=1){var a=e[i];o.put(a.getMode(),4),o.put(a.getLength(),B.getLengthInBits(a.getMode(),t)),a.write(o)}var u=0;for(i=0;i<n.length;i+=1)u+=n[i].dataCount;if(o.getLengthInBits()>8*u)throw"code length overflow. ("+o.getLengthInBits()+">"+8*u+")";for(o.getLengthInBits()+4<=8*u&&o.put(0,4);o.getLengthInBits()%8!=0;)o.putBit(!1);for(;!(o.getLengthInBits()>=8*u||(o.put(236,8),o.getLengthInBits()>=8*u));)o.put(17,8);return function(t,r){for(var e=0,n=0,o=0,i=new Array(r.length),a=new Array(r.length),u=0;u<r.length;u+=1){var f=r[u].dataCount,c=r[u].totalCount-f;n=Math.max(n,f),o=Math.max(o,c),i[u]=new Array(f);for(var g=0;g<i[u].length;g+=1)i[u][g]=255&t.getBuffer()[g+e];e+=f;var l=B.getErrorCorrectPolynomial(c),h=C(i[u],l.getLength()-1).mod(l);a[u]=new Array(l.getLength()-1);for(g=0;g<a[u].length;g+=1){var s=g+h.getLength()-a[u].length;a[u][g]=0<=s?h.getAt(s):0}}var v=0;for(g=0;g<r.length;g+=1)v+=r[g].totalCount;var d=new Array(v),w=0;for(g=0;g<n;g+=1)for(u=0;u<r.length;u+=1)g<i[u].length&&(d[w]=i[u][g],w+=1);for(g=0;g<o;g+=1)for(u=0;u<r.length;u+=1)g<a[u].length&&(d[w]=a[u][g],w+=1);return d}(o,n)};s.addData=function(t,r){var e=null;switch(r=r||"Byte"){case"Numeric":e=x(t);break;case"Alphanumeric":e=m(t);break;case"Byte":e=L(t);break;case"Kanji":e=D(t);break;default:throw"mode:"+r}c.push(e),n=null},s.isDark=function(t,r){if(t<0||l<=t||r<0||l<=r)throw t+","+r;return g[t][r]},s.getModuleCount=function(){return l},s.make=function(){if(u<1){for(var t=1;t<40;t++){for(var r=b.getRSBlocks(t,f),e=M(),n=0;n<c.length;n++){var o=c[n];e.put(o.getMode(),4),e.put(o.getLength(),B.getLengthInBits(o.getMode(),t)),o.write(e)}var i=0;for(n=0;n<r.length;n++)i+=r[n].dataCount;if(e.getLengthInBits()<=8*i)break}u=t}a(!1,function(){for(var t=0,r=0,e=0;e<8;e+=1){a(!0,e);var n=B.getLostPoint(s);(0==e||n<t)&&(t=n,r=e)}return r}())},s.createTableTag=function(t,r){t=t||2;var e="";e+='<table style="',e+=" border-width: 0px; border-style: none;",e+=" border-collapse: collapse;",e+=" padding: 0px; margin: "+(r=void 0===r?4*t:r)+"px;",e+='">',e+="<tbody>";for(var n=0;n<s.getModuleCount();n+=1){e+="<tr>";for(var o=0;o<s.getModuleCount();o+=1)e+='<td style="',e+=" border-width: 0px; border-style: none;",e+=" border-collapse: collapse;",e+=" padding: 0px; margin: 0px;",e+=" width: "+t+"px;",e+=" height: "+t+"px;",e+=" background-color: ",e+=s.isDark(n,o)?"#000000":"#ffffff",e+=";",e+='"/>';e+="</tr>"}return e+="</tbody>",e+="</table>"},s.createSvgTag=function(t,r,e,n){var o={};"object"==typeof t&&(t=(o=t).cellSize,r=o.margin,e=o.alt,n=o.title),t=t||2,r=void 0===r?4*t:r,(e="string"==typeof e?{text:e}:e||{}).text=e.text||null,e.id=e.text?e.id||"qrcode-description":null,(n="string"==typeof n?{text:n}:n||{}).text=n.text||null,n.id=n.text?n.id||"qrcode-title":null;var i,a,u,f,c=s.getModuleCount()*t+2*r,g="";for(f="l"+t+",0 0,"+t+" -"+t+",0 0,-"+t+"z ",g+='<svg version="1.1" xmlns="http://www.w3.org/2000/svg"',g+=o.scalable?"":' width="'+c+'px" height="'+c+'px"',g+=' viewBox="0 0 '+c+" "+c+'" ',g+=' preserveAspectRatio="xMinYMin meet"',g+=n.text||e.text?' role="img" aria-labelledby="'+p([n.id,e.id].join(" ").trim())+'"':"",g+=">",g+=n.text?'<title id="'+p(n.id)+'">'+p(n.text)+"</title>":"",g+=e.text?'<description id="'+p(e.id)+'">'+p(e.text)+"</description>":"",g+='<rect width="100%" height="100%" fill="white" cx="0" cy="0"/>',g+='<path d="',a=0;a<s.getModuleCount();a+=1)for(u=a*t+r,i=0;i<s.getModuleCount();i+=1)s.isDark(a,i)&&(g+="M"+(i*t+r)+","+u+f);return g+='" stroke="transparent" fill="black"/>',g+="</svg>"},s.createDataURL=function(o,t){o=o||2,t=void 0===t?4*o:t;var r=s.getModuleCount()*o+2*t,i=t,a=r-t;return I(r,r,function(t,r){if(i<=t&&t<a&&i<=r&&r<a){var e=Math.floor((t-i)/o),n=Math.floor((r-i)/o);return s.isDark(n,e)?0:1}return 1})},s.createImgTag=function(t,r,e){t=t||2,r=void 0===r?4*t:r;var n=s.getModuleCount()*t+2*r,o="";return o+="<img",o+=' src="',o+=s.createDataURL(t,r),o+='"',o+=' width="',o+=n,o+='"',o+=' height="',o+=n,o+='"',e&&(o+=' alt="',o+=p(e),o+='"'),o+="/>"};var p=function(t){for(var r="",e=0;e<t.length;e+=1){var n=t.charAt(e);switch(n){case"<":r+="&lt;";break;case">":r+="&gt;";break;case"&":r+="&amp;";break;case'"':r+="&quot;";break;default:r+=n}}return r};return s.createASCII=function(t,r){if((t=t||1)<2)return function(t){t=void 0===t?2:t;var r,e,n,o,i,a=1*s.getModuleCount()+2*t,u=t,f=a-t,c={"██":"█","█ ":"▀"," █":"▄","  ":" "},g={"██":"▀","█ ":"▀"," █":" ","  ":" "},l="";for(r=0;r<a;r+=2){for(n=Math.floor((r-u)/1),o=Math.floor((r+1-u)/1),e=0;e<a;e+=1)i="█",u<=e&&e<f&&u<=r&&r<f&&s.isDark(n,Math.floor((e-u)/1))&&(i=" "),u<=e&&e<f&&u<=r+1&&r+1<f&&s.isDark(o,Math.floor((e-u)/1))?i+=" ":i+="█",l+=t<1&&f<=r+1?g[i]:c[i];l+="\n"}return a%2&&0<t?l.substring(0,l.length-a-1)+Array(1+a).join("▀"):l.substring(0,l.length-1)}(r);t-=1,r=void 0===r?2*t:r;var e,n,o,i,a=s.getModuleCount()*t+2*r,u=r,f=a-r,c=Array(t+1).join("██"),g=Array(t+1).join("  "),l="",h="";for(e=0;e<a;e+=1){for(o=Math.floor((e-u)/t),h="",n=0;n<a;n+=1)i=1,u<=n&&n<f&&u<=e&&e<f&&s.isDark(o,Math.floor((n-u)/t))&&(i=0),h+=i?c:g;for(o=0;o<t;o+=1)l+=h+"\n"}return l.substring(0,l.length-1)},s.renderTo2dContext=function(t,r){r=r||2;for(var e=s.getModuleCount(),n=0;n<e;n++)for(var o=0;o<e;o++)t.fillStyle=s.isDark(n,o)?"black":"white",t.fillRect(n*r,o*r,r,r)},s}i.stringToBytes=(i.stringToBytesFuncs={default:function(t){for(var r=[],e=0;e<t.length;e+=1){var n=t.charCodeAt(e);r.push(255&n)}return r}}).default,i.createStringToBytes=function(u,f){var i=function(){function t(){var t=r.read();if(-1==t)throw"eof";return t}for(var r=S(u),e=0,n={};;){var o=r.read();if(-1==o)break;var i=t(),a=t()<<8|t();n[String.fromCharCode(o<<8|i)]=a,e+=1}if(e!=f)throw e+" != "+f;return n}(),a="?".charCodeAt(0);return function(t){for(var r=[],e=0;e<t.length;e+=1){var n=t.charCodeAt(e);if(n<128)r.push(n);else{var o=i[t.charAt(e)];"number"==typeof o?(255&o)==o?r.push(o):(r.push(o>>>8),r.push(255&o)):r.push(a)}}return r}};var r,t,a=1,u=2,o=4,f=8,y={L:1,M:0,Q:3,H:2},e=0,n=1,c=2,g=3,l=4,h=5,s=6,v=7,B=(r=[[],[6,18],[6,22],[6,26],[6,30],[6,34],[6,22,38],[6,24,42],[6,26,46],[6,28,50],[6,30,54],[6,32,58],[6,34,62],[6,26,46,66],[6,26,48,70],[6,26,50,74],[6,30,54,78],[6,30,56,82],[6,30,58,86],[6,34,62,90],[6,28,50,72,94],[6,26,50,74,98],[6,30,54,78,102],[6,28,54,80,106],[6,32,58,84,110],[6,30,58,86,114],[6,34,62,90,118],[6,26,50,74,98,122],[6,30,54,78,102,126],[6,26,52,78,104,130],[6,30,56,82,108,134],[6,34,60,86,112,138],[6,30,58,86,114,142],[6,34,62,90,118,146],[6,30,54,78,102,126,150],[6,24,50,76,102,128,154],[6,28,54,80,106,132,158],[6,32,58,84,110,136,162],[6,26,54,82,110,138,166],[6,30,58,86,114,142,170]],(t={}).getBCHTypeInfo=function(t){for(var r=t<<10;0<=d(r)-d(1335);)r^=1335<<d(r)-d(1335);return 21522^(t<<10|r)},t.getBCHTypeNumber=function(t){for(var r=t<<12;0<=d(r)-d(7973);)r^=7973<<d(r)-d(7973);return t<<12|r},t.getPatternPosition=function(t){return r[t-1]},t.getMaskFunction=function(t){switch(t){case e:return function(t,r){return(t+r)%2==0};case n:return function(t,r){return t%2==0};case c:return function(t,r){return r%3==0};case g:return function(t,r){return(t+r)%3==0};case l:return function(t,r){return(Math.floor(t/2)+Math.floor(r/3))%2==0};case h:return function(t,r){return t*r%2+t*r%3==0};case s:return function(t,r){return(t*r%2+t*r%3)%2==0};case v:return function(t,r){return(t*r%3+(t+r)%2)%2==0};default:throw"bad maskPattern:"+t}},t.getErrorCorrectPolynomial=function(t){for(var r=C([1],0),e=0;e<t;e+=1)r=r.multiply(C([1,w.gexp(e)],0));return r},t.getLengthInBits=function(t,r){if(1<=r&&r<10)switch(t){case a:return 10;case u:return 9;case o:case f:return 8;default:throw"mode:"+t}else if(r<27)switch(t){case a:return 12;case u:return 11;case o:return 16;case f:return 10;default:throw"mode:"+t}else{if(!(r<41))throw"type:"+r;switch(t){case a:return 14;case u:return 13;case o:return 16;case f:return 12;default:throw"mode:"+t}}},t.getLostPoint=function(t){for(var r=t.getModuleCount(),e=0,n=0;n<r;n+=1)for(var o=0;o<r;o+=1){for(var i=0,a=t.isDark(n,o),u=-1;u<=1;u+=1)if(!(n+u<0||r<=n+u))for(var f=-1;f<=1;f+=1)o+f<0||r<=o+f||0==u&&0==f||a==t.isDark(n+u,o+f)&&(i+=1);5<i&&(e+=3+i-5)}for(n=0;n<r-1;n+=1)for(o=0;o<r-1;o+=1){var c=0;t.isDark(n,o)&&(c+=1),t.isDark(n+1,o)&&(c+=1),t.isDark(n,o+1)&&(c+=1),t.isDark(n+1,o+1)&&(c+=1),0!=c&&4!=c||(e+=3)}for(n=0;n<r;n+=1)for(o=0;o<r-6;o+=1)t.isDark(n,o)&&!t.isDark(n,o+1)&&t.isDark(n,o+2)&&t.isDark(n,o+3)&&t.isDark(n,o+4)&&!t.isDark(n,o+5)&&t.isDark(n,o+6)&&(e+=40);for(o=0;o<r;o+=1)for(n=0;n<r-6;n+=1)t.isDark(n,o)&&!t.isDark(n+1,o)&&t.isDark(n+2,o)&&t.isDark(n+3,o)&&t.isDark(n+4,o)&&!t.isDark(n+5,o)&&t.isDark(n+6,o)&&(e+=40);var g=0;for(o=0;o<r;o+=1)for(n=0;n<r;n+=1)t.isDark(n,o)&&(g+=1);return e+=Math.abs(100*g/r/r-50)/5*10},t);function d(t){for(var r=0;0!=t;)r+=1,t>>>=1;return r}var w=function(){for(var r=new Array(256),e=new Array(256),t=0;t<8;t+=1)r[t]=1<<t;for(t=8;t<256;t+=1)r[t]=r[t-4]^r[t-5]^r[t-6]^r[t-8];for(t=0;t<255;t+=1)e[r[t]]=t;var n={glog:function(t){if(t<1)throw"glog("+t+")";return e[t]},gexp:function(t){for(;t<0;)t+=255;for(;256<=t;)t-=255;return r[t]}};return n}();function C(n,o){if(void 0===n.length)throw n.length+"/"+o;var r=function(){for(var t=0;t<n.length&&0==n[t];)t+=1;for(var r=new Array(n.length-t+o),e=0;e<n.length-t;e+=1)r[e]=n[e+t];return r}(),i={getAt:function(t){return r[t]},getLength:function(){return r.length},multiply:function(t){for(var r=new Array(i.getLength()+t.getLength()-1),e=0;e<i.getLength();e+=1)for(var n=0;n<t.getLength();n+=1)r[e+n]^=w.gexp(w.glog(i.getAt(e))+w.glog(t.getAt(n)));return C(r,0)},mod:function(t){if(i.getLength()-t.getLength()<0)return i;for(var r=w.glog(i.getAt(0))-w.glog(t.getAt(0)),e=new Array(i.getLength()),n=0;n<i.getLength();n+=1)e[n]=i.getAt(n);for(n=0;n<t.getLength();n+=1)e[n]^=w.gexp(w.glog(t.getAt(n))+r);return C(e,0).mod(t)}};return i}function p(){var e=[],o={writeByte:function(t){e.push(255&t)},writeShort:function(t){o.writeByte(t),o.writeByte(t>>>8)},writeBytes:function(t,r,e){r=r||0,e=e||t.length;for(var n=0;n<e;n+=1)o.writeByte(t[n+r])},writeString:function(t){for(var r=0;r<t.length;r+=1)o.writeByte(t.charCodeAt(r))},toByteArray:function(){return e},toString:function(){var t="";t+="[";for(var r=0;r<e.length;r+=1)0<r&&(t+=","),t+=e[r];return t+="]"}};return o}var k,A,b=(k=[[1,26,19],[1,26,16],[1,26,13],[1,26,9],[1,44,34],[1,44,28],[1,44,22],[1,44,16],[1,70,55],[1,70,44],[2,35,17],[2,35,13],[1,100,80],[2,50,32],[2,50,24],[4,25,9],[1,134,108],[2,67,43],[2,33,15,2,34,16],[2,33,11,2,34,12],[2,86,68],[4,43,27],[4,43,19],[4,43,15],[2,98,78],[4,49,31],[2,32,14,4,33,15],[4,39,13,1,40,14],[2,121,97],[2,60,38,2,61,39],[4,40,18,2,41,19],[4,40,14,2,41,15],[2,146,116],[3,58,36,2,59,37],[4,36,16,4,37,17],[4,36,12,4,37,13],[2,86,68,2,87,69],[4,69,43,1,70,44],[6,43,19,2,44,20],[6,43,15,2,44,16],[4,101,81],[1,80,50,4,81,51],[4,50,22,4,51,23],[3,36,12,8,37,13],[2,116,92,2,117,93],[6,58,36,2,59,37],[4,46,20,6,47,21],[7,42,14,4,43,15],[4,133,107],[8,59,37,1,60,38],[8,44,20,4,45,21],[12,33,11,4,34,12],[3,145,115,1,146,116],[4,64,40,5,65,41],[11,36,16,5,37,17],[11,36,12,5,37,13],[5,109,87,1,110,88],[5,65,41,5,66,42],[5,54,24,7,55,25],[11,36,12,7,37,13],[5,122,98,1,123,99],[7,73,45,3,74,46],[15,43,19,2,44,20],[3,45,15,13,46,16],[1,135,107,5,136,108],[10,74,46,1,75,47],[1,50,22,15,51,23],[2,42,14,17,43,15],[5,150,120,1,151,121],[9,69,43,4,70,44],[17,50,22,1,51,23],[2,42,14,19,43,15],[3,141,113,4,142,114],[3,70,44,11,71,45],[17,47,21,4,48,22],[9,39,13,16,40,14],[3,135,107,5,136,108],[3,67,41,13,68,42],[15,54,24,5,55,25],[15,43,15,10,44,16],[4,144,116,4,145,117],[17,68,42],[17,50,22,6,51,23],[19,46,16,6,47,17],[2,139,111,7,140,112],[17,74,46],[7,54,24,16,55,25],[34,37,13],[4,151,121,5,152,122],[4,75,47,14,76,48],[11,54,24,14,55,25],[16,45,15,14,46,16],[6,147,117,4,148,118],[6,73,45,14,74,46],[11,54,24,16,55,25],[30,46,16,2,47,17],[8,132,106,4,133,107],[8,75,47,13,76,48],[7,54,24,22,55,25],[22,45,15,13,46,16],[10,142,114,2,143,115],[19,74,46,4,75,47],[28,50,22,6,51,23],[33,46,16,4,47,17],[8,152,122,4,153,123],[22,73,45,3,74,46],[8,53,23,26,54,24],[12,45,15,28,46,16],[3,147,117,10,148,118],[3,73,45,23,74,46],[4,54,24,31,55,25],[11,45,15,31,46,16],[7,146,116,7,147,117],[21,73,45,7,74,46],[1,53,23,37,54,24],[19,45,15,26,46,16],[5,145,115,10,146,116],[19,75,47,10,76,48],[15,54,24,25,55,25],[23,45,15,25,46,16],[13,145,115,3,146,116],[2,74,46,29,75,47],[42,54,24,1,55,25],[23,45,15,28,46,16],[17,145,115],[10,74,46,23,75,47],[10,54,24,35,55,25],[19,45,15,35,46,16],[17,145,115,1,146,116],[14,74,46,21,75,47],[29,54,24,19,55,25],[11,45,15,46,46,16],[13,145,115,6,146,116],[14,74,46,23,75,47],[44,54,24,7,55,25],[59,46,16,1,47,17],[12,151,121,7,152,122],[12,75,47,26,76,48],[39,54,24,14,55,25],[22,45,15,41,46,16],[6,151,121,14,152,122],[6,75,47,34,76,48],[46,54,24,10,55,25],[2,45,15,64,46,16],[17,152,122,4,153,123],[29,74,46,14,75,47],[49,54,24,10,55,25],[24,45,15,46,46,16],[4,152,122,18,153,123],[13,74,46,32,75,47],[48,54,24,14,55,25],[42,45,15,32,46,16],[20,147,117,4,148,118],[40,75,47,7,76,48],[43,54,24,22,55,25],[10,45,15,67,46,16],[19,148,118,6,149,119],[18,75,47,31,76,48],[34,54,24,34,55,25],[20,45,15,61,46,16]],(A={}).getRSBlocks=function(t,r){var e=function(t,r){switch(r){case y.L:return k[4*(t-1)+0];case y.M:return k[4*(t-1)+1];case y.Q:return k[4*(t-1)+2];case y.H:return k[4*(t-1)+3];default:return}}(t,r);if(void 0===e)throw"bad rs block @ typeNumber:"+t+"/errorCorrectionLevel:"+r;for(var n,o,i=e.length/3,a=[],u=0;u<i;u+=1)for(var f=e[3*u+0],c=e[3*u+1],g=e[3*u+2],l=0;l<f;l+=1)a.push((n=g,o=void 0,(o={}).totalCount=c,o.dataCount=n,o));return a},A),M=function(){var e=[],n=0,o={getBuffer:function(){return e},getAt:function(t){var r=Math.floor(t/8);return 1==(e[r]>>>7-t%8&1)},put:function(t,r){for(var e=0;e<r;e+=1)o.putBit(1==(t>>>r-e-1&1))},getLengthInBits:function(){return n},putBit:function(t){var r=Math.floor(n/8);e.length<=r&&e.push(0),t&&(e[r]|=128>>>n%8),n+=1}};return o},x=function(t){var r=a,n=t,e={getMode:function(){return r},getLength:function(t){return n.length},write:function(t){for(var r=n,e=0;e+2<r.length;)t.put(o(r.substring(e,e+3)),10),e+=3;e<r.length&&(r.length-e==1?t.put(o(r.substring(e,e+1)),4):r.length-e==2&&t.put(o(r.substring(e,e+2)),7))}},o=function(t){for(var r=0,e=0;e<t.length;e+=1)r=10*r+i(t.charAt(e));return r},i=function(t){if("0"<=t&&t<="9")return t.charCodeAt(0)-"0".charCodeAt(0);throw"illegal char :"+t};return e},m=function(t){var r=u,n=t,e={getMode:function(){return r},getLength:function(t){return n.length},write:function(t){for(var r=n,e=0;e+1<r.length;)t.put(45*o(r.charAt(e))+o(r.charAt(e+1)),11),e+=2;e<r.length&&t.put(o(r.charAt(e)),6)}},o=function(t){if("0"<=t&&t<="9")return t.charCodeAt(0)-"0".charCodeAt(0);if("A"<=t&&t<="Z")return t.charCodeAt(0)-"A".charCodeAt(0)+10;switch(t){case" ":return 36;case"$":return 37;case"%":return 38;case"*":return 39;case"+":return 40;case"-":return 41;case".":return 42;case"/":return 43;case":":return 44;default:throw"illegal char :"+t}};return e},L=function(t){var r=o,e=i.stringToBytes(t),n={getMode:function(){return r},getLength:function(t){return e.length},write:function(t){for(var r=0;r<e.length;r+=1)t.put(e[r],8)}};return n},D=function(t){var r=f,e=i.stringToBytesFuncs.SJIS;if(!e)throw"sjis not supported.";!function(){var t=e("友");if(2!=t.length||38726!=(t[0]<<8|t[1]))throw"sjis not supported."}();var o=e(t),n={getMode:function(){return r},getLength:function(t){return~~(o.length/2)},write:function(t){for(var r=o,e=0;e+1<r.length;){var n=(255&r[e])<<8|255&r[e+1];if(33088<=n&&n<=40956)n-=33088;else{if(!(57408<=n&&n<=60351))throw"illegal char at "+(e+1)+"/"+n;n-=49472}n=192*(n>>>8&255)+(255&n),t.put(n,13),e+=2}if(e<r.length)throw"illegal char at "+(e+1)}};return n},S=function(t){var e=t,n=0,o=0,i=0,r={read:function(){for(;i<8;){if(n>=e.length){if(0==i)return-1;throw"unexpected end of file./"+i}var t=e.charAt(n);if(n+=1,"="==t)return i=0,-1;t.match(/^\s$/)||(o=o<<6|a(t.charCodeAt(0)),i+=6)}var r=o>>>i-8&255;return i-=8,r}},a=function(t){if(65<=t&&t<=90)return t-65;if(97<=t&&t<=122)return t-97+26;if(48<=t&&t<=57)return t-48+52;if(43==t)return 62;if(47==t)return 63;throw"c:"+t};return r},I=function(t,r,e){for(var n=function(t,r){var n=t,o=r,l=new Array(t*r),e={setPixel:function(t,r,e){l[r*n+t]=e},write:function(t){t.writeString("GIF87a"),t.writeShort(n),t.writeShort(o),t.writeByte(128),t.writeByte(0),t.writeByte(0),t.writeByte(0),t.writeByte(0),t.writeByte(0),t.writeByte(255),t.writeByte(255),t.writeByte(255),t.writeString(","),t.writeShort(0),t.writeShort(0),t.writeShort(n),t.writeShort(o),t.writeByte(0);var r=i(2);t.writeByte(2);for(var e=0;255<r.length-e;)t.writeByte(255),t.writeBytes(r,e,255),e+=255;t.writeByte(r.length-e),t.writeBytes(r,e,r.length-e),t.writeByte(0),t.writeString(";")}},i=function(t){for(var r=1<<t,e=1+(1<<t),n=t+1,o=h(),i=0;i<r;i+=1)o.add(String.fromCharCode(i));o.add(String.fromCharCode(r)),o.add(String.fromCharCode(e));var a=p(),u=function(t){var e=t,n=0,o=0,r={write:function(t,r){if(t>>>r!=0)throw"length over";for(;8<=n+r;)e.writeByte(255&(t<<n|o)),r-=8-n,t>>>=8-n,n=o=0;o|=t<<n,n+=r},flush:function(){0<n&&e.writeByte(o)}};return r}(a);u.write(r,n);var f=0,c=String.fromCharCode(l[f]);for(f+=1;f<l.length;){var g=String.fromCharCode(l[f]);f+=1,o.contains(c+g)?c+=g:(u.write(o.indexOf(c),n),o.size()<4095&&(o.size()==1<<n&&(n+=1),o.add(c+g)),c=g)}return u.write(o.indexOf(c),n),u.write(e,n),u.flush(),a.toByteArray()},h=function(){var r={},e=0,n={add:function(t){if(n.contains(t))throw"dup key:"+t;r[t]=e,e+=1},size:function(){return e},indexOf:function(t){return r[t]},contains:function(t){return void 0!==r[t]}};return n};return e}(t,r),o=0;o<r;o+=1)for(var i=0;i<t;i+=1)n.setPixel(i,o,e(i,o));var a=p();n.write(a);for(var u=function(){function e(t){a+=String.fromCharCode(r(63&t))}var n=0,o=0,i=0,a="",t={},r=function(t){if(t<0);else{if(t<26)return 65+t;if(t<52)return t-26+97;if(t<62)return t-52+48;if(62==t)return 43;if(63==t)return 47}throw"n:"+t};return t.writeByte=function(t){for(n=n<<8|255&t,o+=8,i+=1;6<=o;)e(n>>>o-6),o-=6},t.flush=function(){if(0<o&&(e(n<<6-o),o=n=0),i%3!=0)for(var t=3-i%3,r=0;r<t;r+=1)a+="="},t.toString=function(){return a},t}(),f=a.toByteArray(),c=0;c<f.length;c+=1)u.writeByte(f[c]);return u.flush(),"data:image/gif;base64,"+u};return i}();qrcode.stringToBytesFuncs["UTF-8"]=function(t){return function(t){for(var r=[],e=0;e<t.length;e++){var n=t.charCodeAt(e);n<128?r.push(n):n<2048?r.push(192|n>>6,128|63&n):n<55296||57344<=n?r.push(224|n>>12,128|n>>6&63,128|63&n):(e++,n=65536+((1023&n)<<10|1023&t.charCodeAt(e)),r.push(240|n>>18,128|n>>12&63,128|n>>6&63,128|63&n))}return r}(t)},function(t){"function"==typeof define&&define.amd?define([],t):"object"==typeof exports&&(module.exports=t())}(function(){return qrcode});


  const OF_API = "/api/v3";
  const LS = "openflexure.askAi.pixel.v1";
  const DEFAULT_SERVER = "https://askai-jetson.taile64b8a.ts.net";
  const DEFAULT_WAKE = DEFAULT_SERVER + "/wake";

  let savedSettings;
  try { savedSettings = JSON.parse(localStorage.getItem(LS) || "{}"); }
  catch (_) { /* The tabs still work if saved settings cannot be read. */ }

  const state = Object.assign(
    { server: DEFAULT_SERVER, wake: DEFAULT_WAKE, token: "change-this-secret", history: [], lastImageB64: "" },
    savedSettings,
  );
  if (!Array.isArray(state.history)) state.history = [];
  const saveSettings = () => localStorage.setItem(LS, JSON.stringify(state));

  const el = (tag, cls, html) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html !== undefined) n.innerHTML = html;
    return n;
  };
  const esc = (v) => String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;")
    .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const base = () => String(state.server || DEFAULT_SERVER).replace(/\/+$/, "");
  const wakeBase = () => String(state.wake || DEFAULT_WAKE).replace(/\/+$/, "");

  // Ask the tiny wake agent to start the Docker backend, then wait for /health.
  async function wakeStart() {
    const r = await fetch(wakeBase() + "/start", {
      headers: { "x-token": state.token },
      signal: timeoutSignal(15000),
    });
    await ensure(r);
    return r.json();
  }
  async function waitForBackend(onProgress) {
    for (let i = 0; i < 20; i++) {
      await new Promise((resolve) => setTimeout(resolve, 1500));
      try {
        const d = await (await jetson("/health", { signal: timeoutSignal(3000) })).json();
        if (d.ollama) return true;
      } catch (_) { /* still starting */ }
      if (onProgress) onProgress(i + 1);
    }
    return false;
  }
  function startFromPill(pill) {
    pill.disabled = true;
    pill.className = "pai-pill";
    pill.textContent = "STARTING...";
    wakeStart()
      .then(() => waitForBackend())
      .then((ok) => {
        pill.className = "pai-pill " + (ok ? "on" : "bad");
        pill.textContent = ok ? "AI ONLINE" : "NOT READY - CHECK SETTINGS";
        pill.disabled = ok;
      })
      .catch((e) => {
        pill.className = "pai-pill bad";
        pill.textContent = "START FAILED - " + friendly(e).slice(0, 36);
        pill.disabled = false;
      });
  }

  function friendly(error) {
    const m = String((error && error.message) || error || "");
    if (error && error.name === "AbortError") return "TIMEOUT - the model is slow on a cold start. Try again.";
    if (/HTTP 401/.test(m)) return "AUTH FAILED (401) - check the token in Settings.";
    if (/HTTP 404/.test(m)) return "AI API NOT FOUND - check the server URL in Settings.";
    if (/HTTP (429|503)/.test(m)) return "AI BUSY - " + (m.split(" - ")[1] || "try again shortly");
    if (/HTTP 413/.test(m)) return "IMAGE TOO LARGE - use a smaller crop or slide image.";
    if (/HTTP 5\d\d/.test(m)) return "AI SERVER ERROR: " + m;
    if (/Failed to fetch|NetworkError|Load failed/i.test(m))
      return "BOX NOT FOUND at " + base() + " - check the link, or press START AI.";
    return m || "Something went wrong.";
  }
  async function ensure(res) {
    if (res.ok) return res;
    let detail = "";
    try { const j = await res.json(); detail = j.detail || j.error || ""; }
    catch (_) { try { detail = await res.text(); } catch (_) { /* ignore */ } }
    throw new Error("HTTP " + res.status + (detail ? " - " + String(detail).slice(0, 180) : ""));
  }
  function timeoutSignal(ms) {
    const c = new AbortController();
    setTimeout(() => c.abort(), ms);
    return c.signal;
  }
  function blobToB64(blob) {
    return new Promise((res, rej) => {
      const fr = new FileReader();
      fr.onload = () => res(String(fr.result).split(",")[1] || "");
      fr.onerror = rej;
      fr.readAsDataURL(blob);
    });
  }
  async function streamAnswer(fd, onText) {
    const r = await jetson("/ask_stream", { method: "POST", body: fd, signal: timeoutSignal(300000) });
    const reader = r.body.getReader();
    const dec = new TextDecoder();
    let buffer = "", answer = "";
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += dec.decode(value, { stream: true });
      let i;
      while ((i = buffer.indexOf("\n\n")) >= 0) {
        const raw = buffer.slice(0, i);
        buffer = buffer.slice(i + 2);
        for (const line of raw.split("\n")) {
          if (!line.startsWith("data:")) continue;
          let d;
          try { d = JSON.parse(line.slice(5).trim()); } catch (_) { continue; }
          if (d.error) throw new Error(d.error);
          if (typeof d.text === "string" && !d.text.startsWith("⚠ ")) { answer += d.text; if (onText) onText(answer); }
          if (d.done) answer = d.answer || answer;
        }
      }
    }
    return answer.trim();
  }
  function isReportRequest(text) {
    const t = String(text || "").toLowerCase().trim();
    if (!t || t.includes("lab-report note") || t.includes("lab report note")) return false;
    if (/\b(?:lab[-\s]?report|practical\s+report|observation\s+report)\b/.test(t)) return true;
    return /\b(?:generate|create|make|prepare|draft|write|build|produce|export)\b/.test(t) && /\breport\b/.test(t);
  }
  function formatReportSections(rd) {
    if (!rd) return { title: "Microscope Observation Report", class_grade: "", specimen: "", aim: "", observation: "", diagram: "", conclusion: "", viva_qa: [] };
    const obsParts = [];
    if (rd.observation) obsParts.push(rd.observation);
    if (Array.isArray(rd.diagnostic_features) && rd.diagnostic_features.length) {
      obsParts.push("Diagnostic features:\n" + rd.diagnostic_features.map((f) => "- " + f).join("\n"));
    }
    const diagParts = [];
    if (rd.diagram_summary) diagParts.push(rd.diagram_summary);
    if (Array.isArray(rd.diagram_labels) && rd.diagram_labels.length) {
      diagParts.push("Labels:\n" + rd.diagram_labels.map((l) =>
        "- " + l.structure + " (" + l.quadrant_or_location + "): " + l.visual_appearance
      ).join("\n"));
    }
    const concParts = [];
    if (rd.conclusion) concParts.push(rd.conclusion);
    if (Array.isArray(rd.precautions) && rd.precautions.length) {
      concParts.push("Precautions:\n" + rd.precautions.map((p) => "- " + p).join("\n"));
    }
    if (rd.verification_note) concParts.push(rd.verification_note);
    return {
      title: rd.title || "Microscope Observation Report",
      class_grade: rd.class_grade || "",
      specimen: rd.specimen || "",
      aim: rd.aim || "",
      observation: obsParts.join("\n\n"),
      diagram: diagParts.join("\n\n"),
      conclusion: concParts.join("\n\n"),
      viva_qa: Array.isArray(rd.viva_qa) ? rd.viva_qa : [],
    };
  }
  async function downloadLabReport(payload, fmt, statusNode) {
    if (statusNode) statusNode.textContent = "BUILDING " + fmt.toUpperCase() + "...";
    try {
      const endpoint = fmt === "pdf" ? "/api/export-pdf" : "/export/lab_report/" + fmt;
      const r = await jetson(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: timeoutSignal(120000),
      });
      const blob = await r.blob();
      const url = URL.createObjectURL(blob);
      const a = el("a");
      a.href = url;
      a.download = fmt === "pdf" ? "lab-report.pdf" : "lab-report.docx";
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
      if (statusNode) statusNode.textContent = fmt.toUpperCase() + " DOWNLOADED.";
    } catch (e) {
      if (statusNode) statusNode.textContent = friendly(e);
    }
  }
  let applyPendingReport = null;
  function openGeneratedReport(pending) {
    state.pendingReport = pending;
    buildReport();
    if (applyPendingReport) applyPendingReport(pending);
    const rail = document.getElementById("switcher-left");
    if (rail) showTab(rail, "report-tab-icon");
  }
  async function jetson(path, options) {
    const o = Object.assign({}, options || {});
    o.headers = Object.assign({ "x-token": state.token || "" }, o.headers || {});
    const r = await fetch(base() + path, o);
    await ensure(r);
    return r;
  }
  async function ofApi(path, options) {
    const r = await fetch(OF_API + path, options);
    await ensure(r);
    const t = await r.text();
    if (!t) return null;
    try { return JSON.parse(t); } catch (_) { return t; }
  }
  const ofPost = (p, d) => ofApi(p, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(d || {}) });
  async function ofAction(thing, name, data) {
    const inv = await ofPost("/" + thing + "/" + name, data || {});
    if (!inv || !inv.id) return inv;
    for (let i = 0; i < 300; i++) {
      const cur = await ofApi("/action_invocations/" + inv.id);
      if (["completed", "failed", "error", "cancelled"].includes(cur.status)) {
        if (cur.status !== "completed") throw new Error((cur.error && (cur.error.detail || cur.error.title)) || "Action failed");
        return cur.output;
      }
      await new Promise((r) => setTimeout(r, 200));
    }
    throw new Error("Timed out waiting for " + name);
  }

  // ---------------------------------------------------------------- tab logo
  // Compact outlined icon badge shared by the custom tabs.
  function neuLogo(icon) {
    const badge = el("div", "nb-logo");
    badge.setAttribute("aria-hidden", "true");
    badge.appendChild(el("span", "material-symbols-outlined", icon));
    return badge;
  }

  // ------------------------------------------------------------------ styling
  document.documentElement.classList.add("pai-microscope");
  const style = document.createElement("style");
  style.textContent = `
  /* ==================================================================
     NEUBRUTALISM - one grammar across every OpenFlexure tab.
     Tokens: 3px black stroke, 0 radius, hard offset shadows, flat fills.
     Light buttons are ghost -> inverted on hover (red overshadow).
     Dark mode uses charcoal surfaces and a mix of flat accent colours,
     with black hard shadows - never a wall of blue.
     ================================================================== */
  .pai-microscope {
    --nb-bg:#e7e9ec; --nb-surface:#f3f4f6; --nb-raised:#d9dce1;
    --nb-ink:#111318; --nb-muted:#414650; --nb-border:#000000;
    --nb-yellow:#ffd23f; --nb-sky:#74b9ff; --nb-green:#88d498;
    --nb-pink:#ff6b6b; --nb-orange:#ffa552; --nb-lav:#b8a9fa;
    --nb-font:Inter,"Helvetica Neue",Arial,sans-serif;
    --nb-display:"Arial Black","Archivo Black","Helvetica Neue",sans-serif;
    --nb-mono:"Space Mono","Courier New",monospace;
    --nb-btn-bg:var(--nb-surface); --nb-btn-ink:var(--nb-ink);
    --nb-btn-shadow:none; --nb-btn-hover-bg:#000000;
    --nb-btn-hover-ink:#ffd23f; --nb-btn-hover-shadow:none;
    --nb-btn-ring:2px solid #ffd23f; --nb-focus:#000000;
    --nb-line:#000000; --nb-on:#000000;
    --nb-active-bg:#111318; --nb-active-ink:#ffffff;
    --nb-logo-bg:#ff6b6b; --nb-logo-ink:#000000;
    --nb-hover-bg:#000000; --nb-hover-ink:#ffffff;
    background:var(--nb-bg); color:var(--nb-ink); color-scheme:light;
  }
  .pai-microscope:has(#app.uk-light) {
    --nb-bg:#151515; --nb-surface:#242424; --nb-raised:#2e2e2e;
    --nb-ink:#f6f6f1; --nb-muted:#bdbdb4; --nb-border:#000000;
    --nb-btn-bg:var(--nb-surface); --nb-btn-ink:var(--nb-ink);
    --nb-btn-shadow:none;
    --nb-btn-hover-bg:#ffd23f; --nb-btn-hover-ink:#000000;
    --nb-btn-hover-shadow:none; --nb-btn-ring:0 solid transparent;
    --nb-focus:#ffd23f; --nb-line:#000000; --nb-on:#000000;
    --nb-active-bg:#ff6b6b; --nb-active-ink:#000000;
    --nb-logo-bg:#b8a9fa; --nb-logo-ink:#000000;
    --nb-hover-bg:#ffd23f; --nb-hover-ink:#000000;
    color-scheme:dark;
  }
  .pai-microscope:has(#app.uk-light) :is(body,#app,#app-content,#container-left,.ofm-tab,.pai-root) {
    background-color:#151515;
    background-image:
      linear-gradient(#ffffff0a 1px,transparent 1px),
      linear-gradient(90deg,#ffffff0a 1px,transparent 1px);
    background-size:28px 28px;
  }

  .pai-microscope body, .pai-microscope #app, .pai-microscope #app-content,
  .pai-microscope #container-left, .pai-microscope .ofm-tab {
    background:var(--nb-bg); color:var(--nb-ink); font-family:var(--nb-font);
  }
  .pai-microscope :is(h1,h2,h3,h4,h5,h6,legend,.uk-form-label,.uk-card-title,
      .uk-accordion-title,.menu-subheading,.pai-title,.pai-banner-title,strong,b) {
    font-family:var(--nb-display); font-weight:900; color:var(--nb-ink);
  }
  .pai-microscope :is(p,span,label,li,td,th,dt,dd,small,.uk-text-meta,.uk-text-muted,
      .pai-note,.pai-sub,.pai-who,.pai-text,summary) { color:var(--nb-ink); }
  .pai-microscope :is(.uk-text-meta,.uk-text-muted,.pai-sub,.pai-note,label) { color:var(--nb-muted); }
  .pai-microscope hr { border:0; border-top:3px solid var(--nb-border); }
  .pai-microscope code, .pai-microscope pre {
    font-family:var(--nb-mono); background:var(--nb-raised); color:var(--nb-ink);
    border:2px solid var(--nb-border); padding:1px 4px;
  }

  /* ----------------------------- tab rail + logos ----------------------------- */
  .pai-microscope #switcher-left-container {
    background:var(--nb-surface); border-right:3px solid var(--nb-border);
  }
  .pai-microscope #switcher-left {
    box-sizing:border-box; width:101px; height:auto; min-height:100%; gap:6px;
    padding:9px 8px 11px 7px !important;
  }
  .pai-microscope #switcher-left > a {
    display:flex; flex:none; flex-direction:column; align-items:center; justify-content:center;
    gap:4px; position:relative; box-sizing:border-box; min-height:54px; padding:5px 3px;
    border:3px solid var(--nb-border); border-radius:0; background:var(--nb-surface);
    color:var(--nb-ink); box-shadow:none; text-decoration:none;
    cursor:pointer; font-family:var(--nb-font); font-weight:700;
    transition:transform .1s ease,background-color .1s ease,color .1s ease;
  }
  .pai-microscope #switcher-left > a:hover:not(.uk-disabled) {
    background:var(--nb-hover-bg); color:var(--nb-hover-ink); transform:translate(-2px,-2px);
  }
  .pai-microscope #switcher-left > a:active:not(.uk-disabled) {
    transform:translate(3px,3px);
  }
  .pai-microscope #switcher-left > a.tabicon-active {
    background:var(--nb-active-bg) !important; color:var(--nb-active-ink) !important;
  }
  .pai-microscope #switcher-left > a.tabicon-active .material-symbols-outlined,
  .pai-microscope #switcher-left > a.tabicon-active .tabtitle { color:var(--nb-active-ink) !important; }
  /* A custom tab is open: the native tab must never still look selected. */
  .pai-microscope #app-content.pai-active #switcher-left > a.tabicon-active:not(.pai-tab) {
    background:var(--nb-surface) !important; color:var(--nb-ink) !important;
  }
  .pai-microscope #app-content.pai-active #switcher-left > a.tabicon-active:not(.pai-tab):hover {
    background:var(--nb-hover-bg) !important; color:var(--nb-hover-ink) !important;
  }
  .pai-microscope #switcher-left .tabtitle {
    margin:0; font:700 10px/1.3 var(--nb-font); text-transform:uppercase; letter-spacing:.3px;
  }
  .pai-microscope #switcher-left hr { width:100%; height:3px; margin:4px 0 7px; border:0; background:var(--nb-border); }
  .pai-microscope .material-symbols-outlined {
    font-variation-settings:"FILL" 0,"wght" 500,"GRAD" 0,"opsz" 24;
  }
  .pai-microscope #switcher-left .material-symbols-outlined { font-size:24px; }

  /* ------------------------------ canonical button ------------------------------ */
  .pai-microscope :is(button,a[href],.uk-button,.dpad-btn,.ofm-top-nav-button,
      .ofm-top-nav-square-button,.icon-button,.log-toggle,.portrait-warning-close,
      .uk-modal-close-default,.sync-button,.spinner-buttons button,.mini-menu .icon,
      .pai-btn,.pai-chip,.pai-cardItem,.pai-pill,.pai-banner-btn) {
    box-sizing:border-box; border:3px solid var(--nb-border); border-radius:0;
    background:var(--nb-btn-bg); color:var(--nb-btn-ink);
    box-shadow:var(--nb-btn-shadow); font-family:var(--nb-font); font-weight:800;
    cursor:pointer; text-transform:none;
    transition:transform .1s ease,box-shadow .1s ease,background-color .1s ease,color .1s ease;
  }
  .pai-microscope :is(button,a[href],.uk-button,.dpad-btn,.ofm-top-nav-button,
      .ofm-top-nav-square-button,.icon-button,.log-toggle,.portrait-warning-close,
      .uk-modal-close-default,.sync-button,.spinner-buttons button,.mini-menu .icon,
      .pai-btn,.pai-chip,.pai-cardItem,.pai-pill,.pai-banner-btn):hover:not(:disabled):not(.uk-disabled):not(.disabled) {
    background:var(--nb-btn-hover-bg); color:var(--nb-btn-hover-ink);
    box-shadow:var(--nb-btn-hover-shadow); outline:var(--nb-btn-ring);
    outline-offset:-7px; transform:translate(-2px,-2px);
  }
  .pai-microscope :is(button,a[href],.uk-button,.dpad-btn,.ofm-top-nav-button,
      .ofm-top-nav-square-button,.icon-button,.log-toggle,.portrait-warning-close,
      .uk-modal-close-default,.sync-button,.spinner-buttons button,.mini-menu .icon,
      .pai-btn,.pai-chip,.pai-cardItem,.pai-pill,.pai-banner-btn):active:not(:disabled):not(.uk-disabled):not(.disabled),
  .pai-microscope .nb-press {
    transform:translate(4px,4px); box-shadow:none; outline:none;
  }
  /* Icons inherit the inverted hover ink (UIKit can otherwise keep them dark). */
  .pai-microscope :is(button,a[href],.uk-button,.dpad-btn,.ofm-top-nav-button,
      .ofm-top-nav-square-button,.icon-button,.pai-btn,.pai-chip,.pai-pill,
      .pai-banner-btn):hover:not(:disabled):not(.uk-disabled)
      :is(.material-symbols-outlined,.material-icons,i,span,svg) {
    color:var(--nb-btn-hover-ink) !important;
  }
  .pai-microscope :is(button,a[href],.uk-button,.dpad-btn):hover:not(:disabled):not(.uk-disabled) svg {
    fill:currentColor; stroke:currentColor;
  }
  .pai-microscope :is(button,a[href],.uk-button,.dpad-btn,.pai-btn,.pai-chip,
      .pai-cardItem,.pai-pill,.pai-banner-btn):focus-visible {
    outline:3px solid var(--nb-focus); outline-offset:3px;
  }
  .pai-microscope :is(button,.uk-button,.pai-btn,.pai-chip,.pai-cardItem):disabled,
  .pai-microscope :is(button,.uk-button,.pai-btn,.pai-chip,.pai-cardItem).uk-disabled {
    opacity:.5; cursor:not-allowed;
  }
  .pai-microscope .uk-button-primary, .pai-microscope .pai-btn.blue,
  .pai-microscope .pai-btn.blue.on, .pai-microscope .pai-chip.blue {
    background:var(--nb-yellow); color:#000;
  }
  .pai-microscope .pai-btn.green { background:var(--nb-green); color:#000; }
  .pai-microscope .uk-button-danger { background:var(--nb-pink); color:#000; }

  /* Dark Control tab is the one place with a coloured hard shadow. */
  .pai-microscope:has(#app.uk-light) #control-tab-content
      :is(button,a[href],.uk-button,.dpad-btn,.ofm-top-nav-button,
          .ofm-top-nav-square-button,.icon-button,.pai-banner-btn) {
    box-shadow:5px 5px 0 0 var(--nb-yellow);
  }
  .pai-microscope:has(#app.uk-light) #control-tab-content
      :is(button,a[href],.uk-button,.dpad-btn,.ofm-top-nav-button,
          .ofm-top-nav-square-button,.icon-button,.pai-banner-btn):hover:not(:disabled):not(.uk-disabled) {
    box-shadow:7px 7px 0 0 var(--nb-pink) !important;
  }
  .pai-microscope:has(#app.uk-light) #control-tab-content
      :is(button,a[href],.uk-button,.dpad-btn,.pai-banner-btn):active:not(:disabled):not(.uk-disabled),
  .pai-microscope:has(#app.uk-light) #control-tab-content .nb-press {
    box-shadow:none !important;
  }

  /* Dark mode only: the Position pane returns to the original pixel-art look. */
  .pai-microscope:has(#app.uk-light) #control-tab-content .control-component {
    background-color:#0b0c1d;
    background-image:
      radial-gradient(#9d79df33 1.5px,transparent 1.5px),
      radial-gradient(#9d79df22 1px,transparent 1px);
    background-size:12px 12px,6px 6px;
    background-position:0 0,3px 3px;
    color:#e9e6ff; border:3px solid #6c4bd8; border-radius:0;
    box-shadow:4px 4px 0 #000; padding:8px;
    font-family:"Courier New",monospace; image-rendering:pixelated;
  }
  .pai-microscope:has(#app.uk-light) #control-tab-content .control-component :is(h1,h2,h3,h4,h5,h6,strong,b,span,p,label,li,small) {
    color:#e9e6ff;
  }
  .pai-microscope:has(#app.uk-light) #control-tab-content .control-component .uk-accordion-title.uk-accordion-title {
    background:#151735 !important; color:#00e5ff !important;
    border:3px dashed #6c4bd8 !important; border-radius:0 !important;
    padding:6px 8px; font:bold 13px/1.2 "Courier New",monospace;
    letter-spacing:2px; text-transform:uppercase; text-shadow:2px 2px 0 #6c4bd8;
  }
  .pai-microscope:has(#app.uk-light) #control-tab-content .control-component .uk-accordion-title::before {
    background:#00e5ff; border-radius:0;
  }
  .pai-microscope:has(#app.uk-light) #control-tab-content .control-component .uk-accordion-content {
    color:#e9e6ff;
  }
  .pai-microscope:has(#app.uk-light) #control-tab-content .control-component :is(
      .numeric-setting-line-input,.uk-input,.uk-select) {
    background:#0b0c1d !important; color:#e9e6ff !important;
    border:3px solid #6c4bd8 !important; border-radius:0 !important;
    box-shadow:3px 3px 0 #080717 !important;
    font-family:"Courier New",monospace; font-size:12px; text-align:center;
  }
  .pai-microscope:has(#app.uk-light) #control-tab-content .control-component :is(
      .numeric-setting-line-input,.uk-input):focus {
    outline:none; border-color:#00e5ff !important; box-shadow:4px 4px 0 #00e5ff !important;
  }
  .pai-microscope:has(#app.uk-light) #control-tab-content .control-component :is(
      button,a[href],.uk-button,.dpad-btn,.icon-button) {
    background:#222653 !important; color:#e9e6ff !important;
    border:3px solid #6c4bd8 !important; border-radius:0 !important;
    box-shadow:4px 4px 0 #000 !important;
    font-family:"Courier New",monospace; font-weight:bold; text-transform:uppercase;
    text-shadow:1px 1px 0 #000;
  }
  .pai-microscope:has(#app.uk-light) #control-tab-content .control-component :is(
      button,a[href],.uk-button,.dpad-btn,.icon-button):hover:not(:disabled):not(.uk-disabled) {
    background:#00e5ff !important; color:#06121a !important;
    border-color:#00e5ff !important; box-shadow:5px 5px 0 #6c4bd8 !important;
    text-shadow:none;
  }
  .pai-microscope:has(#app.uk-light) #control-tab-content .control-component :is(
      button,.uk-button,.dpad-btn):is(:active,.nb-press) {
    transform:translate(3px,3px); box-shadow:none !important;
  }
  .pai-microscope:has(#app.uk-light) #control-tab-content .control-component .dpad-btn.dpad-btn {
    background:#222653 !important; color:#00e5ff !important;
    border-color:#00e5ff !important; min-width:42px; min-height:42px;
  }
  .pai-microscope:has(#app.uk-light) #control-tab-content .control-component .dpad-btn .material-symbols-outlined {
    color:#00e5ff !important;
  }
  .pai-microscope:has(#app.uk-light) #control-tab-content .control-component .dpad-btn:hover .material-symbols-outlined {
    color:#06121a !important;
  }
  .pai-microscope:has(#app.uk-light) #control-tab-content .control-component hr {
    border:0; border-top:3px dashed #6c4bd8;
  }

  .pai-microscope .dpad-btn { min-width:38px; min-height:38px; }
  .pai-microscope .dpad-btn .material-symbols-outlined { font-size:20px; }

  /* --------------------------------- form fields --------------------------------- */
  .pai-microscope :is(.uk-input,.uk-select,.uk-textarea,.numeric-setting-line-input,
      .property-input,.pai-input,.pai-search,.pai-edit,.pai-details input) {
    background:var(--nb-surface); color:var(--nb-ink); border:3px solid var(--nb-border);
    border-radius:0; box-shadow:3px 3px 0 0 var(--nb-border); font-family:var(--nb-font);
    accent-color:#000;
  }
  .pai-microscope :is(input,select,textarea):focus {
    outline:3px solid var(--nb-focus); outline-offset:2px;
    box-shadow:5px 5px 0 0 var(--nb-border);
  }
  .pai-microscope :is(.uk-checkbox,.uk-radio) {
    appearance:none; width:18px; height:18px; border:3px solid var(--nb-border);
    border-radius:0; background:var(--nb-surface); box-shadow:2px 2px 0 0 var(--nb-border);
  }
  .pai-microscope .uk-checkbox:checked { background:var(--nb-yellow); box-shadow:inset 0 0 0 3px #000; }
  .pai-microscope .uk-radio:checked { background:var(--nb-green); box-shadow:inset 0 0 0 3px #000; }
  .pai-microscope :is(.uk-range,input[type=range]) { accent-color:#000; }
  .pai-microscope :is(.uk-range,input[type=range])::-webkit-slider-thumb { border-radius:0; border:2px solid #000; }
  .pai-microscope :is(.uk-range,input[type=range])::-moz-range-thumb { border-radius:0; border:2px solid #000; }

  /* ----------------------------- panels, cards, dialogs ----------------------------- */
  .pai-microscope :is(.uk-modal-dialog,.uk-dropdown,.uk-dropbar,.uk-tooltip,
      .portrait-warning,.gallery-display .uk-card,.logging-entry,.action-log-display,
      .pai-card,.pai-chat,.pai-grid,.pai-msg,.pai-warn) {
    background:var(--nb-surface); color:var(--nb-ink); border:3px solid var(--nb-border);
    border-radius:0; box-shadow:5px 5px 0 0 var(--nb-border);
  }
  .pai-microscope .uk-modal { background:#00000099; }
  .pai-microscope :is(.ofm-tab-navbar,.logging-navbar,.settings-nav,.ofm-sidebar,.ofm-opaque-element) {
    background:var(--nb-surface); color:var(--nb-ink); border-color:var(--nb-border);
  }
  .pai-microscope :is(.ofm-tab-navbar,.logging-navbar) {
    border-bottom:3px solid var(--nb-border);
  }
  .pai-microscope .settings-nav a {
    color:var(--nb-ink); border:3px solid var(--nb-border); border-radius:0 !important;
    margin-bottom:4px; font-family:var(--nb-display); font-weight:800;
  }
  .pai-microscope .settings-nav a:hover {
    background:var(--nb-hover-bg); color:var(--nb-hover-ink);
  }
  .pai-microscope .settings-nav a.tabicon-active {
    background:var(--nb-active-bg) !important; color:var(--nb-active-ink) !important;
    box-shadow:3px 3px 0 0 #000;
  }
  .pai-microscope .gallery-display .uk-card-media-top { background:var(--nb-raised); outline:2px solid var(--nb-border); }
  .pai-microscope .gallery-display .uk-card-title { font-size:16px; margin:9px 0; overflow-wrap:anywhere; }
  .pai-microscope .gallery-display .uk-card:hover { transform:translate(-2px,-2px); box-shadow:8px 8px 0 0 var(--nb-border); }
  .pai-microscope .uk-accordion-title::before {
    background:#000; clip-path:polygon(0 0,100% 0,50% 100%);
    transform:rotate(-90deg);
  }
  .pai-microscope .uk-open > .uk-accordion-title::before { transform:none; }
  .pai-microscope .uk-modal-close-default svg { visibility:hidden; }
  .pai-microscope .uk-modal-close-default::after {
    content:"×"; position:absolute; inset:0; display:grid; place-items:center;
    font:900 20px var(--nb-display); pointer-events:none;
  }
  .pai-microscope .uk-pagination, .pai-microscope .mini-menu { color:var(--nb-ink); }
  .pai-microscope .settings-nav li > a::before,
  .pai-microscope .about-content li::before { content:"▸ "; color:var(--nb-ink); }

  /* --------------------------- native tab panel content --------------------------- */
  .pai-microscope #container-left > .ofm-tab:not(.pai-panel)[hidden] { display:none !important; }
  .pai-microscope #container-left > .ofm-tab:not(.pai-panel):not([hidden]):has(> .pai-banner) {
    display:flex; flex-direction:column;
  }
  .pai-microscope #container-left > .ofm-tab:not(.pai-panel) > :not(.pai-banner) {
    flex:1 1 auto; min-height:0;
  }
  .pai-microscope #control-tab-content .control-component,
  .pai-microscope #control-tab-content .settings-nav {
    background:var(--nb-surface); color:var(--nb-ink);
    border-right:3px solid var(--nb-border);
  }
  .pai-microscope #control-tab-content { color:var(--nb-ink); }
  .pai-microscope #control-tab-content :is(label,p,span,li,dt,dd,h1,h2,h3,h4,legend,.uk-form-label) {
    color:var(--nb-ink);
  }
  .pai-microscope #app-content.pai-active #container-left > .ofm-tab:not(.pai-panel) {
    display:none !important;
  }

  /* ------------------------------- themed tab banners ------------------------------ */
  .pai-banner {
    flex:none; display:flex; align-items:center; gap:10px; flex-wrap:wrap;
    margin:10px; padding:10px 12px; background:var(--nb-surface); color:var(--nb-ink);
    border:3px solid var(--nb-border); border-radius:0;
    box-shadow:5px 5px 0 0 var(--nb-border);
  }
  .pai-banner-art {
    flex:none; padding:6px 9px; background:var(--nb-banner-accent,var(--nb-sky));
    color:#000; border:3px solid var(--nb-border); box-shadow:3px 3px 0 0 var(--nb-border);
  }
  .pai-banner-art .material-symbols-outlined { font-size:30px; }
  .pai-banner-copy { flex:1 1 190px; min-width:150px; }
  .pai-banner-title {
    font:900 18px/1.1 var(--nb-display); letter-spacing:1px; text-transform:uppercase;
    color:var(--nb-ink);
  }
  .pai-banner-sub { font:800 10px/1.5 var(--nb-mono); letter-spacing:1px; color:var(--nb-muted); }
  .pai-ticker {
    overflow:hidden; white-space:nowrap; margin-top:6px; padding:3px 0;
    border-top:3px solid var(--nb-border); border-bottom:3px solid var(--nb-border);
    color:var(--nb-ink);
  }
  .pai-ticker-text {
    display:inline-block; padding-left:100%; color:var(--nb-ink);
    font:900 10px var(--nb-mono); animation:pai-marquee 20s linear infinite;
  }
  @keyframes pai-marquee { to { transform:translateX(-100%); } }

  /* -------------------------- dotted live-image preview -------------------------- */
  .pai-microscope :is(.pai-live,.stream-display,#view-tab-content .view-component) {
    background-color:#000000;
    background-image:radial-gradient(#ffffff66 1.5px,transparent 1.5px);
    background-size:22px 22px; background-position:0 0;
  }
  .pai-microscope .pai-live { position:relative; flex:none; height:min(50vh,430px); min-height:230px; overflow:hidden; }
  .pai-microscope .pai-live img { width:100%; height:100%; object-fit:contain; display:block; }
  .pai-microscope .pai-live-tag {
    position:absolute; left:6px; bottom:6px; padding:3px 6px;
    background:#000; color:#ffd23f; border:2px solid #ffd23f;
    font:900 10px var(--nb-mono);
  }
  .pai-microscope .stream-display { position:relative; }
  .pai-microscope .stream-display img { object-fit:contain; }

  /* -------------------------------- custom tab panels -------------------------------- */
  .pai-root {
    height:100%; box-sizing:border-box; padding:12px; background:var(--nb-bg); color:var(--nb-ink);
    font-family:var(--nb-font); display:flex; flex-direction:column;
  }
  .pai-head {
    flex:none; display:flex; flex-wrap:wrap; align-items:center; gap:12px;
    padding:10px 12px; margin-bottom:10px;
    background:var(--nb-surface); border:3px solid var(--nb-border);
    box-shadow:5px 5px 0 0 var(--nb-border);
  }
  .pai-title {
    font-family:var(--nb-display); font-size:17px; font-weight:900;
    letter-spacing:1px; text-transform:uppercase; color:var(--nb-ink);
  }
  .pai-sub { font-size:11px; color:var(--nb-muted); }
  .pai-pill { font:800 10px var(--nb-font); padding:4px 8px; }
  .pai-pill.on {
    background:var(--nb-green) !important; color:#000 !important;
    box-shadow:3px 3px 0 0 #000; opacity:1 !important;
  }
  .pai-pill.bad {
    background:var(--nb-pink) !important; color:#000 !important;
    box-shadow:3px 3px 0 0 #000;
  }
  .pai-body {
    flex:1; min-height:0; display:grid; gap:12px; padding-top:12px;
    grid-template-columns:minmax(300px,360px) minmax(0,1fr);
  }
  #ask-ai-qr-tab-content .pai-body { grid-template-columns:minmax(0,1fr) minmax(240px,300px); }
  #report-tab-content .pai-body { grid-template-columns:minmax(300px,450px) minmax(0,1fr); }
  @media (max-width:900px), (max-height:660px) {
    .pai-root { height:auto; min-height:100%; }
    .pai-panel .pai-root .pai-body { grid-template-columns:1fr !important; }
    .pai-grid { max-height:380px; }
    .pai-chat { max-height:340px; }
  }
  .pai-left,.pai-right { min-width:0; min-height:0; display:flex; flex-direction:column; gap:10px; }
  .pai-card { padding:8px; box-sizing:border-box; }
  .pai-chat {
    flex:1; min-height:120px; overflow-y:auto; padding:8px;
    display:flex; flex-direction:column; gap:10px;
    border:0; box-shadow:none; background:var(--nb-bg);
  }
  .pai-msg {
    max-width:96%; padding:8px 10px; font-size:12px; line-height:1.55;
    word-break:break-word; border-width:2px; box-shadow:3px 3px 0 0 #000;
  }
  .pai-msg.user { background:var(--nb-lav); color:#000; }
  .pai-msg.error { border-color:#000; background:var(--nb-pink); color:#000; }
  .pai-who { font:900 10px var(--nb-mono); letter-spacing:1px; margin-bottom:5px; color:var(--nb-ink); }
  .pai-text { white-space:pre-wrap; overflow-wrap:anywhere; }
  .pai-warn { padding:5px 7px; margin-bottom:6px; white-space:pre-wrap; background:var(--nb-yellow); color:#000; }
  .pai-chips { display:flex; flex-wrap:wrap; gap:5px; margin-top:7px; }
  .pai-input {
    width:100%; box-sizing:border-box; height:58px; resize:vertical;
    padding:7px; font-size:12px;
  }
  .pai-btn { padding:8px 10px; font-size:11px; font-weight:900; }
  .pai-row { display:flex; gap:8px; flex-wrap:wrap; align-items:center; }
  .pai-gallery { flex:1; min-height:0; display:flex; flex-direction:column; }
  .pai-gallery-head { display:flex; gap:6px; align-items:center; margin-bottom:6px; flex-wrap:wrap; }
  .pai-gallery-head .pai-title { order:-1; flex-basis:100%; }
  .pai-search { flex:1; min-width:70px; width:auto; padding:6px; font-size:11px; }
  .pai-gallery-head .pai-btn { padding:6px 7px; font-size:10px; white-space:nowrap; }
  .pai-edit { width:100%; box-sizing:border-box; padding:6px; font-size:11px; margin-top:3px; }
  .pai-field-line { display:block; margin-bottom:7px; }
  .pai-grid {
    flex:1; min-height:0; overflow-y:auto; display:grid; padding:4px;
    grid-template-columns:repeat(auto-fill,minmax(110px,1fr)); gap:8px; align-content:start;
    border-width:2px; box-shadow:none; background:var(--nb-bg);
  }
  .pai-cardItem { padding:5px; font:inherit; text-align:left; min-width:0; }
  .pai-cardItem img { width:100%; height:76px; object-fit:cover; display:block; background:#000; }
  .pai-thumb-fallback {
    height:76px; display:flex; flex-direction:column; align-items:center; justify-content:center;
    gap:2px; background:var(--nb-raised); color:var(--nb-muted);
    border:2px solid var(--nb-border); font:800 8px/1.2 var(--nb-mono); letter-spacing:1px;
  }
  .pai-thumb-fallback .material-symbols-outlined { font-size:22px; }
  .pai-cardItem:disabled { opacity:.8; cursor:not-allowed; }
  .pai-cardItem span { display:block; font-size:10px; margin-top:4px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .pai-cardItem.on {
    background:var(--nb-pink) !important; color:#000 !important;
    box-shadow:5px 5px 0 0 #000 !important; border-color:#000 !important;
  }
  .pai-cardItem.on::after {
    content:"✓ SELECTED"; position:absolute; top:0; left:0;
    background:#000; color:#fff; font:900 9px var(--nb-mono); padding:2px 4px;
  }
  .pai-cardItem { position:relative; }
  .pai-robot { display:none; }
  .pai-details { margin-top:6px; }
  .pai-details summary { cursor:pointer; font-size:10px; }
  .pai-qr { display:flex; flex-direction:column; gap:12px; overflow-wrap:anywhere; margin-top:8px; border-top:3px solid var(--nb-border); padding-top:8px; }
  .pai-qr:empty { display:none; }
  .pai-qr-list { display:grid; grid-template-columns:repeat(auto-fill,minmax(150px,1fr)); gap:12px; }
  .pai-qr-item { display:flex; flex-direction:column; gap:6px; min-width:0; }
  .pai-qr-code { background:#fff; border:3px solid #000; box-shadow:5px 5px 0 0 #000; padding:6px; }
  .pai-qr-code svg { display:block; width:100%; height:auto; }
  .pai-qr-item a { font-size:10px; overflow-wrap:anywhere; }
  .pai-qr img { box-sizing:border-box; width:min(230px,100%); background:#fff; border:3px solid #000; box-shadow:5px 5px 0 0 #000; }
  .pai-link { color:var(--nb-ink); text-decoration:underline; font-weight:800; }
  .pai-hidden { display:none !important; }

  /* Compact icon badge for the custom tabs. */
  .nb-logo {
    flex:none; width:44px; height:44px; display:grid; place-items:center;
    background:var(--nb-logo-bg); color:var(--nb-logo-ink); border:3px solid #000;
    box-shadow:3px 3px 0 0 #000;
  }
  .nb-logo .material-symbols-outlined { font-size:24px; }

  /* Pixel scrollbars. */
  .pai-microscope *::-webkit-scrollbar { width:12px; height:12px; }
  .pai-microscope *::-webkit-scrollbar-track { background:var(--nb-bg); border:2px solid #000; }
  .pai-microscope *::-webkit-scrollbar-thumb { background:var(--nb-orange); border:2px solid #000; }

  /* Stain-to-Diagram (ZAP-SKETCH) layered stage. */
  .pai-sketch-stage {
    position:relative; width:100%; height:min(46vh,380px); min-height:220px;
    border:3px solid var(--nb-border); background:#f8fafc; overflow:hidden;
    display:flex; align-items:center; justify-content:center; cursor:crosshair;
    box-shadow:5px 5px 0 0 var(--nb-border);
  }
  .pai-sketch-stage img, .pai-sketch-stage canvas {
    position:absolute; inset:0; width:100%; height:100%; object-fit:contain; display:none;
  }
  .pai-sketch-layer { pointer-events:none; transition:opacity .08s linear; }
  .pai-sketch-canvas { pointer-events:auto; }
  .pai-slider-row {
    display:flex; align-items:center; gap:8px; font-size:11px; font-weight:800;
  }
  .pai-slider-row input { flex:1; cursor:pointer; }
  .pai-chip.active { background:var(--nb-active-bg) !important; color:var(--nb-active-ink) !important; }

  /* Cell Measurement & Comparison Lab (Measure tab). */
  .pai-cal-badge {
    padding:3px 7px; border:2px solid #000; font:900 10px var(--nb-mono);
    background:var(--nb-yellow); color:#000;
  }
  .pai-cal-badge.ok { background:var(--nb-green); }
  .pai-bar-track {
    width:100%; height:10px; border:2px solid #000; background:var(--nb-bg);
  }
  .pai-bar-fill { height:100%; width:0%; transition:width .25s ease; }
  .pai-bar-a { background:#ea580c; }
  .pai-bar-b { background:#0284c7; }
  .pai-ratio-box {
    padding:7px 8px; border:2px solid #000; background:var(--nb-sky); color:#000;
    font-size:11px; font-weight:800; line-height:1.4;
  }

  @media (max-height:700px), (max-width:640px) {
    .pai-microscope #switcher-left { width:78px; padding:6px 5px !important; gap:4px; }
    .pai-microscope #switcher-left > a { min-height:45px; padding:4px 2px; gap:2px; }
    .pai-microscope #switcher-left .material-symbols-outlined { font-size:20px; }
  }
  @media (max-width:640px) {
    .pai-microscope #control-tab-content .control-component { width:min(205px,58vw); }
    .pai-microscope #container-left .settings-nav { width:min(250px,34vw); }
  }
  @media (prefers-reduced-motion:reduce) {
    .pai-ticker-text { animation:none; }
    .pai-microscope :is(button,a[href],.uk-button,.dpad-btn,.pai-btn,.pai-chip) { transition:none; }
  }
  `;
  document.head.appendChild(style);

  // --------------------------------------------------------------- tab plumbing
  const TABS = [
    { id: "ask-ai-tab-icon", content: "ask-ai-tab-content", button: "Ask AI", icon: "smart_toy", after: "control-tab-icon" },
    { id: "ask-ai-qr-tab-icon", content: "ask-ai-qr-tab-content", button: "QR Share", icon: "qr_code", after: "ask-ai-tab-icon" },
    { id: "report-tab-icon", content: "report-tab-content", button: "Report", icon: "description", after: "ask-ai-qr-tab-icon" },
    { id: "zap-sketch-tab-icon", content: "zap-sketch-tab-content", button: "ZapSketch", icon: "draw", after: "report-tab-icon" },
    { id: "measure-tab-icon", content: "measure-tab-content", button: "Measure", icon: "straighten", after: "zap-sketch-tab-icon" },
    { id: "stain-tab-icon", content: "stain-tab-content", button: "Stain Lab", icon: "palette", after: "measure-tab-icon" },
  ];

  function contentPanel(id, title, subtitle) {
    let panel = document.getElementById(id);
    if (!panel) {
      panel = el("div");
      panel.id = id;
      panel.className = "ofm-tab pai-panel uk-width-expand uk-height-1-1";
      panel.style.display = "none";
      const host = document.getElementById("container-left") || document.getElementById("app-content");
      if (!host) return null;
      host.appendChild(panel);
    }
    panel.innerHTML = "";
    const root = el("div", "pai-root");
    const head = el("div", "pai-head");
    const mark = id === "ask-ai-tab-content" ? "smart_toy"
      : id === "ask-ai-qr-tab-content" ? "qr_code"
      : id === "zap-sketch-tab-content" ? "draw"
      : id === "measure-tab-content" ? "straighten"
      : id === "stain-tab-content" ? "palette" : "description";
    head.appendChild(neuLogo(mark));
    const heading = el("div");
    const t = el("div", "pai-title");
    t.appendChild(document.createTextNode(title + " "));
    t.appendChild(el("span", "pai-sub", "// MICROSCOPE LAB"));
    heading.appendChild(t);
    heading.appendChild(el("div", "pai-sub", subtitle));
    head.appendChild(heading);
    const pill = el("button", "pai-pill", "AI: ...");
    pill.type = "button";
    pill.disabled = true;
    pill.setAttribute("aria-live", "polite");
    pill.onclick = () => startFromPill(pill);
    head.appendChild(pill);
    root.appendChild(head);
    const body = el("div", "pai-body");
    root.appendChild(body);
    panel.appendChild(root);
    jetson("/health", { signal: timeoutSignal(6000) }).then((r) => r.json())
      .then((d) => {
        if (d.ollama) {
          pill.className = "pai-pill on";
          pill.textContent = "AI ONLINE";
        } else {
          pill.className = "pai-pill bad";
          pill.textContent = "AI OFFLINE - CLICK TO START";
          pill.disabled = false;
        }
      })
      .catch(() => {
        pill.className = "pai-pill bad";
        pill.textContent = "AI OFFLINE - CLICK TO START";
        pill.disabled = false;
      });
    return { panel: panel, body: body, pill: pill };
  }

  function updateRail(rail, activeTab) {
    rail.querySelectorAll(":scope > a").forEach((link) => {
      const custom = link.classList.contains("pai-tab");
      // Vue owns the native tabs' active class. When one of our tabs is open,
      // clear that class so only one rail button can ever look selected.
      if (activeTab) link.classList.toggle("tabicon-active", custom && link.id === activeTab);
      else if (custom) link.classList.remove("tabicon-active");
      const current = activeTab ? link.id === activeTab : !custom && link.classList.contains("tabicon-active");
      if (current) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
  }

  function showTab(rail, tabId) {
    const content = TABS.find((tab) => tab.id === tabId)?.content;
    rail.closest("#app-content").classList.toggle("pai-active", Boolean(content));
    document.querySelectorAll("#container-left > .pai-panel").forEach((panel) => {
      panel.style.display = panel.id === content ? "block" : "none";
    });
    updateRail(rail, tabId);
  }

  function addRailButton(rail, tab) {
    if (document.getElementById(tab.id)) return;
    const link = el("a", "uk-link pai-tab");
    link.id = tab.id;
    link.href = "#";
    link.setAttribute("aria-label", tab.button);
    link.setAttribute("aria-controls", tab.content);
    link.setAttribute("uk-tooltip", "pos: right; title: " + tab.button + "; delay: 500");
    const icon = el("span", "material-symbols-outlined", tab.icon);
    icon.setAttribute("aria-hidden", "true");
    link.append(icon, el("div", "tabtitle", tab.button));
    const after = document.getElementById(tab.after);
    if (after?.parentNode === rail) after.after(link);
    else rail.appendChild(link);
    link.onclick = (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (tab.id === "ask-ai-tab-icon") buildAsk();
      if (tab.id === "ask-ai-qr-tab-icon") buildQr();
      if (tab.id === "report-tab-icon") buildReport();
      if (tab.id === "zap-sketch-tab-icon") buildZapSketch();
      if (tab.id === "measure-tab-icon") buildMeasure();
      if (tab.id === "stain-tab-icon") buildStainLab();
      showTab(rail, tab.id);
    };
  }

  // -------------------------------------------------------------- ask panel
  function buildAsk() {
    if (document.getElementById("ask-ai-tab-content")) return;
    const ui = contentPanel("ask-ai-tab-content", "Ask AI", "LIVE SLIDE  ->  ASK  ->  LEARN");
    if (!ui) return;
    installPress(ui.panel);
    const left = el("div", "pai-left");
    const chatCard = el("div", "pai-card");
    chatCard.style.cssText = "display:flex;flex-direction:column;flex:1;min-height:0;";
    const chat = el("div", "pai-chat");
    bubble(chat, "Lab Bot", "Point the microscope at your slide and ask away. I look at the live image and the whole frame. AI suggestions - verify with your teacher.");
    const chips = el("div", "pai-chips");
    const chipDefs = [
      ["What is this exact part?", "What is this exact part?"],
      ["Why is it stained this colour?", "Why is it stained this colour?"],
      ["How is it different from its neighbours?", "How is it different from its neighbours?"],
      ["Write a short lab-report note", "Write a short lab-report note"],
      ["Generate lab report", "Generate Class 11 dicot root lab report"],
      ["Full detailed analysis", "detailed"],
    ];
    chipDefs.forEach(([label, q], i) => {
      const c = el("button", "pai-chip" + (i === 5 ? " blue" : ""), label);
      c.onclick = () => { input.value = q === "detailed" ? "" : q; ask(q, refs); };
      chips.appendChild(c);
    });
    const input = el("textarea", "pai-input");
    input.placeholder = "Type your question about the live slide...";
    input.setAttribute("aria-label", "Question for Ask AI");
    const status = el("div", "pai-note", "");
    const askBtn = el("button", "pai-btn blue", "ASK AI >");
    askBtn.onclick = () => ask(input.value, refs);
    input.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); ask(input.value, refs); } });
    const details = el("details", "pai-details");
    details.appendChild(el("summary", "", "SERVER SETTINGS"));
    const srv = el("input"); srv.type = "text"; srv.value = state.server; srv.title = "AI server URL";
    const wke = el("input"); wke.type = "text"; wke.value = state.wake; wke.title = "Wake URL (/wake)";
    const tok = el("input"); tok.type = "text"; tok.value = state.token; tok.title = "Token";
    const save = el("button", "pai-btn", "SAVE");
    save.onclick = () => {
      state.server = srv.value.trim();
      state.wake = wke.value.trim();
      state.token = tok.value.trim();
      saveSettings();
      save.textContent = "SAVED!";
      setTimeout(() => (save.textContent = "SAVE"), 1200);
    };
    const startBtn = el("button", "pai-btn blue", "START AI");
    startBtn.onclick = async () => {
      startBtn.textContent = "STARTING...";
      try {
        state.server = srv.value.trim();
        state.wake = wke.value.trim();
        state.token = tok.value.trim();
        saveSettings();
        await wakeStart();
        const ok = await waitForBackend((n) => { startBtn.textContent = "WAIT " + n + "/20"; });
        status.textContent = ok ? "AI SERVER READY." : "Started, but not responding yet - retry.";
        if (ok && ui.pill) {
          ui.pill.className = "pai-pill on";
          ui.pill.textContent = "AI ONLINE";
          ui.pill.disabled = true;
        }
      } catch (e) {
        status.textContent = "START FAILED: " + friendly(e);
      }
      startBtn.textContent = "START AI";
    };
    const srow = el("div", "pai-row"); srow.append(srv, wke, tok, save, startBtn);
    details.append(srow);
    const versionBadge = el("div", "pai-note", "API: checking...");
    details.append(versionBadge);
    fetch(base() + "/version", { signal: timeoutSignal(6000) })
      .then((r) => r.json())
      .then((v) => {
        const major = String(v.api || "").split(".")[0];
        versionBadge.textContent = major === "1"
          ? "API v" + v.api + " · model " + (v.model || "") + " · prompt " + (v.prompt || "")
          : "API VERSION MISMATCH (" + (v.api || "?") + ") - update the AI box";
      })
      .catch(() => { versionBadge.textContent = "API: unavailable (box not found)"; });
    chatCard.append(chat, chips, input, askBtn, status, details);
    left.appendChild(chatCard);

    const right = el("div", "pai-right");
    const live = el("div", "pai-live");
    const liveImg = el("img");
    const liveUrl = OF_API + "/camera/mjpeg_stream?t=" + Date.now();
    liveImg.src = liveUrl;
    liveImg.alt = "Live microscope preview";
    const liveTag = el("div", "pai-live-tag", "LIVE VIEW");
    const liveBack = el("button", "pai-btn", "LIVE");
    liveBack.style.cssText = "position:absolute;right:6px;bottom:6px;display:none;padding:3px 7px;font-size:10px;";
    live.append(liveImg, liveTag, liveBack);
    right.appendChild(live);
    const uploadRow = el("div", "pai-row");
    const uploadInput = el("input");
    uploadInput.type = "file";
    uploadInput.accept = "image/*";
    uploadInput.style.display = "none";
    const uploadBtn = el("button", "pai-btn", "UPLOAD SLIDE");
    uploadBtn.type = "button";
    uploadBtn.onclick = () => uploadInput.click();
    uploadRow.append(uploadInput, uploadBtn);
    right.appendChild(uploadRow);
    const refs = { chat, status, input, buttons: [askBtn], activeCrop: null, uploadUrl: "" };
    const setPreviewBlob = (blob, tagText, statusText) => {
      if (refs.uploadUrl) {
        URL.revokeObjectURL(refs.uploadUrl);
        refs.uploadUrl = "";
      }
      refs.activeCrop = blob;
      refs.uploadUrl = URL.createObjectURL(blob);
      liveImg.src = refs.uploadUrl;
      liveTag.textContent = tagText;
      liveBack.style.display = "inline-block";
      status.textContent = statusText;
    };
    uploadInput.onchange = () => {
      const file = uploadInput.files && uploadInput.files[0];
      if (!file) return;
      setPreviewBlob(file, "UPLOADED SLIDE", "SLIDE UPLOADED - ASK OR GENERATE REPORT.");
      uploadInput.value = "";
    };
    liveBack.onclick = () => {
      if (refs.uploadUrl) {
        URL.revokeObjectURL(refs.uploadUrl);
        refs.uploadUrl = "";
      }
      refs.activeCrop = null;
      liveImg.src = liveUrl;
      liveTag.textContent = "LIVE VIEW";
      liveBack.style.display = "none";
      status.textContent = "LIVE VIEW - ask about the slide.";
    };
    right.appendChild(galleryCard(false, async (item, url) => {
      try {
        const r = await fetch(url);
        await ensure(r);
        const blob = await r.blob();
        setPreviewBlob(blob, "SAVED IMAGE", "SAVED IMAGE LOADED - ASK ABOUT IT.");
      } catch (e) { status.textContent = friendly(e); }
    }));
    ui.body.append(left, right);
    liveImg.onerror = () => { status.textContent = "Live stream unavailable."; };
  }

  function bubble(chat, who, text, cls) {
    const m = el("div", "pai-msg " + (cls || ""));
    m.appendChild(el("div", "pai-who", who.toUpperCase()));
    const body = el("div", "pai-text", text || "");
    m.appendChild(body);
    chat.appendChild(m);
    chat.scrollTop = chat.scrollHeight;
    return { node: m, body: body };
  }

  async function ask(question, refs) {
    if (refs.buttons[0].disabled) return;
    const q = String(question || "").trim() || "What is this exact part?";
    refs.input.value = "";
    refs.buttons[0].disabled = true;
    bubble(refs.chat, "You", q, "user");
    const msg = bubble(refs.chat, "Lab Bot", "THINKING...");
    try {
      refs.status.textContent = "GRABBING IMAGE...";
      // No drag selection: ask about the live camera or a clicked gallery image.
      // A saved gallery image and a fresh camera frame can be two DIFFERENT
      // slides. Never send them together as "crop" and "full" of one slide.
      let crop, fullBlob;
      if (refs.activeCrop) {
        crop = refs.activeCrop;
        fullBlob = refs.activeCrop;          // same saved slide for both
      } else {
        const [snap, frame] = await Promise.all([
          fetch(OF_API + "/camera/snapshot", { cache: "no-store" }).then(async (r) => { await ensure(r); return r.blob(); }),
          jetson("/api/microscope/frame", { signal: timeoutSignal(45000) }).then((r) => r.blob()),
        ]);
        crop = snap;
        fullBlob = frame;
      }
      state.lastImageB64 = await blobToB64(crop);
      const fullSrc = await createImageBitmap(fullBlob);
      // Keep native resolution (capped at 2048 px) so Qwen keeps fine cell detail.
      const sc = Math.min(1, 2048 / Math.max(fullSrc.width, fullSrc.height));
      const fc = el("canvas");
      fc.width = Math.max(1, Math.round(fullSrc.width * sc));
      fc.height = Math.max(1, Math.round(fullSrc.height * sc));
      fc.getContext("2d").drawImage(fullSrc, 0, 0, fc.width, fc.height);
      const full = await new Promise((res) => fc.toBlob(res, "image/jpeg", 0.9));
      if (!full) throw new Error("Could not encode the full frame.");

      const fd = new FormData();
      fd.append("crop", crop, "crop.jpg");
      fd.append("full", full, "full.jpg");
      fd.append("question", q);
      fd.append("magnification", "");
      fd.append("sample", "");

      if (isReportRequest(q)) {
        refs.status.textContent = "GENERATING STRUCTURED LAB REPORT...";
        fd.append("message", q);
        const r = await jetson("/api/chat", { method: "POST", body: fd, signal: timeoutSignal(300000) });
        const d = await r.json();
        const replyText = d.reply || "Lab report generated.";
        msg.node.innerHTML = "";
        msg.node.appendChild(el("div", "pai-who", "LAB BOT"));
        if (Array.isArray(d.warnings) && d.warnings.length) {
          msg.node.appendChild(el("div", "pai-warn", d.warnings.join("\n")));
        }
        if (d.template_used) {
          msg.node.appendChild(el("div", "pai-note", "TEMPLATE: " + d.template_used));
        }
        msg.node.appendChild(el("div", "pai-text", replyText));
        if (d.show_report_button && d.report_data) {
          const pending = {
            report_data: d.report_data,
            image_b64: state.lastImageB64,
            template_used: d.template_used || "",
          };
          state.pendingReport = pending;
          const actRow = el("div", "pai-row");
          actRow.style.marginTop = "8px";
          const openBtn = el("button", "pai-btn green", "Open & Edit in Report Tab →");
          openBtn.onclick = () => openGeneratedReport(pending);
          const pdfBtn = el("button", "pai-btn blue", "Download A4 PDF");
          pdfBtn.onclick = () => {
            const sec = formatReportSections(d.report_data);
            downloadLabReport({
              title: sec.title,
              student_name: "",
              class_grade: sec.class_grade,
              roll_number: "",
              specimen: sec.specimen,
              aim: sec.aim,
              observation: d.report_data.observation || sec.observation,
              diagnostic_features: d.report_data.diagnostic_features || [],
              diagram: sec.diagram,
              conclusion: d.report_data.conclusion || sec.conclusion,
              precautions: d.report_data.precautions || [],
              viva_qa: sec.viva_qa,
              image_b64: state.lastImageB64,
              answers: state.history.slice(-5),
            }, "pdf", refs.status);
          };
          actRow.append(openBtn, pdfBtn);
          msg.node.appendChild(actRow);
        }
        refs.chat.scrollTop = refs.chat.scrollHeight;
        state.history.push({ question: q, answer: replyText, image_b64: state.lastImageB64 });
        if (state.history.length > 12) state.history.shift();
        refs.status.textContent = d.show_report_button
          ? "LAB REPORT READY - click OPEN LAB REPORT or DOWNLOAD PDF."
          : "ANSWER READY - report tab can draft from it.";
      } else {
        const r = await jetson("/ask_stream", { method: "POST", body: fd, signal: timeoutSignal(300000) });
        const reader = r.body.getReader();
        const dec = new TextDecoder();
        let buffer = "", answer = "", warnings = [];
        const paint = () => {
          msg.node.innerHTML = "";
          msg.node.appendChild(el("div", "pai-who", "LAB BOT"));
          if (warnings.length) msg.node.appendChild(el("div", "pai-warn", warnings.join("\n")));
          msg.node.appendChild(el("div", "pai-text", answer || "THINKING..."));
          refs.chat.scrollTop = refs.chat.scrollHeight;
        };
        paint();
        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += dec.decode(value, { stream: true });
          let i;
          while ((i = buffer.indexOf("\n\n")) >= 0) {
            const raw = buffer.slice(0, i);
            buffer = buffer.slice(i + 2);
            for (const line of raw.split("\n")) {
              if (!line.startsWith("data:")) continue;
              let d;
              try { d = JSON.parse(line.slice(5).trim()); } catch (_) { continue; }
              if (d.error) throw new Error(d.error);
              if (typeof d.text === "string") {
                if (d.text.startsWith("⚠ ")) warnings.push(d.text.replace(/^⚠\s*/, "").trim());
                else answer += d.text;
                paint();
              }
              if (d.done) answer = d.answer || answer;
            }
          }
        }
        paint();
        state.history.push({ question: q, answer: answer, image_b64: state.lastImageB64 });
        if (state.history.length > 12) state.history.shift();
        refs.status.textContent = "ANSWER READY - report tab can draft from it.";
      }
    } catch (e) {
      msg.node.innerHTML = "";
      msg.node.appendChild(el("div", "pai-who", "LAB BOT"));
      msg.node.appendChild(el("div", "pai-text", friendly(e)));
      msg.node.classList.add("error");
      refs.status.textContent = "";
    } finally {
      refs.buttons[0].disabled = false;
    }
  }

  // ------------------------------------------------------------ gallery (both tabs)
  let galleryItems = [];
  function galleryCard(selectable, onPick, qrResult) {
    const card = el("div", "pai-card pai-gallery");
    const head = el("div", "pai-gallery-head");
    head.appendChild(el("div", "pai-title", selectable ? "IMAGE GALLERY" : "SAVED SLIDES"));
    const search = el("input", "pai-search");
    search.type = "search";
    search.setAttribute("aria-label", "Search images");
    search.placeholder = "SEARCH IMAGES...";
    head.appendChild(search);
    if (selectable) {
      const all = el("button", "pai-btn", "ALL");
      const gen = el("button", "pai-btn green", "MAKE QR");
      const status = el("div", "pai-note", "");
      head.append(all, gen);
      card._controls = { all: all, gen: gen, status: status, search: search };
    }
    card.appendChild(head);
    const grid = el("div", "pai-grid");
    card.appendChild(grid);
    const status = selectable ? card._controls.status : el("div", "pai-note", "");
    card.appendChild(status);
    status.textContent = "LOADING IMAGES...";
    status.setAttribute("role", "status");
    const selected = new Set();
    let qrRevision = 0;
    const clearQR = () => {
      qrRevision++;
      qrResult?.replaceChildren();
    };
    const updateSelection = (button, url) => {
      button.classList.toggle("on", selected.has(url));
      button.setAttribute("aria-pressed", String(selected.has(url)));
    };
    card._load = async () => {
      try { galleryItems = (await ofApi("/gallery/list_data")) || []; }
      catch (e) { status.textContent = friendly(e); return; }
      draw();
    };
    const pathOf = (item) => {
      const p = String(item.path || "").replace(/^\/+/, "");
      return item.card_type === "Scan" && item.gallery_info && item.gallery_info.stitched_jpeg
        ? p + "/" + item.gallery_info.stitched_jpeg : p;
    };
    const draw = () => {
      const query = search.value.trim().toLowerCase();
      const shown = galleryItems.filter((i) => !query ||
        String(i.name || i.path || "").toLowerCase().includes(query) ||
        String(i.path || "").toLowerCase().includes(query));
      grid.innerHTML = "";
      shown.forEach((item) => {
        const c = el("button", "pai-cardItem");
        c.type = "button";
        const available = !selectable || item.card_type !== "Scan" ||
          Boolean(item.gallery_info && item.gallery_info.stitch_available && item.gallery_info.stitched_jpeg);
        const im = el("img");
        im.alt = "";
        im.src = OF_API + "/data/" + String(item.thumbnail_source || "").replace(/^\/+/, "");
        const fallback = () => {
          im.remove();
          if (!c.querySelector(".pai-thumb-fallback")) {
            const ph = el("div", "pai-thumb-fallback");
            ph.appendChild(el("span", "material-symbols-outlined", "image_not_supported"));
            ph.appendChild(el("span", "", available ? "NO PREVIEW" : "NOT STITCHED"));
            c.prepend(ph);
          }
        };
        im.onerror = fallback;
        const name = String(item.name || item.path || "image");
        const label = el("span");
        label.textContent = name.split("/").pop();
        c.append(im, label);
        if (!available) {
          c.disabled = true;
          c.classList.add("unavailable");
          c.setAttribute("aria-label", name + " - no stitched image to share");
        }
        const url = location.origin + OF_API + "/data/" + pathOf(item);
        c.dataset.image = url;
        c.dataset.available = String(available);
        if (selectable) updateSelection(c, url);
        c.onclick = () => {
          if (!selectable) {
            if (onPick) onPick(item, url);
            status.textContent = "LOADED: " + name;
            return;
          }
          if (!available) {
            status.textContent = "THIS SCAN HAS NO STITCHED IMAGE TO SHARE";
            return;
          }
          if (selected.has(url)) selected.delete(url);
          else selected.add(url);
          updateSelection(c, url);
          clearQR();
          status.textContent = selected.size + " SELECTED";
        };
        grid.appendChild(c);
      });
      status.textContent = shown.length + " IMAGE(S)" + (selectable ? " - " + selected.size + " SELECTED" : "");
    };
    search.addEventListener("input", draw);
    if (selectable) {
      card._controls.all.onclick = () => {
        const urls = new Set(galleryItems
          .filter((item) => item.card_type !== "Scan" ||
            Boolean(item.gallery_info && item.gallery_info.stitch_available && item.gallery_info.stitched_jpeg))
          .map((item) => location.origin + OF_API + "/data/" + pathOf(item)));
        const all = [...urls].every((url) => selected.has(url));
        selected.clear();
        if (!all) urls.forEach((url) => selected.add(url));
        grid.querySelectorAll(".pai-cardItem").forEach((c) => {
          if (c.dataset.available === "true") updateSelection(c, c.dataset.image);
        });
        clearQR();
        status.textContent = selected.size + " SELECTED";
      };
      card._controls.gen.onclick = async () => {
        if (!selected.size) { status.textContent = "SELECT AT LEAST ONE IMAGE"; return; }
        card._controls.gen.disabled = true;
        clearQR();
        const revision = qrRevision;
        status.textContent = "BUILDING QR...";
        try {
          const entries = [...selected].map((url) => ({
            url: url,
            name: decodeURIComponent(String(url).split("/").pop() || "image"),
          }));
          const list = el("div", "pai-qr-list");
          entries.forEach((entry, i) => {
            // Built in the browser so sharing works without any server plugin.
            const qr = qrcode(0, "M");
            qr.addData(entry.url);
            qr.make();
            const box = el("div", "pai-qr-item");
            const code = el("div", "pai-qr-code");
            code.innerHTML = qr.createSvgTag({
              cellSize: 5, margin: 8, scalable: true,
              alt: "QR code for " + entry.name,
            });
            const link = el("a", "pai-link", "OPEN " + entry.name);
            link.href = entry.url;
            link.target = "_blank";
            link.rel = "noopener";
            box.append(code, link);
            list.appendChild(box);
          });
          if (revision !== qrRevision) return;
          const info = el("div", "pai-note");
          info.innerHTML = entries.length + " IMAGE(S) // SCAN A CODE WITH YOUR PHONE " +
            "TO OPEN THAT IMAGE ON THE MICROSCOPE.";
          qrResult.replaceChildren(list, info);
          status.textContent = entries.length + " QR CODE(S) READY";
        } catch (e) {
          if (revision === qrRevision) status.textContent = friendly(e);
        } finally {
          card._controls.gen.disabled = false;
        }
      };
    }
    card._load();
    return card;
  }

  function buildQr() {
    if (document.getElementById("ask-ai-qr-tab-content")) return;
    const ui = contentPanel("ask-ai-qr-tab-content", "QR Share", "SEARCH  ->  SELECT  ->  SHARE");
    if (!ui) return;
    installPress(ui.panel);
    const left = el("div", "pai-left");
    const right = el("div", "pai-right");
    const help = el("div", "pai-card");
    help.appendChild(el("div", "pai-title", "HOW TO SHARE"));
    help.appendChild(el("div", "pai-note", "Search for a slide, tap its thumbnail to select it (it turns pink), then press MAKE QR. Each selected slide gets its own code - scan it with your phone to open that image."));
    const qrResult = el("div", "pai-qr");
    help.appendChild(qrResult);
    right.appendChild(help);
    left.appendChild(galleryCard(true, null, qrResult));
    ui.body.append(left, right);
  }

  // --------------------------------------------------- stain lab (virtual staining bench)
  function buildStainLab() {
    if (document.getElementById("stain-tab-content")) return;
    const ui = contentPanel("stain-tab-content", "Stain Lab", "NO DYE (UNSTAINED)  ->  ADD SAFRANIN  ->  ADD FAST GREEN");
    if (!ui) return;
    installPress(ui.panel);

    let views = null;
    let safraninOn = false;
    let fastGreenOn = false;

    const left = el("div", "pai-left");
    const card = el("div", "pai-card");
    card.style.cssText = "display:flex;flex-direction:column;gap:9px;overflow-y:auto;";
    card.appendChild(el("div", "pai-title", "VIRTUAL STAINING BENCH"));
    card.appendChild(el("div", "pai-note", "Start with an unstained slide, add each dye one at a time, and drag the curtain to compare."));

    const srcRow = el("div", "pai-row");
    const fileIn = el("input");
    fileIn.type = "file";
    fileIn.accept = "image/*";
    fileIn.style.display = "none";
    const uploadBtn = el("button", "pai-btn", "UPLOAD SLIDE");
    uploadBtn.type = "button";
    uploadBtn.onclick = () => fileIn.click();
    const snapBtn = el("button", "pai-btn", "GRAB LIVE SNAPSHOT");
    snapBtn.type = "button";
    srcRow.append(fileIn, uploadBtn, snapBtn);
    card.appendChild(srcRow);

    const dyeWrap = el("div");
    dyeWrap.style.cssText = "display:flex;flex-direction:column;gap:6px;border-top:2px solid #000;padding-top:8px;";
    dyeWrap.appendChild(el("div", "pai-sub", "1. APPLY DYES TO THE SLIDE"));

    const safBtn = el("button", "pai-chip", "☐ Drop Safranin O (Red → Lignin / Xylem)");
    safBtn.type = "button";
    safBtn.style.cssText = "text-align:left;padding:8px 10px;font-size:11px;";

    const fgBtn = el("button", "pai-chip", "☐ Drop Fast Green (Teal → Cellulose / Phloem)");
    fgBtn.type = "button";
    fgBtn.style.cssText = "text-align:left;padding:8px 10px;font-size:11px;";

    const washBtn = el("button", "pai-btn", "Wash All Dyes (Reset to Unstained)");
    washBtn.type = "button";
    washBtn.style.cssText = "padding:5px 8px;font-size:10px;";

    dyeWrap.append(safBtn, fgBtn, washBtn);
    card.appendChild(dyeWrap);

    const sliderWrap = el("div");
    sliderWrap.style.cssText = "display:flex;flex-direction:column;gap:4px;border-top:2px solid #000;padding-top:8px;";
    sliderWrap.appendChild(el("div", "pai-sub", "2. DRAG CURTAIN: NO DYE (LEFT) vs. WITH DYE (RIGHT)"));
    const sliderRow = el("div", "pai-slider-row");
    const curtainSlider = el("input");
    curtainSlider.type = "range";
    curtainSlider.min = "0";
    curtainSlider.max = "100";
    curtainSlider.value = "50";
    sliderRow.append(el("span", "", "FULL DYE"), curtainSlider, el("span", "", "UNSTAINED"));
    sliderWrap.appendChild(sliderRow);
    card.appendChild(sliderWrap);

    const statsBox = el("div", "pai-card");
    statsBox.style.cssText = "background:var(--nb-bg);font-size:11px;line-height:1.45;";
    statsBox.textContent = "Measured Contrast: load a slide to see real optical contrast gain.";
    card.appendChild(statsBox);

    const explainBox = el("div", "pai-ratio-box", "Load a slide (upload, snapshot, or saved gallery) to begin the virtual staining experiment.");
    card.appendChild(explainBox);
    const status = el("div", "pai-note", "");
    card.appendChild(status);
    left.appendChild(card);

    const right = el("div", "pai-right");
    const stage = el("div", "pai-sketch-stage");
    stage.style.cursor = "ew-resize";
    const baseImg = el("img");
    baseImg.alt = "Unstained simulation";
    const stainedImg = el("img");
    stainedImg.alt = "Stained view";
    stainedImg.style.pointerEvents = "none";

    const divider = el("div");
    divider.style.cssText = "position:absolute;top:0;bottom:0;left:50%;width:3px;background:#ffd23f;box-shadow:0 0 0 1px #000;pointer-events:none;display:none;";
    const leftTag = el("div", "pai-live-tag", "UNSTAINED (NO DYE)");
    leftTag.style.cssText = "position:absolute;left:8px;top:8px;bottom:auto;display:none;";
    const rightTag = el("div", "pai-live-tag", "WITH DYE");
    rightTag.style.cssText = "position:absolute;right:8px;left:auto;top:8px;bottom:auto;display:none;";
    const placeholder = el("div", "pai-note", "Upload, capture, or pick a saved slide below.");
    stage.append(baseImg, stainedImg, divider, leftTag, rightTag, placeholder);
    right.appendChild(stage);

    function updateCurtain() {
      const pct = Number(curtainSlider.value);
      stainedImg.style.clipPath = "inset(0 0 0 " + pct + "%)";
      divider.style.left = pct + "%";
      leftTag.style.display = views && pct > 8 ? "block" : "none";
      rightTag.style.display = views && pct < 92 ? "block" : "none";
      divider.style.display = views ? "block" : "none";
    }

    function renderBench() {
      safBtn.classList.toggle("active", safraninOn);
      safBtn.textContent = (safraninOn ? "☑ " : "☐ ") + "Drop Safranin O (Red → Lignin / Xylem)";
      fgBtn.classList.toggle("active", fastGreenOn);
      fgBtn.textContent = (fastGreenOn ? "☑ " : "☐ ") + "Drop Fast Green (Teal → Cellulose / Phloem)";

      if (!views) return;
      baseImg.src = views.unstained_data_url;
      baseImg.style.display = "block";
      placeholder.style.display = "none";

      let targetUrl = views.unstained_data_url;
      let tagText = "UNSTAINED (NO DYE)";
      let explain = "No dye applied: Lignin and cellulose have nearly identical light absorption, so thick xylem vessels blend into pale grey tissue.";
      const st = views.stats || {};
      let statText = "Contrast vs. Unstained: 1.0× (baseline low contrast)";

      if (safraninOn && fastGreenOn) {
        targetUrl = views.original_data_url;
        tagText = "DOUBLE-STAINED (SAFRANIN + FAST GREEN)";
        explain = "Double-Stained: Safranin binds acidic lignin (red xylem) while Fast Green counterstains cellulose (teal parenchyma/phloem) — every tissue type stands out.";
        statText = "Measured Contrast Gain: " + (st.double_contrast_boost || "?") + "× | Lignin: " + (st.lignin_pct || 0) + "% | Cellulose: " + (st.cellulose_pct || 0) + "%";
      } else if (safraninOn) {
        targetUrl = views.lignin_data_url;
        tagText = "SAFRANIN O ONLY (LIGNIN)";
        explain = "Safranin O Only: Positively charged Safranin binds to acidic lignin in thick xylem walls (red), while unstained cellulose cells remain faint grey.";
        statText = "Measured Contrast Gain: " + (st.lignin_contrast_boost || "?") + "× | Lignin-stained area: " + (st.lignin_pct || 0) + "%";
      } else if (fastGreenOn) {
        targetUrl = views.cellulose_data_url;
        tagText = "FAST GREEN ONLY (CELLULOSE)";
        explain = "Fast Green Only: Binds to thin cellulose walls in parenchyma & phloem (teal), while lignified xylem walls remain faint grey.";
        statText = "Measured Contrast Gain: " + (st.cellulose_contrast_boost || "?") + "× | Cellulose-stained area: " + (st.cellulose_pct || 0) + "%";
      }

      stainedImg.src = targetUrl;
      stainedImg.style.display = "block";
      rightTag.textContent = tagText;
      explainBox.textContent = explain;
      statsBox.textContent = statText;
      updateCurtain();
    }

    safBtn.onclick = () => {
      safraninOn = !safraninOn;
      if (safraninOn && Number(curtainSlider.value) > 85) curtainSlider.value = "50";
      renderBench();
    };
    fgBtn.onclick = () => {
      fastGreenOn = !fastGreenOn;
      if (fastGreenOn && Number(curtainSlider.value) > 85) curtainSlider.value = "50";
      renderBench();
    };
    washBtn.onclick = () => {
      safraninOn = false;
      fastGreenOn = false;
      renderBench();
    };
    curtainSlider.oninput = updateCurtain;
    stage.onmousemove = (e) => {
      if (e.buttons !== 1 || !views) return;
      const r = stage.getBoundingClientRect();
      curtainSlider.value = String(Math.max(0, Math.min(100, Math.round(((e.clientX - r.left) / r.width) * 100))));
      updateCurtain();
    };

    async function processBlob(blob) {
      status.textContent = "Preparing virtual staining bench...";
      try {
        const fd = new FormData();
        fd.append("image", blob, "slide.jpg");
        const r = await jetson("/api/split-stains", { method: "POST", body: fd, signal: timeoutSignal(30000) });
        views = await r.json();
        safraninOn = false;
        fastGreenOn = false;
        curtainSlider.value = "50";
        renderBench();
        status.textContent = "Ready in " + (views.elapsed_ms || "?") + " ms — click a dye dropper to stain!";
      } catch (e) {
        status.textContent = friendly(e);
      }
    }

    fileIn.onchange = () => {
      const f = fileIn.files && fileIn.files[0];
      if (!f) return;
      processBlob(f);
      fileIn.value = "";
    };
    snapBtn.onclick = async () => {
      snapBtn.disabled = true;
      status.textContent = "Grabbing live microscope snapshot...";
      try {
        const r = await fetch(OF_API + "/camera/snapshot", { cache: "no-store" });
        await ensure(r);
        await processBlob(await r.blob());
      } catch (e) { status.textContent = friendly(e); }
      snapBtn.disabled = false;
    };

    right.appendChild(galleryCard(false, async (item, url) => {
      try {
        const r = await fetch(url);
        await ensure(r);
        await processBlob(await r.blob());
      } catch (e) { status.textContent = friendly(e); }
    }));
    ui.body.append(left, right);
  }

  // --------------------------------------------------- measure (SAM 2 length lab)
  function buildMeasure() {
    if (document.getElementById("measure-tab-content")) return;
    const ui = contentPanel("measure-tab-content", "Measure", "CLICK ANY CELL  ->  MEASURE LENGTH  ->  SAVE");
    if (!ui) return;
    installPress(ui.panel);

    const PALETTE = ["#ea580c", "#0284c7", "#16a34a", "#9333ea", "#db2777", "#d97706"];
    let sourceBlob = null;
    let sourceUrl = "";
    let canvasMode = "measure"; // "measure" | "calibrate"
    let calibrationMap = {};
    let measuredCells = []; // [{ id, name, color, data }]
    let calPoints = [];

    const left = el("div", "pai-left");
    const card = el("div", "pai-card");
    card.style.cssText = "display:flex;flex-direction:column;gap:8px;overflow-y:auto;";

    const hdr = el("div", "pai-row");
    hdr.style.justifyContent = "space-between";
    hdr.appendChild(el("div", "pai-title", "CELL LENGTH LAB"));
    const calBadge = el("span", "pai-cal-badge", "Uncalibrated");
    hdr.appendChild(calBadge);
    card.appendChild(hdr);

    const srcRow = el("div", "pai-row");
    const fileIn = el("input");
    fileIn.type = "file";
    fileIn.accept = "image/*";
    fileIn.style.display = "none";
    const uploadBtn = el("button", "pai-btn", "UPLOAD SLIDE");
    uploadBtn.type = "button";
    uploadBtn.onclick = () => fileIn.click();
    const snapBtn = el("button", "pai-btn", "GRAB LIVE SNAPSHOT");
    snapBtn.type = "button";
    srcRow.append(fileIn, uploadBtn, snapBtn);
    card.appendChild(srcRow);

    const magRow = el("div", "pai-row");
    magRow.appendChild(el("span", "pai-sub", "LENS:"));
    const magSel = el("select", "pai-edit");
    magSel.style.cssText = "width:auto;margin-top:0;";
    ["4x", "10x", "40x", "100x"].forEach((m) => {
      const opt = el("option", "", m);
      opt.value = m;
      if (m === "40x") opt.selected = true;
      magSel.appendChild(opt);
    });
    magRow.appendChild(magSel);
    magRow.appendChild(el("span", "pai-sub", "CELL FIT:"));
    const granSel = el("select", "pai-edit");
    granSel.style.cssText = "flex:1;min-width:110px;margin-top:0;";
    [
      ["auto", "Auto (Single Cell)"],
      ["tight", "Tight (Small Cell)"],
      ["broad", "Broad (Whole Structure)"],
    ].forEach(([val, lbl]) => {
      const opt = el("option", "", lbl);
      opt.value = val;
      granSel.appendChild(opt);
    });
    magRow.appendChild(granSel);
    card.appendChild(magRow);

    const nameRow = el("div", "pai-row");
    const nextNameIn = el("input", "pai-edit");
    nextNameIn.type = "text";
    nextNameIn.placeholder = "Optional name before click (e.g. Epidermal cell)...";
    nextNameIn.style.cssText = "flex:1;margin-top:0;";
    nameRow.appendChild(nextNameIn);
    card.appendChild(nameRow);

    const modeRow = el("div", "pai-row");
    const btnMeasure = el("button", "pai-btn blue", "Click Cell to Measure");
    btnMeasure.type = "button";
    btnMeasure.style.flex = "1";
    const btnCal = el("button", "pai-btn", "Calibrate Lens");
    btnCal.type = "button";
    const undoBtn = el("button", "pai-btn", "UNDO");
    undoBtn.type = "button";
    const resetBtn = el("button", "pai-btn", "CLEAR");
    resetBtn.type = "button";
    modeRow.append(btnMeasure, btnCal, undoBtn, resetBtn);
    card.appendChild(modeRow);

    const calRow = el("div", "pai-row");
    calRow.style.display = "none";
    calRow.appendChild(el("span", "pai-sub", "KNOWN DISTANCE (μm):"));
    const calUmIn = el("input", "pai-edit");
    calUmIn.type = "number";
    calUmIn.min = "1";
    calUmIn.step = "any";
    calUmIn.value = "100";
    calUmIn.style.cssText = "width:90px;margin-top:0;";
    calRow.appendChild(calUmIn);
    card.appendChild(calRow);

    const status = el("div", "pai-note", "Load a slide, then click directly inside any cell to measure its length.");
    card.appendChild(status);

    const listWrap = el("div");
    listWrap.style.cssText = "display:none;flex-direction:column;gap:6px;border-top:2px solid #000;padding-top:8px;";
    const listTitle = el("div", "pai-sub", "MEASURED CELLS (RENAME ANY CELL BELOW)");
    const cellList = el("div");
    cellList.style.cssText = "display:flex;flex-direction:column;gap:6px;";
    const logBtn = el("button", "pai-btn green", "+ Save Measurements & Slide to Report →");
    logBtn.type = "button";
    listWrap.append(listTitle, cellList, logBtn);
    card.appendChild(listWrap);
    left.appendChild(card);

    const right = el("div", "pai-right");
    const stage = el("div", "pai-sketch-stage");
    const slideImg = el("img");
    slideImg.alt = "Slide for cell length measurement";
    const overlayCanvas = el("canvas", "pai-sketch-canvas");
    const placeholder = el("div", "pai-note", "Upload, capture, or pick a saved slide below.");
    stage.append(slideImg, overlayCanvas, placeholder);
    right.appendChild(stage);

    const updateCalBadge = () => {
      const mag = magSel.value;
      const info = calibrationMap[mag];
      if (info && info.calibrated) {
        calBadge.className = "pai-cal-badge ok";
        calBadge.textContent = "Calibrated (" + info.um_per_px + " μm/px)";
      } else {
        calBadge.className = "pai-cal-badge";
        calBadge.textContent = "Uncalibrated (" + mag + ")";
      }
    };
    const refreshCal = async () => {
      try {
        const r = await jetson("/api/calibration", { signal: timeoutSignal(6000) });
        calibrationMap = await r.json();
        updateCalBadge();
      } catch (_) {}
    };
    magSel.onchange = updateCalBadge;
    refreshCal();

    const formatMetrics = (d) => {
      if (d.calibrated && d.micrometers) {
        const m = d.micrometers;
        return "Length: " + m.length_um + " μm  |  Width: " + m.width_um + " μm  |  Area: " + m.area_um2 + " μm²";
      }
      const p = d.pixels;
      return "Length: " + p.length_px + " px  |  Width: " + p.width_px + " px  |  Area: " + p.area_px + " px²";
    };

    const getImgBox = (rect) => {
      const nw = slideImg.naturalWidth || rect.width;
      const nh = slideImg.naturalHeight || rect.height;
      const sc = Math.min(rect.width / nw, rect.height / nh);
      const w = nw * sc;
      const h = nh * sc;
      return { x: (rect.width - w) / 2, y: (rect.height - h) / 2, w, h };
    };

    const drawMeasurementsOnCtx = (ctx, ox, oy, dw, dh) => {
      measuredCells.forEach((entry) => {
        const cell = entry.data;
        if (!cell || !cell.contour_norm || !cell.contour_norm.length) return;
        ctx.save();
        ctx.beginPath();
        cell.contour_norm.forEach(([x, y], i) => {
          const px = ox + x * dw, py = oy + y * dh;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.closePath();
        ctx.fillStyle = entry.color + "33";
        ctx.fill();
        ctx.lineWidth = Math.max(2, dw * 0.004);
        ctx.strokeStyle = entry.color;
        ctx.stroke();

        const [p1, p2] = cell.caliper_norm;
        ctx.setLineDash([5, 3]);
        ctx.beginPath();
        ctx.moveTo(ox + p1[0] * dw, oy + p1[1] * dh);
        ctx.lineTo(ox + p2[0] * dw, oy + p2[1] * dh);
        ctx.stroke();
        ctx.setLineDash([]);

        const [cx, cy] = cell.centroid_norm;
        const txt = cell.calibrated
          ? entry.name + ": " + cell.micrometers.length_um + " μm"
          : entry.name + ": " + cell.pixels.length_px + " px";
        const fontSize = Math.max(11, Math.round(dw * 0.024));
        ctx.font = "bold " + fontSize + "px sans-serif";
        const tw = ctx.measureText(txt).width;
        const bx = Math.min(ox + dw - tw - 10, Math.max(ox + 4, ox + cx * dw - tw / 2));
        const by = Math.max(oy + fontSize + 6, oy + cy * dh - 14);
        ctx.fillStyle = "rgba(15, 23, 42, 0.88)";
        ctx.fillRect(bx - 4, by - fontSize, tw + 8, fontSize + 5);
        ctx.fillStyle = "#fff";
        ctx.fillText(txt, bx, by - 1);
        ctx.restore();
      });

      if (calPoints.length > 0) {
        ctx.save();
        ctx.strokeStyle = "#facc15";
        ctx.fillStyle = "#facc15";
        ctx.lineWidth = 2.5;
        calPoints.forEach(({ nx, ny }) => {
          ctx.beginPath();
          ctx.arc(ox + nx * dw, oy + ny * dh, 5, 0, Math.PI * 2);
          ctx.fill();
        });
        if (calPoints.length === 2) {
          ctx.beginPath();
          ctx.moveTo(ox + calPoints[0].nx * dw, oy + calPoints[0].ny * dh);
          ctx.lineTo(ox + calPoints[1].nx * dw, oy + calPoints[1].ny * dh);
          ctx.stroke();
        }
        ctx.restore();
      }

      const active = measuredCells.length ? measuredCells[measuredCells.length - 1].data : null;
      if (active && active.calibrated && active.um_per_px) {
        const imgW = active.image_size[0];
        const choices = [10, 20, 50, 100, 200, 500];
        const desiredPx = imgW * 0.18;
        const barUm = choices.reduce((prev, curr) =>
          Math.abs(curr / active.um_per_px - desiredPx) < Math.abs(prev / active.um_per_px - desiredPx) ? curr : prev
        );
        const barDrawW = (barUm / active.um_per_px) * (dw / imgW);
        const bx = ox + dw - barDrawW - 14;
        const by = oy + dh - 14;
        ctx.fillStyle = "rgba(15, 23, 42, 0.80)";
        ctx.fillRect(bx - 6, by - 20, barDrawW + 12, 26);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(bx, by - 4, barDrawW, 4);
        ctx.font = "bold 11px sans-serif";
        ctx.fillText(barUm + " μm", bx, by - 8);
      }
    };

    const redrawOverlay = () => {
      if (slideImg.style.display === "none") return;
      const rect = overlayCanvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      overlayCanvas.width = rect.width;
      overlayCanvas.height = rect.height;
      const ctx = overlayCanvas.getContext("2d");
      ctx.clearRect(0, 0, overlayCanvas.width, overlayCanvas.height);
      const box = getImgBox(rect);
      drawMeasurementsOnCtx(ctx, box.x, box.y, box.w, box.h);
    };

    const renderList = () => {
      cellList.replaceChildren();
      if (!measuredCells.length) {
        listWrap.style.display = "none";
        return;
      }
      listWrap.style.display = "flex";
      measuredCells.forEach((entry) => {
        const box = el("div");
        box.style.cssText = "border:2px solid #000;padding:6px;background:var(--nb-bg);display:flex;flex-direction:column;gap:4px;";
        const top = el("div", "pai-row");
        top.style.gap = "6px";
        const dot = el("span", "", "●");
        dot.style.color = entry.color;
        const nameIn = el("input", "pai-edit");
        nameIn.type = "text";
        nameIn.value = entry.name;
        nameIn.style.cssText = "flex:1;margin-top:0;font-weight:700;";
        nameIn.oninput = () => {
          entry.name = nameIn.value.trim() || ("Cell " + entry.id);
          redrawOverlay();
        };
        const del = el("button", "pai-btn", "×");
        del.type = "button";
        del.style.cssText = "padding:4px 8px;";
        del.onclick = () => {
          measuredCells = measuredCells.filter((x) => x !== entry);
          renderList();
          redrawOverlay();
        };
        top.append(dot, nameIn, del);
        const metrics = el("div", "pai-note", formatMetrics(entry.data));
        box.append(top, metrics);
        cellList.appendChild(box);
      });
    };

    const setMode = (m) => {
      canvasMode = m;
      calPoints = [];
      btnMeasure.className = "pai-btn" + (m === "measure" ? " blue" : "");
      btnCal.className = "pai-btn" + (m === "calibrate" ? " blue" : "");
      calRow.style.display = m === "calibrate" ? "flex" : "none";
      status.textContent = m === "measure"
        ? "Click directly inside any cell on the slide to measure its actual length."
        : "Calibration (" + magSel.value + "): Enter known μm above, then click Tick 1 and Tick 2.";
      redrawOverlay();
    };
    btnMeasure.onclick = () => setMode("measure");
    btnCal.onclick = () => setMode("calibrate");
    undoBtn.onclick = () => {
      if (calPoints.length) calPoints.pop();
      else measuredCells.pop();
      renderList();
      redrawOverlay();
    };
    resetBtn.onclick = () => {
      measuredCells = [];
      calPoints = [];
      renderList();
      redrawOverlay();
      status.textContent = "Measurements cleared.";
    };

    const setSource = (blob, msgText) => {
      if (sourceUrl) {
        URL.revokeObjectURL(sourceUrl);
        sourceUrl = "";
      }
      sourceBlob = blob;
      sourceUrl = URL.createObjectURL(blob);
      slideImg.onload = () => redrawOverlay();
      slideImg.src = sourceUrl;
      slideImg.style.display = "block";
      overlayCanvas.style.display = "block";
      placeholder.style.display = "none";
      measuredCells = [];
      calPoints = [];
      renderList();
      status.textContent = msgText;
      requestAnimationFrame(() => redrawOverlay());
    };

    fileIn.onchange = () => {
      const f = fileIn.files && fileIn.files[0];
      if (!f) return;
      setSource(f, "Slide loaded — click directly inside any cell to measure its length.");
      fileIn.value = "";
    };
    snapBtn.onclick = async () => {
      snapBtn.disabled = true;
      status.textContent = "Grabbing live microscope snapshot...";
      try {
        const r = await fetch(OF_API + "/camera/snapshot", { cache: "no-store" });
        await ensure(r);
        setSource(await r.blob(), "Live snapshot loaded — click directly inside any cell to measure its length.");
      } catch (e) { status.textContent = friendly(e); }
      snapBtn.disabled = false;
    };

    overlayCanvas.onclick = async (e) => {
      if (!sourceBlob) return;
      const rect = overlayCanvas.getBoundingClientRect();
      const box = getImgBox(rect);
      if (!box.w || !box.h) return;
      const nx = (e.clientX - rect.left - box.x) / box.w;
      const ny = (e.clientY - rect.top - box.y) / box.h;
      if (nx < 0 || nx > 1 || ny < 0 || ny > 1) return;

      if (canvasMode === "calibrate") {
        calPoints.push({ nx, ny });
        redrawOverlay();
        if (calPoints.length === 1) {
          status.textContent = "Tick 1 marked. Now click Tick 2 on the stage micrometer.";
          return;
        }
        const knownUm = parseFloat(calUmIn.value);
        if (!knownUm || knownUm <= 0) {
          calPoints = [];
          redrawOverlay();
          status.textContent = "Enter a valid positive μm distance first.";
          return;
        }
        const fd = new FormData();
        fd.append("magnification", magSel.value);
        fd.append("nx1", calPoints[0].nx);
        fd.append("ny1", calPoints[0].ny);
        fd.append("nx2", calPoints[1].nx);
        fd.append("ny2", calPoints[1].ny);
        fd.append("known_um", knownUm);
        fd.append("image", sourceBlob, "calibration.jpg");
        try {
          const r = await jetson("/api/calibrate-lens", { method: "POST", body: fd, signal: timeoutSignal(30000) });
          const d = await r.json();
          await refreshCal();
          status.textContent = "Saved " + magSel.value + " calibration: " + d.calibration.um_per_px + " μm/px.";
          setMode("measure");
        } catch (err) {
          status.textContent = friendly(err);
          calPoints = [];
          redrawOverlay();
        }
        return;
      }

      status.textContent = "Tracing cell boundary with SAM 2...";
      const fd = new FormData();
      fd.append("nx", nx);
      fd.append("ny", ny);
      fd.append("magnification", magSel.value);
      fd.append("granularity", granSel.value);
      fd.append("image", sourceBlob, "slide.jpg");
      try {
        const r = await jetson("/api/measure-cell", { method: "POST", body: fd, signal: timeoutSignal(120000) });
        const d = await r.json();
        const idx = measuredCells.length + 1;
        const customName = nextNameIn.value.trim();
        const labelName = customName || ("Cell " + idx);
        nextNameIn.value = "";
        measuredCells.push({
          id: idx,
          name: labelName,
          color: PALETTE[(idx - 1) % PALETTE.length],
          data: d,
        });
        renderList();
        redrawOverlay();
        status.textContent = labelName + ": " + formatMetrics(d);
      } catch (err) {
        status.textContent = friendly(err);
      }
    };
    window.addEventListener("resize", redrawOverlay);

    logBtn.onclick = () => {
      if (!measuredCells.length) return;
      const mag = magSel.value;
      const lines = ["Measured Cell Lengths (" + mag + "):"];
      measuredCells.forEach((entry) => {
        lines.push("- " + entry.name + ": " + formatMetrics(entry.data));
      });

      const off = el("canvas");
      off.width = slideImg.naturalWidth;
      off.height = slideImg.naturalHeight;
      const ctx = off.getContext("2d");
      ctx.drawImage(slideImg, 0, 0);
      drawMeasurementsOnCtx(ctx, 0, 0, off.width, off.height);
      const dataUrl = off.toDataURL("image/jpeg", 0.92);
      state.lastImageB64 = dataUrl.split(",")[1] || "";

      buildReport();
      const obsField = document.querySelector('#report-tab-content [data-report="observation"]');
      if (obsField) {
        const cur = obsField.value.trim();
        obsField.value = cur ? cur + "\n\n" + lines.join("\n") : lines.join("\n");
      }
      const repPreview = document.querySelector('#report-tab-content img[alt="Report reference image"]');
      if (repPreview) repPreview.src = dataUrl;
      const rail = document.getElementById("switcher-left");
      if (rail) showTab(rail, "report-tab-icon");
    };

    right.appendChild(galleryCard(false, async (item, url) => {
      try {
        const r = await fetch(url);
        await ensure(r);
        setSource(await r.blob(), "Saved slide loaded — click directly inside any cell to measure its length.");
      } catch (e) { status.textContent = friendly(e); }
    }));
    ui.body.append(left, right);
  }

  // --------------------------------------------------- stain lab (virtual staining bench)
  function buildStainLab() {
    if (document.getElementById("stain-tab-content")) return;
    const ui = contentPanel("stain-tab-content", "Stain Lab", "NO DYE (UNSTAINED)  ->  ADD SAFRANIN  ->  ADD FAST GREEN");
    if (!ui) return;
    installPress(ui.panel);

    let views = null;
    let safraninOn = false;
    let fastGreenOn = false;

    const left = el("div", "pai-left");
    const card = el("div", "pai-card");
    card.style.cssText = "display:flex;flex-direction:column;gap:9px;overflow-y:auto;";
    card.appendChild(el("div", "pai-title", "VIRTUAL STAINING BENCH"));
    card.appendChild(el("div", "pai-note", "Start with an unstained slide, add each dye one at a time, and drag the curtain to compare."));

    const srcRow = el("div", "pai-row");
    const fileIn = el("input");
    fileIn.type = "file";
    fileIn.accept = "image/*";
    fileIn.style.display = "none";
    const uploadBtn = el("button", "pai-btn", "UPLOAD SLIDE");
    uploadBtn.type = "button";
    uploadBtn.onclick = () => fileIn.click();
    const snapBtn = el("button", "pai-btn", "GRAB LIVE SNAPSHOT");
    snapBtn.type = "button";
    srcRow.append(fileIn, uploadBtn, snapBtn);
    card.appendChild(srcRow);

    const dyeWrap = el("div");
    dyeWrap.style.cssText = "display:flex;flex-direction:column;gap:6px;border-top:2px solid #000;padding-top:8px;";
    dyeWrap.appendChild(el("div", "pai-sub", "1. APPLY DYES TO THE SLIDE"));

    const safBtn = el("button", "pai-chip", "☐ Drop Safranin O (Red → Lignin / Xylem)");
    safBtn.type = "button";
    safBtn.style.cssText = "text-align:left;padding:8px 10px;font-size:11px;";

    const fgBtn = el("button", "pai-chip", "☐ Drop Fast Green (Teal → Cellulose / Phloem)");
    fgBtn.type = "button";
    fgBtn.style.cssText = "text-align:left;padding:8px 10px;font-size:11px;";

    const washBtn = el("button", "pai-btn", "Wash All Dyes (Reset to Unstained)");
    washBtn.type = "button";
    washBtn.style.cssText = "padding:5px 8px;font-size:10px;";

    dyeWrap.append(safBtn, fgBtn, washBtn);
    card.appendChild(dyeWrap);

    const sliderWrap = el("div");
    sliderWrap.style.cssText = "display:flex;flex-direction:column;gap:4px;border-top:2px solid #000;padding-top:8px;";
    sliderWrap.appendChild(el("div", "pai-sub", "2. DRAG CURTAIN: NO DYE (LEFT) vs. WITH DYE (RIGHT)"));
    const sliderRow = el("div", "pai-slider-row");
    const curtainSlider = el("input");
    curtainSlider.type = "range";
    curtainSlider.min = "0";
    curtainSlider.max = "100";
    curtainSlider.value = "50";
    sliderRow.append(el("span", "", "FULL DYE"), curtainSlider, el("span", "", "UNSTAINED"));
    sliderWrap.appendChild(sliderRow);
    card.appendChild(sliderWrap);

    const statsBox = el("div", "pai-card");
    statsBox.style.cssText = "background:var(--nb-bg);font-size:11px;line-height:1.45;";
    statsBox.textContent = "Measured Contrast: load a slide to see real optical contrast gain.";
    card.appendChild(statsBox);

    const explainBox = el("div", "pai-ratio-box", "Load a slide (upload, snapshot, or saved gallery) to begin the virtual staining experiment.");
    card.appendChild(explainBox);
    const status = el("div", "pai-note", "");
    card.appendChild(status);
    left.appendChild(card);

    const right = el("div", "pai-right");
    const stage = el("div", "pai-sketch-stage");
    stage.style.cursor = "ew-resize";
    const baseImg = el("img");
    baseImg.alt = "Unstained simulation";
    const stainedImg = el("img");
    stainedImg.alt = "Stained view";
    stainedImg.style.pointerEvents = "none";

    const divider = el("div");
    divider.style.cssText = "position:absolute;top:0;bottom:0;left:50%;width:3px;background:#ffd23f;box-shadow:0 0 0 1px #000;pointer-events:none;display:none;";
    const leftTag = el("div", "pai-live-tag", "UNSTAINED (NO DYE)");
    leftTag.style.cssText = "position:absolute;left:8px;top:8px;bottom:auto;display:none;";
    const rightTag = el("div", "pai-live-tag", "WITH DYE");
    rightTag.style.cssText = "position:absolute;right:8px;left:auto;top:8px;bottom:auto;display:none;";
    const placeholder = el("div", "pai-note", "Upload, capture, or pick a saved slide below.");
    stage.append(baseImg, stainedImg, divider, leftTag, rightTag, placeholder);
    right.appendChild(stage);

    function updateCurtain() {
      const pct = Number(curtainSlider.value);
      stainedImg.style.clipPath = "inset(0 0 0 " + pct + "%)";
      divider.style.left = pct + "%";
      leftTag.style.display = views && pct > 8 ? "block" : "none";
      rightTag.style.display = views && pct < 92 ? "block" : "none";
      divider.style.display = views ? "block" : "none";
    }

    function renderBench() {
      safBtn.classList.toggle("active", safraninOn);
      safBtn.textContent = (safraninOn ? "☑ " : "☐ ") + "Drop Safranin O (Red → Lignin / Xylem)";
      fgBtn.classList.toggle("active", fastGreenOn);
      fgBtn.textContent = (fastGreenOn ? "☑ " : "☐ ") + "Drop Fast Green (Teal → Cellulose / Phloem)";

      if (!views) return;
      baseImg.src = views.unstained_data_url;
      baseImg.style.display = "block";
      placeholder.style.display = "none";

      let targetUrl = views.unstained_data_url;
      let tagText = "UNSTAINED (NO DYE)";
      let explain = "No dye applied: Lignin and cellulose have nearly identical light absorption, so thick xylem vessels blend into pale grey tissue.";
      const st = views.stats || {};
      let statText = "Contrast vs. Unstained: 1.0× (baseline low contrast)";

      if (safraninOn && fastGreenOn) {
        targetUrl = views.original_data_url;
        tagText = "DOUBLE-STAINED (SAFRANIN + FAST GREEN)";
        explain = "Double-Stained: Safranin binds acidic lignin (red xylem) while Fast Green counterstains cellulose (teal parenchyma/phloem) — every tissue type stands out.";
        statText = "Measured Contrast Gain: " + (st.double_contrast_boost || "?") + "× | Lignin: " + (st.lignin_pct || 0) + "% | Cellulose: " + (st.cellulose_pct || 0) + "%";
      } else if (safraninOn) {
        targetUrl = views.lignin_data_url;
        tagText = "SAFRANIN O ONLY (LIGNIN)";
        explain = "Safranin O Only: Positively charged Safranin binds to acidic lignin in thick xylem walls (red), while unstained cellulose cells remain faint grey.";
        statText = "Measured Contrast Gain: " + (st.lignin_contrast_boost || "?") + "× | Lignin-stained area: " + (st.lignin_pct || 0) + "%";
      } else if (fastGreenOn) {
        targetUrl = views.cellulose_data_url;
        tagText = "FAST GREEN ONLY (CELLULOSE)";
        explain = "Fast Green Only: Binds to thin cellulose walls in parenchyma & phloem (teal), while lignified xylem walls remain faint grey.";
        statText = "Measured Contrast Gain: " + (st.cellulose_contrast_boost || "?") + "× | Cellulose-stained area: " + (st.cellulose_pct || 0) + "%";
      }

      stainedImg.src = targetUrl;
      stainedImg.style.display = "block";
      rightTag.textContent = tagText;
      explainBox.textContent = explain;
      statsBox.textContent = statText;
      updateCurtain();
    }

    safBtn.onclick = () => {
      safraninOn = !safraninOn;
      if (safraninOn && Number(curtainSlider.value) > 85) curtainSlider.value = "50";
      renderBench();
    };
    fgBtn.onclick = () => {
      fastGreenOn = !fastGreenOn;
      if (fastGreenOn && Number(curtainSlider.value) > 85) curtainSlider.value = "50";
      renderBench();
    };
    washBtn.onclick = () => {
      safraninOn = false;
      fastGreenOn = false;
      renderBench();
    };
    curtainSlider.oninput = updateCurtain;
    stage.onmousemove = (e) => {
      if (e.buttons !== 1 || !views) return;
      const r = stage.getBoundingClientRect();
      curtainSlider.value = String(Math.max(0, Math.min(100, Math.round(((e.clientX - r.left) / r.width) * 100))));
      updateCurtain();
    };

    async function processBlob(blob) {
      status.textContent = "Preparing virtual staining bench...";
      try {
        const fd = new FormData();
        fd.append("image", blob, "slide.jpg");
        const r = await jetson("/api/split-stains", { method: "POST", body: fd, signal: timeoutSignal(30000) });
        views = await r.json();
        safraninOn = false;
        fastGreenOn = false;
        curtainSlider.value = "50";
        renderBench();
        status.textContent = "Ready in " + (views.elapsed_ms || "?") + " ms — click a dye dropper to stain!";
      } catch (e) {
        status.textContent = friendly(e);
      }
    }

    fileIn.onchange = () => {
      const f = fileIn.files && fileIn.files[0];
      if (!f) return;
      processBlob(f);
      fileIn.value = "";
    };
    snapBtn.onclick = async () => {
      snapBtn.disabled = true;
      status.textContent = "Grabbing live microscope snapshot...";
      try {
        const r = await fetch(OF_API + "/camera/snapshot", { cache: "no-store" });
        await ensure(r);
        await processBlob(await r.blob());
      } catch (e) { status.textContent = friendly(e); }
      snapBtn.disabled = false;
    };

    right.appendChild(galleryCard(false, async (item, url) => {
      try {
        const r = await fetch(url);
        await ensure(r);
        await processBlob(await r.blob());
      } catch (e) { status.textContent = friendly(e); }
    }));
    ui.body.append(left, right);
  }

  // --------------------------------------------------------------- report tab
  function buildReport() {
    if (document.getElementById("report-tab-content")) return;
    const ui = contentPanel("report-tab-content", "Report", "AUTO-DRAFT  ->  EDIT  ->  EXPORT");
    if (!ui) return;
    let reportImageB64 = state.lastImageB64 || "";
    let reportBlob = null;

    const left = el("div", "pai-left");
    const card = el("div", "pai-card");
    card.style.cssText = "display:flex;flex-direction:column;flex:1;min-height:0;overflow-y:auto;";
    card.appendChild(el("div", "pai-title", "LAB REPORT EDITOR"));
    const fields = {};
    const makeField = (label, key, multi) => {
      const wrap = el("label", "pai-field-line");
      wrap.appendChild(el("span", "pai-sub", label.toUpperCase()));
      const node = el(multi ? "textarea" : "input", "pai-edit");
      if (multi) node.rows = 4; else node.type = "text";
      node.value = key === "title" ? "Microscope Observation Report" : "";
      node.dataset.report = key;
      wrap.appendChild(node);
      card.appendChild(wrap);
      fields[key] = node;
      return node;
    };
    makeField("Title", "title", false);
    makeField("Student name", "student_name", false);
    makeField("Class / grade", "class_grade", false);
    makeField("Roll number", "roll_number", false);
    makeField("Specimen", "specimen", false);
    makeField("Aim", "aim", true);
    makeField("Observation", "observation", true);
    makeField("Labelled diagram (labels / notes)", "diagram", true);
    makeField("Conclusion", "conclusion", true);

    const vivaWrap = el("div", "pai-field-line");
    const vivaHead = el("div", "pai-row");
    vivaHead.style.justifyContent = "space-between";
    vivaHead.appendChild(el("span", "pai-sub", "VIVA Q&A"));
    const addVivaBtn = el("button", "pai-btn", "+ ADD VIVA Q&A");
    addVivaBtn.type = "button";
    addVivaBtn.style.cssText = "padding:3px 7px;font-size:10px;";
    vivaHead.appendChild(addVivaBtn);
    const vivaList = el("div");
    vivaList.style.cssText = "display:flex;flex-direction:column;gap:6px;margin-top:4px;";
    vivaWrap.append(vivaHead, vivaList);
    card.appendChild(vivaWrap);

    let vivaItems = [];
    const addVivaRow = (qText, aText) => {
      const box = el("div");
      box.style.cssText = "border:2px solid #000;padding:6px;background:var(--nb-bg);display:flex;flex-direction:column;gap:4px;";
      const top = el("div", "pai-row");
      top.style.gap = "4px";
      const qIn = el("input", "pai-edit");
      qIn.type = "text";
      qIn.placeholder = "Viva question...";
      qIn.value = qText || "";
      qIn.style.cssText = "flex:1;margin-top:0;";
      const del = el("button", "pai-btn", "×");
      del.type = "button";
      del.style.cssText = "padding:4px 8px;";
      top.append(qIn, del);
      const aIn = el("textarea", "pai-edit");
      aIn.rows = 2;
      aIn.placeholder = "Viva answer...";
      aIn.value = aText || "";
      aIn.style.marginTop = "0";
      box.append(top, aIn);
      const entry = { box, qIn, aIn };
      del.onclick = () => {
        vivaItems = vivaItems.filter((x) => x !== entry);
        box.remove();
      };
      vivaItems.push(entry);
      vivaList.appendChild(box);
    };
    const setVivaList = (items) => {
      vivaItems = [];
      vivaList.replaceChildren();
      (Array.isArray(items) ? items : []).forEach((qa) => {
        if (qa && (qa.question || qa.answer)) addVivaRow(qa.question || "", qa.answer || "");
      });
    };
    addVivaBtn.onclick = () => addVivaRow("", "");

    const status = el("div", "pai-note pai-report-status", state.history.length + " AI answer(s) available for drafting.");
    const draftBtn = el("button", "pai-btn blue", "AUTO-DRAFT");
    const pdfBtn = el("button", "pai-btn green", "Download A4 PDF");
    const docBtn = el("button", "pai-btn", "EXPORT WORD");
    const row = el("div", "pai-row");
    row.append(draftBtn, pdfBtn, docBtn);
    card.append(row, status);
    left.appendChild(card);

    const right = el("div", "pai-right");
    const preview = el("div", "pai-card");
    preview.appendChild(el("div", "pai-title", "REFERENCE IMAGE"));
    const previewImg = el("img");
    previewImg.style.cssText = "width:100%;height:200px;object-fit:contain;background:#000;border:2px solid #6c4bd8;display:block;";
    previewImg.alt = "Report reference image";
    if (reportImageB64) previewImg.src = "data:image/jpeg;base64," + reportImageB64;
    preview.appendChild(previewImg);
    preview.appendChild(el("div", "pai-note", "Pick a saved slide below to use it in the report diagram."));
    right.appendChild(preview);
    right.appendChild(galleryCard(false, async (item, url) => {
      try {
        const r = await fetch(url);
        await ensure(r);
        reportBlob = await r.blob();
        reportImageB64 = await blobToB64(reportBlob);
        previewImg.src = "data:image/jpeg;base64," + reportImageB64;
        status.textContent = "Reference image loaded from gallery.";
      } catch (e) { status.textContent = friendly(e); }
    }));

    const diagPreview = el("div", "pai-card");
    diagPreview.id = "rep-diagram-wrapper";
    diagPreview.style.display = state.reportDiagramDataUrl ? "block" : "none";
    diagPreview.appendChild(el("div", "pai-title", "CLEAN TEXTBOOK DIAGRAM (FIGURE 2)"));
    const diagPreviewImg = el("img");
    diagPreviewImg.id = "rep-diagram-preview";
    diagPreviewImg.style.cssText = "width:100%;height:190px;object-fit:contain;background:#fff;border:2px solid #000;display:block;margin-top:6px;";
    diagPreviewImg.alt = "Attached clean textbook diagram";
    if (state.reportDiagramDataUrl) diagPreviewImg.src = state.reportDiagramDataUrl;
    const clearDiagBtn = el("button", "pai-btn", "REMOVE DIAGRAM");
    clearDiagBtn.type = "button";
    clearDiagBtn.style.marginTop = "6px";
    clearDiagBtn.onclick = () => {
      state.reportDiagramDataUrl = "";
      diagPreviewImg.src = "";
      diagPreview.style.display = "none";
      status.textContent = "Attached diagram removed.";
    };
    diagPreview.append(diagPreviewImg, clearDiagBtn);
    right.appendChild(diagPreview);
    ui.body.append(left, right);

    const parseSections = (text) => {
      const out = { aim: "", observation: "", diagram: "", conclusion: "" };
      let cur = "";
      const clean = String(text || "")
        .replace(/<br\s*\/?>/gi, "\n")
        .replace(/<\/p>/gi, "\n")
        .replace(/<[^>]+>/g, "")
        .replace(/&nbsp;/gi, " ")
        .replace(/&amp;/gi, "&")
        .replace(/\*\*/g, "");
      clean.split(/\r?\n/).forEach((line) => {
        const m = line.match(/^\s*(AIM|OBSERVATION|LABELLED DIAGRAM|CONCLUSION)\s*:\s*(.*)$/i);
        if (m) {
          const key = m[1].toLowerCase().includes("diagram") ? "diagram" : m[1].toLowerCase();
          cur = key;
          out[key] += m[2];
        } else if (cur) {
          out[cur] += (out[cur] ? "\n" : "") + line;
        }
      });
      if (!out.aim && !out.observation) out.observation = clean;
      return out;
    };

    draftBtn.onclick = async () => {
      if (!state.history.length && !reportImageB64) { status.textContent = "ASK THE AI FIRST OR PICK AN IMAGE."; return; }
      draftBtn.disabled = true;
      status.textContent = "DRAFTING REPORT...";
      try {
        const recent = state.history.slice(-4).map((h, i) =>
          "Q" + (i + 1) + ": " + h.question + "\nA" + (i + 1) + ": " + String(h.answer).slice(0, 400)).join("\n\n");
        const prompt =
          "Write a school lab report in plain text with exactly four sections. " +
          "Each section must start on its own line with the heading AIM:, OBSERVATION:, LABELLED DIAGRAM:, CONCLUSION:. " +
          "Write plain text only - no HTML, no markdown. " +
          "Use only what is visible in the microscope image and the earlier questions and answers below. " +
          "For the labelled diagram section, describe the visible parts and what to label.\n\n" + recent;
        // Keep crop and full on the same slide (see ask() above).
        let crop, fullBlob;
        if (reportBlob) {
          crop = reportBlob;
          fullBlob = reportBlob;
        } else {
          const [snap, frame] = await Promise.all([
            fetch(OF_API + "/camera/snapshot", { cache: "no-store" }).then(async (r) => { await ensure(r); return r.blob(); }),
            jetson("/api/microscope/frame", { signal: timeoutSignal(45000) }).then((r) => r.blob()),
          ]);
          crop = snap;
          fullBlob = frame;
        }
        const bm = await createImageBitmap(fullBlob);
        // Native resolution up to 2048 px - do not blur the curved band.
        const sc = Math.min(1, 2048 / Math.max(bm.width, bm.height));
        const fc = el("canvas");
        fc.width = Math.max(1, Math.round(bm.width * sc));
        fc.height = Math.max(1, Math.round(bm.height * sc));
        fc.getContext("2d").drawImage(bm, 0, 0, fc.width, fc.height);
        const full = await new Promise((res) => fc.toBlob(res, "image/jpeg", 0.9));
        const fd = new FormData();
        fd.append("crop", crop, "crop.jpg");
        fd.append("full", full, "full.jpg");
        fd.append("question", prompt);
        fd.append("magnification", "");
        fd.append("sample", "");
        const answer = await streamAnswer(fd);
        const s = parseSections(answer);
        fields.aim.value = s.aim || "To examine the given microscope slide and identify the structures visible.";
        fields.observation.value = s.observation || answer;
        fields.diagram.value = s.diagram || "Labels: visible cell walls / boundaries, cytoplasm, stained regions. Verify with your teacher.";
        fields.conclusion.value = s.conclusion || "The slide was examined and the likely identification is given in the observation above. Verify with your teacher.";
        if (!fields.student_name.value || !fields.class_grade.value || !fields.roll_number.value) {
          status.textContent = "DRAFT READY - add student name, class and roll number before export.";
        } else {
          status.textContent = "DRAFT READY - edit the sections, then export.";
        }
      } catch (e) { status.textContent = friendly(e); }
      draftBtn.disabled = false;
    };

    const doExport = async (fmt) => {
      const payload = {
        title: fields.title.value || "Microscope Observation Report",
        student_name: fields.student_name.value,
        class_grade: fields.class_grade.value,
        roll_number: fields.roll_number.value,
        specimen: fields.specimen.value,
        aim: fields.aim.value,
        observation: fields.observation.value,
        diagram: fields.diagram.value,
        conclusion: fields.conclusion.value,
        viva_qa: vivaItems
          .map((x) => ({ question: x.qIn.value.trim(), answer: x.aIn.value.trim() }))
          .filter((x) => x.question || x.answer),
        image_b64: String(reportImageB64 || state.lastImageB64 || "").split(",").pop(),
        diagram_data_url: state.reportDiagramDataUrl || "",
        answers: state.history.slice(-5),
      };
      await downloadLabReport(payload, fmt, status);
    };
    pdfBtn.onclick = () => doExport("pdf");
    docBtn.onclick = () => doExport("docx");

    applyPendingReport = (pending) => {
      if (!pending || !pending.report_data) return;
      const sec = formatReportSections(pending.report_data);
      fields.title.value = sec.title;
      fields.class_grade.value = sec.class_grade;
      fields.specimen.value = sec.specimen;
      fields.aim.value = sec.aim;
      fields.observation.value = sec.observation;
      fields.diagram.value = sec.diagram;
      fields.conclusion.value = sec.conclusion;
      setVivaList(sec.viva_qa);
      if (pending.image_b64) {
        reportImageB64 = pending.image_b64;
        previewImg.src = "data:image/jpeg;base64," + reportImageB64;
      }
      status.textContent = (pending.template_used ? "TEMPLATE (" + pending.template_used + ") LOADED - " : "GENERATED REPORT LOADED - ")
        + "edit any line or Viva Q&A, then click Download A4 PDF.";
    };
    if (state.pendingReport) applyPendingReport(state.pendingReport);
  }

  // --------------------------------------------------- zap-sketch (SAM 2 studio)
  function buildZapSketch() {
    if (document.getElementById("zap-sketch-tab-content")) return;
    const ui = contentPanel("zap-sketch-tab-content", "ZapSketch", "SLIDE  ->  SAM 2 SKETCH  ->  POINTER LABELS");
    if (!ui) return;
    installPress(ui.panel);

    let sourceBlob = null;
    let sourceUrl = "";
    let diagramLayers = { real: "", sketch: "", color: "" };
    let activeStyle = "sketch";
    let pointerLabels = [];

    const left = el("div", "pai-left");
    const ctrlCard = el("div", "pai-card");
    ctrlCard.style.cssText = "display:flex;flex-direction:column;gap:8px;";
    ctrlCard.appendChild(el("div", "pai-title", "STAIN-TO-DIAGRAM STUDIO"));
    ctrlCard.appendChild(el("div", "pai-note", "Load a slide (upload, live snapshot, or saved gallery) and trace clean biological contours with SAM 2.1."));

    const srcRow = el("div", "pai-row");
    const fileIn = el("input");
    fileIn.type = "file";
    fileIn.accept = "image/*";
    fileIn.style.display = "none";
    const uploadBtn = el("button", "pai-btn", "UPLOAD SLIDE");
    uploadBtn.type = "button";
    uploadBtn.onclick = () => fileIn.click();
    const snapBtn = el("button", "pai-btn", "GRAB LIVE SNAPSHOT");
    snapBtn.type = "button";
    srcRow.append(fileIn, uploadBtn, snapBtn);
    ctrlCard.appendChild(srcRow);

    const genBtn = el("button", "pai-btn blue", "Generate Sketch Diagram (SAM 2)");
    genBtn.type = "button";
    ctrlCard.appendChild(genBtn);

    const toolsWrap = el("div");
    toolsWrap.style.cssText = "display:none;flex-direction:column;gap:8px;border-top:2px solid #000;padding-top:8px;";

    const sliderRow = el("div", "pai-slider-row");
    const opacitySlider = el("input");
    opacitySlider.type = "range";
    opacitySlider.min = "0";
    opacitySlider.max = "100";
    opacitySlider.value = "100";
    sliderRow.append(el("span", "", "REAL STAIN"), opacitySlider, el("span", "", "DIAGRAM"));
    toolsWrap.appendChild(sliderRow);

    const modeRow = el("div", "pai-row");
    const sketchChip = el("button", "pai-chip active", "Pencil Sketch");
    sketchChip.type = "button";
    sketchChip.style.flex = "1";
    const colorChip = el("button", "pai-chip", "Textbook Color");
    colorChip.type = "button";
    colorChip.style.flex = "1";
    modeRow.append(sketchChip, colorChip);
    toolsWrap.appendChild(modeRow);

    const hintRow = el("div", "pai-row");
    hintRow.style.justifyContent = "space-between";
    hintRow.appendChild(el("span", "pai-note", "Click any cell on the diagram, type a label, and press Enter (or type first, then click)."));
    toolsWrap.appendChild(hintRow);

    const lblRow = el("div", "pai-row");
    lblRow.style.gap = "5px";
    const lblInput = el("input", "pai-edit");
    lblInput.type = "text";
    lblInput.placeholder = "Label (e.g. Xylem, Phloem)...";
    lblInput.style.cssText = "flex:1;min-width:110px;margin-top:0;";
    const addLblBtn = el("button", "pai-btn blue", "ADD");
    addLblBtn.type = "button";
    addLblBtn.style.cssText = "padding:6px 8px;font-size:10px;";
    const undoBtn = el("button", "pai-btn", "UNDO");
    undoBtn.type = "button";
    undoBtn.style.cssText = "padding:6px 8px;font-size:10px;";
    const clearBtn = el("button", "pai-btn", "CLEAR");
    clearBtn.type = "button";
    clearBtn.style.cssText = "padding:6px 8px;font-size:10px;";
    lblRow.append(lblInput, addLblBtn, undoBtn, clearBtn);
    toolsWrap.appendChild(lblRow);

    const lblChips = el("div", "pai-chips");
    lblChips.style.marginTop = "2px";
    ["Xylem", "Phloem", "Cortex", "Epidermis", "Endodermis", "Nucleus"].forEach((term) => {
      const ch = el("button", "pai-chip", term);
      ch.type = "button";
      ch.style.cssText = "padding:3px 6px;font-size:10px;";
      ch.onclick = () => {
        lblInput.value = term;
        if (pendingPoint) commitPendingLabel();
        else {
          lblInput.focus();
          status.textContent = "Now click on the diagram where '" + term + "' is located.";
        }
      };
      lblChips.appendChild(ch);
    });
    toolsWrap.appendChild(lblChips);

    const attachBtn = el("button", "pai-btn green", "Attach Diagram to Report PDF →");
    attachBtn.type = "button";
    toolsWrap.appendChild(attachBtn);
    ctrlCard.appendChild(toolsWrap);

    const status = el("div", "pai-note", "Select or upload a slide image to begin.");
    ctrlCard.appendChild(status);
    left.appendChild(ctrlCard);

    const right = el("div", "pai-right");
    const stage = el("div", "pai-sketch-stage");
    const realImg = el("img");
    realImg.alt = "Real microscope slide";
    const diagImg = el("img", "pai-sketch-layer");
    diagImg.alt = "Generated diagram layer";
    const labelCanvas = el("canvas", "pai-sketch-canvas");
    const placeholder = el("div", "pai-note", "Upload, capture, or pick a saved slide below.");
    stage.append(realImg, diagImg, labelCanvas, placeholder);
    right.appendChild(stage);

    let pendingPoint = null;

    const getImageBox = (rect) => {
      const nw = diagImg.naturalWidth || realImg.naturalWidth || rect.width;
      const nh = diagImg.naturalHeight || realImg.naturalHeight || rect.height;
      const scale = Math.min(rect.width / nw, rect.height / nh);
      const w = nw * scale;
      const h = nh * scale;
      return { x: (rect.width - w) / 2, y: (rect.height - h) / 2, w, h };
    };

    const drawLabelsOnContext = (ctx, w, h) => {
      const leaderW = Math.max(2, w * 0.003);
      const fontSize = Math.max(12, Math.round(w * 0.028));
      ctx.font = "bold " + fontSize + "px sans-serif";
      pointerLabels.forEach(({ nx, ny, text }) => {
        const px = nx * w;
        const py = ny * h;
        const goRight = nx < 0.5 ? false : true;
        const padX = 6, padY = 4;
        const textW = ctx.measureText(text).width;
        const boxW = textW + padX * 2;
        const boxH = fontSize + padY * 2;

        const rawLx = goRight ? px + w * 0.14 : px - w * 0.14;
        const rawLy = ny < 0.2 ? py + h * 0.1 : py - h * 0.08;
        const boxX = Math.max(4, Math.min(w - boxW - 4, goRight ? rawLx : rawLx - boxW));
        const boxY = Math.max(4, Math.min(h - boxH - 4, rawLy - boxH / 2));
        const lx = goRight ? boxX : boxX + boxW;
        const ly = boxY + boxH / 2;

        ctx.strokeStyle = "#dc2626";
        ctx.lineWidth = leaderW;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(lx, ly);
        ctx.stroke();

        ctx.fillStyle = "#dc2626";
        ctx.beginPath();
        ctx.arc(px, py, Math.max(3.5, w * 0.007), 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "rgba(255, 255, 255, 0.95)";
        ctx.strokeStyle = "#0f172a";
        ctx.lineWidth = 1.5;
        ctx.fillRect(boxX, boxY, boxW, boxH);
        ctx.strokeRect(boxX, boxY, boxW, boxH);
        ctx.fillStyle = "#0f172a";
        ctx.textBaseline = "middle";
        ctx.fillText(text, boxX + padX, ly + 0.5);
      });
    };

    const redrawCanvas = () => {
      const rect = labelCanvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      labelCanvas.width = rect.width;
      labelCanvas.height = rect.height;
      const ctx = labelCanvas.getContext("2d");
      ctx.clearRect(0, 0, labelCanvas.width, labelCanvas.height);
      const box = getImageBox(rect);
      ctx.save();
      ctx.translate(box.x, box.y);
      drawLabelsOnContext(ctx, box.w, box.h);
      if (pendingPoint) {
        const tx = pendingPoint.nx * box.w;
        const ty = pendingPoint.ny * box.h;
        ctx.strokeStyle = "#2563eb";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(tx, ty, 7, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = "#2563eb";
        ctx.beginPath();
        ctx.arc(tx, ty, 3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    const commitPendingLabel = () => {
      const text = lblInput.value.trim();
      if (!pendingPoint || !text) return;
      pointerLabels.push({ nx: pendingPoint.nx, ny: pendingPoint.ny, text });
      pendingPoint = null;
      lblInput.value = "";
      redrawCanvas();
      status.textContent = "Added label '" + text + "' (" + pointerLabels.length + " total).";
    };

    const setSourceBlob = (blob, labelText) => {
      if (sourceUrl) {
        URL.revokeObjectURL(sourceUrl);
        sourceUrl = "";
      }
      sourceBlob = blob;
      sourceUrl = URL.createObjectURL(blob);
      realImg.src = sourceUrl;
      realImg.style.display = "block";
      diagImg.style.display = "none";
      labelCanvas.style.display = "none";
      placeholder.style.display = "none";
      toolsWrap.style.display = "none";
      pointerLabels = [];
      diagramLayers = { real: "", sketch: "", color: "" };
      status.textContent = labelText;
    };

    const setStyle = (styleName) => {
      activeStyle = styleName;
      diagImg.src = styleName === "sketch" ? diagramLayers.sketch : diagramLayers.color;
      sketchChip.classList.toggle("active", styleName === "sketch");
      colorChip.classList.toggle("active", styleName === "color");
    };

    fileIn.onchange = () => {
      const file = fileIn.files && fileIn.files[0];
      if (!file) return;
      setSourceBlob(file, "Slide uploaded - click Generate Sketch Diagram (SAM 2).");
      fileIn.value = "";
    };

    snapBtn.onclick = async () => {
      snapBtn.disabled = true;
      status.textContent = "Grabbing live microscope snapshot...";
      try {
        const r = await fetch(OF_API + "/camera/snapshot", { cache: "no-store" });
        await ensure(r);
        setSourceBlob(await r.blob(), "Live snapshot loaded - click Generate Sketch Diagram (SAM 2).");
      } catch (e) {
        status.textContent = friendly(e);
      }
      snapBtn.disabled = false;
    };

    genBtn.onclick = async () => {
      if (!sourceBlob) {
        status.textContent = "Upload, grab a snapshot, or pick a saved slide first.";
        return;
      }
      genBtn.disabled = true;
      genBtn.textContent = "TRACING CELLS WITH SAM 2...";
      status.textContent = "Running facebook/sam2.1-hiera-tiny...";
      try {
        const fd = new FormData();
        fd.append("image", sourceBlob, "slide.jpg");
        const r = await jetson("/api/generate-diagram", {
          method: "POST",
          body: fd,
          signal: timeoutSignal(180000),
        });
        const data = await r.json();
        diagramLayers = {
          real: data.real_data_url,
          sketch: data.sketch_data_url,
          color: data.color_data_url,
        };
        pointerLabels = [];
        pendingPoint = null;
        diagImg.onload = () => redrawCanvas();
        realImg.src = diagramLayers.real;
        realImg.style.display = "block";
        setStyle("sketch");
        diagImg.style.display = "block";
        labelCanvas.style.display = "block";
        placeholder.style.display = "none";
        toolsWrap.style.display = "flex";
        opacitySlider.value = "100";
        diagImg.style.opacity = "1";
        requestAnimationFrame(() => redrawCanvas());
        status.textContent = "Ready in " + (data.elapsed_sec || "?") + "s (" + (data.region_count || 0) + " regions). Drag slider or click to label.";
      } catch (e) {
        status.textContent = friendly(e);
      }
      genBtn.disabled = false;
      genBtn.textContent = "Regenerate Sketch Diagram (SAM 2)";
    };

    opacitySlider.oninput = () => {
      diagImg.style.opacity = String(Number(opacitySlider.value) / 100);
    };
    sketchChip.onclick = () => setStyle("sketch");
    colorChip.onclick = () => setStyle("color");
    addLblBtn.onclick = () => {
      if (!pendingPoint) {
        status.textContent = "Click on the diagram first to pick where the pointer should point.";
        return;
      }
      if (!lblInput.value.trim()) {
        lblInput.focus();
        status.textContent = "Type a label name, then press Enter or ADD.";
        return;
      }
      commitPendingLabel();
    };
    lblInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        addLblBtn.click();
      }
    });
    undoBtn.onclick = () => {
      if (pendingPoint) pendingPoint = null;
      else pointerLabels.pop();
      redrawCanvas();
      status.textContent = pointerLabels.length + " label(s) on diagram.";
    };
    clearBtn.onclick = () => {
      pointerLabels = [];
      pendingPoint = null;
      redrawCanvas();
      status.textContent = "Labels cleared.";
    };
    labelCanvas.onclick = (e) => {
      if (!diagramLayers.sketch) return;
      const rect = labelCanvas.getBoundingClientRect();
      const box = getImageBox(rect);
      if (!box.w || !box.h) return;
      const nx = Math.max(0, Math.min(1, (e.clientX - rect.left - box.x) / box.w));
      const ny = Math.max(0, Math.min(1, (e.clientY - rect.top - box.y) / box.h));
      pendingPoint = { nx, ny };
      if (lblInput.value.trim()) {
        commitPendingLabel();
      } else {
        redrawCanvas();
        lblInput.focus();
        status.textContent = "Target placed — type label & press Enter (or click a quick chip).";
      }
    };
    window.addEventListener("resize", redrawCanvas);

    attachBtn.onclick = () => {
      const srcUrl = activeStyle === "sketch" ? diagramLayers.sketch : diagramLayers.color;
      if (!srcUrl) return;
      const img = new Image();
      img.onload = () => {
        const off = el("canvas");
        off.width = img.naturalWidth;
        off.height = img.naturalHeight;
        const ctx = off.getContext("2d");
        ctx.drawImage(img, 0, 0);
        drawLabelsOnContext(ctx, off.width, off.height);
        state.reportDiagramDataUrl = off.toDataURL("image/png");
        buildReport();
        const wrap = document.getElementById("rep-diagram-wrapper");
        const repImg = document.getElementById("rep-diagram-preview");
        if (wrap && repImg) {
          repImg.src = state.reportDiagramDataUrl;
          wrap.style.display = "block";
        }
        const rail = document.getElementById("switcher-left");
        if (rail) showTab(rail, "report-tab-icon");
      };
      img.src = srcUrl;
    };

    right.appendChild(galleryCard(false, async (item, url) => {
      try {
        const r = await fetch(url);
        await ensure(r);
        setSourceBlob(await r.blob(), "Saved slide loaded - click Generate Sketch Diagram (SAM 2).");
      } catch (e) { status.textContent = friendly(e); }
    }));
    ui.body.append(left, right);
  }

  // --------------------------------------------------- stain lab (virtual staining bench)
  function buildStainLab() {
    if (document.getElementById("stain-tab-content")) return;
    const ui = contentPanel("stain-tab-content", "Stain Lab", "NO DYE (UNSTAINED)  ->  ADD SAFRANIN  ->  ADD FAST GREEN");
    if (!ui) return;
    installPress(ui.panel);

    let views = null;
    let safraninOn = false;
    let fastGreenOn = false;

    const left = el("div", "pai-left");
    const card = el("div", "pai-card");
    card.style.cssText = "display:flex;flex-direction:column;gap:9px;overflow-y:auto;";
    card.appendChild(el("div", "pai-title", "VIRTUAL STAINING BENCH"));
    card.appendChild(el("div", "pai-note", "Start with an unstained slide, add each dye one at a time, and drag the curtain to compare."));

    const srcRow = el("div", "pai-row");
    const fileIn = el("input");
    fileIn.type = "file";
    fileIn.accept = "image/*";
    fileIn.style.display = "none";
    const uploadBtn = el("button", "pai-btn", "UPLOAD SLIDE");
    uploadBtn.type = "button";
    uploadBtn.onclick = () => fileIn.click();
    const snapBtn = el("button", "pai-btn", "GRAB LIVE SNAPSHOT");
    snapBtn.type = "button";
    srcRow.append(fileIn, uploadBtn, snapBtn);
    card.appendChild(srcRow);

    const dyeWrap = el("div");
    dyeWrap.style.cssText = "display:flex;flex-direction:column;gap:6px;border-top:2px solid #000;padding-top:8px;";
    dyeWrap.appendChild(el("div", "pai-sub", "1. APPLY DYES TO THE SLIDE"));

    const safBtn = el("button", "pai-chip", "☐ Drop Safranin O (Red → Lignin / Xylem)");
    safBtn.type = "button";
    safBtn.style.cssText = "text-align:left;padding:8px 10px;font-size:11px;";

    const fgBtn = el("button", "pai-chip", "☐ Drop Fast Green (Teal → Cellulose / Phloem)");
    fgBtn.type = "button";
    fgBtn.style.cssText = "text-align:left;padding:8px 10px;font-size:11px;";

    const washBtn = el("button", "pai-btn", "Wash All Dyes (Reset to Unstained)");
    washBtn.type = "button";
    washBtn.style.cssText = "padding:5px 8px;font-size:10px;";

    dyeWrap.append(safBtn, fgBtn, washBtn);
    card.appendChild(dyeWrap);

    const sliderWrap = el("div");
    sliderWrap.style.cssText = "display:flex;flex-direction:column;gap:4px;border-top:2px solid #000;padding-top:8px;";
    sliderWrap.appendChild(el("div", "pai-sub", "2. DRAG CURTAIN: NO DYE (LEFT) vs. WITH DYE (RIGHT)"));
    const sliderRow = el("div", "pai-slider-row");
    const curtainSlider = el("input");
    curtainSlider.type = "range";
    curtainSlider.min = "0";
    curtainSlider.max = "100";
    curtainSlider.value = "50";
    sliderRow.append(el("span", "", "FULL DYE"), curtainSlider, el("span", "", "UNSTAINED"));
    sliderWrap.appendChild(sliderRow);
    card.appendChild(sliderWrap);

    const statsBox = el("div", "pai-card");
    statsBox.style.cssText = "background:var(--nb-bg);font-size:11px;line-height:1.45;";
    statsBox.textContent = "Measured Contrast: load a slide to see real optical contrast gain.";
    card.appendChild(statsBox);

    const explainBox = el("div", "pai-ratio-box", "Load a slide (upload, snapshot, or saved gallery) to begin the virtual staining experiment.");
    card.appendChild(explainBox);
    const status = el("div", "pai-note", "");
    card.appendChild(status);
    left.appendChild(card);

    const right = el("div", "pai-right");
    const stage = el("div", "pai-sketch-stage");
    stage.style.cursor = "ew-resize";
    const baseImg = el("img");
    baseImg.alt = "Unstained simulation";
    const stainedImg = el("img");
    stainedImg.alt = "Stained view";
    stainedImg.style.pointerEvents = "none";

    const divider = el("div");
    divider.style.cssText = "position:absolute;top:0;bottom:0;left:50%;width:3px;background:#ffd23f;box-shadow:0 0 0 1px #000;pointer-events:none;display:none;";
    const leftTag = el("div", "pai-live-tag", "UNSTAINED (NO DYE)");
    leftTag.style.cssText = "position:absolute;left:8px;top:8px;bottom:auto;display:none;";
    const rightTag = el("div", "pai-live-tag", "WITH DYE");
    rightTag.style.cssText = "position:absolute;right:8px;left:auto;top:8px;bottom:auto;display:none;";
    const placeholder = el("div", "pai-note", "Upload, capture, or pick a saved slide below.");
    stage.append(baseImg, stainedImg, divider, leftTag, rightTag, placeholder);
    right.appendChild(stage);

    function updateCurtain() {
      const pct = Number(curtainSlider.value);
      stainedImg.style.clipPath = "inset(0 0 0 " + pct + "%)";
      divider.style.left = pct + "%";
      leftTag.style.display = views && pct > 8 ? "block" : "none";
      rightTag.style.display = views && pct < 92 ? "block" : "none";
      divider.style.display = views ? "block" : "none";
    }

    function renderBench() {
      safBtn.classList.toggle("active", safraninOn);
      safBtn.textContent = (safraninOn ? "☑ " : "☐ ") + "Drop Safranin O (Red → Lignin / Xylem)";
      fgBtn.classList.toggle("active", fastGreenOn);
      fgBtn.textContent = (fastGreenOn ? "☑ " : "☐ ") + "Drop Fast Green (Teal → Cellulose / Phloem)";

      if (!views) return;
      baseImg.src = views.unstained_data_url;
      baseImg.style.display = "block";
      placeholder.style.display = "none";

      let targetUrl = views.unstained_data_url;
      let tagText = "UNSTAINED (NO DYE)";
      let explain = "No dye applied: Lignin and cellulose have nearly identical light absorption, so thick xylem vessels blend into pale grey tissue.";
      const st = views.stats || {};
      let statText = "Contrast vs. Unstained: 1.0× (baseline low contrast)";

      if (safraninOn && fastGreenOn) {
        targetUrl = views.original_data_url;
        tagText = "DOUBLE-STAINED (SAFRANIN + FAST GREEN)";
        explain = "Double-Stained: Safranin binds acidic lignin (red xylem) while Fast Green counterstains cellulose (teal parenchyma/phloem) — every tissue type stands out.";
        statText = "Measured Contrast Gain: " + (st.double_contrast_boost || "?") + "× | Lignin: " + (st.lignin_pct || 0) + "% | Cellulose: " + (st.cellulose_pct || 0) + "%";
      } else if (safraninOn) {
        targetUrl = views.lignin_data_url;
        tagText = "SAFRANIN O ONLY (LIGNIN)";
        explain = "Safranin O Only: Positively charged Safranin binds to acidic lignin in thick xylem walls (red), while unstained cellulose cells remain faint grey.";
        statText = "Measured Contrast Gain: " + (st.lignin_contrast_boost || "?") + "× | Lignin-stained area: " + (st.lignin_pct || 0) + "%";
      } else if (fastGreenOn) {
        targetUrl = views.cellulose_data_url;
        tagText = "FAST GREEN ONLY (CELLULOSE)";
        explain = "Fast Green Only: Binds to thin cellulose walls in parenchyma & phloem (teal), while lignified xylem walls remain faint grey.";
        statText = "Measured Contrast Gain: " + (st.cellulose_contrast_boost || "?") + "× | Cellulose-stained area: " + (st.cellulose_pct || 0) + "%";
      }

      stainedImg.src = targetUrl;
      stainedImg.style.display = "block";
      rightTag.textContent = tagText;
      explainBox.textContent = explain;
      statsBox.textContent = statText;
      updateCurtain();
    }

    safBtn.onclick = () => {
      safraninOn = !safraninOn;
      if (safraninOn && Number(curtainSlider.value) > 85) curtainSlider.value = "50";
      renderBench();
    };
    fgBtn.onclick = () => {
      fastGreenOn = !fastGreenOn;
      if (fastGreenOn && Number(curtainSlider.value) > 85) curtainSlider.value = "50";
      renderBench();
    };
    washBtn.onclick = () => {
      safraninOn = false;
      fastGreenOn = false;
      renderBench();
    };
    curtainSlider.oninput = updateCurtain;
    stage.onmousemove = (e) => {
      if (e.buttons !== 1 || !views) return;
      const r = stage.getBoundingClientRect();
      curtainSlider.value = String(Math.max(0, Math.min(100, Math.round(((e.clientX - r.left) / r.width) * 100))));
      updateCurtain();
    };

    async function processBlob(blob) {
      status.textContent = "Preparing virtual staining bench...";
      try {
        const fd = new FormData();
        fd.append("image", blob, "slide.jpg");
        const r = await jetson("/api/split-stains", { method: "POST", body: fd, signal: timeoutSignal(30000) });
        views = await r.json();
        safraninOn = false;
        fastGreenOn = false;
        curtainSlider.value = "50";
        renderBench();
        status.textContent = "Ready in " + (views.elapsed_ms || "?") + " ms — click a dye dropper to stain!";
      } catch (e) {
        status.textContent = friendly(e);
      }
    }

    fileIn.onchange = () => {
      const f = fileIn.files && fileIn.files[0];
      if (!f) return;
      processBlob(f);
      fileIn.value = "";
    };
    snapBtn.onclick = async () => {
      snapBtn.disabled = true;
      status.textContent = "Grabbing live microscope snapshot...";
      try {
        const r = await fetch(OF_API + "/camera/snapshot", { cache: "no-store" });
        await ensure(r);
        await processBlob(await r.blob());
      } catch (e) { status.textContent = friendly(e); }
      snapBtn.disabled = false;
    };

    right.appendChild(galleryCard(false, async (item, url) => {
      try {
        const r = await fetch(url);
        await ensure(r);
        await processBlob(await r.blob());
      } catch (e) { status.textContent = friendly(e); }
    }));
    ui.body.append(left, right);
  }

  // --------------------------------------------------- measure (SAM 2 length lab)
  function buildMeasure() {
    if (document.getElementById("measure-tab-content")) return;
    const ui = contentPanel("measure-tab-content", "Measure", "CLICK ANY CELL  ->  MEASURE LENGTH  ->  SAVE");
    if (!ui) return;
    installPress(ui.panel);

    const PALETTE = ["#ea580c", "#0284c7", "#16a34a", "#9333ea", "#db2777", "#d97706"];
    let sourceBlob = null;
    let sourceUrl = "";
    let canvasMode = "measure"; // "measure" | "calibrate"
    let calibrationMap = {};
    let measuredCells = []; // [{ id, name, color, data }]
    let calPoints = [];

    const left = el("div", "pai-left");
    const card = el("div", "pai-card");
    card.style.cssText = "display:flex;flex-direction:column;gap:8px;overflow-y:auto;";

    const hdr = el("div", "pai-row");
    hdr.style.justifyContent = "space-between";
    hdr.appendChild(el("div", "pai-title", "CELL LENGTH LAB"));
    const calBadge = el("span", "pai-cal-badge", "Uncalibrated");
    hdr.appendChild(calBadge);
    card.appendChild(hdr);

    const srcRow = el("div", "pai-row");
    const fileIn = el("input");
    fileIn.type = "file";
    fileIn.accept = "image/*";
    fileIn.style.display = "none";
    const uploadBtn = el("button", "pai-btn", "UPLOAD SLIDE");
    uploadBtn.type = "button";
    uploadBtn.onclick = () => fileIn.click();
    const snapBtn = el("button", "pai-btn", "GRAB LIVE SNAPSHOT");
    snapBtn.type = "button";
    srcRow.append(fileIn, uploadBtn, snapBtn);
    card.appendChild(srcRow);

    const magRow = el("div", "pai-row");
    magRow.appendChild(el("span", "pai-sub", "LENS:"));
    const magSel = el("select", "pai-edit");
    magSel.style.cssText = "width:auto;margin-top:0;";
    ["4x", "10x", "40x", "100x"].forEach((m) => {
      const opt = el("option", "", m);
      opt.value = m;
      if (m === "40x") opt.selected = true;
      magSel.appendChild(opt);
    });
    magRow.appendChild(magSel);
    magRow.appendChild(el("span", "pai-sub", "CELL FIT:"));
    const granSel = el("select", "pai-edit");
    granSel.style.cssText = "flex:1;min-width:110px;margin-top:0;";
    [
      ["auto", "Auto (Single Cell)"],
      ["tight", "Tight (Small Cell)"],
      ["broad", "Broad (Whole Structure)"],
    ].forEach(([val, lbl]) => {
      const opt = el("option", "", lbl);
      opt.value = val;
      granSel.appendChild(opt);
    });
    magRow.appendChild(granSel);
    card.appendChild(magRow);

    const nameRow = el("div", "pai-row");
    const nextNameIn = el("input", "pai-edit");
    nextNameIn.type = "text";
    nextNameIn.placeholder = "Optional name before click (e.g. Epidermal cell)...";
    nextNameIn.style.cssText = "flex:1;margin-top:0;";
    nameRow.appendChild(nextNameIn);
    card.appendChild(nameRow);

    const modeRow = el("div", "pai-row");
    const btnMeasure = el("button", "pai-btn blue", "Click Cell to Measure");
    btnMeasure.type = "button";
    btnMeasure.style.flex = "1";
    const btnCal = el("button", "pai-btn", "Calibrate Lens");
    btnCal.type = "button";
    const undoBtn = el("button", "pai-btn", "UNDO");
    undoBtn.type = "button";
    const resetBtn = el("button", "pai-btn", "CLEAR");
    resetBtn.type = "button";
    modeRow.append(btnMeasure, btnCal, undoBtn, resetBtn);
    card.appendChild(modeRow);

    const calRow = el("div", "pai-row");
    calRow.style.display = "none";
    calRow.appendChild(el("span", "pai-sub", "KNOWN DISTANCE (μm):"));
    const calUmIn = el("input", "pai-edit");
    calUmIn.type = "number";
    calUmIn.min = "1";
    calUmIn.step = "any";
    calUmIn.value = "100";
    calUmIn.style.cssText = "width:90px;margin-top:0;";
    calRow.appendChild(calUmIn);
    card.appendChild(calRow);

    const status = el("div", "pai-note", "Load a slide, then click directly inside any cell to measure its length.");
    card.appendChild(status);

    const listWrap = el("div");
    listWrap.style.cssText = "display:none;flex-direction:column;gap:6px;border-top:2px solid #000;padding-top:8px;";
    const listTitle = el("div", "pai-sub", "MEASURED CELLS (RENAME ANY CELL BELOW)");
    const cellList = el("div");
    cellList.style.cssText = "display:flex;flex-direction:column;gap:6px;";
    const logBtn = el("button", "pai-btn green", "+ Save Measurements & Slide to Report →");
    logBtn.type = "button";
    listWrap.append(listTitle, cellList, logBtn);
    card.appendChild(listWrap);
    left.appendChild(card);

    const right = el("div", "pai-right");
    const stage = el("div", "pai-sketch-stage");
    const slideImg = el("img");
    slideImg.alt = "Slide for cell length measurement";
    const overlayCanvas = el("canvas", "pai-sketch-canvas");
    const placeholder = el("div", "pai-note", "Upload, capture, or pick a saved slide below.");
    stage.append(slideImg, overlayCanvas, placeholder);
    right.appendChild(stage);

    const updateCalBadge = () => {
      const mag = magSel.value;
      const info = calibrationMap[mag];
      if (info && info.calibrated) {
        calBadge.className = "pai-cal-badge ok";
        calBadge.textContent = "Calibrated (" + info.um_per_px + " μm/px)";
      } else {
        calBadge.className = "pai-cal-badge";
        calBadge.textContent = "Uncalibrated (" + mag + ")";
      }
    };
    const refreshCal = async () => {
      try {
        const r = await jetson("/api/calibration", { signal: timeoutSignal(6000) });
        calibrationMap = await r.json();
        updateCalBadge();
      } catch (_) {}
    };
    magSel.onchange = updateCalBadge;
    refreshCal();

    const formatMetrics = (d) => {
      if (d.calibrated && d.micrometers) {
        const m = d.micrometers;
        return "Length: " + m.length_um + " μm  |  Width: " + m.width_um + " μm  |  Area: " + m.area_um2 + " μm²";
      }
      const p = d.pixels;
      return "Length: " + p.length_px + " px  |  Width: " + p.width_px + " px  |  Area: " + p.area_px + " px²";
    };

    const getImgBox = (rect) => {
      const nw = slideImg.naturalWidth || rect.width;
      const nh = slideImg.naturalHeight || rect.height;
      const sc = Math.min(rect.width / nw, rect.height / nh);
      const w = nw * sc;
      const h = nh * sc;
      return { x: (rect.width - w) / 2, y: (rect.height - h) / 2, w, h };
    };

    const drawMeasurementsOnCtx = (ctx, ox, oy, dw, dh) => {
      measuredCells.forEach((entry) => {
        const cell = entry.data;
        if (!cell || !cell.contour_norm || !cell.contour_norm.length) return;
        ctx.save();
        ctx.beginPath();
        cell.contour_norm.forEach(([x, y], i) => {
          const px = ox + x * dw, py = oy + y * dh;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.closePath();
        ctx.fillStyle = entry.color + "33";
        ctx.fill();
        ctx.lineWidth = Math.max(2, dw * 0.004);
        ctx.strokeStyle = entry.color;
        ctx.stroke();

        const [p1, p2] = cell.caliper_norm;
        ctx.setLineDash([5, 3]);
        ctx.beginPath();
        ctx.moveTo(ox + p1[0] * dw, oy + p1[1] * dh);
        ctx.lineTo(ox + p2[0] * dw, oy + p2[1] * dh);
        ctx.stroke();
        ctx.setLineDash([]);

        const [cx, cy] = cell.centroid_norm;
        const txt = cell.calibrated
          ? entry.name + ": " + cell.micrometers.length_um + " μm"
          : entry.name + ": " + cell.pixels.length_px + " px";
        const fontSize = Math.max(11, Math.round(dw * 0.024));
        ctx.font = "bold " + fontSize + "px sans-serif";
        const tw = ctx.measureText(txt).width;
        const bx = Math.min(ox + dw - tw - 10, Math.max(ox + 4, ox + cx * dw - tw / 2));
        const by = Math.max(oy + fontSize + 6, oy + cy * dh - 14);
        ctx.fillStyle = "rgba(15, 23, 42, 0.88)";
        ctx.fillRect(bx - 4, by - fontSize, tw + 8, fontSize + 5);
        ctx.fillStyle = "#fff";
        ctx.fillText(txt, bx, by - 1);
        ctx.restore();
      });

      if (calPoints.length > 0) {
        ctx.save();
        ctx.strokeStyle = "#facc15";
        ctx.fillStyle = "#facc15";
        ctx.lineWidth = 2.5;
        calPoints.forEach(({ nx, ny }) => {
          ctx.beginPath();
          ctx.arc(ox + nx * dw, oy + ny * dh, 5, 0, Math.PI * 2);
          ctx.fill();
        });
        if (calPoints.length === 2) {
          ctx.beginPath();
          ctx.moveTo(ox + calPoints[0].nx * dw, oy + calPoints[0].ny * dh);
          ctx.lineTo(ox + calPoints[1].nx * dw, oy + calPoints[1].ny * dh);
          ctx.stroke();
        }
        ctx.restore();
      }

      const active = measuredCells.length ? measuredCells[measuredCells.length - 1].data : null;
      if (active && active.calibrated && active.um_per_px) {
        const imgW = active.image_size[0];
        const choices = [10, 20, 50, 100, 200, 500];
        const desiredPx = imgW * 0.18;
        const barUm = choices.reduce((prev, curr) =>
          Math.abs(curr / active.um_per_px - desiredPx) < Math.abs(prev / active.um_per_px - desiredPx) ? curr : prev
        );
        const barDrawW = (barUm / active.um_per_px) * (dw / imgW);
        const bx = ox + dw - barDrawW - 14;
        const by = oy + dh - 14;
        ctx.fillStyle = "rgba(15, 23, 42, 0.80)";
        ctx.fillRect(bx - 6, by - 20, barDrawW + 12, 26);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(bx, by - 4, barDrawW, 4);
        ctx.font = "bold 11px sans-serif";
        ctx.fillText(barUm + " μm", bx, by - 8);
      }
    };

    const redrawOverlay = () => {
      if (slideImg.style.display === "none") return;
      const rect = overlayCanvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      overlayCanvas.width = rect.width;
      overlayCanvas.height = rect.height;
      const ctx = overlayCanvas.getContext("2d");
      ctx.clearRect(0, 0, overlayCanvas.width, overlayCanvas.height);
      const box = getImgBox(rect);
      drawMeasurementsOnCtx(ctx, box.x, box.y, box.w, box.h);
    };

    const renderList = () => {
      cellList.replaceChildren();
      if (!measuredCells.length) {
        listWrap.style.display = "none";
        return;
      }
      listWrap.style.display = "flex";
      measuredCells.forEach((entry) => {
        const box = el("div");
        box.style.cssText = "border:2px solid #000;padding:6px;background:var(--nb-bg);display:flex;flex-direction:column;gap:4px;";
        const top = el("div", "pai-row");
        top.style.gap = "6px";
        const dot = el("span", "", "●");
        dot.style.color = entry.color;
        const nameIn = el("input", "pai-edit");
        nameIn.type = "text";
        nameIn.value = entry.name;
        nameIn.style.cssText = "flex:1;margin-top:0;font-weight:700;";
        nameIn.oninput = () => {
          entry.name = nameIn.value.trim() || ("Cell " + entry.id);
          redrawOverlay();
        };
        const del = el("button", "pai-btn", "×");
        del.type = "button";
        del.style.cssText = "padding:4px 8px;";
        del.onclick = () => {
          measuredCells = measuredCells.filter((x) => x !== entry);
          renderList();
          redrawOverlay();
        };
        top.append(dot, nameIn, del);
        const metrics = el("div", "pai-note", formatMetrics(entry.data));
        box.append(top, metrics);
        cellList.appendChild(box);
      });
    };

    const setMode = (m) => {
      canvasMode = m;
      calPoints = [];
      btnMeasure.className = "pai-btn" + (m === "measure" ? " blue" : "");
      btnCal.className = "pai-btn" + (m === "calibrate" ? " blue" : "");
      calRow.style.display = m === "calibrate" ? "flex" : "none";
      status.textContent = m === "measure"
        ? "Click directly inside any cell on the slide to measure its actual length."
        : "Calibration (" + magSel.value + "): Enter known μm above, then click Tick 1 and Tick 2.";
      redrawOverlay();
    };
    btnMeasure.onclick = () => setMode("measure");
    btnCal.onclick = () => setMode("calibrate");
    undoBtn.onclick = () => {
      if (calPoints.length) calPoints.pop();
      else measuredCells.pop();
      renderList();
      redrawOverlay();
    };
    resetBtn.onclick = () => {
      measuredCells = [];
      calPoints = [];
      renderList();
      redrawOverlay();
      status.textContent = "Measurements cleared.";
    };

    const setSource = (blob, msgText) => {
      if (sourceUrl) {
        URL.revokeObjectURL(sourceUrl);
        sourceUrl = "";
      }
      sourceBlob = blob;
      sourceUrl = URL.createObjectURL(blob);
      slideImg.onload = () => redrawOverlay();
      slideImg.src = sourceUrl;
      slideImg.style.display = "block";
      overlayCanvas.style.display = "block";
      placeholder.style.display = "none";
      measuredCells = [];
      calPoints = [];
      renderList();
      status.textContent = msgText;
      requestAnimationFrame(() => redrawOverlay());
    };

    fileIn.onchange = () => {
      const f = fileIn.files && fileIn.files[0];
      if (!f) return;
      setSource(f, "Slide loaded — click directly inside any cell to measure its length.");
      fileIn.value = "";
    };
    snapBtn.onclick = async () => {
      snapBtn.disabled = true;
      status.textContent = "Grabbing live microscope snapshot...";
      try {
        const r = await fetch(OF_API + "/camera/snapshot", { cache: "no-store" });
        await ensure(r);
        setSource(await r.blob(), "Live snapshot loaded — click directly inside any cell to measure its length.");
      } catch (e) { status.textContent = friendly(e); }
      snapBtn.disabled = false;
    };

    overlayCanvas.onclick = async (e) => {
      if (!sourceBlob) return;
      const rect = overlayCanvas.getBoundingClientRect();
      const box = getImgBox(rect);
      if (!box.w || !box.h) return;
      const nx = (e.clientX - rect.left - box.x) / box.w;
      const ny = (e.clientY - rect.top - box.y) / box.h;
      if (nx < 0 || nx > 1 || ny < 0 || ny > 1) return;

      if (canvasMode === "calibrate") {
        calPoints.push({ nx, ny });
        redrawOverlay();
        if (calPoints.length === 1) {
          status.textContent = "Tick 1 marked. Now click Tick 2 on the stage micrometer.";
          return;
        }
        const knownUm = parseFloat(calUmIn.value);
        if (!knownUm || knownUm <= 0) {
          calPoints = [];
          redrawOverlay();
          status.textContent = "Enter a valid positive μm distance first.";
          return;
        }
        const fd = new FormData();
        fd.append("magnification", magSel.value);
        fd.append("nx1", calPoints[0].nx);
        fd.append("ny1", calPoints[0].ny);
        fd.append("nx2", calPoints[1].nx);
        fd.append("ny2", calPoints[1].ny);
        fd.append("known_um", knownUm);
        fd.append("image", sourceBlob, "calibration.jpg");
        try {
          const r = await jetson("/api/calibrate-lens", { method: "POST", body: fd, signal: timeoutSignal(30000) });
          const d = await r.json();
          await refreshCal();
          status.textContent = "Saved " + magSel.value + " calibration: " + d.calibration.um_per_px + " μm/px.";
          setMode("measure");
        } catch (err) {
          status.textContent = friendly(err);
          calPoints = [];
          redrawOverlay();
        }
        return;
      }

      status.textContent = "Tracing cell boundary with SAM 2...";
      const fd = new FormData();
      fd.append("nx", nx);
      fd.append("ny", ny);
      fd.append("magnification", magSel.value);
      fd.append("granularity", granSel.value);
      fd.append("image", sourceBlob, "slide.jpg");
      try {
        const r = await jetson("/api/measure-cell", { method: "POST", body: fd, signal: timeoutSignal(120000) });
        const d = await r.json();
        const idx = measuredCells.length + 1;
        const customName = nextNameIn.value.trim();
        const labelName = customName || ("Cell " + idx);
        nextNameIn.value = "";
        measuredCells.push({
          id: idx,
          name: labelName,
          color: PALETTE[(idx - 1) % PALETTE.length],
          data: d,
        });
        renderList();
        redrawOverlay();
        status.textContent = labelName + ": " + formatMetrics(d);
      } catch (err) {
        status.textContent = friendly(err);
      }
    };
    window.addEventListener("resize", redrawOverlay);

    logBtn.onclick = () => {
      if (!measuredCells.length) return;
      const mag = magSel.value;
      const lines = ["Measured Cell Lengths (" + mag + "):"];
      measuredCells.forEach((entry) => {
        lines.push("- " + entry.name + ": " + formatMetrics(entry.data));
      });

      const off = el("canvas");
      off.width = slideImg.naturalWidth;
      off.height = slideImg.naturalHeight;
      const ctx = off.getContext("2d");
      ctx.drawImage(slideImg, 0, 0);
      drawMeasurementsOnCtx(ctx, 0, 0, off.width, off.height);
      const dataUrl = off.toDataURL("image/jpeg", 0.92);
      state.lastImageB64 = dataUrl.split(",")[1] || "";

      buildReport();
      const obsField = document.querySelector('#report-tab-content [data-report="observation"]');
      if (obsField) {
        const cur = obsField.value.trim();
        obsField.value = cur ? cur + "\n\n" + lines.join("\n") : lines.join("\n");
      }
      const repPreview = document.querySelector('#report-tab-content img[alt="Report reference image"]');
      if (repPreview) repPreview.src = dataUrl;
      const rail = document.getElementById("switcher-left");
      if (rail) showTab(rail, "report-tab-icon");
    };

    right.appendChild(galleryCard(false, async (item, url) => {
      try {
        const r = await fetch(url);
        await ensure(r);
        setSource(await r.blob(), "Saved slide loaded — click directly inside any cell to measure its length.");
      } catch (e) { status.textContent = friendly(e); }
    }));
    ui.body.append(left, right);
  }

  // --------------------------------------------------- stain lab (virtual staining bench)
  function buildStainLab() {
    if (document.getElementById("stain-tab-content")) return;
    const ui = contentPanel("stain-tab-content", "Stain Lab", "NO DYE (UNSTAINED)  ->  ADD SAFRANIN  ->  ADD FAST GREEN");
    if (!ui) return;
    installPress(ui.panel);

    let views = null;
    let safraninOn = false;
    let fastGreenOn = false;

    const left = el("div", "pai-left");
    const card = el("div", "pai-card");
    card.style.cssText = "display:flex;flex-direction:column;gap:9px;overflow-y:auto;";
    card.appendChild(el("div", "pai-title", "VIRTUAL STAINING BENCH"));
    card.appendChild(el("div", "pai-note", "Start with an unstained slide, add each dye one at a time, and drag the curtain to compare."));

    const srcRow = el("div", "pai-row");
    const fileIn = el("input");
    fileIn.type = "file";
    fileIn.accept = "image/*";
    fileIn.style.display = "none";
    const uploadBtn = el("button", "pai-btn", "UPLOAD SLIDE");
    uploadBtn.type = "button";
    uploadBtn.onclick = () => fileIn.click();
    const snapBtn = el("button", "pai-btn", "GRAB LIVE SNAPSHOT");
    snapBtn.type = "button";
    srcRow.append(fileIn, uploadBtn, snapBtn);
    card.appendChild(srcRow);

    const dyeWrap = el("div");
    dyeWrap.style.cssText = "display:flex;flex-direction:column;gap:6px;border-top:2px solid #000;padding-top:8px;";
    dyeWrap.appendChild(el("div", "pai-sub", "1. APPLY DYES TO THE SLIDE"));

    const safBtn = el("button", "pai-chip", "☐ Drop Safranin O (Red → Lignin / Xylem)");
    safBtn.type = "button";
    safBtn.style.cssText = "text-align:left;padding:8px 10px;font-size:11px;";

    const fgBtn = el("button", "pai-chip", "☐ Drop Fast Green (Teal → Cellulose / Phloem)");
    fgBtn.type = "button";
    fgBtn.style.cssText = "text-align:left;padding:8px 10px;font-size:11px;";

    const washBtn = el("button", "pai-btn", "Wash All Dyes (Reset to Unstained)");
    washBtn.type = "button";
    washBtn.style.cssText = "padding:5px 8px;font-size:10px;";

    dyeWrap.append(safBtn, fgBtn, washBtn);
    card.appendChild(dyeWrap);

    const sliderWrap = el("div");
    sliderWrap.style.cssText = "display:flex;flex-direction:column;gap:4px;border-top:2px solid #000;padding-top:8px;";
    sliderWrap.appendChild(el("div", "pai-sub", "2. DRAG CURTAIN: NO DYE (LEFT) vs. WITH DYE (RIGHT)"));
    const sliderRow = el("div", "pai-slider-row");
    const curtainSlider = el("input");
    curtainSlider.type = "range";
    curtainSlider.min = "0";
    curtainSlider.max = "100";
    curtainSlider.value = "50";
    sliderRow.append(el("span", "", "FULL DYE"), curtainSlider, el("span", "", "UNSTAINED"));
    sliderWrap.appendChild(sliderRow);
    card.appendChild(sliderWrap);

    const statsBox = el("div", "pai-card");
    statsBox.style.cssText = "background:var(--nb-bg);font-size:11px;line-height:1.45;";
    statsBox.textContent = "Measured Contrast: load a slide to see real optical contrast gain.";
    card.appendChild(statsBox);

    const explainBox = el("div", "pai-ratio-box", "Load a slide (upload, snapshot, or saved gallery) to begin the virtual staining experiment.");
    card.appendChild(explainBox);
    const status = el("div", "pai-note", "");
    card.appendChild(status);
    left.appendChild(card);

    const right = el("div", "pai-right");
    const stage = el("div", "pai-sketch-stage");
    stage.style.cursor = "ew-resize";
    const baseImg = el("img");
    baseImg.alt = "Unstained simulation";
    const stainedImg = el("img");
    stainedImg.alt = "Stained view";
    stainedImg.style.pointerEvents = "none";

    const divider = el("div");
    divider.style.cssText = "position:absolute;top:0;bottom:0;left:50%;width:3px;background:#ffd23f;box-shadow:0 0 0 1px #000;pointer-events:none;display:none;";
    const leftTag = el("div", "pai-live-tag", "UNSTAINED (NO DYE)");
    leftTag.style.cssText = "position:absolute;left:8px;top:8px;bottom:auto;display:none;";
    const rightTag = el("div", "pai-live-tag", "WITH DYE");
    rightTag.style.cssText = "position:absolute;right:8px;left:auto;top:8px;bottom:auto;display:none;";
    const placeholder = el("div", "pai-note", "Upload, capture, or pick a saved slide below.");
    stage.append(baseImg, stainedImg, divider, leftTag, rightTag, placeholder);
    right.appendChild(stage);

    function updateCurtain() {
      const pct = Number(curtainSlider.value);
      stainedImg.style.clipPath = "inset(0 0 0 " + pct + "%)";
      divider.style.left = pct + "%";
      leftTag.style.display = views && pct > 8 ? "block" : "none";
      rightTag.style.display = views && pct < 92 ? "block" : "none";
      divider.style.display = views ? "block" : "none";
    }

    function renderBench() {
      safBtn.classList.toggle("active", safraninOn);
      safBtn.textContent = (safraninOn ? "☑ " : "☐ ") + "Drop Safranin O (Red → Lignin / Xylem)";
      fgBtn.classList.toggle("active", fastGreenOn);
      fgBtn.textContent = (fastGreenOn ? "☑ " : "☐ ") + "Drop Fast Green (Teal → Cellulose / Phloem)";

      if (!views) return;
      baseImg.src = views.unstained_data_url;
      baseImg.style.display = "block";
      placeholder.style.display = "none";

      let targetUrl = views.unstained_data_url;
      let tagText = "UNSTAINED (NO DYE)";
      let explain = "No dye applied: Lignin and cellulose have nearly identical light absorption, so thick xylem vessels blend into pale grey tissue.";
      const st = views.stats || {};
      let statText = "Contrast vs. Unstained: 1.0× (baseline low contrast)";

      if (safraninOn && fastGreenOn) {
        targetUrl = views.original_data_url;
        tagText = "DOUBLE-STAINED (SAFRANIN + FAST GREEN)";
        explain = "Double-Stained: Safranin binds acidic lignin (red xylem) while Fast Green counterstains cellulose (teal parenchyma/phloem) — every tissue type stands out.";
        statText = "Measured Contrast Gain: " + (st.double_contrast_boost || "?") + "× | Lignin: " + (st.lignin_pct || 0) + "% | Cellulose: " + (st.cellulose_pct || 0) + "%";
      } else if (safraninOn) {
        targetUrl = views.lignin_data_url;
        tagText = "SAFRANIN O ONLY (LIGNIN)";
        explain = "Safranin O Only: Positively charged Safranin binds to acidic lignin in thick xylem walls (red), while unstained cellulose cells remain faint grey.";
        statText = "Measured Contrast Gain: " + (st.lignin_contrast_boost || "?") + "× | Lignin-stained area: " + (st.lignin_pct || 0) + "%";
      } else if (fastGreenOn) {
        targetUrl = views.cellulose_data_url;
        tagText = "FAST GREEN ONLY (CELLULOSE)";
        explain = "Fast Green Only: Binds to thin cellulose walls in parenchyma & phloem (teal), while lignified xylem walls remain faint grey.";
        statText = "Measured Contrast Gain: " + (st.cellulose_contrast_boost || "?") + "× | Cellulose-stained area: " + (st.cellulose_pct || 0) + "%";
      }

      stainedImg.src = targetUrl;
      stainedImg.style.display = "block";
      rightTag.textContent = tagText;
      explainBox.textContent = explain;
      statsBox.textContent = statText;
      updateCurtain();
    }

    safBtn.onclick = () => {
      safraninOn = !safraninOn;
      if (safraninOn && Number(curtainSlider.value) > 85) curtainSlider.value = "50";
      renderBench();
    };
    fgBtn.onclick = () => {
      fastGreenOn = !fastGreenOn;
      if (fastGreenOn && Number(curtainSlider.value) > 85) curtainSlider.value = "50";
      renderBench();
    };
    washBtn.onclick = () => {
      safraninOn = false;
      fastGreenOn = false;
      renderBench();
    };
    curtainSlider.oninput = updateCurtain;
    stage.onmousemove = (e) => {
      if (e.buttons !== 1 || !views) return;
      const r = stage.getBoundingClientRect();
      curtainSlider.value = String(Math.max(0, Math.min(100, Math.round(((e.clientX - r.left) / r.width) * 100))));
      updateCurtain();
    };

    async function processBlob(blob) {
      status.textContent = "Preparing virtual staining bench...";
      try {
        const fd = new FormData();
        fd.append("image", blob, "slide.jpg");
        const r = await jetson("/api/split-stains", { method: "POST", body: fd, signal: timeoutSignal(30000) });
        views = await r.json();
        safraninOn = false;
        fastGreenOn = false;
        curtainSlider.value = "50";
        renderBench();
        status.textContent = "Ready in " + (views.elapsed_ms || "?") + " ms — click a dye dropper to stain!";
      } catch (e) {
        status.textContent = friendly(e);
      }
    }

    fileIn.onchange = () => {
      const f = fileIn.files && fileIn.files[0];
      if (!f) return;
      processBlob(f);
      fileIn.value = "";
    };
    snapBtn.onclick = async () => {
      snapBtn.disabled = true;
      status.textContent = "Grabbing live microscope snapshot...";
      try {
        const r = await fetch(OF_API + "/camera/snapshot", { cache: "no-store" });
        await ensure(r);
        await processBlob(await r.blob());
      } catch (e) { status.textContent = friendly(e); }
      snapBtn.disabled = false;
    };

    right.appendChild(galleryCard(false, async (item, url) => {
      try {
        const r = await fetch(url);
        await ensure(r);
        await processBlob(await r.blob());
      } catch (e) { status.textContent = friendly(e); }
    }));
    ui.body.append(left, right);
  }

  // ------------------------------------------------- themed tab banners
  const NATIVE_BANNERS = [
    { id: "view", title: "VIEW", tag: "LIVE SPECIMEN FEED", icon: "visibility", accent: "#74b9ff",
      ticker: "LIVE VIEW // DOUBLE-CLICK THE IMAGE TO MOVE THE STAGE // CLEAN LENS, CLEAR SCIENCE" },
    { id: "control", title: "CONTROL", tag: "STAGE + FOCUS + CAPTURE", icon: "gamepad", accent: "#ff6b6b",
      ticker: "JOG THE STAGE // FOCUS WITH CARE // PRESS A BUTTON, MAKE A DISCOVERY" },
    { id: "slide-scan", title: "SLIDE SCAN", tag: "AUTOMATED MAP", icon: "settings_overscan", accent: "#b8a9fa",
      ticker: "SCANNING TILE BY TILE // YOUR SLIDE, STITCHED INTO ONE BIG MAP" },
    { id: "gallery", title: "GALLERY", tag: "CAPTURED SLIDES", icon: "photo_library", accent: "#88d498",
      ticker: "SAVED SLIDES // PICK A FRAME // EVERY IMAGE IS A NEW WORLD" },
    { id: "settings", title: "SETTINGS", tag: "TUNE THE RIG", icon: "settings", accent: "#ffa552",
      ticker: "TWEAK AWAY // CAMERA // STAGE // DISPLAY // MAKE IT YOURS" },
    { id: "logging", title: "LOGGING", tag: "EVENT HISTORY", icon: "assignment_late", accent: "#f7a8d8",
      ticker: "ACTION LOG // REFRESH // DOWNLOAD // KNOW WHAT THE MICROSCOPE DID" },
    { id: "about", title: "ABOUT", tag: "SYSTEM INFO", icon: "info", accent: "#7bdff2",
      ticker: "OPENFLEXURE MICROSCOPE // OPEN SCIENCE // MADE TO EXPLORE" },
    { id: "power", title: "POWER", tag: "SAFE SHUTDOWN", icon: "power_settings_new", accent: "#ff8f8f",
      ticker: "SHUT DOWN SAFELY // UNPLUG ONLY AFTER SHUTDOWN // PROTECT YOUR SD CARD" },
  ];

  function makeBanner(cfg) {
    const banner = el("div", "pai-banner");
    if (cfg.accent) banner.style.setProperty("--nb-banner-accent", cfg.accent);
    const art = el("div", "pai-banner-art");
    const icon = el("span", "material-symbols-outlined", cfg.icon);
    icon.setAttribute("aria-hidden", "true");
    art.appendChild(icon);
    banner.appendChild(art);
    const copy = el("div", "pai-banner-copy");
    copy.appendChild(el("div", "pai-banner-title", cfg.title));
    copy.appendChild(el("div", "pai-banner-sub", "// " + cfg.tag));
    const ticker = el("div", "pai-ticker");
    ticker.appendChild(el("div", "pai-ticker-text", (cfg.ticker + "   ★   ").repeat(2)));
    copy.appendChild(ticker);
    banner.appendChild(copy);
    return banner;
  }

  function decorateNativeTabs() {
    NATIVE_BANNERS.forEach((cfg) => {
      const panel = document.getElementById(cfg.id + "-tab-content");
      if (!panel || panel.classList.contains("pai-panel") || panel.querySelector(":scope > .pai-banner")) return;
      panel.prepend(makeBanner(cfg));
    });
    document.querySelectorAll("#container-left > .ofm-tab:not(.pai-panel)").forEach((panel) => {
      if (panel.querySelector(":scope > .pai-banner")) return;
      const id = panel.id.replace(/-tab-content$/, "");
      const link = document.getElementById(id + "-tab-icon");
      const name = link?.querySelector(".tabtitle")?.textContent.trim() || id.replace(/-/g, " ");
      panel.prepend(makeBanner({
        id: id, title: name.toUpperCase() || "EXTENSION", tag: "MICROSCOPE EXTENSION",
        icon: "widgets", accent: "#b8a9fa",
        ticker: "EXTENSION MODULE // POWERED BY OPENFLEXURE // EXPLORE THE EXTRA TOOLS",
      }));
    });
  }

  // Neubrutalist press: hold = sink into the surface, release = spring back.
  function installPress(root) {
    if (!root || root.dataset.nbPress === "on") return;
    root.dataset.nbPress = "on";
    const control = (node) => node instanceof Element
      ? node.closest("button,a[href],.uk-button,.dpad-btn,.pai-chip,.pai-cardItem,.pai-pill,.pai-banner-btn,summary") : null;
    const clear = () => root.querySelectorAll(".nb-press").forEach((b) => b.classList.remove("nb-press"));
    root.addEventListener("pointerdown", (e) => {
      const b = control(e.target);
      if (b && !b.disabled) b.classList.add("nb-press");
    });
    root.addEventListener("pointerup", (e) => { control(e.target)?.classList.remove("nb-press"); });
    root.addEventListener("pointercancel", clear);
    root.addEventListener("pointerleave", clear);
    root.addEventListener("click", (e) => {
      const b = control(e.target);
      if (!b) return;
      b.classList.add("nb-press");
      setTimeout(() => b.classList.remove("nb-press"), 160);
    });
  }

  // Diagnostics hook.
  window.askAiPixel = { state, TABS };

  // ------------------------------------------------------------------ bootstrap
  let mountedRail;
  let autoOpen = new URLSearchParams(location.search).get("askai") === "1";
  function init() {
    const rail = document.getElementById("switcher-left");
    if (!rail || rail === mountedRail) return;
    mountedRail = rail;
    TABS.forEach((tab) => addRailButton(rail, tab));
    rail.querySelectorAll(":scope > a:not(.pai-tab)").forEach((link) => {
      const label = link.querySelector(".tabtitle")?.textContent.trim();
      if (label) link.setAttribute("aria-label", label);
    });
    rail.addEventListener("click", (event) => {
      const link = event.target.closest("a");
      if (link?.parentElement === rail && !link.matches(".pai-tab,.uk-disabled")) {
        showTab(rail);
        // Vue applies the native active class after this capture handler.
        setTimeout(() => updateRail(rail), 0);
      }
    }, true);
    updateRail(rail);
    if (autoOpen) {
      autoOpen = false;
      document.getElementById("ask-ai-tab-icon")?.click();
    }
  }

  let decoratePending = false;
  function scheduleDecorate() {
    if (decoratePending) return;
    decoratePending = true;
    queueMicrotask(() => {
      decoratePending = false;
      decorateNativeTabs();
    });
  }

  function watchApp() {
    init();
    decorateNativeTabs();
    // One delegated handler covers every tab, including Vue's native buttons.
    installPress(document.body);
    installPress(document.getElementById("control-tab-content"));
    // Vue mounts asynchronously and toggles native tabs through its shortcuts.
    const observer = new MutationObserver((changes) => {
      init();
      scheduleDecorate();
      let visibleTabChanged = false;
      for (const { type, target } of changes) {
        if (type === "attributes") {
          visibleTabChanged ||= target.matches("#container-left > .ofm-tab:not(.pai-panel):not([hidden])");
        }
      }
      if (mountedRail?.isConnected && visibleTabChanged) showTab(mountedRail);
    });
    observer.observe(document.body, {
      childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["hidden"],
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", watchApp, { once: true });
  else watchApp();
})();
