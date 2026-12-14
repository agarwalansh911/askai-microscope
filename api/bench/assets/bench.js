/*The MIT License (MIT)

Copyright (c) 2015-present Jason Miller

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
(function(){
/*
 bcrypt.js (c) 2013 Daniel Wirtz <dcode@dcode.io>
 Released under the Apache License, Version 2.0
 see: https://github.com/dcodeIO/bcrypt.js for details
*/
(function(u,r){"function"===typeof define&&define.amd?define([],r):"function"===typeof require&&"object"===typeof module&&module&&module.exports?module.exports=r():(u.dcodeIO=u.dcodeIO||{}).bcrypt=r()})(this,function(){function u(e){if("undefined"!==typeof module&&module&&module.exports)try{return require("crypto").randomBytes(e)}catch(d){}try{var c;(self.crypto||self.msCrypto).getRandomValues(c=new Uint32Array(e));return Array.prototype.slice.call(c)}catch(b){}if(!w)throw Error("Neither WebCryptoAPI nor a crypto module is available. Use bcrypt.setRandomFallback to set an alternative");
return w(e)}function r(e,d){for(var c=0,b=0,a=0,f=e.length;a<f;++a)e.charCodeAt(a)===d.charCodeAt(a)?++c:++b;return 0>c?!1:0===b}function H(e){var d=[],c=0;I.encodeUTF16toUTF8(function(){return c>=e.length?null:e.charCodeAt(c++)},function(b){d.push(b)});return d}function x(e,d){var c=0,b=[],a,f;if(0>=d||d>e.length)throw Error("Illegal len: "+d);for(;c<d;){a=e[c++]&255;b.push(s[a>>2&63]);a=(a&3)<<4;if(c>=d){b.push(s[a&63]);break}f=e[c++]&255;a|=f>>4&15;b.push(s[a&63]);a=(f&15)<<2;if(c>=d){b.push(s[a&
63]);break}f=e[c++]&255;a|=f>>6&3;b.push(s[a&63]);b.push(s[f&63])}return b.join("")}function B(e,d){var c=0,b=e.length,a=0,f=[],g,m,h;if(0>=d)throw Error("Illegal len: "+d);for(;c<b-1&&a<d;){h=e.charCodeAt(c++);g=h<q.length?q[h]:-1;h=e.charCodeAt(c++);m=h<q.length?q[h]:-1;if(-1==g||-1==m)break;h=g<<2>>>0;h|=(m&48)>>4;f.push(z(h));if(++a>=d||c>=b)break;h=e.charCodeAt(c++);g=h<q.length?q[h]:-1;if(-1==g)break;h=(m&15)<<4>>>0;h|=(g&60)>>2;f.push(z(h));if(++a>=d||c>=b)break;h=e.charCodeAt(c++);m=h<q.length?
q[h]:-1;h=(g&3)<<6>>>0;h|=m;f.push(z(h));++a}b=[];for(c=0;c<a;c++)b.push(f[c].charCodeAt(0));return b}function v(e,d,c,b){var a,f=e[d],g=e[d+1],f=f^c[0];a=b[f>>>24];a+=b[256|f>>16&255];a^=b[512|f>>8&255];a+=b[768|f&255];g=g^a^c[1];a=b[g>>>24];a+=b[256|g>>16&255];a^=b[512|g>>8&255];a+=b[768|g&255];f=f^a^c[2];a=b[f>>>24];a+=b[256|f>>16&255];a^=b[512|f>>8&255];a+=b[768|f&255];g=g^a^c[3];a=b[g>>>24];a+=b[256|g>>16&255];a^=b[512|g>>8&255];a+=b[768|g&255];f=f^a^c[4];a=b[f>>>24];a+=b[256|f>>16&255];a^=b[512|
f>>8&255];a+=b[768|f&255];g=g^a^c[5];a=b[g>>>24];a+=b[256|g>>16&255];a^=b[512|g>>8&255];a+=b[768|g&255];f=f^a^c[6];a=b[f>>>24];a+=b[256|f>>16&255];a^=b[512|f>>8&255];a+=b[768|f&255];g=g^a^c[7];a=b[g>>>24];a+=b[256|g>>16&255];a^=b[512|g>>8&255];a+=b[768|g&255];f=f^a^c[8];a=b[f>>>24];a+=b[256|f>>16&255];a^=b[512|f>>8&255];a+=b[768|f&255];g=g^a^c[9];a=b[g>>>24];a+=b[256|g>>16&255];a^=b[512|g>>8&255];a+=b[768|g&255];f=f^a^c[10];a=b[f>>>24];a+=b[256|f>>16&255];a^=b[512|f>>8&255];a+=b[768|f&255];g=g^a^
c[11];a=b[g>>>24];a+=b[256|g>>16&255];a^=b[512|g>>8&255];a+=b[768|g&255];f=f^a^c[12];a=b[f>>>24];a+=b[256|f>>16&255];a^=b[512|f>>8&255];a+=b[768|f&255];g=g^a^c[13];a=b[g>>>24];a+=b[256|g>>16&255];a^=b[512|g>>8&255];a+=b[768|g&255];f=f^a^c[14];a=b[f>>>24];a+=b[256|f>>16&255];a^=b[512|f>>8&255];a+=b[768|f&255];g=g^a^c[15];a=b[g>>>24];a+=b[256|g>>16&255];a^=b[512|g>>8&255];a+=b[768|g&255];f=f^a^c[16];e[d]=g^c[17];e[d+1]=f;return e}function t(e,d){for(var c=0,b=0;4>c;++c)b=b<<8|e[d]&255,d=(d+1)%e.length;
return{key:b,offp:d}}function C(e,d,c){for(var b=0,a=[0,0],f=d.length,g=c.length,m,h=0;h<f;h++)m=t(e,b),b=m.offp,d[h]^=m.key;for(h=0;h<f;h+=2)a=v(a,0,d,c),d[h]=a[0],d[h+1]=a[1];for(h=0;h<g;h+=2)a=v(a,0,d,c),c[h]=a[0],c[h+1]=a[1]}function J(e,d,c,b){for(var a=0,f=[0,0],g=c.length,m=b.length,h,l=0;l<g;l++)h=t(d,a),a=h.offp,c[l]^=h.key;for(l=a=0;l<g;l+=2)h=t(e,a),a=h.offp,f[0]^=h.key,h=t(e,a),a=h.offp,f[1]^=h.key,f=v(f,0,c,b),c[l]=f[0],c[l+1]=f[1];for(l=0;l<m;l+=2)h=t(e,a),a=h.offp,f[0]^=h.key,h=t(e,
a),a=h.offp,f[1]^=h.key,f=v(f,0,c,b),b[l]=f[0],b[l+1]=f[1]}function D(e,d,c,b,a){function f(){a&&a(n/c);if(n<c)for(var h=Date.now();n<c&&!(n+=1,C(e,l,k),C(d,l,k),100<Date.now()-h););else{for(n=0;64>n;n++)for(y=0;y<m>>1;y++)v(g,y<<1,l,k);h=[];for(n=0;n<m;n++)h.push((g[n]>>24&255)>>>0),h.push((g[n]>>16&255)>>>0),h.push((g[n]>>8&255)>>>0),h.push((g[n]&255)>>>0);if(b){b(null,h);return}return h}b&&p(f)}var g=E.slice(),m=g.length,h;if(4>c||31<c){h=Error("Illegal number of rounds (4-31): "+c);if(b){p(b.bind(this,
h));return}throw h;}if(16!==d.length){h=Error("Illegal salt length: "+d.length+" != 16");if(b){p(b.bind(this,h));return}throw h;}c=1<<c>>>0;var l,k,n=0,y;Int32Array?(l=new Int32Array(F),k=new Int32Array(G)):(l=F.slice(),k=G.slice());J(d,e,l,k);if("undefined"!==typeof b)f();else for(;;)if("undefined"!==typeof(h=f()))return h||[]}function A(e,d,c,b){function a(a){var b=[];b.push("$2");"a"<=f&&b.push(f);b.push("$");10>l&&b.push("0");b.push(l.toString());b.push("$");b.push(x(k,k.length));b.push(x(a,4*
E.length-1));return b.join("")}if("string"!==typeof e||"string"!==typeof d){b=Error("Invalid string / salt: Not a string");if(c){p(c.bind(this,b));return}throw b;}var f,g;if("$"!==d.charAt(0)||"2"!==d.charAt(1)){b=Error("Invalid salt version: "+d.substring(0,2));if(c){p(c.bind(this,b));return}throw b;}if("$"===d.charAt(2))f=String.fromCharCode(0),g=3;else{f=d.charAt(2);if("a"!==f&&"b"!==f&&"y"!==f||"$"!==d.charAt(3)){b=Error("Invalid salt revision: "+d.substring(2,4));if(c){p(c.bind(this,b));return}throw b;
}g=4}if("$"<d.charAt(g+2)){b=Error("Missing salt rounds");if(c){p(c.bind(this,b));return}throw b;}var m=10*parseInt(d.substring(g,g+1),10),h=parseInt(d.substring(g+1,g+2),10),l=m+h;d=d.substring(g+3,g+25);e=H(e+("a"<=f?"\x00":""));var k=B(d,16);if("undefined"==typeof c)return a(D(e,k,l));D(e,k,l,function(b,d){b?c(b,null):c(null,a(d))},b)}var k={},w=null;try{u(1)}catch(K){}w=null;k.setRandomFallback=function(e){w=e};k.genSaltSync=function(e,d){e=e||10;if("number"!==typeof e)throw Error("Illegal arguments: "+
typeof e+", "+typeof d);4>e?e=4:31<e&&(e=31);var c=[];c.push("$2a$");10>e&&c.push("0");c.push(e.toString());c.push("$");c.push(x(u(16),16));return c.join("")};k.genSalt=function(e,d,c){function b(a){p(function(){try{a(null,k.genSaltSync(e))}catch(b){a(b)}})}"function"===typeof d&&(c=d,d=void 0);"function"===typeof e&&(c=e,e=void 0);if("undefined"===typeof e)e=10;else if("number"!==typeof e)throw Error("illegal arguments: "+typeof e);if(c){if("function"!==typeof c)throw Error("Illegal callback: "+
typeof c);b(c)}else return new Promise(function(a,c){b(function(b,d){b?c(b):a(d)})})};k.hashSync=function(e,d){"undefined"===typeof d&&(d=10);"number"===typeof d&&(d=k.genSaltSync(d));if("string"!==typeof e||"string"!==typeof d)throw Error("Illegal arguments: "+typeof e+", "+typeof d);return A(e,d)};k.hash=function(e,d,c,b){function a(a){"string"===typeof e&&"number"===typeof d?k.genSalt(d,function(c,d){A(e,d,a,b)}):"string"===typeof e&&"string"===typeof d?A(e,d,a,b):p(a.bind(this,Error("Illegal arguments: "+
typeof e+", "+typeof d)))}if(c){if("function"!==typeof c)throw Error("Illegal callback: "+typeof c);a(c)}else return new Promise(function(b,c){a(function(a,d){a?c(a):b(d)})})};k.compareSync=function(e,d){if("string"!==typeof e||"string"!==typeof d)throw Error("Illegal arguments: "+typeof e+", "+typeof d);return 60!==d.length?!1:r(k.hashSync(e,d.substr(0,d.length-31)),d)};k.compare=function(e,d,c,b){function a(a){"string"!==typeof e||"string"!==typeof d?p(a.bind(this,Error("Illegal arguments: "+typeof e+
", "+typeof d))):60!==d.length?p(a.bind(this,null,!1)):k.hash(e,d.substr(0,29),function(b,c){b?a(b):a(null,r(c,d))},b)}if(c){if("function"!==typeof c)throw Error("Illegal callback: "+typeof c);a(c)}else return new Promise(function(b,c){a(function(a,d){a?c(a):b(d)})})};k.getRounds=function(e){if("string"!==typeof e)throw Error("Illegal arguments: "+typeof e);return parseInt(e.split("$")[2],10)};k.getSalt=function(e){if("string"!==typeof e)throw Error("Illegal arguments: "+typeof e);if(60!==e.length)throw Error("Illegal hash length: "+
e.length+" != 60");return e.substring(0,29)};var p="undefined"!==typeof process&&process&&"function"===typeof process.nextTick?"function"===typeof setImmediate?setImmediate:process.nextTick:setTimeout,s="./ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789".split(""),q=[-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,0,1,54,55,56,57,58,59,60,61,62,63,-1,-1,-1,-1,-1,-1,-1,2,3,4,5,6,7,8,9,10,11,12,
13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,-1,-1,-1,-1,-1,-1,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,-1,-1,-1,-1,-1],z=String.fromCharCode,I=function(){var e={MAX_CODEPOINT:1114111,encodeUTF8:function(d,c){var b=null;"number"===typeof d&&(b=d,d=function(){return null});for(;null!==b||null!==(b=d());)128>b?c(b&127):(2048>b?c(b>>6&31|192):(65536>b?c(b>>12&15|224):(c(b>>18&7|240),c(b>>12&63|128)),c(b>>6&63|128)),c(b&63|128)),b=null},decodeUTF8:function(d,c){for(var b,
a,f,e,k=function(a){a=a.slice(0,a.indexOf(null));var b=Error(a.toString());b.name="TruncatedError";b.bytes=a;throw b;};null!==(b=d());)if(0===(b&128))c(b);else if(192===(b&224))null===(a=d())&&k([b,a]),c((b&31)<<6|a&63);else if(224===(b&240))null!==(a=d())&&null!==(f=d())||k([b,a,f]),c((b&15)<<12|(a&63)<<6|f&63);else if(240===(b&248))null!==(a=d())&&null!==(f=d())&&null!==(e=d())||k([b,a,f,e]),c((b&7)<<18|(a&63)<<12|(f&63)<<6|e&63);else throw RangeError("Illegal starting byte: "+b);},UTF16toUTF8:function(d,
c){for(var b,a=null;null!==(b=null!==a?a:d());)55296<=b&&57343>=b&&null!==(a=d())&&56320<=a&&57343>=a?(c(1024*(b-55296)+a-56320+65536),a=null):c(b);null!==a&&c(a)},UTF8toUTF16:function(d,c){var b=null;"number"===typeof d&&(b=d,d=function(){return null});for(;null!==b||null!==(b=d());)65535>=b?c(b):(b-=65536,c((b>>10)+55296),c(b%1024+56320)),b=null},encodeUTF16toUTF8:function(d,c){e.UTF16toUTF8(d,function(b){e.encodeUTF8(b,c)})},decodeUTF8toUTF16:function(d,c){e.decodeUTF8(d,function(b){e.UTF8toUTF16(b,
c)})},calculateCodePoint:function(d){return 128>d?1:2048>d?2:65536>d?3:4},calculateUTF8:function(d){for(var c,b=0;null!==(c=d());)b+=e.calculateCodePoint(c);return b},calculateUTF16asUTF8:function(d){var c=0,b=0;e.UTF16toUTF8(d,function(a){++c;b+=e.calculateCodePoint(a)});return[c,b]}};return e}();Date.now=Date.now||function(){return+new Date};var F=[608135816,2242054355,320440878,57701188,2752067618,698298832,137296536,3964562569,1160258022,953160567,3193202383,887688300,3232508343,3380367581,1065670069,
3041331479,2450970073,2306472731],G=[3509652390,2564797868,805139163,3491422135,3101798381,1780907670,3128725573,4046225305,614570311,3012652279,134345442,2240740374,1667834072,1901547113,2757295779,4103290238,227898511,1921955416,1904987480,2182433518,2069144605,3260701109,2620446009,720527379,3318853667,677414384,3393288472,3101374703,2390351024,1614419982,1822297739,2954791486,3608508353,3174124327,2024746970,1432378464,3864339955,2857741204,1464375394,1676153920,1439316330,715854006,3033291828,
289532110,2706671279,2087905683,3018724369,1668267050,732546397,1947742710,3462151702,2609353502,2950085171,1814351708,2050118529,680887927,999245976,1800124847,3300911131,1713906067,1641548236,4213287313,1216130144,1575780402,4018429277,3917837745,3693486850,3949271944,596196993,3549867205,258830323,2213823033,772490370,2760122372,1774776394,2652871518,566650946,4142492826,1728879713,2882767088,1783734482,3629395816,2517608232,2874225571,1861159788,326777828,3124490320,2130389656,2716951837,967770486,
1724537150,2185432712,2364442137,1164943284,2105845187,998989502,3765401048,2244026483,1075463327,1455516326,1322494562,910128902,469688178,1117454909,936433444,3490320968,3675253459,1240580251,122909385,2157517691,634681816,4142456567,3825094682,3061402683,2540495037,79693498,3249098678,1084186820,1583128258,426386531,1761308591,1047286709,322548459,995290223,1845252383,2603652396,3431023940,2942221577,3202600964,3727903485,1712269319,422464435,3234572375,1170764815,3523960633,3117677531,1434042557,
442511882,3600875718,1076654713,1738483198,4213154764,2393238008,3677496056,1014306527,4251020053,793779912,2902807211,842905082,4246964064,1395751752,1040244610,2656851899,3396308128,445077038,3742853595,3577915638,679411651,2892444358,2354009459,1767581616,3150600392,3791627101,3102740896,284835224,4246832056,1258075500,768725851,2589189241,3069724005,3532540348,1274779536,3789419226,2764799539,1660621633,3471099624,4011903706,913787905,3497959166,737222580,2514213453,2928710040,3937242737,1804850592,
3499020752,2949064160,2386320175,2390070455,2415321851,4061277028,2290661394,2416832540,1336762016,1754252060,3520065937,3014181293,791618072,3188594551,3933548030,2332172193,3852520463,3043980520,413987798,3465142937,3030929376,4245938359,2093235073,3534596313,375366246,2157278981,2479649556,555357303,3870105701,2008414854,3344188149,4221384143,3956125452,2067696032,3594591187,2921233993,2428461,544322398,577241275,1471733935,610547355,4027169054,1432588573,1507829418,2025931657,3646575487,545086370,
48609733,2200306550,1653985193,298326376,1316178497,3007786442,2064951626,458293330,2589141269,3591329599,3164325604,727753846,2179363840,146436021,1461446943,4069977195,705550613,3059967265,3887724982,4281599278,3313849956,1404054877,2845806497,146425753,1854211946,1266315497,3048417604,3681880366,3289982499,290971E4,1235738493,2632868024,2414719590,3970600049,1771706367,1449415276,3266420449,422970021,1963543593,2690192192,3826793022,1062508698,1531092325,1804592342,2583117782,2714934279,4024971509,
1294809318,4028980673,1289560198,2221992742,1669523910,35572830,157838143,1052438473,1016535060,1802137761,1753167236,1386275462,3080475397,2857371447,1040679964,2145300060,2390574316,1461121720,2956646967,4031777805,4028374788,33600511,2920084762,1018524850,629373528,3691585981,3515945977,2091462646,2486323059,586499841,988145025,935516892,3367335476,2599673255,2839830854,265290510,3972581182,2759138881,3795373465,1005194799,847297441,406762289,1314163512,1332590856,1866599683,4127851711,750260880,
613907577,1450815602,3165620655,3734664991,3650291728,3012275730,3704569646,1427272223,778793252,1343938022,2676280711,2052605720,1946737175,3164576444,3914038668,3967478842,3682934266,1661551462,3294938066,4011595847,840292616,3712170807,616741398,312560963,711312465,1351876610,322626781,1910503582,271666773,2175563734,1594956187,70604529,3617834859,1007753275,1495573769,4069517037,2549218298,2663038764,504708206,2263041392,3941167025,2249088522,1514023603,1998579484,1312622330,694541497,2582060303,
2151582166,1382467621,776784248,2618340202,3323268794,2497899128,2784771155,503983604,4076293799,907881277,423175695,432175456,1378068232,4145222326,3954048622,3938656102,3820766613,2793130115,2977904593,26017576,3274890735,3194772133,1700274565,1756076034,4006520079,3677328699,720338349,1533947780,354530856,688349552,3973924725,1637815568,332179504,3949051286,53804574,2852348879,3044236432,1282449977,3583942155,3416972820,4006381244,1617046695,2628476075,3002303598,1686838959,431878346,2686675385,
1700445008,1080580658,1009431731,832498133,3223435511,2605976345,2271191193,2516031870,1648197032,4164389018,2548247927,300782431,375919233,238389289,3353747414,2531188641,2019080857,1475708069,455242339,2609103871,448939670,3451063019,1395535956,2413381860,1841049896,1491858159,885456874,4264095073,4001119347,1565136089,3898914787,1108368660,540939232,1173283510,2745871338,3681308437,4207628240,3343053890,4016749493,1699691293,1103962373,3625875870,2256883143,3830138730,1031889488,3479347698,1535977030,
4236805024,3251091107,2132092099,1774941330,1199868427,1452454533,157007616,2904115357,342012276,595725824,1480756522,206960106,497939518,591360097,863170706,2375253569,3596610801,1814182875,2094937945,3421402208,1082520231,3463918190,2785509508,435703966,3908032597,1641649973,2842273706,3305899714,1510255612,2148256476,2655287854,3276092548,4258621189,236887753,3681803219,274041037,1734335097,3815195456,3317970021,1899903192,1026095262,4050517792,356393447,2410691914,3873677099,3682840055,3913112168,
2491498743,4132185628,2489919796,1091903735,1979897079,3170134830,3567386728,3557303409,857797738,1136121015,1342202287,507115054,2535736646,337727348,3213592640,1301675037,2528481711,1895095763,1721773893,3216771564,62756741,2142006736,835421444,2531993523,1442658625,3659876326,2882144922,676362277,1392781812,170690266,3921047035,1759253602,3611846912,1745797284,664899054,1329594018,3901205900,3045908486,2062866102,2865634940,3543621612,3464012697,1080764994,553557557,3656615353,3996768171,991055499,
499776247,1265440854,648242737,3940784050,980351604,3713745714,1749149687,3396870395,4211799374,3640570775,1161844396,3125318951,1431517754,545492359,4268468663,3499529547,1437099964,2702547544,3433638243,2581715763,2787789398,1060185593,1593081372,2418618748,4260947970,69676912,2159744348,86519011,2512459080,3838209314,1220612927,3339683548,133810670,1090789135,1078426020,1569222167,845107691,3583754449,4072456591,1091646820,628848692,1613405280,3757631651,526609435,236106946,48312990,2942717905,
3402727701,1797494240,859738849,992217954,4005476642,2243076622,3870952857,3732016268,765654824,3490871365,2511836413,1685915746,3888969200,1414112111,2273134842,3281911079,4080962846,172450625,2569994100,980381355,4109958455,2819808352,2716589560,2568741196,3681446669,3329971472,1835478071,660984891,3704678404,4045999559,3422617507,3040415634,1762651403,1719377915,3470491036,2693910283,3642056355,3138596744,1364962596,2073328063,1983633131,926494387,3423689081,2150032023,4096667949,1749200295,3328846651,
309677260,2016342300,1779581495,3079819751,111262694,1274766160,443224088,298511866,1025883608,3806446537,1145181785,168956806,3641502830,3584813610,1689216846,3666258015,3200248200,1692713982,2646376535,4042768518,1618508792,1610833997,3523052358,4130873264,2001055236,3610705100,2202168115,4028541809,2961195399,1006657119,2006996926,3186142756,1430667929,3210227297,1314452623,4074634658,4101304120,2273951170,1399257539,3367210612,3027628629,1190975929,2062231137,2333990788,2221543033,2438960610,
1181637006,548689776,2362791313,3372408396,3104550113,3145860560,296247880,1970579870,3078560182,3769228297,1714227617,3291629107,3898220290,166772364,1251581989,493813264,448347421,195405023,2709975567,677966185,3703036547,1463355134,2715995803,1338867538,1343315457,2802222074,2684532164,233230375,2599980071,2000651841,3277868038,1638401717,4028070440,3237316320,6314154,819756386,300326615,590932579,1405279636,3267499572,3150704214,2428286686,3959192993,3461946742,1862657033,1266418056,963775037,
2089974820,2263052895,1917689273,448879540,3550394620,3981727096,150775221,3627908307,1303187396,508620638,2975983352,2726630617,1817252668,1876281319,1457606340,908771278,3720792119,3617206836,2455994898,1729034894,1080033504,976866871,3556439503,2881648439,1522871579,1555064734,1336096578,3548522304,2579274686,3574697629,3205460757,3593280638,3338716283,3079412587,564236357,2993598910,1781952180,1464380207,3163844217,3332601554,1699332808,1393555694,1183702653,3581086237,1288719814,691649499,2847557200,
2895455976,3193889540,2717570544,1781354906,1676643554,2592534050,3230253752,1126444790,2770207658,2633158820,2210423226,2615765581,2414155088,3127139286,673620729,2805611233,1269405062,4015350505,3341807571,4149409754,1057255273,2012875353,2162469141,2276492801,2601117357,993977747,3918593370,2654263191,753973209,36408145,2530585658,25011837,3520020182,2088578344,530523599,2918365339,1524020338,1518925132,3760827505,3759777254,1202760957,3985898139,3906192525,674977740,4174734889,2031300136,2019492241,
3983892565,4153806404,3822280332,352677332,2297720250,60907813,90501309,3286998549,1016092578,2535922412,2839152426,457141659,509813237,4120667899,652014361,1966332200,2975202805,55981186,2327461051,676427537,3255491064,2882294119,3433927263,1307055953,942726286,933058658,2468411793,3933900994,4215176142,1361170020,2001714738,2830558078,3274259782,1222529897,1679025792,2729314320,3714953764,1770335741,151462246,3013232138,1682292957,1483529935,471910574,1539241949,458788160,3436315007,1807016891,
3718408830,978976581,1043663428,3165965781,1927990952,4200891579,2372276910,3208408903,3533431907,1412390302,2931980059,4132332400,1947078029,3881505623,4168226417,2941484381,1077988104,1320477388,886195818,18198404,3786409E3,2509781533,112762804,3463356488,1866414978,891333506,18488651,661792760,1628790961,3885187036,3141171499,876946877,2693282273,1372485963,791857591,2686433993,3759982718,3167212022,3472953795,2716379847,445679433,3561995674,3504004811,3574258232,54117162,3331405415,2381918588,
3769707343,4154350007,1140177722,4074052095,668550556,3214352940,367459370,261225585,2610173221,4209349473,3468074219,3265815641,314222801,3066103646,3808782860,282218597,3406013506,3773591054,379116347,1285071038,846784868,2669647154,3771962079,3550491691,2305946142,453669953,1268987020,3317592352,3279303384,3744833421,2610507566,3859509063,266596637,3847019092,517658769,3462560207,3443424879,370717030,4247526661,2224018117,4143653529,4112773975,2788324899,2477274417,1456262402,2901442914,1517677493,
1846949527,2295493580,3734397586,2176403920,1280348187,1908823572,3871786941,846861322,1172426758,3287448474,3383383037,1655181056,3139813346,901632758,1897031941,2986607138,3066810236,3447102507,1393639104,373351379,950779232,625454576,3124240540,4148612726,2007998917,544563296,2244738638,2330496472,2058025392,1291430526,424198748,50039436,29584100,3605783033,2429876329,2791104160,1057563949,3255363231,3075367218,3463963227,1469046755,985887462],E=[1332899944,1700884034,1701343084,1684370003,1668446532,
1869963892];k.encodeBase64=x;k.decodeBase64=B;return k});

;!function(n,t){"object"==typeof exports&&"undefined"!=typeof module?t(exports):"function"==typeof define&&define.amd?define(["exports"],t):t((n||self).preact={})}(this,function(n){var t,i,e,o,r,f,u,c,s,a,h,p,l,y="http://www.w3.org/2000/svg",v="http://www.w3.org/1999/xhtml",d=null,w=void 0,g={},_=[],b=/acit|ex(?:s|g|n|p|$)|rph|grid|ows|mnc|ntw|ine[ch]|zoo|^ord|itera/i,m=Array.isArray;function k(n,t){for(var i in t)n[i]=t[i];return n}function x(n){n&&n.parentNode&&n.parentNode.removeChild(n)}function S(n,i,e){var o,r,f,u={};for(f in i)"key"==f?o=i[f]:"ref"==f?r=i[f]:u[f]=i[f];if(arguments.length>2&&(u.children=arguments.length>3?t.call(arguments,2):e),"function"==typeof n&&n.defaultProps!=d)for(f in n.defaultProps)u[f]===w&&(u[f]=n.defaultProps[f]);return M(n,u,o,r,d)}function M(n,t,o,r,f){var u={type:n,props:t,key:o,ref:r,__k:d,__:d,__b:0,__e:d,__c:d,constructor:w,__v:f==d?++e:f,__i:-1,__u:0};return f==d&&i.vnode!=d&&i.vnode(u),u}function T(n){return n.children}function $(n,t){this.props=n,this.context=t}function C(n,t){if(t==d)return n.__?C(n.__,n.__i+1):d;for(var i;t<n.__k.length;t++)if((i=n.__k[t])!=d&&i.__e!=d)return i.__e;return"function"==typeof n.type?C(n):d}function I(n){var t,i;if((n=n.__)!=d&&n.__c!=d){for(n.__e=n.__c.base=d,t=0;t<n.__k.length;t++)if((i=n.__k[t])!=d&&i.__e!=d){n.__e=n.__c.base=i.__e;break}return I(n)}}function P(n){(!n.__d&&(n.__d=!0)&&r.push(n)&&!j.__r++||f!=i.debounceRendering)&&((f=i.debounceRendering)||u)(j)}function j(){for(var n,t,e,o,f,u,s,a=1;r.length;)r.length>a&&r.sort(c),n=r.shift(),a=r.length,n.__d&&(e=void 0,o=void 0,f=(o=(t=n).__v).__e,u=[],s=[],t.__P&&((e=k({},o)).__v=o.__v+1,i.vnode&&i.vnode(e),V(t.__P,e,o,t.__n,t.__P.namespaceURI,32&o.__u?[f]:d,u,f==d?C(o):f,!!(32&o.__u),s),e.__v=o.__v,e.__.__k[e.__i]=e,B(u,e,s),o.__e=o.__=null,e.__e!=f&&I(e)));j.__r=0}function A(n,t,i,e,o,r,f,u,c,s,a){var h,p,l,y,v,b,m,k=e&&e.__k||_,x=t.length;for(c=H(i,t,k,c,x),h=0;h<x;h++)(l=i.__k[h])!=d&&(p=-1==l.__i?g:k[l.__i]||g,l.__i=h,b=V(n,l,p,o,r,f,u,c,s,a),y=l.__e,l.ref&&p.ref!=l.ref&&(p.ref&&G(p.ref,d,l),a.push(l.ref,l.__c||y,l)),v==d&&y!=d&&(v=y),(m=!!(4&l.__u))||p.__k===l.__k?c=L(l,c,n,m):"function"==typeof l.type&&b!==w?c=b:y&&(c=y.nextSibling),l.__u&=-7);return i.__e=v,c}function H(n,t,i,e,o){var r,f,u,c,s,a=i.length,h=a,p=0;for(n.__k=new Array(o),r=0;r<o;r++)(f=t[r])!=d&&"boolean"!=typeof f&&"function"!=typeof f?(c=r+p,(f=n.__k[r]="string"==typeof f||"number"==typeof f||"bigint"==typeof f||f.constructor==String?M(d,f,d,d,d):m(f)?M(T,{children:f},d,d,d):f.constructor==w&&f.__b>0?M(f.type,f.props,f.key,f.ref?f.ref:d,f.__v):f).__=n,f.__b=n.__b+1,s=f.__i=F(f,i,c,h),u=d,-1!=s&&(h--,(u=i[s])&&(u.__u|=2)),u==d||u.__v==d?(-1==s&&(o>a?p--:o<a&&p++),"function"!=typeof f.type&&(f.__u|=4)):s!=c&&(s==c-1?p--:s==c+1?p++:(s>c?p--:p++,f.__u|=4))):n.__k[r]=d;if(h)for(r=0;r<a;r++)(u=i[r])!=d&&0==(2&u.__u)&&(u.__e==e&&(e=C(u)),J(u,u));return e}function L(n,t,i,e){var o,r;if("function"==typeof n.type){for(o=n.__k,r=0;o&&r<o.length;r++)o[r]&&(o[r].__=n,t=L(o[r],t,i,e));return t}n.__e!=t&&(e&&(t&&n.type&&!t.parentNode&&(t=C(n)),i.insertBefore(n.__e,t||d)),t=n.__e);do{t=t&&t.nextSibling}while(t!=d&&8==t.nodeType);return t}function F(n,t,i,e){var o,r,f,u=n.key,c=n.type,s=t[i],a=s!=d&&0==(2&s.__u);if(s===d&&null==n.key||a&&u==s.key&&c==s.type)return i;if(e>(a?1:0))for(o=i-1,r=i+1;o>=0||r<t.length;)if((s=t[f=o>=0?o--:r++])!=d&&0==(2&s.__u)&&u==s.key&&c==s.type)return f;return-1}function O(n,t,i){"-"==t[0]?n.setProperty(t,i==d?"":i):n[t]=i==d?"":"number"!=typeof i||b.test(t)?i:i+"px"}function z(n,t,i,e,o){var r,f;n:if("style"==t)if("string"==typeof i)n.style.cssText=i;else{if("string"==typeof e&&(n.style.cssText=e=""),e)for(t in e)i&&t in i||O(n.style,t,"");if(i)for(t in i)e&&i[t]==e[t]||O(n.style,t,i[t])}else if("o"==t[0]&&"n"==t[1])r=t!=(t=t.replace(s,"$1")),f=t.toLowerCase(),t=f in n||"onFocusOut"==t||"onFocusIn"==t?f.slice(2):t.slice(2),n.l||(n.l={}),n.l[t+r]=i,i?e?i.t=e.t:(i.t=a,n.addEventListener(t,r?p:h,r)):n.removeEventListener(t,r?p:h,r);else{if(o==y)t=t.replace(/xlink(H|:h)/,"h").replace(/sName$/,"s");else if("width"!=t&&"height"!=t&&"href"!=t&&"list"!=t&&"form"!=t&&"tabIndex"!=t&&"download"!=t&&"rowSpan"!=t&&"colSpan"!=t&&"role"!=t&&"popover"!=t&&t in n)try{n[t]=i==d?"":i;break n}catch(n){}"function"==typeof i||(i==d||!1===i&&"-"!=t[4]?n.removeAttribute(t):n.setAttribute(t,"popover"==t&&1==i?"":i))}}function N(n){return function(t){if(this.l){var e=this.l[t.type+n];if(t.i==d)t.i=a++;else if(t.i<e.t)return;return e(i.event?i.event(t):t)}}}function V(n,t,e,o,r,f,u,c,s,a){var h,p,l,y,v,g,_,b,S,M,C,I,P,j,H,L,F,O=t.type;if(t.constructor!=w)return d;128&e.__u&&(s=!!(32&e.__u),f=[c=t.__e=e.__e]),(h=i.__b)&&h(t);n:if("function"==typeof O)try{if(b=t.props,S="prototype"in O&&O.prototype.render,M=(h=O.contextType)&&o[h.__c],C=h?M?M.props.value:h.__:o,e.__c?_=(p=t.__c=e.__c).__=p.__E:(S?t.__c=p=new O(b,C):(t.__c=p=new $(b,C),p.constructor=O,p.render=K),M&&M.sub(p),p.props=b,p.state||(p.state={}),p.context=C,p.__n=o,l=p.__d=!0,p.__h=[],p._sb=[]),S&&p.__s==d&&(p.__s=p.state),S&&O.getDerivedStateFromProps!=d&&(p.__s==p.state&&(p.__s=k({},p.__s)),k(p.__s,O.getDerivedStateFromProps(b,p.__s))),y=p.props,v=p.state,p.__v=t,l)S&&O.getDerivedStateFromProps==d&&p.componentWillMount!=d&&p.componentWillMount(),S&&p.componentDidMount!=d&&p.__h.push(p.componentDidMount);else{if(S&&O.getDerivedStateFromProps==d&&b!==y&&p.componentWillReceiveProps!=d&&p.componentWillReceiveProps(b,C),!p.__e&&p.shouldComponentUpdate!=d&&!1===p.shouldComponentUpdate(b,p.__s,C)||t.__v==e.__v){for(t.__v!=e.__v&&(p.props=b,p.state=p.__s,p.__d=!1),t.__e=e.__e,t.__k=e.__k,t.__k.some(function(n){n&&(n.__=t)}),I=0;I<p._sb.length;I++)p.__h.push(p._sb[I]);p._sb=[],p.__h.length&&u.push(p);break n}p.componentWillUpdate!=d&&p.componentWillUpdate(b,p.__s,C),S&&p.componentDidUpdate!=d&&p.__h.push(function(){p.componentDidUpdate(y,v,g)})}if(p.context=C,p.props=b,p.__P=n,p.__e=!1,P=i.__r,j=0,S){for(p.state=p.__s,p.__d=!1,P&&P(t),h=p.render(p.props,p.state,p.context),H=0;H<p._sb.length;H++)p.__h.push(p._sb[H]);p._sb=[]}else do{p.__d=!1,P&&P(t),h=p.render(p.props,p.state,p.context),p.state=p.__s}while(p.__d&&++j<25);p.state=p.__s,p.getChildContext!=d&&(o=k(k({},o),p.getChildContext())),S&&!l&&p.getSnapshotBeforeUpdate!=d&&(g=p.getSnapshotBeforeUpdate(y,v)),L=h,h!=d&&h.type===T&&h.key==d&&(L=D(h.props.children)),c=A(n,m(L)?L:[L],t,e,o,r,f,u,c,s,a),p.base=t.__e,t.__u&=-161,p.__h.length&&u.push(p),_&&(p.__E=p.__=d)}catch(n){if(t.__v=d,s||f!=d)if(n.then){for(t.__u|=s?160:128;c&&8==c.nodeType&&c.nextSibling;)c=c.nextSibling;f[f.indexOf(c)]=d,t.__e=c}else{for(F=f.length;F--;)x(f[F]);q(t)}else t.__e=e.__e,t.__k=e.__k,n.then||q(t);i.__e(n,t,e)}else f==d&&t.__v==e.__v?(t.__k=e.__k,t.__e=e.__e):c=t.__e=E(e.__e,t,e,o,r,f,u,s,a);return(h=i.diffed)&&h(t),128&t.__u?void 0:c}function q(n){n&&n.__c&&(n.__c.__e=!0),n&&n.__k&&n.__k.forEach(q)}function B(n,t,e){for(var o=0;o<e.length;o++)G(e[o],e[++o],e[++o]);i.__c&&i.__c(t,n),n.some(function(t){try{n=t.__h,t.__h=[],n.some(function(n){n.call(t)})}catch(n){i.__e(n,t.__v)}})}function D(n){return"object"!=typeof n||n==d||n.__b&&n.__b>0?n:m(n)?n.map(D):k({},n)}function E(n,e,o,r,f,u,c,s,a){var h,p,l,_,b,k,S,M=o.props,T=e.props,$=e.type;if("svg"==$?f=y:"math"==$?f="http://www.w3.org/1998/Math/MathML":f||(f=v),u!=d)for(h=0;h<u.length;h++)if((b=u[h])&&"setAttribute"in b==!!$&&($?b.localName==$:3==b.nodeType)){n=b,u[h]=d;break}if(n==d){if($==d)return document.createTextNode(T);n=document.createElementNS(f,$,T.is&&T),s&&(i.__m&&i.__m(e,u),s=!1),u=d}if($==d)M===T||s&&n.data==T||(n.data=T);else{if(u=u&&t.call(n.childNodes),M=o.props||g,!s&&u!=d)for(M={},h=0;h<n.attributes.length;h++)M[(b=n.attributes[h]).name]=b.value;for(h in M)if(b=M[h],"children"==h);else if("dangerouslySetInnerHTML"==h)l=b;else if(!(h in T)){if("value"==h&&"defaultValue"in T||"checked"==h&&"defaultChecked"in T)continue;z(n,h,d,b,f)}for(h in T)b=T[h],"children"==h?_=b:"dangerouslySetInnerHTML"==h?p=b:"value"==h?k=b:"checked"==h?S=b:s&&"function"!=typeof b||M[h]===b||z(n,h,b,M[h],f);if(p)s||l&&(p.__html==l.__html||p.__html==n.innerHTML)||(n.innerHTML=p.__html),e.__k=[];else if(l&&(n.innerHTML=""),A("template"==e.type?n.content:n,m(_)?_:[_],e,o,r,"foreignObject"==$?v:f,u,c,u?u[0]:o.__k&&C(o,0),s,a),u!=d)for(h=u.length;h--;)x(u[h]);s||(h="value","progress"==$&&k==d?n.removeAttribute("value"):k!=w&&(k!==n[h]||"progress"==$&&!k||"option"==$&&k!=M[h])&&z(n,h,k,M[h],f),h="checked",S!=w&&S!=n[h]&&z(n,h,S,M[h],f))}return n}function G(n,t,e){try{if("function"==typeof n){var o="function"==typeof n.__u;o&&n.__u(),o&&t==d||(n.__u=n(t))}else n.current=t}catch(n){i.__e(n,e)}}function J(n,t,e){var o,r;if(i.unmount&&i.unmount(n),(o=n.ref)&&(o.current&&o.current!=n.__e||G(o,d,t)),(o=n.__c)!=d){if(o.componentWillUnmount)try{o.componentWillUnmount()}catch(n){i.__e(n,t)}o.base=o.__P=d}if(o=n.__k)for(r=0;r<o.length;r++)o[r]&&J(o[r],t,e||"function"!=typeof n.type);e||x(n.__e),n.__c=n.__=n.__e=w}function K(n,t,i){return this.constructor(n,i)}function Q(n,e,o){var r,f,u,c;e==document&&(e=document.documentElement),i.__&&i.__(n,e),f=(r="function"==typeof o)?d:o&&o.__k||e.__k,u=[],c=[],V(e,n=(!r&&o||e).__k=S(T,d,[n]),f||g,g,e.namespaceURI,!r&&o?[o]:f?d:e.firstChild?t.call(e.childNodes):d,u,!r&&o?o:f?f.__e:e.firstChild,r,c),B(u,n,c)}t=_.slice,i={__e:function(n,t,i,e){for(var o,r,f;t=t.__;)if((o=t.__c)&&!o.__)try{if((r=o.constructor)&&r.getDerivedStateFromError!=d&&(o.setState(r.getDerivedStateFromError(n)),f=o.__d),o.componentDidCatch!=d&&(o.componentDidCatch(n,e||{}),f=o.__d),f)return o.__E=o}catch(t){n=t}throw n}},e=0,o=function(n){return n!=d&&n.constructor==w},$.prototype.setState=function(n,t){var i;i=this.__s!=d&&this.__s!=this.state?this.__s:this.__s=k({},this.state),"function"==typeof n&&(n=n(k({},i),this.props)),n&&k(i,n),n!=d&&this.__v&&(t&&this._sb.push(t),P(this))},$.prototype.forceUpdate=function(n){this.__v&&(this.__e=!0,n&&this.__h.push(n),P(this))},$.prototype.render=T,r=[],u="function"==typeof Promise?Promise.prototype.then.bind(Promise.resolve()):setTimeout,c=function(n,t){return n.__v.__b-t.__v.__b},j.__r=0,s=/(PointerCapture)$|Capture$/i,a=0,h=N(!1),p=N(!0),l=0,n.Component=$,n.Fragment=T,n.cloneElement=function(n,i,e){var o,r,f,u,c=k({},n.props);for(f in n.type&&n.type.defaultProps&&(u=n.type.defaultProps),i)"key"==f?o=i[f]:"ref"==f?r=i[f]:c[f]=i[f]===w&&u!=w?u[f]:i[f];return arguments.length>2&&(c.children=arguments.length>3?t.call(arguments,2):e),M(n.type,c,o||n.key,r||n.ref,d)},n.createContext=function(n){function t(n){var i,e;return this.getChildContext||(i=new Set,(e={})[t.__c]=this,this.getChildContext=function(){return e},this.componentWillUnmount=function(){i=d},this.shouldComponentUpdate=function(n){this.props.value!=n.value&&i.forEach(function(n){n.__e=!0,P(n)})},this.sub=function(n){i.add(n);var t=n.componentWillUnmount;n.componentWillUnmount=function(){i&&i.delete(n),t&&t.call(n)}}),n.children}return t.__c="__cC"+l++,t.__=n,t.Provider=t.__l=(t.Consumer=function(n,t){return n.children(t)}).contextType=t,t},n.createElement=S,n.createRef=function(){return{current:d}},n.h=S,n.hydrate=function n(t,i){Q(t,i,n)},n.isValidElement=o,n.options=i,n.render=Q,n.toChildArray=function n(t,i){return i=i||[],t==d||"boolean"==typeof t||(m(t)?t.some(function(t){n(t,i)}):i.push(t)),i}});//# sourceMappingURL=https://main.vscode-cdn.net/sourcemaps/e712547946e22d9e25f4b8d2c262da5f6862ac8b/node_modules/preact/dist/preact.umd.js.map

;!function(n,t){"object"==typeof exports&&"undefined"!=typeof module?t(exports,require("preact")):"function"==typeof define&&define.amd?define(["exports","preact"],t):t((n||self).preactHooks={},n.preact)}(this,function(n,t){var u,i,r,o,f=0,c=[],e=t.options,a=e.__b,v=e.__r,l=e.diffed,d=e.__c,s=e.unmount,p=e.__;function y(n,t){e.__h&&e.__h(i,n,f||t),f=0;var u=i.__H||(i.__H={__:[],__h:[]});return n>=u.__.length&&u.__.push({}),u.__[n]}function h(n){return f=1,m(j,n)}function m(n,t,r){var o=y(u++,2);if(o.t=n,!o.__c&&(o.__=[r?r(t):j(void 0,t),function(n){var t=o.__N?o.__N[0]:o.__[0],u=o.t(t,n);t!==u&&(o.__N=[u,o.__[1]],o.__c.setState({}))}],o.__c=i,!i.__f)){var f=function(n,t,u){if(!o.__c.__H)return!0;var i=o.__c.__H.__.filter(function(n){return!!n.__c});if(i.every(function(n){return!n.__N}))return!c||c.call(this,n,t,u);var r=o.__c.props!==n;return i.forEach(function(n){if(n.__N){var t=n.__[0];n.__=n.__N,n.__N=void 0,t!==n.__[0]&&(r=!0)}}),c&&c.call(this,n,t,u)||r};i.__f=!0;var c=i.shouldComponentUpdate,e=i.componentWillUpdate;i.componentWillUpdate=function(n,t,u){if(this.__e){var i=c;c=void 0,f(n,t,u),c=i}e&&e.call(this,n,t,u)},i.shouldComponentUpdate=f}return o.__N||o.__}function T(n,t){var r=y(u++,4);!e.__s&&g(r.__H,t)&&(r.__=n,r.u=t,i.__h.push(r))}function _(n,t){var i=y(u++,7);return g(i.__H,t)&&(i.__=n(),i.__H=t,i.__h=n),i.__}function b(){for(var n;n=c.shift();)if(n.__P&&n.__H)try{n.__H.__h.forEach(A),n.__H.__h.forEach(F),n.__H.__h=[]}catch(t){n.__H.__h=[],e.__e(t,n.__v)}}e.__b=function(n){i=null,a&&a(n)},e.__=function(n,t){n&&t.__k&&t.__k.__m&&(n.__m=t.__k.__m),p&&p(n,t)},e.__r=function(n){v&&v(n),u=0;var t=(i=n.__c).__H;t&&(r===i?(t.__h=[],i.__h=[],t.__.forEach(function(n){n.__N&&(n.__=n.__N),n.u=n.__N=void 0})):(t.__h.forEach(A),t.__h.forEach(F),t.__h=[],u=0)),r=i},e.diffed=function(n){l&&l(n);var t=n.__c;t&&t.__H&&(t.__H.__h.length&&(1!==c.push(t)&&o===e.requestAnimationFrame||((o=e.requestAnimationFrame)||x)(b)),t.__H.__.forEach(function(n){n.u&&(n.__H=n.u),n.u=void 0})),r=i=null},e.__c=function(n,t){t.some(function(n){try{n.__h.forEach(A),n.__h=n.__h.filter(function(n){return!n.__||F(n)})}catch(u){t.some(function(n){n.__h&&(n.__h=[])}),t=[],e.__e(u,n.__v)}}),d&&d(n,t)},e.unmount=function(n){s&&s(n);var t,u=n.__c;u&&u.__H&&(u.__H.__.forEach(function(n){try{A(n)}catch(n){t=n}}),u.__H=void 0,t&&e.__e(t,u.__v))};var q="function"==typeof requestAnimationFrame;function x(n){var t,u=function(){clearTimeout(i),q&&cancelAnimationFrame(t),setTimeout(n)},i=setTimeout(u,35);q&&(t=requestAnimationFrame(u))}function A(n){var t=i,u=n.__c;"function"==typeof u&&(n.__c=void 0,u()),i=t}function F(n){var t=i;n.__c=n.__(),i=t}function g(n,t){return!n||n.length!==t.length||t.some(function(t,u){return t!==n[u]})}function j(n,t){return"function"==typeof t?t(n):t}n.useCallback=function(n,t){return f=8,_(function(){return n},t)},n.useContext=function(n){var t=i.context[n.__c],r=y(u++,9);return r.c=n,t?(null==r.__&&(r.__=!0,t.sub(i)),t.props.value):n.__},n.useDebugValue=function(n,t){e.useDebugValue&&e.useDebugValue(t?t(n):n)},n.useEffect=function(n,t){var r=y(u++,3);!e.__s&&g(r.__H,t)&&(r.__=n,r.u=t,i.__H.__h.push(r))},n.useErrorBoundary=function(n){var t=y(u++,10),r=h();return t.__=n,i.componentDidCatch||(i.componentDidCatch=function(n,u){t.__&&t.__(n,u),r[1](n)}),[r[0],function(){r[1](void 0)}]},n.useId=function(){var n=y(u++,11);if(!n.__){for(var t=i.__v;null!==t&&!t.__m&&null!==t.__;)t=t.__;var r=t.__m||(t.__m=[0,0]);n.__="P"+r[0]+"-"+r[1]++}return n.__},n.useImperativeHandle=function(n,t,u){f=6,T(function(){if("function"==typeof n){var u=n(t());return function(){n(null),u&&"function"==typeof u&&u()}}if(n)return n.current=t(),function(){return n.current=null}},null==u?u:u.concat(n))},n.useLayoutEffect=T,n.useMemo=_,n.useReducer=m,n.useRef=function(n){return f=5,_(function(){return{current:n}},[])},n.useState=h});//# sourceMappingURL=https://main.vscode-cdn.net/sourcemaps/e712547946e22d9e25f4b8d2c262da5f6862ac8b/node_modules/preact/hooks/dist/hooks.umd.js.map

;!function(n,e){"object"==typeof exports&&"undefined"!=typeof module?e(exports,require("preact"),require("preact/hooks")):"function"==typeof define&&define.amd?define(["exports","preact","preact/hooks"],e):e((n||self).preactCompat={},n.preact,n.preactHooks)}(this,function(n,e,t){function r(n,e){for(var t in e)n[t]=e[t];return n}function u(n,e){for(var t in n)if("__source"!==t&&!(t in e))return!0;for(var r in e)if("__source"!==r&&n[r]!==e[r])return!0;return!1}function o(n,e){var r=e(),u=t.useState({t:{__:r,u:e}}),o=u[0].t,c=u[1];return t.useLayoutEffect(function(){o.__=r,o.u=e,i(o)&&c({t:o})},[n,r,e]),t.useEffect(function(){return i(o)&&c({t:o}),n(function(){i(o)&&c({t:o})})},[n]),r}function i(n){var e,t,r=n.u,u=n.__;try{var o=r();return!((e=u)===(t=o)&&(0!==e||1/e==1/t)||e!=e&&t!=t)}catch(n){return!0}}function c(n){n()}function f(n){return n}function l(){return[!1,c]}var a=t.useLayoutEffect;function s(n,e){this.props=n,this.context=e}function h(n,t){function r(n){var e=this.props.ref,r=e==n.ref;return!r&&e&&(e.call?e(null):e.current=null),t?!t(this.props,n)||!r:u(this.props,n)}function o(t){return this.shouldComponentUpdate=r,e.createElement(n,t)}return o.displayName="Memo("+(n.displayName||n.name)+")",o.prototype.isReactComponent=!0,o.__f=!0,o.type=n,o}(s.prototype=new e.Component).isPureReactComponent=!0,s.prototype.shouldComponentUpdate=function(n,e){return u(this.props,n)||u(this.state,e)};var d=e.options.__b;e.options.__b=function(n){n.type&&n.type.__f&&n.ref&&(n.props.ref=n.ref,n.ref=null),d&&d(n)};var v="undefined"!=typeof Symbol&&Symbol.for&&Symbol.for("react.forward_ref")||3911;function m(n){function e(e){var t=r({},e);return delete t.ref,n(t,e.ref||null)}return e.$$typeof=v,e.render=n,e.prototype.isReactComponent=e.__f=!0,e.displayName="ForwardRef("+(n.displayName||n.name)+")",e}var p=function(n,t){return null==n?null:e.toChildArray(e.toChildArray(n).map(t))},b={map:p,forEach:p,count:function(n){return n?e.toChildArray(n).length:0},only:function(n){var t=e.toChildArray(n);if(1!==t.length)throw"Children.only";return t[0]},toArray:e.toChildArray},y=e.options.__e;e.options.__e=function(n,e,t,r){if(n.then)for(var u,o=e;o=o.__;)if((u=o.__c)&&u.__c)return null==e.__e&&(e.__e=t.__e,e.__k=t.__k),u.__c(n,e);y(n,e,t,r)};var _=e.options.unmount;function g(n,e,t){return n&&(n.__c&&n.__c.__H&&(n.__c.__H.__.forEach(function(n){"function"==typeof n.__c&&n.__c()}),n.__c.__H=null),null!=(n=r({},n)).__c&&(n.__c.__P===t&&(n.__c.__P=e),n.__c.__e=!0,n.__c=null),n.__k=n.__k&&n.__k.map(function(n){return g(n,e,t)})),n}function S(n,e,t){return n&&t&&(n.__v=null,n.__k=n.__k&&n.__k.map(function(n){return S(n,e,t)}),n.__c&&n.__c.__P===e&&(n.__e&&t.appendChild(n.__e),n.__c.__e=!0,n.__c.__P=t)),n}function E(){this.__u=0,this.o=null,this.__b=null}function C(n){var e=n.__.__c;return e&&e.__a&&e.__a(n)}function x(n){var t,r,u;function o(o){if(t||(t=n()).then(function(n){r=n.default||n},function(n){u=n}),u)throw u;if(!r)throw t;return e.createElement(r,o)}return o.displayName="Lazy",o.__f=!0,o}function O(){this.i=null,this.l=null}e.options.unmount=function(n){var e=n.__c;e&&e.__R&&e.__R(),e&&32&n.__u&&(n.type=null),_&&_(n)},(E.prototype=new e.Component).__c=function(n,e){var t=e.__c,r=this;null==r.o&&(r.o=[]),r.o.push(t);var u=C(r.__v),o=!1,i=function(){o||(o=!0,t.__R=null,u?u(c):c())};t.__R=i;var c=function(){if(!--r.__u){if(r.state.__a){var n=r.state.__a;r.__v.__k[0]=S(n,n.__c.__P,n.__c.__O)}var e;for(r.setState({__a:r.__b=null});e=r.o.pop();)e.forceUpdate()}};r.__u++||32&e.__u||r.setState({__a:r.__b=r.__v.__k[0]}),n.then(i,i)},E.prototype.componentWillUnmount=function(){this.o=[]},E.prototype.render=function(n,t){if(this.__b){if(this.__v.__k){var r=document.createElement("div"),u=this.__v.__k[0].__c;this.__v.__k[0]=g(this.__b,r,u.__O=u.__P)}this.__b=null}var o=t.__a&&e.createElement(e.Fragment,null,n.fallback);return o&&(o.__u&=-33),[e.createElement(e.Fragment,null,t.__a?null:n.children),o]};var R=function(n,e,t){if(++t[1]===t[0]&&n.l.delete(e),n.props.revealOrder&&("t"!==n.props.revealOrder[0]||!n.l.size))for(t=n.i;t;){for(;t.length>3;)t.pop()();if(t[1]<t[0])break;n.i=t=t[2]}};function w(n){return this.getChildContext=function(){return n.context},n.children}function j(n){var t=this,r=n.h;if(t.componentWillUnmount=function(){e.render(null,t.v),t.v=null,t.h=null},t.h&&t.h!==r&&t.componentWillUnmount(),!t.v){for(var u=t.__v;null!==u&&!u.__m&&null!==u.__;)u=u.__;t.h=r,t.v={nodeType:1,parentNode:r,childNodes:[],__k:{__m:u.__m},contains:function(){return!0},insertBefore:function(n,e){this.childNodes.push(n),t.h.insertBefore(n,e)},removeChild:function(n){this.childNodes.splice(this.childNodes.indexOf(n)>>>1,1),t.h.removeChild(n)}}}e.render(e.createElement(w,{context:t.context},n.__v),t.v)}function k(n,t){var r=e.createElement(j,{__v:n,h:t});return r.containerInfo=t,r}(O.prototype=new e.Component).__a=function(n){var e=this,t=C(e.__v),r=e.l.get(n);return r[0]++,function(u){var o=function(){e.props.revealOrder?(r.push(u),R(e,n,r)):u()};t?t(o):o()}},O.prototype.render=function(n){this.i=null,this.l=new Map;var t=e.toChildArray(n.children);n.revealOrder&&"b"===n.revealOrder[0]&&t.reverse();for(var r=t.length;r--;)this.l.set(t[r],this.i=[1,0,this.i]);return n.children},O.prototype.componentDidUpdate=O.prototype.componentDidMount=function(){var n=this;this.l.forEach(function(e,t){R(n,t,e)})};var T="undefined"!=typeof Symbol&&Symbol.for&&Symbol.for("react.element")||60103,I=/^(?:accent|alignment|arabic|baseline|cap|clip(?!PathU)|color|dominant|fill|flood|font|glyph(?!R)|horiz|image(!S)|letter|lighting|marker(?!H|W|U)|overline|paint|pointer|shape|stop|strikethrough|stroke|text(?!L)|transform|underline|unicode|units|v|vector|vert|word|writing|x(?!C))[A-Z]/,N=/^on(Ani|Tra|Tou|BeforeInp|Compo)/,M=/[A-Z0-9]/g,A="undefined"!=typeof document,D=function(n){return("undefined"!=typeof Symbol&&"symbol"==typeof Symbol()?/fil|che|rad/:/fil|che|ra/).test(n)};function L(n,t,r){return null==t.__k&&(t.textContent=""),e.render(n,t),"function"==typeof r&&r(),n?n.__c:null}function F(n,t,r){return e.hydrate(n,t),"function"==typeof r&&r(),n?n.__c:null}e.Component.prototype.isReactComponent={},["componentWillMount","componentWillReceiveProps","componentWillUpdate"].forEach(function(n){Object.defineProperty(e.Component.prototype,n,{configurable:!0,get:function(){return this["UNSAFE_"+n]},set:function(e){Object.defineProperty(this,n,{configurable:!0,writable:!0,value:e})}})});var U=e.options.event;function V(){}function W(){return this.cancelBubble}function P(){return this.defaultPrevented}e.options.event=function(n){return U&&(n=U(n)),n.persist=V,n.isPropagationStopped=W,n.isDefaultPrevented=P,n.nativeEvent=n};var z,B={enumerable:!1,configurable:!0,get:function(){return this.class}},H=e.options.vnode;e.options.vnode=function(n){"string"==typeof n.type&&function(n){var t=n.props,r=n.type,u={},o=-1===r.indexOf("-");for(var i in t){var c=t[i];if(!("value"===i&&"defaultValue"in t&&null==c||A&&"children"===i&&"noscript"===r||"class"===i||"className"===i)){var f=i.toLowerCase();"defaultValue"===i&&"value"in t&&null==t.value?i="value":"download"===i&&!0===c?c="":"translate"===f&&"no"===c?c=!1:"o"===f[0]&&"n"===f[1]?"ondoubleclick"===f?i="ondblclick":"onchange"!==f||"input"!==r&&"textarea"!==r||D(t.type)?"onfocus"===f?i="onfocusin":"onblur"===f?i="onfocusout":N.test(i)&&(i=f):f=i="oninput":o&&I.test(i)?i=i.replace(M,"-$&").toLowerCase():null===c&&(c=void 0),"oninput"===f&&u[i=f]&&(i="oninputCapture"),u[i]=c}}"select"==r&&u.multiple&&Array.isArray(u.value)&&(u.value=e.toChildArray(t.children).forEach(function(n){n.props.selected=-1!=u.value.indexOf(n.props.value)})),"select"==r&&null!=u.defaultValue&&(u.value=e.toChildArray(t.children).forEach(function(n){n.props.selected=u.multiple?-1!=u.defaultValue.indexOf(n.props.value):u.defaultValue==n.props.value})),t.class&&!t.className?(u.class=t.class,Object.defineProperty(u,"className",B)):(t.className&&!t.class||t.class&&t.className)&&(u.class=u.className=t.className),n.props=u}(n),n.$$typeof=T,H&&H(n)};var q=e.options.__r;e.options.__r=function(n){q&&q(n),z=n.__c};var Z=e.options.diffed;e.options.diffed=function(n){Z&&Z(n);var e=n.props,t=n.__e;null!=t&&"textarea"===n.type&&"value"in e&&e.value!==t.value&&(t.value=null==e.value?"":e.value),z=null};var Y={ReactCurrentDispatcher:{current:{readContext:function(n){return z.__n[n.__c].props.value},useCallback:t.useCallback,useContext:t.useContext,useDebugValue:t.useDebugValue,useDeferredValue:f,useEffect:t.useEffect,useId:t.useId,useImperativeHandle:t.useImperativeHandle,useInsertionEffect:a,useLayoutEffect:t.useLayoutEffect,useMemo:t.useMemo,useReducer:t.useReducer,useRef:t.useRef,useState:t.useState,useSyncExternalStore:o,useTransition:l}}},$="18.3.1";function G(n){return e.createElement.bind(null,n)}function J(n){return!!n&&n.$$typeof===T}function K(n){return J(n)&&n.type===e.Fragment}function Q(n){return!!n&&!!n.displayName&&("string"==typeof n.displayName||n.displayName instanceof String)&&n.displayName.startsWith("Memo(")}function X(n){return J(n)?e.cloneElement.apply(null,arguments):n}function nn(n){return!!n.__k&&(e.render(null,n),!0)}function en(n){return n&&(n.base||1===n.nodeType&&n)||null}var tn=function(n,e){return n(e)},rn=function(n,e){return n(e)},un=e.Fragment,on=J,cn={useState:t.useState,useId:t.useId,useReducer:t.useReducer,useEffect:t.useEffect,useLayoutEffect:t.useLayoutEffect,useInsertionEffect:a,useTransition:l,useDeferredValue:f,useSyncExternalStore:o,startTransition:c,useRef:t.useRef,useImperativeHandle:t.useImperativeHandle,useMemo:t.useMemo,useCallback:t.useCallback,useContext:t.useContext,useDebugValue:t.useDebugValue,version:$,Children:b,render:L,hydrate:F,unmountComponentAtNode:nn,createPortal:k,createElement:e.createElement,createContext:e.createContext,createFactory:G,cloneElement:X,createRef:e.createRef,Fragment:e.Fragment,isValidElement:J,isElement:on,isFragment:K,isMemo:Q,findDOMNode:en,Component:e.Component,PureComponent:s,memo:h,forwardRef:m,flushSync:rn,unstable_batchedUpdates:tn,StrictMode:un,Suspense:E,SuspenseList:O,lazy:x,__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED:Y};Object.defineProperty(n,"Component",{enumerable:!0,get:function(){return e.Component}}),Object.defineProperty(n,"Fragment",{enumerable:!0,get:function(){return e.Fragment}}),Object.defineProperty(n,"createContext",{enumerable:!0,get:function(){return e.createContext}}),Object.defineProperty(n,"createElement",{enumerable:!0,get:function(){return e.createElement}}),Object.defineProperty(n,"createRef",{enumerable:!0,get:function(){return e.createRef}}),n.Children=b,n.PureComponent=s,n.StrictMode=un,n.Suspense=E,n.SuspenseList=O,n.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED=Y,n.cloneElement=X,n.createFactory=G,n.createPortal=k,n.default=cn,n.findDOMNode=en,n.flushSync=rn,n.forwardRef=m,n.hydrate=F,n.isElement=on,n.isFragment=K,n.isMemo=Q,n.isValidElement=J,n.lazy=x,n.memo=h,n.render=L,n.startTransition=c,n.unmountComponentAtNode=nn,n.unstable_batchedUpdates=tn,n.useDeferredValue=f,n.useInsertionEffect=a,n.useSyncExternalStore=o,n.useTransition=l,n.version=$,Object.keys(t).forEach(function(e){"default"===e||n.hasOwnProperty(e)||Object.defineProperty(n,e,{enumerable:!0,get:function(){return t[e]}})})});//# sourceMappingURL=https://main.vscode-cdn.net/sourcemaps/e712547946e22d9e25f4b8d2c262da5f6862ac8b/node_modules/preact/compat/dist/compat.umd.js.map

;!function(e,r){"object"==typeof exports&&"undefined"!=typeof module?r(exports,require("preact")):"function"==typeof define&&define.amd?define(["exports","preact"],r):r((e||self).jsxRuntime={},e.preact)}(this,function(e,r){var n=/["&<]/;function t(e){if(0===e.length||!1===n.test(e))return e;for(var r=0,t=0,o="",f="";t<e.length;t++){switch(e.charCodeAt(t)){case 34:f="&quot;";break;case 38:f="&amp;";break;case 60:f="&lt;";break;default:continue}t!==r&&(o+=e.slice(r,t)),o+=f,r=t+1}return t!==r&&(o+=e.slice(r,t)),o}var o=/acit|ex(?:s|g|n|p|$)|rph|grid|ows|mnc|ntw|ine[ch]|zoo|^ord|itera/i,f=0,i=Array.isArray;function u(e,n,t,o,i,u){n||(n={});var c,a,l=n;if("ref"in l)for(a in l={},n)"ref"==a?c=n[a]:l[a]=n[a];var p={type:e,props:l,key:t,ref:c,__k:null,__:null,__b:0,__e:null,__c:null,constructor:void 0,__v:--f,__i:-1,__u:0,__source:i,__self:u};if("function"==typeof e&&(c=e.defaultProps))for(a in c)void 0===l[a]&&(l[a]=c[a]);return r.options.vnode&&r.options.vnode(p),p}var c={},a=/[A-Z]/g;Object.defineProperty(e,"Fragment",{enumerable:!0,get:function(){return r.Fragment}}),e.jsx=u,e.jsxAttr=function(e,n){if(r.options.attr){var f=r.options.attr(e,n);if("string"==typeof f)return f}if(n=function(e){return null!==e&&"object"==typeof e&&"function"==typeof e.valueOf?e.valueOf():e}(n),"ref"===e||"key"===e)return"";if("style"===e&&"object"==typeof n){var i="";for(var u in n){var l=n[u];if(null!=l&&""!==l){var p="-"==u[0]?u:c[u]||(c[u]=u.replace(a,"-$&").toLowerCase()),s=";";"number"!=typeof l||p.startsWith("--")||o.test(p)||(s="px;"),i=i+p+":"+l+s}}return e+'="'+t(i)+'"'}return null==n||!1===n||"function"==typeof n||"object"==typeof n?"":!0===n?e:e+'="'+t(""+n)+'"'},e.jsxDEV=u,e.jsxEscape=function e(r){if(null==r||"boolean"==typeof r||"function"==typeof r)return null;if("object"==typeof r){if(void 0===r.constructor)return r;if(i(r)){for(var n=0;n<r.length;n++)r[n]=e(r[n]);return r}}return t(""+r)},e.jsxTemplate=function(e){var n=u(r.Fragment,{tpl:e,exprs:[].slice.call(arguments,1)});return n.key=n.__v,n},e.jsxs=u});//# sourceMappingURL=https://main.vscode-cdn.net/sourcemaps/e712547946e22d9e25f4b8d2c262da5f6862ac8b/node_modules/preact/jsx-runtime/dist/jsxRuntime.umd.js.map

;
const {preactCompat:R,preactHooks:H,jsxRuntime}=this
const __nativeImport=url=>import(url)
const modules={'bcryptjs':{default:this.dcodeIO.bcrypt},'dexie':{default:null},'react':R,'react-dom/client':{createRoot:el=>({render:v=>R.render(v,el),unmount:()=>R.render(null,el)})},'react/jsx-runtime':jsxRuntime,'motion/react':{useReducedMotion:()=>matchMedia('(prefers-reduced-motion: reduce)').matches},zustand:{create:init=>{const subs=new Set();let value=init(p=>{value={...value,...p};subs.forEach(fn=>fn(value))},()=>value);return (selector=v=>v)=>{const [s,set]=H.useState(value);H.useLayoutEffect(()=>{subs.add(set);return ()=>subs.delete(set)},[]);return selector(s)}}}}
const files={}
function resolve(path){if(path.endsWith('.css'))return {};if(modules[path])return modules[path];if(!files[path])path+='/index';const obj=modules[path]={};files[path](obj,s=>resolve(s.startsWith('.')?new URL(s,'http://app/'+path).pathname.slice(1):s));return obj}
files["Home"]=(exports,require)=>{"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Home = Home;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const Headline_1 = require("./components/Headline");
const FieldHome_1 = require("./components/FieldHome");
const Mascot_1 = require("./components/Mascot");
const settings_1 = require("./stores/settings");
const connection_1 = require("./lib/connection");
const navigation_1 = require("./lib/navigation");
const scope_1 = require("./lib/scope");
const motion_1 = require("./lib/motion");
const db_1 = require("./lib/db");
const Library_1 = require("./features/Library");
const Viewer_1 = require("./features/Viewer");
const Live_1 = require("./features/Live");
const Study_1 = require("./features/Study");
const Scan_1 = require("./features/Scan");
const Report_1 = require("./components/Report");
const Settings_1 = require("./features/Settings");
const routes = ['home', 'library', 'study', 'gate', 'report'];
const labels = ['Home', 'Library', 'Study', 'Scope', 'Create'];
const titles = { report: 'Lab report', home: 'THINK SCOPE', library: 'Slide library', study: 'Study tools', gate: 'Microscope access', live: 'Live control', viewer: 'Slide viewer', scan: 'Slide scan', preferences: 'Settings' };
const colors = { live: 'night', viewer: 'night' };
const cast = { library: 'pip', study: 'eugi', gate: 'scopey', report: 'vox', scan: 'eugi', preferences: 'cellie' };
function saved(key) { try {
    return localStorage.getItem('ts.' + key);
}
catch {
    return null;
} }
function store(key, v) { try {
    localStorage.setItem('ts.' + key, v);
}
catch { /* session only */ } }
function day(n = 0) { const d = new Date(); d.setDate(d.getDate() - n); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].join('-'); }
function days() { return (saved('study-days') || '').split(',').filter(Boolean); }
function streak() {
    const list = days(), offset = list.includes(day()) ? 0 : 1;
    let n = 0;
    while (n < list.length && list.includes(day(n + offset)))
        n++;
    return n;
}
function Home({ leave, ready, start }) {
    const [place, set] = (0, react_1.useState)(start === 'scan' || start.startsWith('teacher:') ? 'gate' : start), [menu, show] = (0, react_1.useState)(false), [message, notify] = (0, react_1.useState)('');
    const [slides, list] = (0, react_1.useState)([]), [id, choose] = (0, react_1.useState)(saved('last-photo') || '');
    const [rider, ride] = (0, react_1.useState)('pip'), [destination, target] = (0, react_1.useState)(start === 'scan' ? 'scan' : start.startsWith('teacher:') ? start : 'live');
    const [hi, language] = (0, react_1.useState)(saved('language') === 'hi');
    const settings = (0, settings_1.useSettings)(), still = (0, motion_1.useStill)();
    const wipe = (0, react_1.useRef)(null), timer = (0, react_1.useRef)(), motion = (0, react_1.useRef)(), skip = (0, react_1.useRef)();
    const bar = (0, react_1.useRef)(null);
    (0, react_1.useEffect)(() => {
        const host = document.getElementById('ts-root');
        if (host && bar.current)
            return (0, navigation_1.watchHeader)(host, bar.current, () => show(false));
    }, [place]);
    (0, react_1.useEffect)(() => {
        if (!menu)
            return;
        const dismiss = (event) => { if (!event.composedPath().includes(bar.current))
            show(false); };
        window.addEventListener('pointerdown', dismiss, true);
        window.addEventListener('focusin', dismiss, true);
        return () => { window.removeEventListener('pointerdown', dismiss, true); window.removeEventListener('focusin', dismiss, true); };
    }, [menu]);
    const selected = slides.find(s => s.id === id);
    const home = place === 'home';
    const quick = document.getElementById('app')?.dataset?.quick === 'true';
    const fallback = document.getElementById('app')?.dataset?.offline === 'true';
    (0, react_1.useEffect)(() => {
        if (ready === undefined || settings.demo)
            return;
        const text = (0, connection_1.offlineNotice)(ready);
        if (text)
            notify(text);
        if (ready)
            notify(old => old.startsWith('Microscope offline.') ? '' : old);
    }, [ready, settings.demo]);
    (0, react_1.useEffect)(() => {
        if (!settings.demo && ready === false && ['live', 'scan'].includes(place))
            go('gate');
    }, [ready, place, settings.demo]);
    const status = settings.demo ? 'Demo · simulation only' : ready ? 'Scope connected' : ready === false ? 'Microscope offline. Saved slides are available.' : 'Checking microscope connection';
    const put = (s) => list(old => [s, ...old.filter(i => i.id !== s.id)].sort((a, b) => b.created - a.created));
    (0, react_1.useEffect)(() => {
        let active = true;
        void (0, db_1.database)().all().then(items => {
            if (active) {
                list(items.sort((a, b) => b.created - a.created));
                if (start === 'viewer' && !items.some(s => s.id === id) && location.pathname === '/viewer') {
                    (0, navigation_1.navigate)('library', true);
                    set('library');
                }
            }
        }).catch(() => { if (active)
            notify('Local storage unavailable. Allow site storage to save slides.'); });
        return () => { active = false; clearTimeout(timer.current); motion.current?.cancel(); };
    }, []);
    (0, react_1.useEffect)(() => { if (message) {
        const n = setTimeout(() => notify(''), 4600);
        return () => clearTimeout(n);
    } }, [message]);
    (0, react_1.useEffect)(() => {
        const host = document.getElementById('ts-root');
        if (host?.dataset)
            host.dataset.field = 'true';
    }, [home]);
    (0, react_1.useEffect)(() => { document.documentElement.dataset.tsStill = String(still); }, [still]);
    (0, react_1.useEffect)(() => { document.documentElement.dataset.tsMascots = settings.mode; }, [settings.mode]);
    function go(key) {
        show(false);
        clearTimeout(timer.current);
        motion.current?.cancel();
        skip.current = undefined;
        if (key === 'gate')
            target('live');
        if (key === place) {
            (0, navigation_1.navigate)(key);
            document.getElementById("ts-root")?.scrollTo(0, 0);
            return;
        }
        if (quick && (key === 'report' || (!titles[key] && !settings.demo))) {
            if (!titles[key] && !ready) {
                notify('Connect the microscope to open this tool.');
                return;
            }
            location.assign(navigation_1.paths[key]);
            return;
        }
        if (fallback && !titles[key]) {
            notify('Reconnect the microscope to open this tool.');
            return;
        }
        if (!titles[key] && !(0, scope_1.enabled)(key)) {
            notify('This tool is unavailable in the current microscope session.');
            return;
        }
        if (settings.demo && !titles[key]) {
            notify('Switch off Demo mode to open microscope tools.');
            return;
        }
        const commit = () => {
            skip.current = undefined;
            if (titles[key]) {
                (0, navigation_1.navigate)(key, place === 'scan' && key === 'gate');
                set(key);
                document.getElementById('ts-root')?.scrollTo(0, 0);
            }
            else if (!(0, scope_1.openTool)(key, () => { (0, navigation_1.navigate)(key); leave(); }))
                notify('Connection changed. Try again.');
        };
        const layer = wipe.current;
        if (still || !layer?.animate || ['live', 'scan'].includes(place)) {
            commit();
            return;
        }
        ride(cast[key] || 'blobby');
        layer.style.background = 'var(--' + (colors[key] || 'cream') + ')';
        const easing = 'cubic-bezier(.77,0,.18,1)';
        motion.current = layer.animate([{ transform: 'translateY(116%)', easing }, { transform: 'translateY(0)', offset: .75, easing }, { transform: 'translateY(-116%)' }], { duration: 600 });
        skip.current = () => { clearTimeout(timer.current); motion.current?.cancel(); commit(); };
        timer.current = window.setTimeout(commit, 450);
    }
    function open(s) {
        choose(s.id);
        store('last-photo', s.id);
        store('study-days', [...new Set([day(), ...days()])].slice(0, 365).join(','));
        go('viewer');
    }
    function requestNative() {
        if (settings.demo) {
            notify('Turn off demo mode first.');
            return;
        }
        if (quick && ready) {
            location.assign(navigation_1.paths.view);
            return;
        }
        go('gate');
        if (!quick)
            target('teacher:view');
    }
    (0, react_1.useEffect)(() => {
        if (place === 'live' && !settings.demo) {
            const lock = () => { if (document.hidden)
                go('gate'); };
            lock();
            return;
        }
    }, [place, settings.demo]);
    const quietHome = home || place === 'live' || place === 'report';
    return (0, jsx_runtime_1.jsxs)("div", { className: 'field-page ' + (home ? '' : 'inner ') + (still ? 'still' : ''), "data-route": place, onKeyDown: e => {
            if (place === 'report' && e.target !== e.currentTarget && !bar.current?.contains(e.target))
                return;
            if (e.key === 'Escape') {
                if (skip.current)
                    skip.current();
                else if (menu)
                    show(false);
                else if (place === 'viewer')
                    go('library');
                else
                    go('home');
            }
        }, children: [(0, jsx_runtime_1.jsxs)("header", { ref: bar, children: [(0, jsx_runtime_1.jsxs)("button", { className: "logo", "aria-label": "ThinkScope home", onClick: () => go('home'), children: [(0, jsx_runtime_1.jsx)(FieldHome_1.FieldMark, {}), "ThinkScope"] }), (0, jsx_runtime_1.jsx)("nav", { className: "mono", "aria-label": "Main", children: routes.map((key, i) => (0, jsx_runtime_1.jsx)("a", { href: navigation_1.paths[key], "aria-current": place === key || key === 'gate' && ['live', 'scan'].includes(place) ? 'page' : undefined, onClick: e => {
                                if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey)
                                    return;
                                e.preventDefault();
                                go(key);
                            }, children: hi ? ['होम', 'संग्रह', 'अध्ययन', 'स्कोप', 'रिपोर्ट'][i] : labels[i] }, key)) }), (0, jsx_runtime_1.jsxs)("div", { className: "options", children: [(0, jsx_runtime_1.jsxs)("button", { className: "mono connection", "aria-expanded": menu, "aria-label": status, title: status, onClick: () => show(!menu), children: [(0, jsx_runtime_1.jsx)("i", { className: settings.demo || ready ? 'online' : '' }), settings.demo ? 'Demo' : ready ? 'Online' : ready === false ? 'Offline' : 'Checking…'] }), (0, jsx_runtime_1.jsx)("button", { className: "mono menu-trigger", "aria-label": hi ? 'मेन्यू' : 'Menu', "aria-expanded": menu, onClick: () => show(!menu), children: (0, jsx_runtime_1.jsx)("svg", { viewBox: "0 0 24 24", width: "21", height: "21", "aria-hidden": "true", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", children: (0, jsx_runtime_1.jsx)("path", { d: menu ? 'M5 5l14 14M5 19 19 5' : 'M4 8h16M4 15h16' }) }) })] }), menu && (0, jsx_runtime_1.jsxs)("section", { id: "quick-menu", className: "popover quick-menu", "aria-label": "Quick access", children: [(0, jsx_runtime_1.jsxs)("p", { children: [(0, jsx_runtime_1.jsx)("i", { className: settings.demo || ready ? 'online' : '' }), settings.demo ? 'Simulated scope' : ready ? 'Scope connected' : ready === false ? 'Scope offline' : 'Checking…'] }), (0, jsx_runtime_1.jsxs)("button", { onClick: () => go('library'), children: [hi ? 'विद्यार्थी' : 'Students', (0, jsx_runtime_1.jsx)("span", { children: "\u2197" })] }), ready === false && !settings.demo && (0, jsx_runtime_1.jsxs)("button", { onClick: () => window.dispatchEvent(new Event('ts-recheck')), children: ["Check connection", (0, jsx_runtime_1.jsx)("span", { children: "\u21BB" })] }), (0, jsx_runtime_1.jsxs)("button", { onClick: requestNative, children: [hi ? 'शिक्षक' : 'Teachers', (0, jsx_runtime_1.jsx)("span", { children: "\u2197" })] }), (0, jsx_runtime_1.jsxs)("button", { onClick: () => go('preferences'), children: [hi ? 'सेटिंग्स' : 'Settings', (0, jsx_runtime_1.jsx)("span", { children: "\u2197" })] })] })] }), (0, jsx_runtime_1.jsxs)("main", { className: 'screen ' + (place === 'live' || place === 'viewer' ? 'immersive' : ''), children: [place === 'report' && (0, jsx_runtime_1.jsx)(Report_1.Report, {}), !home && place !== 'report' && (0, jsx_runtime_1.jsx)(Headline_1.Headline, { title: place === 'viewer' ? 'Slide viewer' : titles[place] }), home && (0, jsx_runtime_1.jsxs)(jsx_runtime_1.Fragment, { children: [(0, jsx_runtime_1.jsx)(FieldHome_1.FieldHome, { still: still, library: () => go('library'), hi: hi }), (0, jsx_runtime_1.jsxs)("section", { className: "field-features", children: [(0, jsx_runtime_1.jsxs)("h2", { children: [hi ? 'स्लाइड से' : 'From a slide', " ", (0, jsx_runtime_1.jsx)("em", { children: hi ? 'अध्ययन तक' : 'to a study.' })] }), (0, jsx_runtime_1.jsx)("div", { children: (hi ? [
                                            ['लाइव स्कोप', 'शिक्षक फ़ोकस बदल सकते हैं और स्लाइड की तस्वीर ले सकते हैं।', 'gate'],
                                            ['स्लाइड संग्रह', 'सहेजी गई छवियों को बड़ा करें और उन पर नोट लिखें।', 'library'],
                                            ['लैब रिपोर्ट', 'अपने अवलोकन और निष्कर्ष PDF में सहेजें।', 'report']
                                        ] : [
                                            ['Live scope', 'Teachers can move the stage, adjust focus and capture a field of view.', 'gate'],
                                            ['Slide library', 'Revisit saved images offline, mark structures and measure calibrated slides.', 'library'],
                                            ['Lab report', 'Record your observations and conclusions, then export them as a PDF.', 'report']
                                        ]).map(([title, description, key]) => (0, jsx_runtime_1.jsxs)("button", { onClick: () => go(key), children: [(0, jsx_runtime_1.jsxs)("strong", { children: [title, " \u2197"] }), (0, jsx_runtime_1.jsx)("span", { children: description })] }, key)) }), (0, jsx_runtime_1.jsxs)("button", { onClick: () => go('study'), children: [streak() ? streak() + '-day streak · ' : '', hi ? 'अध्ययन करें' : 'Study tools', " \u2192"] }), selected && (0, jsx_runtime_1.jsxs)("button", { onClick: () => open(selected), children: ["Continue \u00B7 ", selected.name, " \u2192"] })] })] }), place === 'library' && (0, jsx_runtime_1.jsx)(Library_1.Library, { slides: slides, select: open, add: put, native: () => go('gallery'), demo: settings.demo || ready === false || fallback }), place === 'viewer' && selected && (0, jsx_runtime_1.jsx)(Viewer_1.Viewer, { slide: selected, slides: slides, update: put, back: () => go('library') }, selected.id), place === 'gate' && (0, jsx_runtime_1.jsx)(Live_1.Gate, { ready: ready, fallback: fallback, demo: settings.demo, back: () => go('library'), onPass: () => {
                            if (destination.startsWith('teacher:') && !settings.demo) {
                                const tool = destination.slice(8);
                                if (!(0, scope_1.openTool)(tool, leave))
                                    notify('Teacher tools are unavailable.');
                            }
                            else
                                go(destination === 'scan' ? 'scan' : 'live');
                        } }, destination + String(ready)), place === 'live' && (0, jsx_runtime_1.jsx)(Live_1.Live, { scan: () => go('scan'), demo: settings.demo, photo: selected?.id || slides[0]?.id, add: put, lock: reason => { if (!reason.startsWith('Scope disconnected'))
                            notify(reason); go('gate'); } }, String(settings.demo)), place === 'scan' && (0, jsx_runtime_1.jsx)(Scan_1.Scan, { demo: settings.demo, lock: () => go('gate'), library: () => go('library') }), place === 'preferences' && (0, jsx_runtime_1.jsx)(Settings_1.Settings, { hi: hi, language: v => { store('language', v ? 'hi' : 'en'); language(v); } }), place === 'study' && (0, jsx_runtime_1.jsx)(Study_1.Study, { slides: slides, library: () => go('library'), open: open, record: () => store('study-days', [...new Set([day(), ...days()])].slice(0, 365).join(',')) })] }, place), message && (0, jsx_runtime_1.jsx)("div", { role: "status", className: "notice", children: message }), !quietHome && !fallback && (0, jsx_runtime_1.jsx)("div", { className: "assistant", children: (0, jsx_runtime_1.jsxs)("button", { className: "ask", onClick: () => go('ask-ai'), "aria-label": "Ask AI", title: "Ask AI", children: [(0, jsx_runtime_1.jsx)(Mascot_1.Mascot, { name: "tardi", expression: "thinking", size: 54, rest: false }), settings.mode === 'off' ? 'Ask AI' : (0, jsx_runtime_1.jsx)("small", { children: "?" })] }) }), (0, jsx_runtime_1.jsx)("div", { ref: wipe, className: "wipe", "aria-hidden": "true", onPointerDown: () => skip.current?.(), children: !home && (0, jsx_runtime_1.jsx)(Mascot_1.Mascot, { name: rider, size: 85, rest: false }) })] });
}
}
files["main"]=(exports,require)=>{"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const jsx_runtime_1 = require("react/jsx-runtime");
const navigation_1 = require("./lib/navigation");
const connection_1 = require("./lib/connection");
const menus_1 = require("./lib/menus");
const cursor_1 = require("./lib/cursor");
const client_1 = require("react-dom/client");
const Home_1 = require("./Home");
const media_1 = require("./lib/media");
const scope_1 = require("./lib/scope");
const find = (id) => document.getElementById(id);
const ToolHeader_1 = require("./components/ToolHeader");
function init() {
    const host = document.createElement('div');
    host.id = 'ts-root';
    host.hidden = true;
    host.tabIndex = -1;
    const shadow = host.attachShadow({ mode: 'open' });
    const mount = document.createElement('div');
    const style = document.createElement('link');
    style.rel = 'stylesheet';
    style.href = (0, media_1.asset)('bench.css');
    const theme = document.createElement('link');
    theme.rel = 'stylesheet';
    theme.href = (0, media_1.asset)('theme.css');
    document.head.append(theme);
    const root = (0, client_1.createRoot)(mount);
    let rail = null, first = true, styled = false, lastReady, original = null;
    let start = 'home', visit = 0, pending = '', stopWatching;
    function leave() {
        host.hidden = true;
        if (original)
            original.inert = false;
        original = null;
        root.render(null);
        find('ts-home')?.focus({ preventScroll: true });
    }
    function render() {
        root.render((0, jsx_runtime_1.jsx)(Home_1.Home, { start: start, leave: leave, ready: lastReady }, visit));
    }
    function open(page) {
        if (!styled)
            return;
        find('startup')?.remove();
        start = page;
        visit++;
        const app = find('app-content');
        if (!app)
            return;
        if (!host.isConnected)
            app.append(host);
        host.hidden = false;
        original = find('container-left');
        if (original)
            original.inert = true;
        host.scrollTo(0, 0);
        host.focus({ preventScroll: true });
        render();
    }
    function resume() {
        if (!pending)
            return;
        const link = (0, scope_1.enabled)(pending);
        if (!link)
            return;
        pending = '';
        leave();
        link.click();
    }
    const canRestore = () => find('app')?.dataset?.quick === 'true' || ['', '#/', '#'].includes(location.hash);
    function restore() {
        const page = (0, navigation_1.readPage)();
        pending = '';
        (0, navigation_1.navigate)(page, true);
        if (['home', 'library', 'study', 'gate', 'preferences', 'viewer', 'scan', 'report'].includes(page))
            open(page);
        else if (find('app')?.dataset?.offline === 'true') {
            (0, navigation_1.navigate)('gate', true);
            open('gate');
        }
        else if (['view', 'control', 'slide-scan', 'settings', 'logging', 'power'].includes(page)) {
            open('teacher:' + page);
        }
        else {
            pending = page;
            if (!host.hidden)
                leave();
            resume();
            if (pending)
                window.setTimeout(() => {
                    if (pending === page) {
                        pending = '';
                        (0, navigation_1.navigate)('home', true);
                        open('home');
                    }
                }, 8000);
        }
    }
    window.addEventListener('popstate', () => { if (styled && canRestore())
        restore(); });
    const state = new MutationObserver(resume);
    function updateStatus(connected) {
        if (lastReady === connected)
            return;
        lastReady = connected;
        if (!host.hidden)
            render();
        else if (!connected && !first && ['control', 'view', 'slide-scan'].includes((0, navigation_1.readPage)())) {
            (0, navigation_1.navigate)('gate', true);
            open('gate');
        }
    }
    function attach() {
        const current = find('switcher-left');
        if (!current) {
            if (!host.hidden)
                leave();
            return;
        }
        if (rail !== current || !find('ts-home')) {
            if (rail !== current && !host.hidden)
                leave();
            rail = current;
            const button = document.createElement('button');
            button.type = 'button';
            button.id = 'ts-home';
            button.textContent = 'Home';
            button.onclick = () => { pending = ''; (0, navigation_1.navigate)('home'); open('home'); };
            rail.prepend(button);
            (0, ToolHeader_1.toolRail)(rail, () => {
                if (!host.hidden)
                    return;
                pending = '';
                (0, navigation_1.navigate)('report');
                open('report');
            });
            stopWatching?.();
            const panel = find('container-left'), bar = find('switcher-left-container');
            if (panel && bar)
                stopWatching = (0, navigation_1.watchHeader)(panel, bar, () => find('ts-tools-toggle')?.getAttribute('aria-expanded') === 'true' && find('ts-tools-toggle')?.click());
            rail.addEventListener('click', e => {
                const tab = e.target.closest('a[id$="-tab-icon"]');
                if (!tab)
                    return;
                const key = tab.id.slice(0, -9);
                if (!Object.hasOwn(navigation_1.paths, key) || !(0, scope_1.enabled)(key))
                    return;
                e.preventDefault();
                pending = '';
                (0, navigation_1.navigate)(key);
            }, true);
            state.disconnect();
            state.observe(rail, { subtree: true, childList: true, attributes: true, attributeFilter: ['class', 'aria-disabled', 'hidden'] });
        }
        const app = find('app-content');
        if (app && !host.isConnected)
            app.append(host);
        if (first && styled && app) {
            first = false;
            if (canRestore())
                restore();
        }
        resume();
        (0, ToolHeader_1.decorate)();
    }
    for (const type of ['keydown', 'keyup', 'keypress'])
        host.addEventListener(type, e => e.stopPropagation());
    style.onload = () => { styled = true; attach(); (0, cursor_1.installCursor)(host); (0, menus_1.installMenus)(host); (0, connection_1.watchScope)(updateStatus); };
    let retry = true;
    style.onerror = () => {
        if (retry) {
            retry = false;
            setTimeout(() => { style.href = (0, media_1.asset)('bench.css') + '?retry=1'; }, 500);
            return;
        }
        const button = find('ts-home');
        if (button instanceof HTMLButtonElement) {
            button.disabled = true;
            button.title = 'Reload to retry loading Home';
        }
    };
    shadow.append(style, mount);
    new MutationObserver(attach).observe(find('app') || document.body, { childList: true, subtree: true });
    attach();
}
if (!find('ts-root') && !new URLSearchParams(location.search).has('classic'))
    init();
}
files["components/EdgeTicker"]=(exports,require)=>{"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EdgeTicker = EdgeTicker;
const jsx_runtime_1 = require("react/jsx-runtime");
function EdgeTicker({ words }) {
    const phrase = words.split(' ').map(word => '( ' + word + ' ) + ').join('').repeat(4);
    return (0, jsx_runtime_1.jsx)(jsx_runtime_1.Fragment, { children: ['left', 'right'].map(side => (0, jsx_runtime_1.jsx)("div", { "aria-hidden": "true", className: 'ticker mono ' + side, children: (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("span", { children: phrase }), (0, jsx_runtime_1.jsx)("span", { children: phrase })] }) }, side)) });
}
}
files["components/FieldHome"]=(exports,require)=>{"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FieldMark = FieldMark;
exports.FieldHome = FieldHome;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const media_1 = require("../lib/media");
function FieldMark() {
    return (0, jsx_runtime_1.jsxs)("svg", { viewBox: "0 0 42 42", width: "36", height: "36", "aria-hidden": "true", children: [(0, jsx_runtime_1.jsxs)("g", { fill: "#416522", children: [(0, jsx_runtime_1.jsx)("path", { d: "M19.8 7C19.8 1 10 1 9 8Q2 9 3.6 17Q-1 23 4.5 28Q4 34 10 35C12 42 19.8 40 19.8 35Z" }), (0, jsx_runtime_1.jsx)("path", { d: "M22.2 7C22.2 1 32 1 33 8Q40 9 38.4 17Q43 23 37.5 28Q38 34 32 35C30 42 22.2 40 22.2 35Z" })] }), (0, jsx_runtime_1.jsxs)("g", { stroke: "#fff9ec", strokeWidth: "2.3", strokeLinecap: "round", fill: "none", children: [(0, jsx_runtime_1.jsx)("path", { d: "M9 8q0 5 5 5M4 18q7-2 7 4M19 19q-3 0-3 5t-5 5M12 38q0-5 4-5M33 8q0 5-5 5M22 17q5 0 5 4" }), (0, jsx_runtime_1.jsx)("circle", { cx: "30.5", cy: "25", r: "6.2" }), (0, jsx_runtime_1.jsx)("path", { d: "m35 30 4.6 5" })] }), (0, jsx_runtime_1.jsx)("circle", { cx: "30.5", cy: "25", r: "3.25", fill: "#ffcb50" })] });
}
function ease(p, start, end) {
    const t = Math.min(1, Math.max(0, (p - start) / (end - start)));
    return t * t * (3 - 2 * t);
}
function FieldHome({ library, hi, still }) {
    const field = (0, react_1.useRef)(null), painting = (0, react_1.useRef)(null);
    const distance = () => Math.max(1, (field.current?.parentElement?.offsetHeight || 0) - (field.current?.offsetHeight || 0));
    function skip() {
        document.getElementById('ts-root')?.scrollTo({ top: distance() * .72, behavior: still ? 'auto' : 'smooth' });
    }
    (0, react_1.useEffect)(() => {
        const host = document.getElementById('ts-root'), scene = field.current, img = painting.current;
        if (!host || !scene || !img)
            return;
        let frame = 0, dx = 0, dy = 0, run = 1;
        function draw() {
            frame = 0;
            const p = (host.scrollTop || 0) / run;
            const step = (a, b) => still ? Number(p >= (a + b) / 2) : ease(p, a, b);
            const zoom = step(0, .32), lens = step(.19, .32), glass = step(.51, .65);
            const details = step(.66, .79);
            const css = scene.style;
            const intro = still ? 1 - lens : 1 - step(0, .16);
            css.setProperty("--intro", String(intro));
            css.setProperty("--intro-visible", intro ? "visible" : "hidden");
            css.setProperty('--paint', String(1 - lens));
            css.setProperty('--lens', String(lens));
            css.setProperty('--glass', String(glass));
            css.setProperty('--enter', (-110 * (1 - glass)) + 'vw');
            css.setProperty('--macro', String(still ? 1 : 1 + .19 * (1 - glass)));
            css.setProperty('--details', String(details));
            img.style.transform = still ? 'none' : 'translate(' + dx * zoom + 'px,' + dy * zoom + 'px) scale(' + Math.pow(scene.clientWidth < 760 ? 4 : 10, zoom) + ')';
        }
        function measure() {
            const art = img.parentElement, size = Math.min(img.offsetWidth, img.offsetHeight);
            // Centre the zoom on the stage aperture in the painted square.
            const x = img.offsetWidth / 2 - .09 * size, y = img.offsetHeight - .715 * size;
            img.style.transformOrigin = x + 'px ' + y + 'px';
            dx = scene.clientWidth / 2 - art.offsetLeft - art.parentElement.offsetLeft - img.offsetLeft - x;
            dy = scene.clientHeight * .45 - art.offsetTop - art.parentElement.offsetTop - img.offsetTop - y;
            run = distance();
            draw();
        }
        const update = () => { if (!frame)
            frame = requestAnimationFrame(draw); };
        const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : null;
        observer?.observe(scene);
        observer?.observe(img);
        host.addEventListener('scroll', update, { passive: true });
        window.addEventListener('resize', measure);
        measure();
        return () => { observer?.disconnect(); cancelAnimationFrame(frame); host.removeEventListener('scroll', update); window.removeEventListener('resize', measure); };
    }, [still]);
    return (0, jsx_runtime_1.jsx)("div", { className: "journey", children: (0, jsx_runtime_1.jsxs)("section", { ref: field, className: "field", "aria-labelledby": "field-heading", children: [(0, jsx_runtime_1.jsx)("img", { className: "meadow", draggable: false, alt: "", decoding: "async", src: (0, media_1.asset)("field/" + (matchMedia("(max-width: 760px)").matches ? "small" : "") + "meadow.webp") }), (0, jsx_runtime_1.jsxs)("h1", { id: "field-heading", lang: hi ? 'hi' : 'en', children: [hi ? 'एक बूँद में' : 'See the world', " ", (0, jsx_runtime_1.jsx)("em", { children: hi ? 'दुनिया देखें।' : 'in a single drop.' })] }), (0, jsx_runtime_1.jsxs)("div", { className: "field-stage", children: [(0, jsx_runtime_1.jsxs)("div", { className: "field-start", children: [(0, jsx_runtime_1.jsx)("p", { children: hi ? 'अपनी गति से असली स्लाइडों का अध्ययन करें।' : 'Explore real slides, one cell at a time.' }), (0, jsx_runtime_1.jsxs)("button", { className: "field-open", onClick: library, children: [hi ? 'संग्रह खोलें' : 'Open library', (0, jsx_runtime_1.jsx)("svg", { "aria-hidden": "true", width: "20", height: "20", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.9", strokeLinecap: "round", strokeLinejoin: "round", children: (0, jsx_runtime_1.jsx)("path", { d: "M3 12h17m-7-7 7 7-7 7" }) })] })] }), (0, jsx_runtime_1.jsx)("div", { className: "field-art", children: (0, jsx_runtime_1.jsx)("img", { ref: painting, draggable: false, className: "scope-painting", decoding: "async", src: (0, media_1.asset)("field/" + (matchMedia("(max-width: 760px)").matches ? "small" : "") + "microscope.webp"), alt: "OpenFlexure microscope in a wildflower meadow" }) }), (0, jsx_runtime_1.jsxs)("div", { className: "field-detail", children: [(0, jsx_runtime_1.jsx)("span", { children: "OpenFlexure" }), (0, jsx_runtime_1.jsxs)("button", { onClick: skip, children: [hi ? 'लेंस देखें' : 'Explore optics', " \u2193"] })] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "optics", children: [(0, jsx_runtime_1.jsxs)("div", { className: "lens-copy", children: [(0, jsx_runtime_1.jsxs)("strong", { children: ["40\u00D7 ", (0, jsx_runtime_1.jsx)("em", { children: hi ? 'ऑब्जेक्टिव' : 'objective' })] }), (0, jsx_runtime_1.jsx)("p", { children: hi ? 'लेंस स्लाइड के नीचे है। कैमरे का सेंसर आवर्धित छवि को स्क्रीन पर दिखाता है।' : 'The objective sits below the slide. The camera sensor captures the magnified image for your screen.' })] }), (0, jsx_runtime_1.jsx)("div", { className: "stage-window", children: (0, jsx_runtime_1.jsxs)("div", { className: "macro", children: [(0, jsx_runtime_1.jsx)("img", { className: "stage-photo", decoding: "async", src: (0, media_1.asset)("field/" + (matchMedia("(max-width: 760px)").matches ? "small" : "") + "objective.webp"), alt: "OpenFlexure stage with its upward-facing objective and two magenta slide clips" }), (0, jsx_runtime_1.jsx)("div", { className: "carriage", children: (0, jsx_runtime_1.jsxs)("svg", { viewBox: "0 0 1448 1086", "aria-hidden": "true", children: [(0, jsx_runtime_1.jsx)("defs", { children: (0, jsx_runtime_1.jsxs)("linearGradient", { id: "pane", x2: "1", y2: ".3", children: [(0, jsx_runtime_1.jsx)("stop", { stopColor: "#e6f1ec", stopOpacity: ".18" }), (0, jsx_runtime_1.jsx)("stop", { offset: ".53", stopColor: "#d6f0eb", stopOpacity: ".08" }), (0, jsx_runtime_1.jsx)("stop", { offset: "1", stopColor: "#efffff", stopOpacity: ".2" })] }) }), (0, jsx_runtime_1.jsx)("path", { d: "M218 455L1175 429 1200 744 198 769Z", fill: "url(#pane)", stroke: "#fff8e5", strokeOpacity: ".78", strokeWidth: "3" }), (0, jsx_runtime_1.jsx)("path", { d: "M198 772L1202 746 1177 429", stroke: "#392b21", strokeOpacity: ".35", strokeWidth: "3", fill: "none" }), (0, jsx_runtime_1.jsx)("path", { d: "M527 449l-131 314 36-1 134-314zm480-14-136 312 80-2 135-312z", fill: "#fff", opacity: ".105" }), (0, jsx_runtime_1.jsx)("path", { d: "M232 457l425-12m299 301 219-5", stroke: "white", strokeWidth: "4", strokeLinecap: "round", opacity: ".68" })] }) }), (0, jsx_runtime_1.jsx)("img", { className: "stage-photo clips", decoding: "async", src: (0, media_1.asset)("field/" + (matchMedia("(max-width: 760px)").matches ? "small" : "") + "objective.webp"), alt: "" })] }) }), (0, jsx_runtime_1.jsxs)("div", { className: "stage-note", children: [(0, jsx_runtime_1.jsx)("em", { children: hi ? 'मोटर चालित स्टेज' : 'Motorised stage' }), (0, jsx_runtime_1.jsx)("p", { children: hi ? 'दो मोटर स्लाइड को दाएँ-बाएँ और आगे-पीछे ले जाती हैं।' : 'Two motors move the slide along the X and Y axes so you can explore neighbouring cells.' })] })] })] }) });
}
}
files["components/Headline"]=(exports,require)=>{"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Headline = Headline;
const jsx_runtime_1 = require("react/jsx-runtime");
const art = {
    'Slide library': 2, 'Slide viewer': 2, 'Study tools': 1, 'Live control': 3, 'Microscope access': 3,
    'Slide scan': 2, 'Lab report': 0, 'Ask AI': 1, 'QR share': 3, 'Stain lab': 1, 'Zoom lab': 3,
    'Gallery': 2, 'View': 3, 'Control': 3, 'Measure': 2, 'ZapSketch': 1, 'About': 1
};
function Headline({ title }) {
    const words = title.split(' '), last = words.pop();
    return (0, jsx_runtime_1.jsxs)("h1", { className: "field-heading", children: [(0, jsx_runtime_1.jsxs)("span", { children: [words.join(' '), " ", (0, jsx_runtime_1.jsx)("em", { children: last })] }), (0, jsx_runtime_1.jsx)("i", { className: 'flora art-' + (art[title] ?? 0), "aria-hidden": "true" })] });
}
}
files["components/Mascot"]=(exports,require)=>{"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.useMascot = useMascot;
exports.Mascot = Mascot;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const media_1 = require("../lib/media");
const motion_1 = require("../lib/motion");
const settings_1 = require("../stores/settings");
function useMascot() {
    const [reaction, set] = (0, react_1.useState)();
    const timer = (0, react_1.useRef)();
    (0, react_1.useEffect)(() => () => clearTimeout(timer.current), []);
    return { reaction, react(face) {
            clearTimeout(timer.current);
            set(face);
            timer.current = window.setTimeout(() => set(undefined), 1200);
        } };
}
function Mascot({ name, expression = 'idle', size = '100%', hint, rest = true }) {
    const ref = (0, react_1.useRef)(null);
    const [sleep, nap] = (0, react_1.useState)(false), [blink, shut] = (0, react_1.useState)(false);
    const mode = (0, settings_1.useSettings)(s => s.mode), quiet = (0, motion_1.useStill)() || mode !== 'full';
    (0, react_1.useEffect)(() => {
        if (quiet || !rest) {
            nap(false);
            shut(false);
            return;
        }
        let timer = 0, open = 0, frame = 0, last = -2000;
        function wake() {
            if (performance.now() - last < 500)
                return;
            last = performance.now();
            clearTimeout(timer);
            nap(false);
            timer = window.setTimeout(() => nap(true), 30000);
        }
        function look(e) {
            wake();
            if (e.pointerType === 'touch' || frame || !ref.current)
                return;
            frame = requestAnimationFrame(() => {
                frame = 0;
                const node = ref.current;
                if (!node)
                    return;
                const rect = node.getBoundingClientRect();
                const tilt = Math.max(-6, Math.min(6, (e.clientX - rect.left - rect.width / 2) / 60));
                node.style.transform = 'rotate(' + tilt + 'deg)';
            });
        }
        wake();
        const blinking = window.setInterval(() => { shut(true); open = window.setTimeout(() => shut(false), 145); }, 4300);
        window.addEventListener('pointermove', look);
        window.addEventListener('pointerdown', wake);
        window.addEventListener('keydown', wake);
        return () => {
            window.removeEventListener('pointermove', look);
            window.removeEventListener('pointerdown', wake);
            window.removeEventListener('keydown', wake);
            clearTimeout(timer);
            clearInterval(blinking);
            clearTimeout(open);
            cancelAnimationFrame(frame);
            if (ref.current)
                ref.current.style.transform = '';
        };
    }, [quiet, rest]);
    if (mode === 'off')
        return null;
    const face = expression !== 'idle' ? expression : sleep ? 'sleepy' : blink ? 'blink' : 'idle';
    const src = (f) => (0, media_1.asset)('characters/' + name + '/' + (name === 'tardi' || (name === 'scopey' && ['sleepy', 'happy'].includes(f)) ? f : 'idle') + '.webp');
    return (0, jsx_runtime_1.jsxs)("span", { className: 'mascot ' + (quiet ? 'quiet' : face), style: { width: size }, children: [(0, jsx_runtime_1.jsx)("span", { ref: ref, children: (0, jsx_runtime_1.jsx)("img", { draggable: false, src: src(face), onError: e => { if (face !== 'idle')
                        e.currentTarget.src = src('idle'); }, alt: name + ' · ' + face }) }), hint && (0, jsx_runtime_1.jsx)("span", { className: "bubble", children: hint })] });
}
}
files["components/Report"]=(exports,require)=>{"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Report = Report;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const scope_1 = require("../lib/scope");
// Keep the original editor in the document so Ask AI, Measure and PDF export
// all address the same fields. Only Create provides a visible slot for it.
function Report() {
    const [ready, setReady] = (0, react_1.useState)(false);
    (0, react_1.useLayoutEffect)(() => {
        const host = document.getElementById('ts-root');
        if (!host)
            return;
        function mount() {
            let editor = document.getElementById('report-tab-content');
            const link = (0, scope_1.enabled)('report');
            if (!editor && link) {
                link.click();
                editor = document.getElementById('report-tab-content');
            }
            if (!editor)
                return false;
            editor.slot = 'ai-report';
            if (editor.parentElement !== host)
                host.append(editor);
            editor.style.display = 'block';
            setReady(true);
            return true;
        }
        if (mount())
            return;
        const rail = document.getElementById('switcher-left');
        if (!rail)
            return;
        const observer = new MutationObserver(() => { if (mount())
            observer.disconnect(); });
        observer.observe(rail, { childList: true, subtree: true });
        return () => observer.disconnect();
    }, []);
    return (0, jsx_runtime_1.jsxs)("div", { className: "report-page", children: [(0, jsx_runtime_1.jsx)("slot", { name: "ai-report" }), !ready && (0, jsx_runtime_1.jsxs)("section", { className: "panel", children: [(0, jsx_runtime_1.jsx)("h2", { children: "Lab report" }), (0, jsx_runtime_1.jsx)("p", { role: "status", children: "Open the connected ThinkScope site to use the AI report editor." })] })] });
}
}
files["components/ToolHeader"]=(exports,require)=>{"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.tools = void 0;
exports.decorate = decorate;
exports.toolRail = toolRail;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const scope_1 = require("../lib/scope");
const client_1 = require("react-dom/client");
const Headline_1 = require("./Headline");
exports.tools = {
    view: ['VIEW', 'night'],
    control: ['CONTROL', 'night'],
    'ask-ai': ['ASK AI', 'pink'],
    'ask-ai-qr': ['QR SHARE', 'yellow'],
    report: ['REPORT', 'orange'],
    'zap-sketch': ['ZAPSKETCH', 'mint'],
    measure: ['MEASURE', 'yellow'],
    stain: ['STAIN LAB', 'pink'],
    osd: ['ZOOM LAB', 'night'],
    'slide-scan': ['SLIDE SCAN', 'orange'],
    gallery: ['GALLERY', 'yellow'],
    settings: ['SETTINGS', 'mint'],
    logging: ['LOGGING', 'mint'],
    about: ['ABOUT', 'yellow'],
    power: ['POWER', 'orange']
};
const mounted = new Map();
function polishAsk(panel) {
    const prompts = ['Identify this part', 'Explain the stain', 'Compare neighbours', 'Write a lab note', 'Dicot root report', 'Full analysis'];
    panel.querySelectorAll('.pai-chips .pai-chip').forEach((chip, i) => {
        if (!prompts[i])
            return;
        chip.title = chip.textContent || '';
        chip.textContent = prompts[i];
    });
    const first = panel.querySelector('.pai-chat .pai-msg:first-child .pai-text');
    if (first?.textContent?.startsWith('Point the microscope'))
        first.textContent = 'What stands out in this slide? Ask about a structure, its colour or the cells around it. Check AI answers with your teacher.';
    const box = panel.querySelector('.pai-input');
    if (box)
        box.placeholder = 'Ask about the specimen…';
    const send = panel.querySelector('.pai-input + .pai-btn');
    if (send)
        send.textContent = 'Ask AI ↗';
    const chat = panel.querySelector('.pai-chat');
    chat?.setAttribute('role', 'log');
    chat?.setAttribute('aria-label', 'Slide conversation');
    const config = panel.querySelector('details');
    config?.querySelectorAll('input').forEach(el => {
        el.setAttribute('aria-label', el.title);
        el.placeholder = el.title;
        if (el.title === 'Token')
            el.type = 'password';
    });
}
function decorate() {
    for (const [node, root] of mounted)
        if (!node.isConnected) {
            root.unmount();
            mounted.delete(node);
        }
    const pages = { ...exports.tools };
    const container = document.getElementById('container-left');
    for (const panel of container?.querySelectorAll?.('.ofm-tab[id$="-tab-content"]') || []) {
        const id = panel.id.replace(/-tab-content$/, '');
        if (!pages[id])
            pages[id] = [panel.querySelector('.pai-banner-title')?.textContent?.trim() || id.replaceAll('-', ' '), 'mint'];
    }
    for (const [id, tool] of Object.entries(pages)) {
        const panel = document.getElementById(id + '-tab-content');
        const head = panel?.querySelector('.pai-banner,.pai-head');
        if (!panel || !head || head.querySelector('.ts-mast'))
            continue;
        panel.dataset.place = tool[1];
        const body = panel.querySelector('.pai-body') || panel;
        body.dataset.edge = '';
        if (id === 'ask-ai')
            polishAsk(panel);
        const mast = document.createElement('div');
        mast.className = 'ts-mast';
        head.prepend(mast);
        const root = (0, client_1.createRoot)(mast);
        mounted.set(mast, root);
        const label = { report: 'Lab report', 'ask-ai': 'Ask AI', 'ask-ai-qr': 'QR share', 'zap-sketch': 'ZapSketch' }[id] || tool[0][0] + tool[0].slice(1).toLowerCase();
        root.render((0, jsx_runtime_1.jsx)(Headline_1.Headline, { title: label }));
    }
}
const primary = ['view', 'control', 'ask-ai', 'gallery'];
const sections = [
    { name: 'Microscope', keys: ['view', 'control', 'slide-scan', 'gallery'] },
    { name: 'Explore', keys: ['ask-ai', 'measure', 'stain', 'osd'] },
    { name: 'Share & draw', keys: ['ask-ai-qr', 'zap-sketch'] },
    { name: 'Device', keys: ['settings', 'logging', 'about', 'power'] }
];
const names = {
    view: 'View', control: 'Control', 'ask-ai': 'Ask AI', gallery: 'Gallery',
    'slide-scan': 'Slide scan', measure: 'Measure', stain: 'Stain Lab', osd: 'Zoom Lab',
    'ask-ai-qr': 'QR Share', 'zap-sketch': 'ZapSketch', settings: 'Settings',
    logging: 'Logging', about: 'About', power: 'Power'
};
function ToolDock({ rail, create }) {
    const [expanded, show] = (0, react_1.useState)(false);
    const [active, select] = (0, react_1.useState)('');
    const [keys, update] = (0, react_1.useState)([]);
    const toggle = (0, react_1.useRef)(null), group = (0, react_1.useRef)(null);
    (0, react_1.useEffect)(() => {
        let previous = '';
        function sync() {
            const tabs = Array.from(rail.querySelectorAll(':scope > a[id$="-tab-icon"]'));
            const available = tabs.map(tab => tab.id.slice(0, -9)).filter(id => id !== 'report');
            update(available);
            const current = tabs.find(t => t.getAttribute('aria-current') === 'page') || tabs.find(t => t.classList.contains('tabicon-active'));
            if (!current)
                return;
            const key = current.id.slice(0, -9);
            if (key === previous)
                return;
            previous = key;
            // The original AI and measurement tools can publish a report without a click.
            // Other initial selections are set by Vue and must not replace the requested URL.
            if (key === 'report') {
                show(false);
                create();
                return;
            }
            select(key);
            document.getElementById('container-left')?.scrollTo(0, 0);
        }
        const observer = new MutationObserver(sync);
        observer.observe(rail, { childList: true, subtree: true, attributes: true, attributeFilter: ['aria-current', 'class', 'aria-disabled', 'hidden'] });
        sync();
        return () => observer.disconnect();
    }, [rail]);
    (0, react_1.useEffect)(() => {
        if (!expanded)
            return;
        const outside = (e) => { if (!e.composedPath().includes(group.current))
            show(false); };
        const escape = (e) => {
            if (e.key === 'Escape') {
                e.preventDefault();
                e.stopPropagation();
                show(false);
                toggle.current?.focus();
            }
        };
        document.addEventListener('pointerdown', outside, true);
        document.addEventListener('focusin', outside, true);
        document.addEventListener('keydown', escape, true);
        return () => {
            document.removeEventListener('pointerdown', outside, true);
            document.removeEventListener('focusin', outside, true);
            document.removeEventListener('keydown', escape, true);
        };
    }, [expanded]);
    function item(key) {
        if (!keys.includes(key))
            return null;
        const label = names[key] || document.getElementById(key + '-tab-icon')?.getAttribute('aria-label') || key.replaceAll('-', ' ');
        return (0, jsx_runtime_1.jsx)("button", { type: "button", disabled: !(0, scope_1.enabled)(key), "aria-current": key === active ? 'page' : undefined, onClick: () => {
                const link = (0, scope_1.enabled)(key);
                if (!link)
                    return;
                if (expanded)
                    toggle.current?.focus({ preventScroll: true });
                show(false);
                link.click();
            }, children: label }, key);
    }
    const extra = keys.filter(key => !sections.some(g => g.keys.includes(key)));
    return (0, jsx_runtime_1.jsxs)("nav", { "aria-label": "Microscope tools", className: "lab-dock", children: [(0, jsx_runtime_1.jsx)("div", { className: "lab-pins", children: primary.map(item) }), (0, jsx_runtime_1.jsxs)("div", { className: "lab-switch", ref: group, children: [(0, jsx_runtime_1.jsxs)("button", { type: "button", id: "ts-tools-toggle", "aria-label": "Microscope tools", "aria-controls": "ts-tool-list", "aria-expanded": expanded, onClick: () => show(!expanded), children: [(0, jsx_runtime_1.jsx)("svg", { width: "17", height: "17", viewBox: "0 0 20 20", fill: "currentColor", "aria-hidden": "true", children: [3, 10, 17].map(x => [3, 10, 17].map(y => (0, jsx_runtime_1.jsx)("circle", { cx: x, cy: y, r: "2" }, x + '-' + y))) }), "Tools ", (0, jsx_runtime_1.jsx)("span", { "aria-hidden": "true", children: "\u2304" })] }), (0, jsx_runtime_1.jsx)("div", { id: "ts-tool-list", hidden: !expanded, children: sections.map((g, i) => {
                            const members = (i === 3 ? [...g.keys, ...extra] : g.keys).filter(key => keys.includes(key));
                            if (!members.length)
                                return null;
                            return (0, jsx_runtime_1.jsxs)("section", { children: [(0, jsx_runtime_1.jsx)("h3", { children: g.name }), members.map(item)] }, g.name);
                        }) })] }), (0, jsx_runtime_1.jsx)("div", { className: "lab-settings", children: item('settings') })] });
}
let dispose;
function toolRail(rail, create) {
    const shell = rail.parentElement;
    if (!shell || shell.id !== 'switcher-left-container')
        return;
    dispose?.();
    const home = document.getElementById('ts-home');
    if (home)
        shell.prepend(home);
    const dock = document.createElement('div');
    dock.id = 'ts-dock';
    shell.append(dock);
    const root = (0, client_1.createRoot)(dock);
    root.render((0, jsx_runtime_1.jsx)(ToolDock, { rail: rail, create: create }));
    dispose = () => { root.unmount(); dock.remove(); };
}
}
files["features/Library"]=(exports,require)=>{"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Thumb = Thumb;
exports.Metadata = Metadata;
exports.Library = Library;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const db_1 = require("../lib/db");
const scope_1 = require("../lib/scope");
const tiles_1 = require("../lib/tiles");
const Mascot_1 = require("../components/Mascot");
const EdgeTicker_1 = require("../components/EdgeTicker");
function Thumb({ slide }) {
    const [url, change] = (0, react_1.useState)('');
    (0, react_1.useEffect)(() => { const u = URL.createObjectURL(slide.thumb); change(u); return () => URL.revokeObjectURL(u); }, [slide.thumb]);
    return url ? (0, jsx_runtime_1.jsx)("img", { alt: slide.name, src: url }) : null;
}
const fields = { grade: 'Class', subject: 'Subject', stain: 'Stain', topic: 'Topic' };
const keys = Object.keys(fields);
function Metadata({ value, set }) {
    return (0, jsx_runtime_1.jsxs)("div", { className: "metadata", children: [(0, jsx_runtime_1.jsxs)("label", { children: ["Slide name", (0, jsx_runtime_1.jsx)("input", { required: true, maxLength: 120, value: value.name, onChange: e => set({ ...value, name: e.target.value }) })] }), keys.map(k => (0, jsx_runtime_1.jsxs)("label", { children: [fields[k], (0, jsx_runtime_1.jsx)("input", { maxLength: 70, value: value[k], onChange: e => set({ ...value, [k]: e.target.value }) })] }, k)), (0, jsx_runtime_1.jsxs)("label", { children: ["\u00B5m per original pixel", (0, jsx_runtime_1.jsx)("input", { type: "number", min: "0.000001", step: "any", placeholder: "Uncalibrated", value: value.um ?? '', onChange: e => set({ ...value, um: e.target.value ? Number(e.target.value) : undefined }) })] })] });
}
function Library({ slides, select, add, native, demo }) {
    const [text, search] = (0, react_1.useState)(''), [filters, filter] = (0, react_1.useState)({ ...db_1.defaults, subject: '' }), [remote, list] = (0, react_1.useState)([]);
    const [entry, pick] = (0, react_1.useState)(), [info, edit] = (0, react_1.useState)({ ...db_1.defaults }), [note, say] = (0, react_1.useState)(''), [busy, work] = (0, react_1.useState)(false), [tiles, deep] = (0, react_1.useState)(false);
    const abort = (0, react_1.useRef)(), pip = (0, react_1.useRef)(null);
    const visible = slides.filter(s => keys.every(k => !filters[k] || s[k] === filters[k]) && [s.name, s.notes, ...keys.map(k => s[k])].join(' ').toLowerCase().includes(text.toLowerCase().trim()));
    (0, react_1.useEffect)(() => () => abort.current?.abort(), []);
    function choose(v) {
        pick(v);
        say('');
        edit({ ...db_1.defaults, name: v.name.replace(/\.(jpe?g|png|webp)$/i, '') });
        deep('gallery_info' in v && !!v.gallery_info?.dzi);
    }
    async function read() {
        work(true);
        say('Reading microscope gallery…');
        try {
            const items = await (0, scope_1.gallery)();
            list(items);
            say(items.length ? 'Select a capture or completed scan.' : 'No captures or completed scans found.');
        }
        catch {
            say('Cannot read the microscope. You can still import local photos.');
        }
        finally {
            work(false);
        }
    }
    async function save() {
        if (!entry || busy)
            return;
        const c = new AbortController();
        abort.current = c;
        work(true);
        say('Saving in this browser…');
        try {
            let slide;
            if (entry instanceof File)
                slide = await (0, db_1.addSlide)(info, entry);
            else if (tiles)
                slide = await (0, tiles_1.importScan)(entry, info, say, c.signal);
            else {
                const path = entry.card_type === 'Capture' ? entry.path : entry.path + '/' + entry.gallery_info?.stitched_jpeg;
                const photo = await (0, scope_1.remoteImage)(path, c.signal);
                if (c.signal.aborted)
                    return;
                slide = await (0, db_1.addSlide)(info, photo);
            }
            add(slide);
            pick(undefined);
            list([]);
            search('');
            filter({ ...db_1.defaults, subject: '' });
            say('Saved on this browser.');
        }
        catch (e) {
            say(c.signal.aborted ? 'Import cancelled.' : String(e));
            c.abort();
        }
        finally {
            work(false);
        }
    }
    return (0, jsx_runtime_1.jsxs)("section", { className: "panel lemon cabinet", children: [(0, jsx_runtime_1.jsx)(EdgeTicker_1.EdgeTicker, { words: "class slide stain zoom" }), (0, jsx_runtime_1.jsx)("aside", { className: "peek", ref: pip, children: (0, jsx_runtime_1.jsx)(Mascot_1.Mascot, { name: "pip" }) }), (0, jsx_runtime_1.jsxs)("div", { className: "library-tools", children: [(0, jsx_runtime_1.jsxs)("label", { className: "pill upload", children: ["Import photo ", (0, jsx_runtime_1.jsx)("span", { children: "+" }), (0, jsx_runtime_1.jsx)("input", { type: "file", accept: "image/jpeg,image/png,image/webp", disabled: busy, onChange: e => { const f = e.target.files?.[0]; if (f)
                                    choose(f); e.target.value = ''; } })] }), !demo && (0, jsx_runtime_1.jsx)("button", { disabled: busy, onClick: read, children: "Import from scope" }), !demo && (0, jsx_runtime_1.jsx)("button", { onClick: native, children: "Saved microscope slides \u2197" })] }), (0, jsx_runtime_1.jsx)("div", { role: "status", className: "import-state", children: note }), remote.length > 0 && !entry && (0, jsx_runtime_1.jsx)("div", { className: "remote-list", children: remote.map(r => (0, jsx_runtime_1.jsxs)("button", { onClick: () => choose(r), children: [r.name, " \u00B7 ", r.gallery_info?.dzi ? 'Deep Zoom' : r.card_type, " +"] }, r.path)) }), entry && (0, jsx_runtime_1.jsxs)("form", { className: "paper", onSubmit: e => { e.preventDefault(); void save(); }, children: [(0, jsx_runtime_1.jsx)(Metadata, { value: info, set: edit }), 'gallery_info' in entry && entry.gallery_info?.dzi && entry.gallery_info.stitched_jpeg && (0, jsx_runtime_1.jsxs)("label", { children: [(0, jsx_runtime_1.jsx)("input", { type: "checkbox", checked: tiles, onChange: e => deep(e.target.checked) }), " Include Deep Zoom tiles instead of the stitched JPEG"] }), (0, jsx_runtime_1.jsxs)("div", { className: "library-tools", children: [(0, jsx_runtime_1.jsx)("button", { className: "pill", disabled: busy, children: "Save slide" }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => { abort.current?.abort(); pick(undefined); say(''); }, children: "Cancel" })] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "filters", children: [(0, jsx_runtime_1.jsx)("input", { type: "search", value: text, "aria-label": "Search slides", placeholder: "Search slides or notes", onChange: e => search(e.target.value) }), keys.map(k => (0, jsx_runtime_1.jsxs)("select", { "aria-label": fields[k], value: filters[k], onChange: e => filter({ ...filters, [k]: e.target.value }), children: [(0, jsx_runtime_1.jsxs)("option", { value: "", children: [fields[k], " \u00B7 All"] }), [...new Set(slides.map(s => s[k]).filter(Boolean))].sort().map(v => (0, jsx_runtime_1.jsx)("option", { children: v }, v))] }, k))] }), !visible.length ? (0, jsx_runtime_1.jsxs)("div", { className: "vacant", children: [(0, jsx_runtime_1.jsx)("strong", { children: slides.length ? 'No matches' : 'No slides yet' }), (0, jsx_runtime_1.jsx)("p", { children: slides.length ? 'Change a filter or clear your search.' : 'Choose a real microscope photo or import a completed scan. Saved slides stay on this browser.' })] }) :
                (0, jsx_runtime_1.jsx)("div", { className: "cabinet-row", onScroll: e => { if (pip.current && !pip.current.closest('.still'))
                        pip.current.style.transform = 'translateX(' + Math.min(48, e.currentTarget.scrollLeft * .12) + 'px)'; }, children: visible.map(s => (0, jsx_runtime_1.jsxs)("button", { className: "slide", onClick: () => select(s), children: [(0, jsx_runtime_1.jsx)("span", { className: "photo", children: (0, jsx_runtime_1.jsx)(Thumb, { slide: s }) }), (0, jsx_runtime_1.jsx)("span", { className: "peel", children: "\u2197" }), (0, jsx_runtime_1.jsxs)("span", { className: "caption", children: [(0, jsx_runtime_1.jsxs)("small", { className: "mono", children: ["( ", s.subject || 'Slide', " ) ", s.dzi ? '+ ( DZI )' : ''] }), (0, jsx_runtime_1.jsx)("strong", { children: s.name }), (0, jsx_runtime_1.jsx)("small", { children: [s.grade, s.topic, s.stain].filter(Boolean).join(' · ') })] })] }, s.id)) })] });
}
}
files["features/Live"]=(exports,require)=>{"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Gate = Gate;
exports.Live = Live;
const jsx_runtime_1 = require("react/jsx-runtime");
const media_1 = require("../lib/media");
const react_1 = require("react");
const scope_1 = require("../lib/scope");
const mockScope_1 = require("../lib/mockScope");
const pin_1 = require("../lib/pin");
const jog_1 = require("../lib/jog");
const db_1 = require("../lib/db");
const EdgeTicker_1 = require("../components/EdgeTicker");
const Mascot_1 = require("../components/Mascot");
const motion_1 = require("../lib/motion");
function OfflineTools({ checking, library }) {
    return (0, jsx_runtime_1.jsxs)("section", { className: "panel night live resting-scope", children: [(0, jsx_runtime_1.jsxs)("div", { className: "feed", children: [(0, jsx_runtime_1.jsx)("span", { className: "live-tag", children: checking ? 'Checking…' : 'Offline' }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("img", { className: "resting-art", src: (0, media_1.asset)(matchMedia('(max-width: 760px)').matches ? 'field/smallmicroscope.webp' : 'field/microscope.webp'), alt: "" }), (0, jsx_runtime_1.jsx)("h2", { children: checking ? 'Checking microscope…' : 'Scope is napping.' }), (0, jsx_runtime_1.jsx)("p", { children: "Turn on the microscope and connect it to this network. ThinkScope checks automatically." }), (0, jsx_runtime_1.jsx)("button", { className: "pill", onClick: library, children: "Open saved slides \u2197" }), (0, jsx_runtime_1.jsxs)("details", { className: "resting-tools", children: [(0, jsx_runtime_1.jsx)("summary", { children: "More teacher tools" }), (0, jsx_runtime_1.jsx)("p", { children: "View \u00B7 Control \u00B7 Ask AI \u00B7 QR Share \u00B7 ZapSketch \u00B7 Measure \u00B7 Stain Lab \u00B7 Zoom Lab \u00B7 Gallery \u00B7 Device settings" }), (0, jsx_runtime_1.jsx)("p", { children: "To measure a saved slide now, open it in Library and select Measure." })] })] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "console", children: [(0, jsx_runtime_1.jsx)("h3", { children: "Teacher tools" }), (0, jsx_runtime_1.jsxs)("fieldset", { disabled: true, "aria-label": "Live controls unavailable", children: [(0, jsx_runtime_1.jsxs)("div", { className: "axes", children: [(0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("button", { className: "puck", "aria-label": "Stage", children: (0, jsx_runtime_1.jsx)("span", {}) }), (0, jsx_runtime_1.jsx)("small", { children: "Stage" })] }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("button", { className: "focus", "aria-label": "Focus", children: (0, jsx_runtime_1.jsx)("span", { children: (0, jsx_runtime_1.jsxs)("svg", { viewBox: "0 0 50 50", width: "46", "aria-hidden": "true", children: [(0, jsx_runtime_1.jsx)("circle", { cx: "25", cy: "25", r: "16", fill: "none", stroke: "#ff8a1f", strokeWidth: "11", strokeDasharray: "6 4" }), (0, jsx_runtime_1.jsx)("circle", { cx: "25", cy: "25", r: "14", fill: "#ff8a1f" })] }) }) }), (0, jsx_runtime_1.jsx)("small", { children: "Focus" })] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "buttons", children: [(0, jsx_runtime_1.jsx)("button", { children: "Autofocus" }), (0, jsx_runtime_1.jsx)("button", { className: "shutter", "aria-label": "Capture" })] }), (0, jsx_runtime_1.jsx)("button", { className: "scan-link", children: "Slide scan \u2197" })] }), (0, jsx_runtime_1.jsx)("p", { children: "Live controls unlock with a connected microscope and teacher PIN." })] })] });
}
function Gate({ demo, ready, fallback, onPass, back }) {
    const mounted = (0, react_1.useRef)(true);
    (0, react_1.useEffect)(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
    const [note, say] = (0, react_1.useState)(''), [busy, work] = (0, react_1.useState)(false);
    if (!demo && !ready)
        return (0, jsx_runtime_1.jsx)(OfflineTools, { checking: ready === undefined, library: back });
    if (!demo && fallback)
        return (0, jsx_runtime_1.jsxs)("section", { className: "panel night preview", children: [(0, jsx_runtime_1.jsx)("h2", { children: "Scope connected" }), (0, jsx_runtime_1.jsx)("p", { children: "The microscope is responding again. Reopen the live workspace to unlock its controls." }), (0, jsx_runtime_1.jsx)("button", { className: "pill", onClick: () => location.reload(), children: "Open live workspace \u2197" }), (0, jsx_runtime_1.jsx)("button", { onClick: back, children: "Open library \u2197" })] });
    return (0, jsx_runtime_1.jsxs)("section", { className: "panel night preview", children: [(0, jsx_runtime_1.jsx)(EdgeTicker_1.EdgeTicker, { words: "teacher stage focus capture" }), (0, jsx_runtime_1.jsx)("aside", { children: (0, jsx_runtime_1.jsx)(Mascot_1.Mascot, { name: "scopey", expression: "idle" }) }), (0, jsx_runtime_1.jsx)("h2", { children: demo ? 'Demo controls' : 'Teacher access' }), demo ? (0, jsx_runtime_1.jsxs)(jsx_runtime_1.Fragment, { children: [(0, jsx_runtime_1.jsx)("p", { children: "Stage changes are simulated. The most recent local image is used if available." }), (0, jsx_runtime_1.jsx)("button", { className: "pill", onClick: onPass, children: "Start simulation" })] }) :
                (0, jsx_runtime_1.jsxs)("form", { className: "unlock", onSubmit: async (e) => {
                        e.preventDefault();
                        if (busy)
                            return;
                        const field = e.currentTarget.elements.namedItem('code');
                        const code = field.value;
                        field.value = '';
                        work(true);
                        try {
                            if (!await (0, pin_1.verifyPin)(code)) {
                                say('Incorrect PIN. Try again.');
                                return;
                            }
                            await scope_1.scope.position();
                            if (mounted.current)
                                onPass();
                        }
                        catch (e) {
                            say(String(e));
                        }
                        finally {
                            work(false);
                        }
                    }, children: [(0, jsx_runtime_1.jsx)("input", { name: "code", "aria-label": "Teacher PIN", autoComplete: "off", type: "password", inputMode: "numeric", pattern: "[0-9]{6,12}", required: true, placeholder: "Teacher PIN" }), (0, jsx_runtime_1.jsx)("button", { className: "pill", disabled: busy, children: busy ? 'Checking…' : 'Unlock controls' })] }), (0, jsx_runtime_1.jsx)("span", { role: "status", children: note }), (0, jsx_runtime_1.jsx)("button", { onClick: back, children: "Open library \u2197" })] });
}
function Coord({ axis, n }) {
    return (0, jsx_runtime_1.jsxs)("span", { children: [axis, " ", (0, jsx_runtime_1.jsx)("b", { children: n }, n)] });
}
function Live({ demo, photo, add, lock, scan }) {
    const [p, position] = (0, react_1.useState)(), [device, connect] = (0, react_1.useState)(), [note, say] = (0, react_1.useState)('Checking stage…');
    const [busy, work] = (0, react_1.useState)(''), [retain, save] = (0, react_1.useState)(true), [flash, shutter] = (0, react_1.useState)(false);
    const [offset, move] = (0, react_1.useState)({ x: 0, y: 0, z: 0 }), [drag, hold] = (0, react_1.useState)(false), [retry, reload] = (0, react_1.useState)(0);
    const jog = (0, react_1.useRef)(), alive = (0, react_1.useRef)(true), locked = (0, react_1.useRef)(false), action = (0, react_1.useRef)(false);
    const source = (0, react_1.useRef)(photo), still = (0, motion_1.useStill)(), reaction = (0, Mascot_1.useMascot)();
    const onLock = (0, react_1.useRef)(lock);
    onLock.current = lock;
    const end = () => { jog.current?.stop(); hold(false); move((0, jog_1.zero)()); };
    const finish = (reason) => { if (locked.current || !alive.current)
        return; locked.current = true; end(); onLock.current(reason); };
    (0, react_1.useEffect)(() => {
        let active = true, checking = false, id = 0, last = performance.now(), scanCheck = performance.now();
        alive.current = true;
        let mock;
        async function setup() {
            let blob;
            if (demo && source.current)
                blob = (await (0, db_1.database)().content(source.current))?.image;
            if (!active)
                return;
            const d = demo ? (mock = new mockScope_1.MockScope(blob)) : scope_1.scope;
            if (!demo && await scope_1.scanner.active()) {
                if (active)
                    scan();
                return;
            }
            const start = await d.position();
            if (!active)
                return;
            jog.current = new jog_1.Jog(d, position, text => { if (active) {
                if (text.startsWith('Stop could') || text.startsWith('TypeError') || text.startsWith('AbortError'))
                    finish(text);
                else {
                    end();
                    say(text);
                }
            } });
            position(start);
            connect(d);
            say(demo ? 'Simulation · no hardware commands' : 'Up to 200 steps · Hold Shift for fine movement');
            id = window.setInterval(async () => {
                if (performance.now() - last > 300000) {
                    finish('Teacher session expired.');
                    return;
                }
                if (checking || jog.current?.busy || action.current)
                    return;
                checking = true;
                try {
                    if (!demo && performance.now() - scanCheck > 5000) {
                        scanCheck = performance.now();
                        if (await scope_1.scanner.active()) {
                            if (active) {
                                end();
                                scan();
                            }
                            return;
                        }
                    }
                    const next = await d.position();
                    if (active)
                        position(next);
                }
                catch {
                    if (active)
                        finish('Scope disconnected. Controls locked.');
                }
                finally {
                    checking = false;
                }
            }, 900);
        }
        const release = () => end();
        const hidden = () => { if (document.hidden)
            finish('Controls locked while the page was hidden.'); };
        const input = () => { last = performance.now(); };
        window.addEventListener('blur', release);
        window.addEventListener('pagehide', release);
        window.addEventListener('pointerdown', input);
        window.addEventListener('keydown', input);
        document.addEventListener('visibilitychange', hidden);
        void setup().catch(e => { if (active)
            finish(String(e)); });
        return () => {
            active = false;
            alive.current = false;
            clearInterval(id);
            jog.current?.stop();
            mock?.dispose();
            window.removeEventListener('blur', release);
            window.removeEventListener('pagehide', release);
            window.removeEventListener('pointerdown', input);
            window.removeEventListener('keydown', input);
            document.removeEventListener('visibilitychange', hidden);
        };
    }, [demo]);
    function point(e, focus, first) {
        if (!jog.current || action.current || locked.current || !e.isPrimary)
            return;
        const el = e.currentTarget;
        if (!first && !el.hasPointerCapture(e.pointerId))
            return;
        const rect = el.getBoundingClientRect();
        const x = focus ? 0 : (e.clientX - rect.left - rect.width / 2) / (rect.width * .36);
        const y = (e.clientY - rect.top - rect.height / 2) / (rect.height * .36);
        const d = (0, jog_1.displacement)(x, -y, focus, e.shiftKey);
        if (first) {
            if (!jog.current.start(d))
                return;
            el.setPointerCapture(e.pointerId);
            hold(true);
        }
        else
            jog.current.change(d);
        move(d);
    }
    function handlers(focus) {
        return { onPointerDown: (e) => { if (e.button === 0)
                point(e, focus, true); },
            onPointerMove: (e) => point(e, focus, false), onPointerUp: end, onPointerCancel: end, onLostPointerCapture: end,
            onKeyDown: (e) => {
                if (e.repeat || action.current || locked.current)
                    return;
                const dx = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0, dy = e.key === 'ArrowUp' ? 1 : e.key === 'ArrowDown' ? -1 : 0;
                if (focus ? !dy : !dx && !dy)
                    return;
                e.preventDefault();
                const delta = (0, jog_1.displacement)(dx, dy, focus, e.shiftKey);
                if (jog.current?.start(delta)) {
                    move(delta);
                    hold(true);
                }
            }, onKeyUp: end, onBlur: end };
    }
    async function run(key) {
        if (!device || action.current || jog.current?.busy || locked.current)
            return;
        action.current = true;
        work(key);
        say(key + ' in progress…');
        try {
            await device.position();
            if (!alive.current || locked.current)
                return;
            if (key === 'Capture') {
                if (!still) {
                    shutter(true);
                    setTimeout(() => shutter(false), 170);
                }
                const image = await device.capture(retain);
                if (!retain) {
                    const a = document.createElement('a');
                    a.href = URL.createObjectURL(image);
                    a.download = 'OpenFlexure-' + Date.now() + '.' + (image.type.split('/')[1] || 'jpg');
                    a.click();
                    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
                    say('Download requested.');
                }
                else if (demo)
                    say('Simulated capture. Library unchanged.');
                else {
                    try {
                        const slide = await (0, db_1.addSlide)({ ...db_1.defaults, name: 'Capture ' + new Date().toLocaleString() }, image);
                        add(slide);
                        say('Saved to microscope gallery and local library.');
                        reaction.react('happy');
                    }
                    catch {
                        say('Saved on the microscope. Local storage failed. Import from scope later.');
                    }
                }
            }
            else {
                await device.autofocus();
                say('Autofocus complete.');
            }
            if (alive.current)
                position(await device.position());
        }
        catch (e) {
            if (!demo && /timed out|abort|fetch/i.test(String(e)))
                finish('Connection uncertain. Check the microscope before unlocking.');
            else
                say(String(e));
        }
        finally {
            action.current = false;
            work('');
        }
    }
    const disabled = !device || !!busy || drag;
    return (0, jsx_runtime_1.jsxs)("section", { className: "panel night live", children: [(0, jsx_runtime_1.jsx)(EdgeTicker_1.EdgeTicker, { words: "stage focus capture" }), (0, jsx_runtime_1.jsxs)("div", { className: "feed", children: [device?.stream ? (0, jsx_runtime_1.jsx)("img", { src: device.stream, alt: demo ? 'Imported photo for simulation' : 'Microscope stream', onError: () => say('No camera stream. Retry or check the camera.') }, retry) : (0, jsx_runtime_1.jsx)("span", { children: demo ? 'Import a microscope photo to preview here.' : 'Connecting…' }), (0, jsx_runtime_1.jsxs)("span", { className: "live-tag mono", children: [demo ? '( Demo )' : '( Live )', " + ( Camera )"] }), flash && (0, jsx_runtime_1.jsx)("div", { className: "flash" }), (0, jsx_runtime_1.jsx)("button", { className: "retry", onClick: () => reload(retry + 1), children: "Retry feed" })] }), (0, jsx_runtime_1.jsxs)("div", { className: "console", children: [(0, jsx_runtime_1.jsx)("div", { className: "coordinates mono", children: p && ['x', 'y', 'z'].map(k => (0, jsx_runtime_1.jsx)(Coord, { axis: k, n: p[k] }, k)) }), (0, jsx_runtime_1.jsxs)("div", { className: "axes", children: [(0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("button", { className: "puck", disabled: !device || !!busy, "aria-label": "Move XY stage. Drag or use arrow keys. Hold Shift for fine movement.", ...handlers(false), children: (0, jsx_runtime_1.jsx)("span", { className: drag ? 'held' : '', style: { transform: 'translate(' + offset.x / jog_1.MAX_JOG * 48 + 'px,' + (-offset.y / jog_1.MAX_JOG * 48) + 'px)' } }) }), (0, jsx_runtime_1.jsx)("small", { children: "Stage" })] }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("button", { className: "focus", disabled: !device || !!busy, "aria-label": "Focus Z. Drag or use up and down arrows. Hold Shift for fine movement.", ...handlers(true), children: (0, jsx_runtime_1.jsx)("span", { className: drag ? 'held' : '', style: { transform: 'translateY(' + (-offset.z / jog_1.MAX_JOG * 54) + 'px) rotate(' + offset.z / jog_1.MAX_JOG * 135 + 'deg)' }, children: (0, jsx_runtime_1.jsxs)("svg", { viewBox: "0 0 50 50", width: "46", "aria-hidden": "true", children: [(0, jsx_runtime_1.jsx)("circle", { cx: "25", cy: "25", r: "16", fill: "none", stroke: "#ff8a1f", strokeWidth: "11", strokeDasharray: "6 4" }), (0, jsx_runtime_1.jsx)("circle", { cx: "25", cy: "25", r: "14", fill: "#ff8a1f" }), (0, jsx_runtime_1.jsx)("circle", { cx: "25", cy: "25", r: "5", fill: "#111016" })] }) }) }), (0, jsx_runtime_1.jsx)("small", { children: "Focus" })] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "buttons", children: [(0, jsx_runtime_1.jsx)("button", { disabled: disabled, onClick: () => run('Autofocus'), className: busy === 'Autofocus' ? 'spark' : '', children: busy === 'Autofocus' ? 'Focusing…' : 'Autofocus' }), (0, jsx_runtime_1.jsx)("button", { disabled: disabled, "aria-label": "Capture", title: "Capture", className: "shutter", onClick: () => run('Capture') })] }), (0, jsx_runtime_1.jsx)("small", { className: "focus-note", children: "Autofocus sweeps \u00B11,000 Z steps. Check slide clearance." }), (0, jsx_runtime_1.jsxs)("div", { className: "seg", children: [(0, jsx_runtime_1.jsx)("button", { disabled: !!busy, "aria-pressed": retain, onClick: () => save(true), children: "Save to gallery" }), (0, jsx_runtime_1.jsx)("button", { disabled: !!busy, "aria-pressed": !retain, onClick: () => save(false), children: "Download" })] }), (0, jsx_runtime_1.jsxs)("div", { className: "live-message", role: "status", children: [(0, jsx_runtime_1.jsx)(Mascot_1.Mascot, { name: reaction.reaction ? 'tardi' : 'scopey', expression: reaction.reaction, size: 54 }), (0, jsx_runtime_1.jsx)("span", { children: note })] }), (0, jsx_runtime_1.jsx)("button", { className: "scan-link", disabled: disabled, onClick: () => { if (!jog.current?.busy && !action.current)
                            scan(); }, children: "Slide scan \u2197" }), (0, jsx_runtime_1.jsx)("button", { onClick: () => finish('Teacher controls locked.'), children: "Lock controls" })] })] });
}
}
files["features/Scan"]=(exports,require)=>{"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.snake = snake;
exports.Scan = Scan;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const scope_1 = require("../lib/scope");
const mockScope_1 = require("../lib/mockScope");
const modes = [
    { name: 'Histo Scan', kind: 'Tissue sections', info: 'Follow specimen edges or cover the full area, using the configured overlap.', path: 'M8 25H31V10H88V25H47V40H102V55H23' },
    { name: 'Snake Scan', kind: 'Rectangular grid', info: 'Alternate direction on each row to minimise travel between neighbouring fields.', path: 'M8 10H102V25H8V40H102V55H8' },
    { name: 'Raster Scan', kind: 'Parallel rows', info: 'Sweep each row in the same direction and return to the starting column.', path: 'M8 10H102L8 25H102L8 40H102L8 55H102' },
    { name: 'C-Chip Scan', kind: 'Counting chamber', info: 'Focus on the chamber grid and capture a stack of images above it at each position.', path: 'M8 43L55 25 102 43 55 61Z M8 32L55 14 102 32 55 50Z M8 21L55 3 102 21 55 39Z' }
];
function snake(n, width) {
    const row = Math.floor(n / width), col = n % width;
    return row * width + (row % 2 ? width - 1 - col : col);
}
function Scan({ demo, lock, library }) {
    const [api] = (0, react_1.useState)(() => demo ? (0, mockScope_1.mockScanner)() : scope_1.scanner);
    const [flow, setFlow] = (0, react_1.useState)(''), [name, edit] = (0, react_1.useState)('slide_' + Date.now()), [step, move] = (0, react_1.useState)(1);
    const [id, track] = (0, react_1.useState)(''), [state, show] = (0, react_1.useState)({ status: 'pending' }), [error, warn] = (0, react_1.useState)('');
    const [stopError, stopMessage] = (0, react_1.useState)('');
    const [busy, wait] = (0, react_1.useState)(false), [cancelled, cancel] = (0, react_1.useState)(false);
    const alive = (0, react_1.useRef)(true), intent = (0, react_1.useRef)(false);
    const [preview, view] = (0, react_1.useState)(''), [list, options] = (0, react_1.useState)({});
    const [missed, miss] = (0, react_1.useState)('');
    const [retry, reload] = (0, react_1.useState)(0), [lost, failed] = (0, react_1.useState)(false);
    const choices = modes.map(m => ({ ...m, key: Object.keys(list).find(k => list[k] === m.name) }));
    const done = ['completed', 'error', 'cancelled'].includes(state.status);
    const count = Math.max(0, Math.floor(state.image_count || 0)), offset = Math.max(0, Math.floor((count - 1) / 20) * 20);
    async function inspect() {
        wait(true);
        warn('');
        try {
            const current = await api.active();
            if (current) {
                track(current);
                move(3);
            }
            else {
                const [available, current] = await Promise.all([api.workflows(), api.workflow()]);
                if (!alive.current)
                    return;
                options(available);
                setFlow(modes.some(m => m.name === available[current]) ? current : '');
            }
        }
        catch (e) {
            warn(String(e));
        }
        finally {
            wait(false);
        }
    }
    (0, react_1.useEffect)(() => {
        alive.current = true;
        void inspect();
        let last = Date.now();
        const input = () => { last = Date.now(); };
        const hide = () => { if (document.hidden)
            lock(); };
        const timer = setInterval(() => { if (Date.now() - last > 300000)
            lock(); }, 5000);
        document.addEventListener('visibilitychange', hide);
        window.addEventListener('pointerdown', input);
        window.addEventListener('keydown', input);
        return () => { alive.current = false; clearInterval(timer); document.removeEventListener('visibilitychange', hide); window.removeEventListener('pointerdown', input); window.removeEventListener('keydown', input); };
    }, []);
    (0, react_1.useEffect)(() => {
        if (!id)
            return;
        let active = true, timer = 0;
        async function poll() {
            try {
                const next = await api.progress(id);
                if (!active)
                    return;
                if (!demo && next.stitch_timestamp)
                    view((0, scope_1.previewUrl)(next.stitch_timestamp));
                show(old => ({ ...old, ...next }));
                warn('');
                if (['completed', 'error', 'cancelled'].includes(next.status))
                    return;
            }
            catch {
                if (active)
                    warn('Status unknown. The microscope may still be scanning. Retrying…');
            }
            if (active)
                timer = window.setTimeout(poll, demo ? 200 : 1200);
        }
        void poll();
        return () => { active = false; clearTimeout(timer); };
    }, [id]);
    async function start() {
        if (intent.current || id || busy || !flow)
            return;
        intent.current = true;
        wait(true);
        warn('');
        try {
            if (!demo)
                await scope_1.scope.position();
            const existing = await api.active();
            if (!existing) {
                if (!alive.current || document.hidden)
                    return;
                await api.select(flow);
                if (await api.workflow() !== flow || await api.active())
                    throw Error('Workflow or scan status changed.');
            }
            if (!alive.current || document.hidden)
                return;
            track(existing || await api.start(name));
            move(3);
            document.getElementById('ts-root')?.scrollTo(0, 0);
        }
        catch (e) {
            warn(String(e) + ' Check scan status before retrying.');
            move(1);
            setFlow('');
        }
        finally {
            intent.current = false;
            wait(false);
        }
    }
    async function stop() {
        if (!confirm('Request cancellation of the running scan?'))
            return;
        wait(true);
        try {
            stopMessage('');
            await api.cancel(id);
            cancel(true);
        }
        catch (e) {
            stopMessage(String(e));
        }
        finally {
            wait(false);
        }
    }
    if (step === 3)
        return (0, jsx_runtime_1.jsxs)("section", { className: "panel studio monitor", children: [(0, jsx_runtime_1.jsxs)("div", { className: "monitor-top", children: [(0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsxs)("small", { children: [demo ? 'Simulation' : state.scan_phase || 'Starting', " \u00B7 ", count, " images"] }), (0, jsx_runtime_1.jsx)("h2", { children: state.name || list[flow] || 'Scan monitor' })] }), (0, jsx_runtime_1.jsxs)("strong", { role: "status", children: [done ? state.status : cancelled ? 'Stopping…' : state.status, " \u00B7 ", Math.floor(state.duration_seconds || 0), " s"] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "scan-panes", children: [(0, jsx_runtime_1.jsxs)("figure", { children: [(0, jsx_runtime_1.jsx)("figcaption", { children: "Live preview" }), (0, jsx_runtime_1.jsx)("div", { children: demo ? (0, jsx_runtime_1.jsx)("p", { children: "Simulation \u00B7 camera off" }) : lost ? (0, jsx_runtime_1.jsx)("button", { className: "pill", onClick: () => { failed(false); reload(n => n + 1); }, children: "Reconnect preview" }) :
                                        (0, jsx_runtime_1.jsx)("img", { src: scope_1.scope.stream, alt: "Live microscope field", onError: () => failed(true) }, retry) })] }), (0, jsx_runtime_1.jsxs)("figure", { children: [(0, jsx_runtime_1.jsx)("figcaption", { children: "Live stitch" }), (0, jsx_runtime_1.jsx)("div", { children: demo ? (0, jsx_runtime_1.jsx)("div", { className: "scan-map", "aria-label": "Simulated capture order", children: Array.from({ length: 20 }, (_, i) => (0, jsx_runtime_1.jsx)("span", { className: snake(i, 5) + offset < count ? 'filled' : '', children: snake(i, 5) + offset + 1 }, i)) }) :
                                        preview && preview === missed ? (0, jsx_runtime_1.jsx)("button", { className: "pill", onClick: () => miss(''), children: "Retry stitch preview" }) : preview ? (0, jsx_runtime_1.jsx)("img", { src: preview, alt: "Latest stitched overview", onError: () => miss(preview) }, preview) : (0, jsx_runtime_1.jsx)("p", { children: done ? 'No preview mosaic was published.' : 'Waiting for the microscope to publish a mosaic…' }) })] })] }), (0, jsx_runtime_1.jsx)("p", { children: state.error || (!done ? 'Leaving the monitor does not stop the scan.' : demo ? 'Simulation finished. No images saved.' : state.status === 'completed' ? 'Open Library and choose Import from scope.' : 'Check the microscope before starting another scan.') }), (0, jsx_runtime_1.jsxs)("div", { className: "actions", children: [done ? (0, jsx_runtime_1.jsx)("button", { className: "pill", onClick: library, children: "Open library" }) : (0, jsx_runtime_1.jsx)("button", { className: "pill", disabled: busy || cancelled, onClick: stop, children: "Cancel scan" }), (0, jsx_runtime_1.jsx)("button", { onClick: lock, children: "Lock and leave" })] }), (0, jsx_runtime_1.jsx)("p", { role: "alert", children: error || stopError })] });
    return (0, jsx_runtime_1.jsx)("section", { className: "panel studio scan-picker", children: (0, jsx_runtime_1.jsxs)("form", { onSubmit: e => { e.preventDefault(); void start(); }, children: [(0, jsx_runtime_1.jsx)("div", { className: "scan-options", role: "group", "aria-label": "Scan workflow", children: choices.map((item, i) => (0, jsx_runtime_1.jsxs)("button", { type: "button", "aria-pressed": !!flow && flow === item.key, disabled: busy || !item.key, onClick: () => setFlow(item.key), children: [(0, jsx_runtime_1.jsxs)("small", { children: ["0", i + 1, " \u00B7 ", item.kind] }), (0, jsx_runtime_1.jsxs)("svg", { viewBox: "0 0 110 66", "aria-hidden": "true", children: [Array.from({ length: 28 }, (_, j) => (0, jsx_runtime_1.jsx)("circle", { cx: 8 + j % 7 * 15.65, cy: 10 + Math.floor(j / 7) * 15, r: "1.6", fill: "currentColor", opacity: ".22" }, j)), (0, jsx_runtime_1.jsx)("path", { d: item.path, stroke: "currentColor", strokeWidth: "2.3", fill: "none", strokeLinejoin: "round", strokeLinecap: "round" })] }), (0, jsx_runtime_1.jsx)("strong", { children: item.name }), (0, jsx_runtime_1.jsx)("span", { children: item.info }), (0, jsx_runtime_1.jsx)("b", { children: !item.key ? busy ? 'Checking…' : 'Unavailable' : item.key === flow ? 'Selected ✓' : 'Select' })] }, item.name)) }), (0, jsx_runtime_1.jsxs)("div", { className: "scan-submit", children: [(0, jsx_runtime_1.jsxs)("label", { children: ["Scan name", (0, jsx_runtime_1.jsx)("input", { required: true, pattern: "[A-Za-z0-9_\\-]{1,48}", maxLength: 48, value: name, onChange: e => edit(e.target.value), disabled: busy })] }), (0, jsx_runtime_1.jsx)("button", { type: "submit", className: "pill", disabled: busy || !flow, children: busy ? 'Checking…' : demo ? 'Simulate scan' : 'Start scan' }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: lock, children: "Lock and leave" })] }), (0, jsx_runtime_1.jsx)("p", { children: demo ? 'Simulation only. No hardware will move.' : 'Check focus and clearance. The selected workflow uses the settings saved on the microscope.' }), error && (0, jsx_runtime_1.jsx)("p", { role: "alert", children: error }), (!flow || error) && (0, jsx_runtime_1.jsx)("button", { type: "button", disabled: busy, onClick: inspect, children: "Refresh workflows" })] }) });
}
}
files["features/Settings"]=(exports,require)=>{"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.siteAddress = siteAddress;
exports.Settings = Settings;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const settings_1 = require("../stores/settings");
const pin_1 = require("../lib/pin");
const Mascot_1 = require("../components/Mascot");
const EdgeTicker_1 = require("../components/EdgeTicker");
function siteAddress(raw) {
    const url = new URL(raw);
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || !['/', '/index.html'].includes(url.pathname) || url.search)
        throw Error('Enter a microscope site address such as http://192.168.0.23:5000');
    return url.origin + '/';
}
function Settings({ hi, language }) {
    const s = (0, settings_1.useSettings)(), [note, say] = (0, react_1.useState)(''), [busy, wait] = (0, react_1.useState)(false), [address, edit] = (0, react_1.useState)(location.origin);
    return (0, jsx_runtime_1.jsxs)("section", { className: "panel page studio preferences", children: [(0, jsx_runtime_1.jsx)(EdgeTicker_1.EdgeTicker, { words: "display language scope" }), (0, jsx_runtime_1.jsx)("aside", { children: (0, jsx_runtime_1.jsx)(Mascot_1.Mascot, { name: "cellie" }) }), (0, jsx_runtime_1.jsxs)("div", { className: "preferences-body", children: [(0, jsx_runtime_1.jsxs)("label", { children: [hi ? 'भाषा' : 'Language', (0, jsx_runtime_1.jsxs)("select", { value: hi ? 'hi' : 'en', onChange: e => language(e.target.value === 'hi'), children: [(0, jsx_runtime_1.jsx)("option", { value: "en", children: "English" }), (0, jsx_runtime_1.jsx)("option", { value: "hi", children: "\u0939\u093F\u0928\u094D\u0926\u0940" })] })] }), (0, jsx_runtime_1.jsx)("p", { children: hi ? 'नेविगेशन और सेटिंग्स हिन्दी में हैं।' : 'Language applies to navigation and settings labels.' }), ['demo', 'low', 'reduce'].map((k, i) => (0, jsx_runtime_1.jsxs)("label", { className: "toggle", children: [(hi ? ['डेमो', 'कम ऊर्जा', 'कम गति'] : ['Demo mode', 'Low power', 'Reduce motion'])[i], (0, jsx_runtime_1.jsx)("input", { type: "checkbox", checked: s[k], onChange: () => s.toggle(k) })] }, k)), (0, jsx_runtime_1.jsxs)("label", { children: [hi ? 'शुभंकर' : 'Mascots', (0, jsx_runtime_1.jsxs)("select", { value: s.mode, onChange: e => s.setMode(e.target.value), children: [(0, jsx_runtime_1.jsx)("option", { value: "full", children: "Full" }), (0, jsx_runtime_1.jsx)("option", { value: "quiet", children: "Quiet" }), (0, jsx_runtime_1.jsx)("option", { value: "off", children: "Off" })] })] }), (0, jsx_runtime_1.jsxs)("form", { onSubmit: e => { e.preventDefault(); try {
                            const dest = siteAddress(address);
                            if (confirm('Open ' + dest + '? Each address has its own library and PIN.'))
                                location.assign(dest);
                        }
                        catch (err) {
                            say(String(err));
                        } }, children: [(0, jsx_runtime_1.jsxs)("label", { children: [hi ? 'माइक्रोस्कोप का पता' : 'Microscope address', (0, jsx_runtime_1.jsx)("input", { required: true, type: "url", value: address, onChange: e => edit(e.target.value) })] }), (0, jsx_runtime_1.jsx)("button", { className: "pill", children: "Open microscope \u2197" })] }), (0, jsx_runtime_1.jsxs)("form", { autoComplete: "off", onSubmit: async (e) => {
                            e.preventDefault();
                            const form = e.currentTarget, values = new FormData(form);
                            if (values.get('next') !== values.get('again')) {
                                say('New PINs must match.');
                                return;
                            }
                            wait(true);
                            say('Checking…');
                            try {
                                await (0, pin_1.changePin)(String(values.get('current')), String(values.get('next')));
                                form.reset();
                                say('PIN changed for this browser.');
                            }
                            catch (err) {
                                say(String(err));
                            }
                            finally {
                                wait(false);
                            }
                        }, children: [(0, jsx_runtime_1.jsx)("h3", { children: hi ? 'शिक्षक पिन' : 'Teacher PIN' }), (0, jsx_runtime_1.jsx)("p", { children: "This changes the Live gate on this browser only. Clearing site data restores the installation PIN. Device permissions are unchanged." }), ['Current PIN', 'New PIN', 'Repeat new PIN'].map((text, i) => (0, jsx_runtime_1.jsxs)("label", { children: [text, (0, jsx_runtime_1.jsx)("input", { required: true, type: "password", inputMode: "numeric", pattern: "[0-9]{6,12}", name: ['current', 'next', 'again'][i] })] }, i)), (0, jsx_runtime_1.jsx)("button", { className: "pill", disabled: busy, children: "Update local PIN" })] }), (0, jsx_runtime_1.jsx)("p", { role: "status", children: note })] })] });
}
}
files["features/Study"]=(exports,require)=>{"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Study = Study;
exports.shuffle = shuffle;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const EdgeTicker_1 = require("../components/EdgeTicker");
const Mascot_1 = require("../components/Mascot");
const db_1 = require("../lib/db");
const deck = [
    ['Which organelle contains chlorophyll in a leaf cell?', 'Chloroplast', 'Look for the site of photosynthesis.'],
    ['Which structure gives a plant cell its rigid outer boundary?', 'Cell wall', 'It contains cellulose and lies outside the plasma membrane.'],
    ['Which structure contains most of the DNA in a plant cell?', 'Nucleus', 'Think of the chromosomes visible during cell division.'],
    ['Which tissue carries water from roots toward leaves?', 'Xylem', 'Its conducting vessels have thick, lignified walls.'],
    ['Which tissue transports sugars from leaves to growing tissues?', 'Phloem', 'Look for sieve tubes and companion cells.'],
    ['Which pair of cells changes shape to open a leaf pore?', 'Guard cells', 'They border a stoma and change shape with water uptake.'],
    ['What is the opening between two guard cells called?', 'Stoma', 'Carbon dioxide enters the leaf through this pore.'],
    ['Which organelle stores cell sap and helps maintain turgor?', 'Central vacuole', 'It occupies much of a mature plant cell.']
];
const modes = ['Label Lab', 'Spot It', 'Flashcards'];
function Study({ slides, library, open, record }) {
    const [mode, pick] = (0, react_1.useState)(-1), [key, choose] = (0, react_1.useState)(''), [round, next] = (0, react_1.useState)(0);
    const labelled = slides.filter(s => s.pins.length > 0);
    const slide = labelled.find(s => s.id === key) || labelled[0];
    return (0, jsx_runtime_1.jsxs)("section", { className: "panel mint studio study", children: [(0, jsx_runtime_1.jsx)(EdgeTicker_1.EdgeTicker, { words: "name find remember" }), mode < 0 ? (0, jsx_runtime_1.jsx)("div", { className: "lessons", children: modes.map((m, i) => (0, jsx_runtime_1.jsxs)("button", { onClick: () => pick(i), children: [(0, jsx_runtime_1.jsx)("small", { className: "mono", children: ['Structure', '20 seconds', 'Recall'][i] }), (0, jsx_runtime_1.jsxs)("strong", { children: [m, " \u2197"] }), (0, jsx_runtime_1.jsx)("span", { children: ['Match names to pins on your slides.', 'Find a marked structure before time runs out.', 'Test your knowledge of plant cells and tissues.'][i] })] }, m)) }) :
                (0, jsx_runtime_1.jsxs)(jsx_runtime_1.Fragment, { children: [(0, jsx_runtime_1.jsx)("button", { className: "mono", onClick: () => pick(-1), children: "\u2190 ( Study tools )" }), (0, jsx_runtime_1.jsx)("h2", { children: modes[mode] }), mode === 2 ? (0, jsx_runtime_1.jsx)(Cards, { record: record }) : slide ? (0, jsx_runtime_1.jsxs)(jsx_runtime_1.Fragment, { children: [(0, jsx_runtime_1.jsxs)("label", { children: ["Practice slide", (0, jsx_runtime_1.jsx)("select", { value: slide.id, onChange: e => choose(e.target.value), children: labelled.map(s => (0, jsx_runtime_1.jsx)("option", { value: s.id, children: s.name }, s.id)) })] }), (0, jsx_runtime_1.jsx)(Exercise, { slide: slide, timed: mode === 1, again: () => next(round + 1), record: record }, mode + slide.id + ':' + round)] }) : (0, jsx_runtime_1.jsxs)(jsx_runtime_1.Fragment, { children: [(0, jsx_runtime_1.jsx)("p", { children: "Open a real slide, choose Pin, then tap and name each structure. Add two or more pins for a challenge." }), (0, jsx_runtime_1.jsx)("button", { className: "pill", onClick: () => slides.length ? open(slides[0]) : library, children: slides.length ? 'Open latest slide' : 'Add a slide' })] })] })] });
}
function Cards({ record }) {
    const [queue, set] = (0, react_1.useState)(deck.map((_, i) => i)), [flipped, flip] = (0, react_1.useState)(false);
    const item = deck[queue[0]];
    function grade(known) { record(); set(known ? queue.slice(1) : [...queue.slice(1), queue[0]]); flip(false); }
    return (0, jsx_runtime_1.jsxs)("div", { className: "recall", children: [(0, jsx_runtime_1.jsx)(Mascot_1.Mascot, { name: "vox", size: "25%" }), item ? (0, jsx_runtime_1.jsxs)(jsx_runtime_1.Fragment, { children: [(0, jsx_runtime_1.jsxs)("small", { className: "mono", children: ["( ", queue.length, " remaining )"] }), (0, jsx_runtime_1.jsx)("h3", { children: item[0] }), flipped ? (0, jsx_runtime_1.jsxs)(jsx_runtime_1.Fragment, { children: [(0, jsx_runtime_1.jsx)("strong", { children: item[1] }), (0, jsx_runtime_1.jsx)("p", { children: item[2] }), (0, jsx_runtime_1.jsxs)("div", { className: "actions", children: [(0, jsx_runtime_1.jsx)("button", { onClick: () => grade(false), children: "Review again" }), (0, jsx_runtime_1.jsx)("button", { className: "pill", onClick: () => grade(true), children: "Got it" })] })] }) : (0, jsx_runtime_1.jsx)("button", { className: "pill", onClick: () => flip(true), children: "Reveal answer" })] }) :
                (0, jsx_runtime_1.jsxs)(jsx_runtime_1.Fragment, { children: [(0, jsx_runtime_1.jsx)("h3", { children: "All eight cards reviewed." }), (0, jsx_runtime_1.jsx)("button", { className: "pill", onClick: () => set(deck.map((_, i) => i)), children: "Start again" })] })] });
}
function shuffle(values) {
    const copy = values.slice();
    for (let n = copy.length - 1; n > 0; n--) {
        const j = Math.floor(Math.random() * (n + 1));
        [copy[n], copy[j]] = [copy[j], copy[n]];
    }
    return copy;
}
function Exercise({ slide, timed, again, record }) {
    const [size, dimensions] = (0, react_1.useState)(slide.dzi ? { width: slide.dzi.width, height: slide.dzi.height } : undefined);
    const [url, source] = (0, react_1.useState)(''), [loaded, ready] = (0, react_1.useState)(false), [error, fail] = (0, react_1.useState)('');
    const [tags] = (0, react_1.useState)(() => shuffle(slide.pins.map((_, i) => i)));
    const [chosen, select] = (0, react_1.useState)(tags[0]), [correct, mark] = (0, react_1.useState)([]), [hint, say] = (0, react_1.useState)('');
    const [left, time] = (0, react_1.useState)(20), [started, start] = (0, react_1.useState)(false), [burst, pop] = (0, react_1.useState)(0);
    const reaction = (0, Mascot_1.useMascot)(), deadline = (0, react_1.useRef)(0);
    const done = correct.length === (timed ? 1 : tags.length), expired = left === 0 && !done;
    (0, react_1.useEffect)(() => {
        let active = true, u = '';
        async function load() {
            const image = slide.dzi ? slide.thumb : (await (0, db_1.database)().content(slide.id))?.image;
            if (!image)
                throw Error('Missing slide');
            if (!active)
                return;
            if (!slide.dzi) {
                const bmp = await createImageBitmap(image);
                if (active)
                    dimensions({ width: bmp.width, height: bmp.height });
                bmp.close();
            }
            if (active) {
                u = URL.createObjectURL(image);
                source(u);
            }
        }
        void load().catch(() => fail('Cannot read this slide. Reopen it in Library.'));
        return () => { active = false; if (u)
            URL.revokeObjectURL(u); };
    }, [slide.id]);
    (0, react_1.useEffect)(() => {
        if (!started || done || expired)
            return;
        const id = window.setInterval(() => time(Math.max(0, Math.ceil((deadline.current - Date.now()) / 1000))), 150);
        return () => clearInterval(id);
    }, [started, done, expired]);
    function match(index, tag = chosen) {
        if (done || expired || !loaded || correct.includes(index) || !tags.includes(tag) || correct.includes(tag) || timed && (!started || Date.now() >= deadline.current))
            return;
        if (slide.pins[index].text !== slide.pins[tag].text) {
            reaction.react('sad');
            say('Try ' + (slide.pins[tag].y < size.height / 2 ? 'the upper' : 'the lower') + ' half of the image.');
            return;
        }
        const result = [...correct, index];
        mark(result);
        pop(burst + 1);
        reaction.react('cheer');
        say('Correct · ' + slide.pins[index].text);
        if (timed || result.length === tags.length)
            record();
        else
            select(tags.find(i => !result.includes(i)));
    }
    return (0, jsx_runtime_1.jsxs)("div", { className: "practice", children: [(0, jsx_runtime_1.jsxs)("div", { className: "specimen", children: [size && url && (0, jsx_runtime_1.jsxs)("div", { style: { aspectRatio: size.width + '/' + size.height }, children: [(0, jsx_runtime_1.jsx)("img", { src: url, alt: slide.name, onLoad: () => ready(true), onError: () => fail('Cannot display this slide.') }), slide.pins.map((p, i) => (0, jsx_runtime_1.jsx)("button", { style: { left: p.x / size.width * 100 + '%', top: p.y / size.height * 100 + '%' }, "aria-label": 'Pin ' + (i + 1), className: correct.includes(i) || expired && i === chosen ? 'right-pin' : '', onClick: () => match(i), onDragOver: e => e.preventDefault(), onDrop: e => { e.preventDefault(); const v = e.dataTransfer.getData('text/plain'); if (/^\d+$/.test(v))
                                    match(i, Number(v)); }, children: correct.includes(i) ? '✓' : i + 1 }, i))] }), error] }), (0, jsx_runtime_1.jsxs)("div", { className: "exercise", children: [(0, jsx_runtime_1.jsx)("div", { className: started && left <= 5 && !done ? 'sweat' : '', children: (0, jsx_runtime_1.jsx)(Mascot_1.Mascot, { name: "tardi", size: 100, expression: expired ? 'sad' : reaction.reaction }) }), burst > 0 && (0, jsx_runtime_1.jsx)("div", { className: "cells", children: Array.from({ length: 10 }, (_, i) => (0, jsx_runtime_1.jsx)("i", { style: { transform: 'rotate(' + 36 * i + 'deg)' } }, i)) }, burst), timed ? (0, jsx_runtime_1.jsxs)(jsx_runtime_1.Fragment, { children: [(0, jsx_runtime_1.jsx)("div", { className: "timer", children: (0, jsx_runtime_1.jsx)("span", { style: { transform: 'scaleX(' + left / 20 + ')' } }) }), !started ? (0, jsx_runtime_1.jsx)("button", { className: "pill", disabled: !loaded, onClick: () => { deadline.current = Date.now() + 20000; start(true); }, children: "Start 20 seconds" }) : (0, jsx_runtime_1.jsxs)("h3", { children: ["Find ", slide.pins[chosen].text, " \u00B7 ", left, "s"] })] }) :
                        (0, jsx_runtime_1.jsxs)(jsx_runtime_1.Fragment, { children: [(0, jsx_runtime_1.jsx)("p", { children: "Drag a tag to its pin or select a tag and tap a pin." }), tags.filter(i => !correct.includes(i)).map(i => (0, jsx_runtime_1.jsx)("button", { className: "tag", draggable: true, "aria-pressed": chosen === i, onDragStart: e => { select(i); e.dataTransfer.setData('text/plain', String(i)); }, onClick: () => select(i), children: slide.pins[i].text }, i))] }), (0, jsx_runtime_1.jsx)("p", { role: "status", children: expired ? 'Time is up. Look at pin ' + (chosen + 1) + '.' : hint }), (done || expired) && (0, jsx_runtime_1.jsx)("button", { className: "pill", onClick: again, children: "Play again" })] })] });
}
}
files["features/Viewer"]=(exports,require)=>{"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.distance = distance;
exports.scaleInfo = scaleInfo;
exports.Viewer = Viewer;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const db_1 = require("../lib/db");
const osd_1 = require("../lib/osd");
const Mascot_1 = require("../components/Mascot");
const motion_1 = require("../lib/motion");
const EdgeTicker_1 = require("../components/EdgeTicker");
const Library_1 = require("./Library");
function distance(a, b) { return Math.hypot(b.x - a.x, b.y - a.y); }
function scaleInfo(pixelZoom, um) {
    const units = (um || 1) / pixelZoom;
    const base = 10 ** Math.floor(Math.log10(110 * units));
    const n = [5, 2, 1].find(x => x * base <= 110 * units) || 1;
    return { width: n * base / units, label: Number((base * n).toPrecision(3)) + (um ? ' µm' : ' px') };
}
function Stage({ slide, tool, onPoint, onZoom, points, line = false }) {
    const container = (0, react_1.useRef)(null), viewer = (0, react_1.useRef)(), state = (0, react_1.useRef)({ tool, onPoint, onZoom, points });
    state.current = { tool, onPoint, onZoom, points };
    const redraw = (0, react_1.useRef)(() => { }), [error, fail] = (0, react_1.useState)(''), [scale, bar] = (0, react_1.useState)(), [dots, plot] = (0, react_1.useState)([]);
    const still = (0, motion_1.useStill)();
    (0, react_1.useEffect)(() => {
        let active = true;
        const urls = [];
        function url(b) { const u = URL.createObjectURL(b); urls.push(u); return u; }
        async function open() {
            const [media, OSD] = await Promise.all([(0, db_1.database)().content(slide.id), (0, osd_1.loadOSD)()]);
            if (!active || !container.current)
                return;
            if (!media)
                throw Error('Image data unavailable on this browser.');
            const cache = new Map();
            const source = media.image ? { type: 'image', url: url(media.image), buildPyramid: false } : {
                ...slide.dzi, minLevel: 0, getTileUrl: (l, x, y) => {
                    const key = l + '/' + x + '_' + y;
                    if (!cache.has(key))
                        cache.set(key, url(media.tiles[key]));
                    return cache.get(key);
                }
            };
            const v = OSD({ element: container.current, drawer: 'canvas', tileSources: source, showNavigationControl: false,
                showNavigator: true, navigatorPosition: 'TOP_RIGHT', navigatorSizeRatio: .2, navigatorAutoFade: false,
                navigatorBorderColor: '#FBF9FC', navigatorDisplayRegionColor: '#FFD23F', navigatorBackground: '#0E0C14',
                maxZoomLevel: 60, minZoomImageRatio: .7, maxImageCacheCount: 60, animationTime: still ? 0.001 : .32, blendTime: still ? 0 : .12,
                gestureSettingsMouse: { clickToZoom: false }, gestureSettingsTouch: { clickToZoom: false }, visibilityRatio: .65 });
            viewer.current = v;
            let opened = false;
            const update = () => {
                if (!active || !opened)
                    return;
                const vp = v.viewport;
                const factor = vp.viewportToImageZoom(vp.getZoom());
                if (factor > 0 && Number.isFinite(factor))
                    bar(scaleInfo(factor, slide.um));
                plot(state.current.points.map(p => {
                    const xy = vp.imageToViewerElementCoordinates(new OSD.Point(p.x, p.y));
                    return { text: p.text, x: xy.x, y: xy.y };
                }));
            };
            redraw.current = update;
            v.addHandler('open', () => { opened = true; update(); });
            v.addHandler('open-failed', () => fail('Cannot open this slide. Check the image or reimport it.'));
            v.addHandler('animation', update);
            v.addHandler('resize', update);
            v.addHandler('zoom', () => { if (opened)
                state.current.onZoom?.(); });
            v.addHandler('canvas-click', e => {
                if (!opened || !e.quick || !['Measure', 'Pin'].includes(state.current.tool))
                    return;
                e.preventDefaultAction = true;
                const p = v.viewport.viewerElementToImageCoordinates(e.position);
                const dims = v.world.getItemAt(0).getContentSize();
                if (p.x >= 0 && p.y >= 0 && p.x <= dims.x && p.y <= dims.y)
                    state.current.onPoint?.({ x: p.x, y: p.y, text: '' });
            });
        }
        open().catch(e => { if (active)
            fail(String(e)); });
        return () => { active = false; viewer.current?.destroy(); viewer.current = undefined; redraw.current = () => { }; urls.forEach(u => URL.revokeObjectURL(u)); };
    }, [slide.id, slide.um, still]);
    (0, react_1.useEffect)(() => { redraw.current(); }, [points]);
    return (0, jsx_runtime_1.jsxs)("div", { className: "view-stage", children: [(0, jsx_runtime_1.jsx)("div", { ref: container, className: "osd-host" }), error && (0, jsx_runtime_1.jsx)("p", { role: "alert", children: error }), (0, jsx_runtime_1.jsxs)("svg", { className: "overlay", width: "100%", height: "100%", "aria-hidden": "true", children: [line && dots.length === 2 && (0, jsx_runtime_1.jsx)("line", { x1: dots[0].x, y1: dots[0].y, x2: dots[1].x, y2: dots[1].y, stroke: "#FFD23F", strokeWidth: "3" }), dots.map((d, i) => (0, jsx_runtime_1.jsxs)("g", { children: [(0, jsx_runtime_1.jsx)("circle", { cx: d.x, cy: d.y, r: "6", fill: "#FFD23F", stroke: "#111016", strokeWidth: "2" }), (0, jsx_runtime_1.jsx)("text", { x: d.x + 10, y: d.y - 6, fill: "white", stroke: "#111016", paintOrder: "stroke", strokeWidth: "3", children: d.text })] }, i))] }), (0, jsx_runtime_1.jsx)("div", { className: "zooms", children: [4, 10, 40].map(z => (0, jsx_runtime_1.jsxs)("button", { onClick: () => {
                        const v = viewer.current?.viewport;
                        if (v) {
                            if (z === 4)
                                v.goHome(still);
                            else
                                v.zoomTo(v.getHomeZoom() * z / 4, null, still);
                            v.applyConstraints();
                        }
                    }, title: "Relative display zoom", children: [z, "\u00D7"] }, z)) }), scale && (0, jsx_runtime_1.jsx)("div", { className: "scale", style: { width: scale.width }, children: scale.label })] });
}
function Viewer({ slide, slides, update, back }) {
    const [tool, pick] = (0, react_1.useState)('Pan'), [measure, mark] = (0, react_1.useState)([]), [pending, pin] = (0, react_1.useState)(), [label, type] = (0, react_1.useState)('');
    const [other, compare] = (0, react_1.useState)(''), [notes, write] = (0, react_1.useState)(slide.notes), [info, edit] = (0, react_1.useState)(slide), [message, say] = (0, react_1.useState)('');
    const reaction = (0, Mascot_1.useMascot)(), zoomed = (0, react_1.useRef)(false);
    const second = slides.find(s => s.id === other);
    async function save(patch) {
        const next = { ...slide, ...patch };
        try {
            await (0, db_1.database)().save(next);
            update(next);
            say('Saved on this browser.');
            pin(undefined);
            type('');
            pick('Pan');
        }
        catch {
            say('Could not save. Check browser storage.');
        }
    }
    const result = measure.length === 2 ? distance(measure[0], measure[1]) * (slide.um || 1) : 0;
    return (0, jsx_runtime_1.jsxs)("section", { className: "panel night viewer", children: [(0, jsx_runtime_1.jsx)(EdgeTicker_1.EdgeTicker, { words: "measure pin note compare" }), (0, jsx_runtime_1.jsxs)("div", { className: "tools-row", children: [(0, jsx_runtime_1.jsx)("button", { onClick: back, children: "\u2190 Library" }), (0, jsx_runtime_1.jsx)("strong", { children: slide.name }), ['Pan', 'Measure', 'Pin', 'Note', 'Compare', 'Edit'].map(t => (0, jsx_runtime_1.jsx)("button", { "aria-pressed": t === tool, onClick: () => { pick(t); pin(undefined); mark([]); say(''); edit(slide); }, children: t }, t))] }), tool === 'Compare' && (0, jsx_runtime_1.jsxs)("label", { children: ["Compare with ", (0, jsx_runtime_1.jsxs)("select", { value: other, onChange: e => compare(e.target.value), children: [(0, jsx_runtime_1.jsx)("option", { value: "", children: slides.length > 1 ? 'Select slide' : 'Import a second slide first' }), slides.filter(s => s.id !== slide.id).map(s => (0, jsx_runtime_1.jsx)("option", { value: s.id, children: s.name }, s.id))] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "stages", children: [(0, jsx_runtime_1.jsx)(Stage, { slide: slide, tool: tool, line: tool === 'Measure', points: tool === 'Measure' ? measure : slide.pins, onZoom: () => { if (!zoomed.current) {
                            zoomed.current = true;
                            reaction.react('wow');
                        } }, onPoint: p => { if (tool === 'Measure')
                            mark(old => old.length === 1 ? [old[0], p] : [p]);
                        else
                            pin(p); } }), tool === 'Compare' && second && (0, jsx_runtime_1.jsx)(Stage, { slide: second, tool: "Pan", points: second.pins }, second.id)] }), (0, jsx_runtime_1.jsxs)("div", { className: "viewer-foot", children: [(0, jsx_runtime_1.jsx)(Mascot_1.Mascot, { name: "blobby", size: 62, expression: reaction.reaction }), (0, jsx_runtime_1.jsx)("span", { role: "status", children: message || (tool === 'Measure' ? (measure.length === 2 ? result.toFixed(2) + (slide.um ? ' µm' : ' px') : 'Select two points on the specimen.') : tool === 'Pin' ? 'Tap a structure to label it.' : slide.um ? slide.um + ' µm per pixel' : 'Uncalibrated · distances in pixels') }), (0, jsx_runtime_1.jsx)("small", { children: "4\u00D7 = fit \u00B7 display zoom" })] }), tool === 'Pin' && (0, jsx_runtime_1.jsxs)("div", { className: "pin-edit", children: [pending && (0, jsx_runtime_1.jsxs)("form", { onSubmit: e => { e.preventDefault(); void save({ pins: [...slide.pins, { ...pending, text: label.trim() }] }); }, children: [(0, jsx_runtime_1.jsx)("input", { "aria-label": "Pin label", placeholder: "Structure name", maxLength: 50, required: true, value: label, onChange: e => type(e.target.value) }), (0, jsx_runtime_1.jsx)("button", { children: "Save pin" })] }), slide.pins.map((p, i) => (0, jsx_runtime_1.jsxs)("button", { onClick: () => { if (confirm('Remove this pin?'))
                            void save({ pins: slide.pins.filter((_, j) => i !== j) }); }, children: [p.text, " \u00D7"] }, i))] }), tool === 'Note' && (0, jsx_runtime_1.jsxs)("form", { className: "pin-edit", onSubmit: e => { e.preventDefault(); void save({ notes }); }, children: [(0, jsx_runtime_1.jsx)("textarea", { "aria-label": "Observations", placeholder: "Record your observations", value: notes, onChange: e => write(e.target.value) }), (0, jsx_runtime_1.jsx)("button", { children: "Save notes" })] }), tool === 'Edit' && (0, jsx_runtime_1.jsxs)("form", { className: "paper", onSubmit: e => { e.preventDefault(); void save(info); }, children: [(0, jsx_runtime_1.jsx)(Library_1.Metadata, { value: info, set: v => edit({ ...info, ...v }) }), (0, jsx_runtime_1.jsx)("button", { className: "pill", children: "Save changes" })] })] });
}
}
files["lib/connection"]=(exports,require)=>{"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.watchScope = watchScope;
exports.offlineNotice = offlineNotice;
const scope_1 = require("./scope");
// Recheck the device even when Wi-Fi is up. Cached UI and navigator.onLine
// cannot tell whether the physical microscope answers.
function watchScope(change) {
    let checking = false;
    async function check() {
        if (checking || document.hidden)
            return;
        checking = true;
        let online = false;
        for (let attempt = 0; attempt < 2; attempt++) {
            try {
                await (0, scope_1.readPosition)(attempt ? 3000 : 5000);
                online = true;
                break;
            }
            catch {
                if (!attempt)
                    await new Promise(resolve => setTimeout(resolve, 90));
            }
        }
        checking = false;
        change(online);
    }
    document.addEventListener('visibilitychange', check);
    window.addEventListener('online', check);
    window.addEventListener('pageshow', check);
    window.addEventListener('ts-recheck', check);
    window.setInterval(check, 6000);
    void check();
}
let announced = false;
const key = 'ts.disconnected';
function offlineNotice(online) {
    try {
        announced = sessionStorage.getItem(key) === 'yes';
    }
    catch { }
    if (online) {
        announced = false;
        try {
            sessionStorage.removeItem(key);
        }
        catch { }
    }
    else if (!announced) {
        announced = true;
        try {
            sessionStorage.setItem(key, 'yes');
        }
        catch { }
        return 'Microscope offline. It may be powered off or disconnected. Saved slides and Study are still available.';
    }
    return '';
}
}
files["lib/cursor"]=(exports,require)=>{"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.installCursor = installCursor;
// One frame clock for native and shadow DOM. The centre follows the actual hit
// point, while the halo eases into position independently of event frequency.
function installCursor(host) {
    const media = matchMedia('(any-pointer:fine) and (forced-colors:none) and (prefers-reduced-motion:no-preference)');
    const cursor = document.createElement('div');
    cursor.id = 'ts-cursor';
    cursor.setAttribute('aria-hidden', 'true');
    document.body.append(cursor);
    let x = 0, y = 0, tx = 0, ty = 0, frame = 0, last = 0, visible = false;
    function hide() {
        if (!visible)
            return;
        visible = false;
        document.documentElement.removeAttribute('data-follow');
        host.removeAttribute('data-follow');
        cancelAnimationFrame(frame);
        frame = 0;
        last = 0;
    }
    function render(now) {
        frame = 0;
        const dt = last ? Math.max(1, Math.min(64, now - last)) : 16;
        last = now;
        const ease = 1 - Math.exp(-dt / 88);
        x += (tx - x) * ease;
        y += (ty - y) * ease;
        if (Math.hypot(tx - x, ty - y) > .2)
            frame = requestAnimationFrame(render);
        else {
            x = tx;
            y = ty;
            last = 0;
        }
        cursor.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
        cursor.style.setProperty('--dx', (tx - x) + 'px');
        cursor.style.setProperty('--dy', (ty - y) + 'px');
    }
    function follow(e) {
        if (e.pointerType !== 'mouse' || !media.matches || document.documentElement.dataset.tsStill === 'true' || !host.isConnected || !cursor.offsetWidth)
            return hide();
        let over = false, dark = false;
        for (const node of e.composedPath()) {
            if (!(node instanceof Element))
                continue;
            if (node.matches('canvas,iframe,textarea,input:not([type=checkbox],[type=radio],[type=file],[type=button],[type=submit]),[contenteditable=true],.view-stage,.puck,.focus,.specimen,.pai-sketch-stage,.pai-osd-stage,.stream-display,.pai-view,.pai-stream,[draggable=true],:disabled,dialog'))
                return hide();
            if (node.matches('.night,.scan-panes,.pai-stream-container'))
                dark = true;
            if (node.matches('button,a[href],summary,label,input,select,[role=button],[role=tab],[role=option],.pai-cardItem,.pai-osd-item,.uk-button'))
                over = true;
        }
        const contrast = dark ? 'dark' : 'light';
        if (cursor.dataset.surface !== contrast)
            cursor.dataset.surface = contrast;
        tx = e.clientX;
        ty = e.clientY;
        if (!visible) {
            visible = true;
            x = tx;
            y = ty;
            document.documentElement.setAttribute('data-follow', '');
            host.setAttribute('data-follow', '');
        }
        const mode = over ? (e.buttons ? 'pressed' : 'over') : 'idle';
        if (cursor.dataset.mode !== mode)
            cursor.dataset.mode = mode;
        if (!frame)
            frame = requestAnimationFrame(render);
    }
    for (const name of ['pointermove', 'pointerdown', 'pointerup', 'pointerover'])
        window.addEventListener(name, follow, true);
    document.addEventListener('pointerout', e => { if (!e.relatedTarget)
        hide(); }, true);
    document.addEventListener('visibilitychange', hide);
    window.addEventListener('blur', hide);
    media.addEventListener?.('change', hide);
    new MutationObserver(() => { if (document.documentElement.dataset.tsStill === 'true')
        hide(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-ts-still'] });
}
}
files["lib/db"]=(exports,require)=>{"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.defaults = void 0;
exports.database = database;
exports.thumbnail = thumbnail;
exports.addSlide = addSlide;
const dexie_1 = require("dexie");
exports.defaults = { name: '', grade: '', subject: 'Biology', stain: '', topic: '' };
const name = 'openflexure-pop-library';
function dexie() {
    const db = new dexie_1.default(name);
    db.version(1).stores({ slides: 'id', media: 'id' });
    const slides = db.table('slides'), media = db.table('media');
    return { all: () => slides.toArray(), content: id => media.get(id), save: (s, c) => db.transaction('rw', slides, media, async () => {
            if (c)
                await media.put(c);
            await slides.put(s);
        }) };
}
// Same schema for the offline installer when npm packages are unavailable.
function native() {
    const open = new Promise((resolve, reject) => {
        const req = indexedDB.open(name, 10);
        req.onupgradeneeded = () => { for (const table of ['slides', 'media'])
            req.result.createObjectStore(table, { keyPath: 'id' }); };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
    });
    async function read(table, key) {
        const db = await open;
        return new Promise((resolve, reject) => {
            const object = db.transaction(table).objectStore(table);
            const req = key ? object.get(key) : object.getAll();
            req.onsuccess = () => resolve(req.result);
            req.onerror = () => reject(req.error);
        });
    }
    return { all: () => read('slides'), content: id => read('media', id), async save(s, c) {
            const db = await open;
            await new Promise((resolve, reject) => {
                const tx = db.transaction(['slides', 'media'], 'readwrite');
                tx.oncomplete = () => resolve();
                tx.onabort = () => reject(tx.error || Error('Storage full. Free space and retry.'));
                if (c)
                    tx.objectStore('media').put(c);
                tx.objectStore('slides').put(s);
            });
        } };
}
let repo;
function database() { return repo ??= (dexie_1.default ? dexie() : native()); }
async function thumbnail(blob) {
    const img = await createImageBitmap(blob);
    try {
        const ratio = Math.min(1, 560 / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * ratio));
        canvas.height = Math.max(1, Math.round(img.height * ratio));
        const ctx = canvas.getContext('2d');
        if (!ctx)
            throw Error('Cannot create preview.');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        return await new Promise((resolve, reject) => canvas.toBlob(b => b ? resolve(b) : reject(Error('Invalid image.')), 'image/webp', .88));
    }
    finally {
        img.close();
    }
}
async function addSlide(info, photo, tiles, dzi) {
    if (!info.name.trim() || info.um !== undefined && (!(info.um > 0) || !Number.isFinite(info.um)))
        throw Error('Enter a slide name and a positive calibration, or leave calibration empty.');
    const id = Date.now().toString(36) + '-' + Math.random().toString(36).slice(2);
    const slide = { ...info, id, created: Date.now(), thumb: await thumbnail(photo), notes: '', pins: [], dzi };
    await database().save(slide, tiles ? { id, tiles } : { id, image: photo });
    return slide;
}
}
files["lib/jog"]=(exports,require)=>{"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Jog = exports.MAX_JOG = exports.zero = void 0;
exports.displacement = displacement;
const zero = () => ({ x: 0, y: 0, z: 0 });
exports.zero = zero;
exports.MAX_JOG = 200;
const period = 125;
// Normalised offsets, positive Y upwards. Keep the centre steady and give
// the focus wheel a finer response over the first half of its travel.
function displacement(x, y, focus, fine = false) {
    if (focus)
        x = 0;
    const radius = Math.hypot(x, y);
    if (radius <= .04)
        return (0, exports.zero)();
    const travel = (Math.min(radius, 1) - .04) / .96;
    const scale = fine ? 20 : exports.MAX_JOG;
    const steps = Math.max(1, Math.round(scale * (focus ? travel * travel : travel)));
    return focus ? { x: 0, y: 0, z: Math.sign(y) * steps } :
        { x: Math.round(x / radius * steps), y: Math.round(y / radius * steps), z: 0 };
}
function moving(p) { return !!(p.x || p.y || p.z); }
// Send the first displacement immediately. Position reads are telemetry,
// never a prerequisite for every repeat. Do not queue motor commands.
class Jog {
    device;
    update;
    fault;
    timer = 0;
    active = false;
    outstanding = false;
    reading = false;
    sent = -Infinity;
    generation = 0;
    target = (0, exports.zero)();
    stopping = 0;
    get busy() { return this.active || this.outstanding || this.stopping > 0; }
    constructor(device, update, fault) {
        this.device = device;
        this.update = update;
        this.fault = fault;
    }
    start(delta) {
        if (this.busy)
            return false;
        this.active = true;
        ++this.generation;
        this.target = delta;
        this.schedule();
        return true;
    }
    change(delta) {
        if (!this.active)
            return;
        const wasMoving = moving(this.target);
        this.target = delta;
        if (!moving(delta) && wasMoving) {
            clearTimeout(this.timer);
            this.timer = 0;
            ++this.generation;
            this.sendStop();
        }
        else
            this.schedule();
    }
    schedule() {
        if (!this.active || this.timer || this.outstanding || this.stopping || !moving(this.target))
            return;
        const delay = period - (performance.now() - this.sent);
        if (delay <= 0) {
            void this.tick();
            return;
        }
        this.timer = window.setTimeout(() => { this.timer = 0; this.schedule(); }, Math.ceil(delay));
    }
    async refresh(id) {
        if (this.reading)
            return;
        this.reading = true;
        try {
            const p = await this.device.position();
            if (id === this.generation)
                this.update(p);
        }
        catch (e) {
            if (id === this.generation) {
                this.stop();
                this.fault(String(e));
            }
        }
        finally {
            this.reading = false;
        }
    }
    async tick() {
        const id = this.generation;
        this.outstanding = true;
        this.sent = performance.now();
        try {
            await this.device.jog(this.target);
            if (id === this.generation)
                void this.refresh(id);
        }
        catch (e) {
            if (id === this.generation) {
                this.stop();
                this.fault(String(e));
            }
        }
        finally {
            if (id !== this.generation)
                this.sendStop();
            this.outstanding = false;
            this.schedule();
        }
    }
    sendStop() {
        this.stopping++;
        void this.device.stop().catch(() => this.fault('Stop could not be confirmed. Check the microscope.')).finally(() => {
            this.stopping--;
            this.schedule();
        });
    }
    stop() {
        if (!this.active)
            return;
        clearTimeout(this.timer);
        this.timer = 0;
        this.active = false;
        this.generation++;
        this.target = (0, exports.zero)();
        this.sendStop();
    }
}
exports.Jog = Jog;
}
files["lib/media"]=(exports,require)=>{"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.asset = void 0;
exports.metadata = metadata;
const script = document.currentScript;
const asset = (path) => new URL(path, script.src).href;
exports.asset = asset;
function metadata() {
    return fetch((0, exports.asset)('manifest.json')).then(r => r.json());
}
}
files["lib/menus"]=(exports,require)=>{"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.installMenus = installMenus;
// Render the existing select's options outside scrolling panels. Keep the
// original control, value, form submission and Vue/React event bindings.
function installMenus(host) {
    const menu = document.createElement('div');
    menu.id = 'ts-options';
    menu.hidden = true;
    menu.setAttribute('role', 'listbox');
    document.body.append(menu);
    let field = null, index = 0, query = '', typed = 0;
    function close(restore = false) {
        if (!field)
            return;
        const old = field;
        field = null;
        old.removeAttribute('aria-controls');
        old.removeAttribute('aria-expanded');
        menu.hidden = true;
        menu.replaceChildren();
        if (restore)
            old.focus({ preventScroll: true });
    }
    function highlight(i) {
        const rows = Array.from(menu.children);
        if (!rows[i] || rows[i].hasAttribute('disabled'))
            return;
        index = i;
        rows.forEach((r, k) => { r.tabIndex = k === i ? 0 : -1; });
        rows[i].focus({ preventScroll: true });
        rows[i].scrollIntoView({ block: 'nearest' });
    }
    function show(select) {
        close();
        const options = Array.from(select.options);
        if (!options.some(o => !o.hidden && !o.matches(':disabled')))
            return;
        field = select;
        query = '';
        select.focus({ preventScroll: true });
        select.setAttribute('aria-controls', menu.id);
        select.setAttribute('aria-expanded', 'true');
        menu.setAttribute('aria-label', select.getAttribute('aria-label') || select.labels?.[0]?.firstChild?.textContent?.trim() || 'Options');
        options.forEach((o, i) => {
            const row = document.createElement('button');
            row.type = 'button';
            row.textContent = o.label;
            row.hidden = o.hidden;
            row.disabled = o.matches(':disabled') || o.hidden;
            row.setAttribute('role', 'option');
            row.setAttribute('aria-selected', String(o.selected));
            row.onclick = () => {
                const changed = select.selectedIndex !== i;
                select.selectedIndex = i;
                close(true);
                if (changed)
                    for (const name of ['input', 'change'])
                        select.dispatchEvent(new Event(name, { bubbles: true, composed: true }));
            };
            menu.append(row);
        });
        const r = select.getBoundingClientRect(), below = innerHeight - r.bottom - 16;
        const up = below < Math.min(260, options.length * 44 + 20) && r.top > below;
        const w = Math.min(innerWidth - 24, Math.max(184, r.width));
        menu.style.cssText = 'width:' + w + 'px;left:' + Math.max(12, Math.min(r.left, innerWidth - w - 12)) + 'px;max-height:' + Math.max(44, Math.min(320, up ? r.top - 16 : below)) + 'px;' + (up ? 'bottom:' + (innerHeight - r.top + 6) : 'top:' + (r.bottom + 6)) + 'px';
        menu.hidden = false;
        highlight(options.findIndex(o => o.selected && !o.hidden && !o.matches(':disabled')) < 0 ? options.findIndex(o => !o.hidden && !o.matches(':disabled')) : select.selectedIndex);
    }
    function target(e) {
        const el = e.composedPath()[0];
        return el instanceof HTMLSelectElement && !el.multiple && el.size <= 1 && !el.disabled && !el.closest('dialog') && (el.getRootNode() === host.shadowRoot || el.closest('#app')) ? el : null;
    }
    window.addEventListener('pointerdown', e => {
        if (e.composedPath().includes(menu))
            return;
        const s = target(e);
        if (!s || e.button !== 0 || e.pointerType === 'touch') {
            close();
            return;
        }
        e.preventDefault();
        if (s === field)
            close(true);
        else
            show(s);
    }, true);
    window.addEventListener('mousedown', e => { if (target(e) && e.button === 0 && field)
        e.preventDefault(); }, true);
    window.addEventListener('keydown', e => {
        const s = target(e);
        if (s && ['Enter', ' ', 'ArrowDown', 'ArrowUp'].includes(e.key)) {
            e.preventDefault();
            e.stopPropagation();
            show(s);
            return;
        }
        if (!field)
            return;
        if (e.key === 'Tab') {
            close(true);
            return;
        }
        if (e.key === 'Escape') {
            e.preventDefault();
            e.stopPropagation();
            close(true);
            return;
        }
        if (!e.composedPath().includes(menu))
            return;
        const rows = Array.from(menu.children);
        if (['ArrowUp', 'ArrowDown', 'Home', 'End'].includes(e.key)) {
            e.preventDefault();
            e.stopPropagation();
            const d = e.key === 'ArrowUp' || e.key === 'End' ? -1 : 1;
            let n = e.key === 'Home' ? -1 : e.key === 'End' ? rows.length : index;
            for (let k = 0; k < rows.length; k++) {
                n = (n + d + rows.length) % rows.length;
                if (!rows[n].disabled) {
                    highlight(n);
                    break;
                }
            }
        }
        else if (e.key.length === 1 && e.key !== ' ' && !e.ctrlKey && !e.metaKey) {
            query = (Date.now() - typed > 600 ? '' : query) + e.key.toLowerCase();
            typed = Date.now();
            highlight(rows.findIndex(r => !r.disabled && r.textContent?.toLowerCase().startsWith(query)));
        }
    }, true);
    const dismiss = () => close();
    window.addEventListener('resize', dismiss);
    window.addEventListener('blur', dismiss);
    const scroll = (e) => { if (field && !e.composedPath().includes(menu))
        close(); };
    window.addEventListener('scroll', scroll, true);
    host.shadowRoot?.addEventListener('scroll', scroll, true);
}
}
files["lib/mockScope"]=(exports,require)=>{"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MockScope = void 0;
exports.mockScanner = mockScanner;
class MockScope {
    source;
    p = { x: 0, y: 0, z: 0 };
    stream = '';
    constructor(source) {
        this.source = source;
        if (source)
            this.stream = URL.createObjectURL(source);
    }
    async position() { return { ...this.p }; }
    async jog(delta) { for (const k of ['x', 'y', 'z'])
        this.p[k] += delta[k]; }
    async stop() { }
    async park() { this.p = { x: 0, y: 0, z: 0 }; }
    async autofocus() { await new Promise(r => setTimeout(r, 700)); }
    async capture() { if (!this.source)
        throw Error('Import a real photo before simulating capture.'); return this.source; }
    dispose() { if (this.stream)
        URL.revokeObjectURL(this.stream); }
}
exports.MockScope = MockScope;
function mockScanner() {
    let start = 0, cancelled = false, selected = 'histo';
    return {
        async workflows() { return { histo: 'Histo Scan', snake: 'Snake Scan', raster: 'Raster Scan', chip: 'C-Chip Scan' }; },
        async select(key) { selected = key; },
        async workflow() { return selected; },
        async active() { return start && !cancelled && Date.now() - start < 9000 ? 'demo' : undefined; },
        async start() { start = Date.now(); cancelled = false; return 'demo'; },
        async progress() {
            const elapsed = Date.now() - start;
            return { status: cancelled ? 'cancelled' : elapsed >= 9000 ? 'completed' : 'running', image_count: Math.min(20, Math.floor(elapsed / 400)), scan_phase: elapsed >= 8000 ? 'Stitching' : 'Scanning' };
        },
        async cancel() { cancelled = true; }
    };
}
}
files["lib/motion"]=(exports,require)=>{"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.spring = void 0;
exports.useStill = useStill;
const react_1 = require("motion/react");
const settings_1 = require("../stores/settings");
exports.spring = { stiffness: 260, damping: 22 };
function useStill() {
    const system = (0, react_1.useReducedMotion)();
    const { reduce, low } = (0, settings_1.useSettings)();
    return !!system || reduce || low;
}
}
files["lib/navigation"]=(exports,require)=>{"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.paths = void 0;
exports.readPage = readPage;
exports.navigate = navigate;
exports.watchHeader = watchHeader;
// Only allow known pages. Never restore an unlocked teacher session from history.
exports.paths = {
    home: '/', library: '/library', study: '/study', gate: '/scope', report: '/create',
    preferences: '/settings', viewer: '/viewer', scan: '/scan',
    gallery: '/gallery', 'ask-ai': '/ask-ai', 'ask-ai-qr': '/qr-share',
    'zap-sketch': '/sketch', measure: '/measure', stain: '/stain-lab', osd: '/zoom-lab',
    about: '/about', logging: '/logging', view: '/view', control: '/control',
    'slide-scan': '/slide-scan', settings: '/device-settings', power: '/power'
};
function readPage() {
    const path = (location.pathname || '/').replace(/\/$/, '') || '/';
    return Object.keys(exports.paths).find(key => exports.paths[key] === path) || 'home';
}
function navigate(key, replace = false) {
    const path = exports.paths[key === 'live' ? 'gate' : key];
    if (!path)
        return;
    if (location.pathname !== path || location.hash || location.href?.endsWith('#') || location.search) {
        history[replace ? 'replaceState' : 'pushState'](null, '', path);
    }
    const title = path.slice(1).replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
    document.title = title ? title + ' · ThinkScope' : 'ThinkScope';
}
// Ignore small wheel reversals and bounce at the top of touch scroll areas.
function watchHeader(scroll, bar, onHide) {
    let base = 0, hidden = false;
    function update() {
        const y = Math.max(0, scroll.scrollTop || 0);
        if (y > 8 && Math.abs(y - base) < 10)
            return;
        const next = y > 48 && y > base;
        base = y;
        if (hidden === next)
            return;
        hidden = next;
        if (hidden) {
            bar.setAttribute('data-away', '');
            onHide?.();
        }
        else
            bar.removeAttribute('data-away');
    }
    scroll.addEventListener('scroll', update, { passive: true });
    return () => { scroll.removeEventListener('scroll', update); bar.removeAttribute('data-away'); };
}
}
files["lib/osd"]=(exports,require)=>{"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.loadOSD = loadOSD;
let pending;
function loadOSD() {
    if (!pending) {
        const url = '/assets/openseadragon-CzP_Un2C.js';
        pending = __nativeImport(url).then(module => {
            const loader = module.default || module.t;
            const osd = loader?.Viewer ? loader : loader();
            if (!osd?.Viewer)
                throw Error('OpenSeadragon unavailable.');
            return osd;
        }).catch(error => { pending = undefined; throw error; });
    }
    return pending;
}
}
files["lib/pin"]=(exports,require)=>{"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.verifyPin = verifyPin;
exports.changePin = changePin;
const bcryptjs_1 = require("bcryptjs");
const media_1 = require("./media");
let until = 0, tries = 0;
// UI confirmation only. No PIN or unlock stored by the browser.
async function verifyPin(code) {
    if (Date.now() < until)
        throw Error('Wait 30 seconds before trying again.');
    if (!/^\d{6,12}$/.test(code))
        return false;
    const r = await fetch((0, media_1.asset)('teacher.json'), { cache: 'no-store' });
    if (!r.ok)
        throw Error('Teacher PIN is not configured. Run the site installer on the Jetson.');
    const { hash } = await r.json();
    if (!hash)
        throw Error('Teacher PIN is not configured.');
    const local = JSON.parse(localStorage.getItem("ts.localGate") || "null");
    const match = await bcryptjs_1.default.compare(code, local?.base === hash ? local.hash : hash);
    if (match)
        verifiedBase = hash;
    if (match)
        tries = 0;
    else if (++tries >= 5) {
        tries = 0;
        until = Date.now() + 30000;
    }
    return match;
}
async function changePin(current, next) {
    if (!/^\d{6,12}$/.test(next))
        throw Error('Use 6 to 12 digits.');
    if (!await verifyPin(current))
        throw Error('Current PIN did not match.');
    const hash = await bcryptjs_1.default.hash(next, 12);
    localStorage.setItem('ts.localGate', JSON.stringify({ base: verifiedBase, hash }));
}
let verifiedBase = '';
}
files["lib/scope"]=(exports,require)=>{"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.scanner = exports.scope = void 0;
exports.enabled = enabled;
exports.openTool = openTool;
exports.imageBody = imageBody;
exports.readPosition = readPosition;
exports.gallery = gallery;
exports.dataPath = dataPath;
exports.remoteImage = remoteImage;
exports.remoteXml = remoteXml;
exports.previewUrl = previewUrl;
const jog_1 = require("./jog");
// Verified against the OpenFlexure v3 schema and the installed Vue controls.
// The PIN is a UI gate only. Enforce permissions on the device for shared networks.
function enabled(key) {
    const link = document.getElementById(key + '-tab-icon');
    return link && !link.matches('.uk-disabled,[aria-disabled="true"],[hidden],:disabled') ? link : null;
}
function openTool(key, leave) {
    const link = enabled(key);
    if (!link)
        return false;
    leave();
    link.click();
    link.focus({ preventScroll: true });
    return true;
}
const base = '/api/v3/';
async function request(path, body, keepalive = false, timeout = 6000, signal) {
    const controller = new AbortController();
    const abort = () => controller.abort();
    if (signal?.aborted)
        abort();
    signal?.addEventListener('abort', abort);
    const timer = setTimeout(abort, timeout);
    try {
        const res = await fetch(base + path, { signal: controller.signal, cache: 'no-store', keepalive,
            ...(body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {}) });
        if (!res.ok)
            throw Error('Microscope returned ' + res.status + ' for ' + path.split('/')[0] + '. Check the connection and try again.');
        return res;
    }
    finally {
        clearTimeout(timer);
        signal?.removeEventListener('abort', abort);
    }
}
async function action(path, input, keepalive = false) {
    let task = await (await request(path, input, keepalive)).json();
    if (!task?.id)
        throw Error('No action acknowledgement from the microscope.');
    const id = encodeURIComponent(task.id);
    const start = Date.now();
    while (task.status !== 'completed') {
        if (['error', 'cancelled', 'failed'].includes(task.status || ''))
            throw Error(task.error?.detail || 'The microscope did not complete this action.');
        if (Date.now() - start > 90000)
            throw Error('Action timed out. Check OpenFlexure before retrying.');
        await new Promise(r => setTimeout(r, path === 'stage/jog' ? 45 : 250));
        task = await (await request('action_invocations/' + id)).json();
    }
    return { id, href: task.output?.href };
}
async function imageBody(r) {
    const b = await r.blob();
    if (!b.size || !b.type.startsWith('image/'))
        throw Error('No image returned. Check the camera or scan.');
    return b;
}
// A status read can tolerate slow Wi-Fi. Keep the live control deadline separate.
async function readPosition(timeout = 2600) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeout);
    try {
        const response = await fetch(base + 'stage/position', { signal: controller.signal, cache: 'no-store' });
        if (!response.ok)
            throw Error('Position unavailable.');
        const p = await response.json();
        if (!['x', 'y', 'z'].every(k => Number.isFinite(p?.[k])))
            throw Error('Stage position is unavailable.');
        return { x: p.x, y: p.y, z: p.z };
    }
    finally {
        clearTimeout(timer);
    }
}
exports.scope = {
    stream: base + 'camera/mjpeg_stream',
    position: () => readPosition(),
    async jog(delta) {
        if (![delta.x, delta.y, delta.z].every(Number.isInteger) || Math.hypot(delta.x, delta.y, delta.z) > jog_1.MAX_JOG + .71)
            throw Error('Jog outside step limit.');
        await action('stage/jog', delta);
    },
    async stop() { await request('stage/jog', { stop: true }, true); },
    async park() { await action('stage/move_to_origin', {}); },
    async autofocus() { await action('autofocus/fast_autofocus', { dz: 2000 }); },
    async capture(retain) {
        const { id, href } = await action('camera/capture', { capture_mode: 'standard', image_format: 'jpeg', retain_image: retain });
        let file = 'action_invocations/' + id + '/output';
        if (href) {
            const u = new URL(href, location.origin);
            if (u.origin === location.origin && u.pathname.startsWith(base))
                file = u.pathname.slice(base.length) + u.search;
        }
        return imageBody(await request(file, undefined, false, 30000));
    }
};
async function gallery() {
    const items = await (await request('gallery/list_data')).json();
    if (!Array.isArray(items))
        throw Error('Could not read the microscope gallery.');
    return items.filter(i => i?.path && (i.card_type === 'Capture' || i.gallery_info?.dzi || i.gallery_info?.stitched_jpeg)).reverse();
}
function dataPath(path) {
    const parts = path.split('/').filter(Boolean);
    if (!parts.length || parts.some(p => p === '..' || p === '.' || p.includes('\\')))
        throw Error('Invalid gallery path.');
    return 'data/' + parts.map(encodeURIComponent).join('/');
}
function remoteImage(path, signal) {
    return request(dataPath(path), undefined, false, 30000, signal).then(imageBody);
}
async function remoteXml(path, signal) {
    return (await request(dataPath(path), undefined, false, 10000, signal)).text();
}
function previewUrl(stamp) {
    return base + 'smart_scan/latest_preview_stitch.jpg?t=' + encodeURIComponent(stamp);
}
const scanPath = 'smart_scan/sample_scan';
exports.scanner = {
    async workflows() {
        const values = await (await request('smart_scan/workflow_display_names')).json();
        if (!values || typeof values !== 'object' || Array.isArray(values))
            throw Error('Workflow list unavailable.');
        return values;
    },
    async select(key) {
        const options = await this.workflows();
        if (!Object.hasOwn(options, key))
            throw Error('Workflow unavailable on this microscope.');
        if (await this.active())
            throw Error('A scan is already running.');
        if (await this.workflow() !== key) {
            // VERIFY the v3 setting write on the connected microscope before live use.
            const response = await fetch(base + 'smart_scan/workflow_name', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(key), signal: AbortSignal.timeout(6000) });
            if (!response.ok || await this.workflow() !== key)
                throw Error('The microscope did not confirm the selected workflow.');
        }
    },
    async workflow() {
        const name = await (await request('smart_scan/workflow_name')).json();
        if (typeof name !== 'string' || !name)
            throw Error('Choose a workflow in the microscope settings.');
        return name;
    },
    async active() {
        const tasks = await (await request(scanPath)).json();
        return tasks.find(t => t.status === 'running' || t.status === 'pending')?.id;
    },
    async start(name) {
        if (!/^[a-zA-Z0-9_-]{1,48}$/.test(name))
            throw Error('Use letters, numbers, underscores or hyphens.');
        const task = await (await request(scanPath, { scan_name: name })).json();
        if (!task?.id)
            throw Error('Missing scan acknowledgement. Check the microscope before restarting.');
        return task.id;
    },
    async progress(id) {
        const task = await (await request('action_invocations/' + encodeURIComponent(id))).json();
        if (!task.status)
            throw Error('Missing scan status.');
        if (task.status === 'failed')
            task.status = 'error';
        const state = { status: task.status, error: task.error?.detail };
        if (task.status === 'pending' || task.status === 'error' || task.status === 'cancelled')
            return state;
        const details = await request('smart_scan/latest_scan_live_details').then(r => r.json()).catch(() => null);
        return { ...details, ...state };
    },
    async cancel(id) {
        const response = await fetch(base + 'action_invocations/' + encodeURIComponent(id), { method: 'DELETE', signal: AbortSignal.timeout(8000) });
        if (!response.ok)
            throw Error('Cancellation not confirmed. Check the microscope.');
    }
};
}
files["lib/tiles"]=(exports,require)=>{"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.plan = plan;
exports.importScan = importScan;
const scope_1 = require("./scope");
const db_1 = require("./db");
function plan(width, height, tileSize, tileOverlap) {
    if (![width, height, tileSize, tileOverlap].every(Number.isSafeInteger) || Math.min(width, height, tileSize) < 1 || tileOverlap < 0 || tileOverlap >= tileSize)
        throw Error('Invalid scan dimensions.');
    const max = Math.ceil(Math.log2(Math.max(width, height)));
    const paths = [];
    for (let l = 0; l <= max; l++) {
        const scale = 2 ** (max - l) * tileSize;
        for (let x = 0; x < Math.ceil(width / scale); x++)
            for (let y = 0; y < Math.ceil(height / scale); y++) {
                if (paths.length >= 6000)
                    throw Error('Scan exceeds 6,000 tiles. Choose the stitched photo or open Zoom Lab.');
                paths.push(l + '/' + x + '_' + y);
            }
    }
    return paths;
}
async function importScan(r, info, progress, signal) {
    const path = r.path + '/' + r.gallery_info.dzi;
    const xml = new DOMParser().parseFromString(await (0, scope_1.remoteXml)(path, signal), 'application/xml');
    const root = xml.documentElement, size = root.getElementsByTagNameNS('*', 'Size')[0];
    const format = root.getAttribute('Format') || '';
    if (!size || !/^jpe?g$|^png$|^webp$/i.test(format) || !path.toLowerCase().endsWith('.dzi'))
        throw Error('Unsupported Deep Zoom scan.');
    const width = Number(size.getAttribute('Width')), height = Number(size.getAttribute('Height'));
    const tileSize = Number(root.getAttribute('TileSize')), tileOverlap = Number(root.getAttribute('Overlap'));
    const paths = plan(width, height, tileSize, tileOverlap), tiles = {};
    let next = 0, done = 0, bytes = 0;
    async function worker() {
        while (next < paths.length && !signal.aborted) {
            const key = paths[next++];
            const b = await (0, scope_1.remoteImage)(path.slice(0, -4) + '_files/' + key + '.' + format, signal);
            bytes += b.size;
            if (bytes > 200 * 1024 * 1024)
                throw Error('Scan exceeds the 200 MB offline limit. Use the stitched photo.');
            tiles[key] = b;
            progress('Saving tile ' + (++done) + ' of ' + paths.length);
        }
    }
    await Promise.all([worker(), worker(), worker()]);
    if (signal.aborted)
        throw Error('Import cancelled.');
    const level = Math.min(Math.ceil(Math.log2(tileSize)), Math.ceil(Math.log2(Math.max(width, height))));
    return (0, db_1.addSlide)(info, tiles[level + '/0_0'], tiles, { width, height, tileSize, tileOverlap });
}
}
files["stores/settings"]=(exports,require)=>{"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.useSettings = void 0;
const zustand_1 = require("zustand");
function read(key) { try {
    return localStorage.getItem('ts.' + key);
}
catch {
    return null;
} }
function save(key, v) { try {
    localStorage.setItem('ts.' + key, v);
}
catch { /* Session only */ } }
const mode = read('mode');
exports.useSettings = (0, zustand_1.create)((set, get) => ({
    demo: read('demo') === 'true', low: read('low') === 'true', reduce: read('reduce') === 'true',
    mode: mode === 'quiet' || mode === 'off' ? mode : 'full',
    setMode(v) { save('mode', v); set({ mode: v }); },
    toggle(key) { const next = !get()[key]; set({ [key]: next }); save(key, String(next)); }
}));
}
resolve("main")
}).call({});
