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
!function(n,t){"object"==typeof exports&&"undefined"!=typeof module?t(exports):"function"==typeof define&&define.amd?define(["exports"],t):t((n||self).preact={})}(this,function(n){var t,i,e,o,r,f,u,c,s,a,h,p,l,y="http://www.w3.org/2000/svg",v="http://www.w3.org/1999/xhtml",d=null,w=void 0,g={},_=[],b=/acit|ex(?:s|g|n|p|$)|rph|grid|ows|mnc|ntw|ine[ch]|zoo|^ord|itera/i,m=Array.isArray;function k(n,t){for(var i in t)n[i]=t[i];return n}function x(n){n&&n.parentNode&&n.parentNode.removeChild(n)}function S(n,i,e){var o,r,f,u={};for(f in i)"key"==f?o=i[f]:"ref"==f?r=i[f]:u[f]=i[f];if(arguments.length>2&&(u.children=arguments.length>3?t.call(arguments,2):e),"function"==typeof n&&n.defaultProps!=d)for(f in n.defaultProps)u[f]===w&&(u[f]=n.defaultProps[f]);return M(n,u,o,r,d)}function M(n,t,o,r,f){var u={type:n,props:t,key:o,ref:r,__k:d,__:d,__b:0,__e:d,__c:d,constructor:w,__v:f==d?++e:f,__i:-1,__u:0};return f==d&&i.vnode!=d&&i.vnode(u),u}function T(n){return n.children}function $(n,t){this.props=n,this.context=t}function C(n,t){if(t==d)return n.__?C(n.__,n.__i+1):d;for(var i;t<n.__k.length;t++)if((i=n.__k[t])!=d&&i.__e!=d)return i.__e;return"function"==typeof n.type?C(n):d}function I(n){var t,i;if((n=n.__)!=d&&n.__c!=d){for(n.__e=n.__c.base=d,t=0;t<n.__k.length;t++)if((i=n.__k[t])!=d&&i.__e!=d){n.__e=n.__c.base=i.__e;break}return I(n)}}function P(n){(!n.__d&&(n.__d=!0)&&r.push(n)&&!j.__r++||f!=i.debounceRendering)&&((f=i.debounceRendering)||u)(j)}function j(){for(var n,t,e,o,f,u,s,a=1;r.length;)r.length>a&&r.sort(c),n=r.shift(),a=r.length,n.__d&&(e=void 0,o=void 0,f=(o=(t=n).__v).__e,u=[],s=[],t.__P&&((e=k({},o)).__v=o.__v+1,i.vnode&&i.vnode(e),V(t.__P,e,o,t.__n,t.__P.namespaceURI,32&o.__u?[f]:d,u,f==d?C(o):f,!!(32&o.__u),s),e.__v=o.__v,e.__.__k[e.__i]=e,B(u,e,s),o.__e=o.__=null,e.__e!=f&&I(e)));j.__r=0}function A(n,t,i,e,o,r,f,u,c,s,a){var h,p,l,y,v,b,m,k=e&&e.__k||_,x=t.length;for(c=H(i,t,k,c,x),h=0;h<x;h++)(l=i.__k[h])!=d&&(p=-1==l.__i?g:k[l.__i]||g,l.__i=h,b=V(n,l,p,o,r,f,u,c,s,a),y=l.__e,l.ref&&p.ref!=l.ref&&(p.ref&&G(p.ref,d,l),a.push(l.ref,l.__c||y,l)),v==d&&y!=d&&(v=y),(m=!!(4&l.__u))||p.__k===l.__k?c=L(l,c,n,m):"function"==typeof l.type&&b!==w?c=b:y&&(c=y.nextSibling),l.__u&=-7);return i.__e=v,c}function H(n,t,i,e,o){var r,f,u,c,s,a=i.length,h=a,p=0;for(n.__k=new Array(o),r=0;r<o;r++)(f=t[r])!=d&&"boolean"!=typeof f&&"function"!=typeof f?(c=r+p,(f=n.__k[r]="string"==typeof f||"number"==typeof f||"bigint"==typeof f||f.constructor==String?M(d,f,d,d,d):m(f)?M(T,{children:f},d,d,d):f.constructor==w&&f.__b>0?M(f.type,f.props,f.key,f.ref?f.ref:d,f.__v):f).__=n,f.__b=n.__b+1,s=f.__i=F(f,i,c,h),u=d,-1!=s&&(h--,(u=i[s])&&(u.__u|=2)),u==d||u.__v==d?(-1==s&&(o>a?p--:o<a&&p++),"function"!=typeof f.type&&(f.__u|=4)):s!=c&&(s==c-1?p--:s==c+1?p++:(s>c?p--:p++,f.__u|=4))):n.__k[r]=d;if(h)for(r=0;r<a;r++)(u=i[r])!=d&&0==(2&u.__u)&&(u.__e==e&&(e=C(u)),J(u,u));return e}function L(n,t,i,e){var o,r;if("function"==typeof n.type){for(o=n.__k,r=0;o&&r<o.length;r++)o[r]&&(o[r].__=n,t=L(o[r],t,i,e));return t}n.__e!=t&&(e&&(t&&n.type&&!t.parentNode&&(t=C(n)),i.insertBefore(n.__e,t||d)),t=n.__e);do{t=t&&t.nextSibling}while(t!=d&&8==t.nodeType);return t}function F(n,t,i,e){var o,r,f,u=n.key,c=n.type,s=t[i],a=s!=d&&0==(2&s.__u);if(s===d&&null==n.key||a&&u==s.key&&c==s.type)return i;if(e>(a?1:0))for(o=i-1,r=i+1;o>=0||r<t.length;)if((s=t[f=o>=0?o--:r++])!=d&&0==(2&s.__u)&&u==s.key&&c==s.type)return f;return-1}function O(n,t,i){"-"==t[0]?n.setProperty(t,i==d?"":i):n[t]=i==d?"":"number"!=typeof i||b.test(t)?i:i+"px"}function z(n,t,i,e,o){var r,f;n:if("style"==t)if("string"==typeof i)n.style.cssText=i;else{if("string"==typeof e&&(n.style.cssText=e=""),e)for(t in e)i&&t in i||O(n.style,t,"");if(i)for(t in i)e&&i[t]==e[t]||O(n.style,t,i[t])}else if("o"==t[0]&&"n"==t[1])r=t!=(t=t.replace(s,"$1")),f=t.toLowerCase(),t=f in n||"onFocusOut"==t||"onFocusIn"==t?f.slice(2):t.slice(2),n.l||(n.l={}),n.l[t+r]=i,i?e?i.t=e.t:(i.t=a,n.addEventListener(t,r?p:h,r)):n.removeEventListener(t,r?p:h,r);else{if(o==y)t=t.replace(/xlink(H|:h)/,"h").replace(/sName$/,"s");else if("width"!=t&&"height"!=t&&"href"!=t&&"list"!=t&&"form"!=t&&"tabIndex"!=t&&"download"!=t&&"rowSpan"!=t&&"colSpan"!=t&&"role"!=t&&"popover"!=t&&t in n)try{n[t]=i==d?"":i;break n}catch(n){}"function"==typeof i||(i==d||!1===i&&"-"!=t[4]?n.removeAttribute(t):n.setAttribute(t,"popover"==t&&1==i?"":i))}}function N(n){return function(t){if(this.l){var e=this.l[t.type+n];if(t.i==d)t.i=a++;else if(t.i<e.t)return;return e(i.event?i.event(t):t)}}}function V(n,t,e,o,r,f,u,c,s,a){var h,p,l,y,v,g,_,b,S,M,C,I,P,j,H,L,F,O=t.type;if(t.constructor!=w)return d;128&e.__u&&(s=!!(32&e.__u),f=[c=t.__e=e.__e]),(h=i.__b)&&h(t);n:if("function"==typeof O)try{if(b=t.props,S="prototype"in O&&O.prototype.render,M=(h=O.contextType)&&o[h.__c],C=h?M?M.props.value:h.__:o,e.__c?_=(p=t.__c=e.__c).__=p.__E:(S?t.__c=p=new O(b,C):(t.__c=p=new $(b,C),p.constructor=O,p.render=K),M&&M.sub(p),p.props=b,p.state||(p.state={}),p.context=C,p.__n=o,l=p.__d=!0,p.__h=[],p._sb=[]),S&&p.__s==d&&(p.__s=p.state),S&&O.getDerivedStateFromProps!=d&&(p.__s==p.state&&(p.__s=k({},p.__s)),k(p.__s,O.getDerivedStateFromProps(b,p.__s))),y=p.props,v=p.state,p.__v=t,l)S&&O.getDerivedStateFromProps==d&&p.componentWillMount!=d&&p.componentWillMount(),S&&p.componentDidMount!=d&&p.__h.push(p.componentDidMount);else{if(S&&O.getDerivedStateFromProps==d&&b!==y&&p.componentWillReceiveProps!=d&&p.componentWillReceiveProps(b,C),!p.__e&&p.shouldComponentUpdate!=d&&!1===p.shouldComponentUpdate(b,p.__s,C)||t.__v==e.__v){for(t.__v!=e.__v&&(p.props=b,p.state=p.__s,p.__d=!1),t.__e=e.__e,t.__k=e.__k,t.__k.some(function(n){n&&(n.__=t)}),I=0;I<p._sb.length;I++)p.__h.push(p._sb[I]);p._sb=[],p.__h.length&&u.push(p);break n}p.componentWillUpdate!=d&&p.componentWillUpdate(b,p.__s,C),S&&p.componentDidUpdate!=d&&p.__h.push(function(){p.componentDidUpdate(y,v,g)})}if(p.context=C,p.props=b,p.__P=n,p.__e=!1,P=i.__r,j=0,S){for(p.state=p.__s,p.__d=!1,P&&P(t),h=p.render(p.props,p.state,p.context),H=0;H<p._sb.length;H++)p.__h.push(p._sb[H]);p._sb=[]}else do{p.__d=!1,P&&P(t),h=p.render(p.props,p.state,p.context),p.state=p.__s}while(p.__d&&++j<25);p.state=p.__s,p.getChildContext!=d&&(o=k(k({},o),p.getChildContext())),S&&!l&&p.getSnapshotBeforeUpdate!=d&&(g=p.getSnapshotBeforeUpdate(y,v)),L=h,h!=d&&h.type===T&&h.key==d&&(L=D(h.props.children)),c=A(n,m(L)?L:[L],t,e,o,r,f,u,c,s,a),p.base=t.__e,t.__u&=-161,p.__h.length&&u.push(p),_&&(p.__E=p.__=d)}catch(n){if(t.__v=d,s||f!=d)if(n.then){for(t.__u|=s?160:128;c&&8==c.nodeType&&c.nextSibling;)c=c.nextSibling;f[f.indexOf(c)]=d,t.__e=c}else{for(F=f.length;F--;)x(f[F]);q(t)}else t.__e=e.__e,t.__k=e.__k,n.then||q(t);i.__e(n,t,e)}else f==d&&t.__v==e.__v?(t.__k=e.__k,t.__e=e.__e):c=t.__e=E(e.__e,t,e,o,r,f,u,s,a);return(h=i.diffed)&&h(t),128&t.__u?void 0:c}function q(n){n&&n.__c&&(n.__c.__e=!0),n&&n.__k&&n.__k.forEach(q)}function B(n,t,e){for(var o=0;o<e.length;o++)G(e[o],e[++o],e[++o]);i.__c&&i.__c(t,n),n.some(function(t){try{n=t.__h,t.__h=[],n.some(function(n){n.call(t)})}catch(n){i.__e(n,t.__v)}})}function D(n){return"object"!=typeof n||n==d||n.__b&&n.__b>0?n:m(n)?n.map(D):k({},n)}function E(n,e,o,r,f,u,c,s,a){var h,p,l,_,b,k,S,M=o.props,T=e.props,$=e.type;if("svg"==$?f=y:"math"==$?f="http://www.w3.org/1998/Math/MathML":f||(f=v),u!=d)for(h=0;h<u.length;h++)if((b=u[h])&&"setAttribute"in b==!!$&&($?b.localName==$:3==b.nodeType)){n=b,u[h]=d;break}if(n==d){if($==d)return document.createTextNode(T);n=document.createElementNS(f,$,T.is&&T),s&&(i.__m&&i.__m(e,u),s=!1),u=d}if($==d)M===T||s&&n.data==T||(n.data=T);else{if(u=u&&t.call(n.childNodes),M=o.props||g,!s&&u!=d)for(M={},h=0;h<n.attributes.length;h++)M[(b=n.attributes[h]).name]=b.value;for(h in M)if(b=M[h],"children"==h);else if("dangerouslySetInnerHTML"==h)l=b;else if(!(h in T)){if("value"==h&&"defaultValue"in T||"checked"==h&&"defaultChecked"in T)continue;z(n,h,d,b,f)}for(h in T)b=T[h],"children"==h?_=b:"dangerouslySetInnerHTML"==h?p=b:"value"==h?k=b:"checked"==h?S=b:s&&"function"!=typeof b||M[h]===b||z(n,h,b,M[h],f);if(p)s||l&&(p.__html==l.__html||p.__html==n.innerHTML)||(n.innerHTML=p.__html),e.__k=[];else if(l&&(n.innerHTML=""),A("template"==e.type?n.content:n,m(_)?_:[_],e,o,r,"foreignObject"==$?v:f,u,c,u?u[0]:o.__k&&C(o,0),s,a),u!=d)for(h=u.length;h--;)x(u[h]);s||(h="value","progress"==$&&k==d?n.removeAttribute("value"):k!=w&&(k!==n[h]||"progress"==$&&!k||"option"==$&&k!=M[h])&&z(n,h,k,M[h],f),h="checked",S!=w&&S!=n[h]&&z(n,h,S,M[h],f))}return n}function G(n,t,e){try{if("function"==typeof n){var o="function"==typeof n.__u;o&&n.__u(),o&&t==d||(n.__u=n(t))}else n.current=t}catch(n){i.__e(n,e)}}function J(n,t,e){var o,r;if(i.unmount&&i.unmount(n),(o=n.ref)&&(o.current&&o.current!=n.__e||G(o,d,t)),(o=n.__c)!=d){if(o.componentWillUnmount)try{o.componentWillUnmount()}catch(n){i.__e(n,t)}o.base=o.__P=d}if(o=n.__k)for(r=0;r<o.length;r++)o[r]&&J(o[r],t,e||"function"!=typeof n.type);e||x(n.__e),n.__c=n.__=n.__e=w}function K(n,t,i){return this.constructor(n,i)}function Q(n,e,o){var r,f,u,c;e==document&&(e=document.documentElement),i.__&&i.__(n,e),f=(r="function"==typeof o)?d:o&&o.__k||e.__k,u=[],c=[],V(e,n=(!r&&o||e).__k=S(T,d,[n]),f||g,g,e.namespaceURI,!r&&o?[o]:f?d:e.firstChild?t.call(e.childNodes):d,u,!r&&o?o:f?f.__e:e.firstChild,r,c),B(u,n,c)}t=_.slice,i={__e:function(n,t,i,e){for(var o,r,f;t=t.__;)if((o=t.__c)&&!o.__)try{if((r=o.constructor)&&r.getDerivedStateFromError!=d&&(o.setState(r.getDerivedStateFromError(n)),f=o.__d),o.componentDidCatch!=d&&(o.componentDidCatch(n,e||{}),f=o.__d),f)return o.__E=o}catch(t){n=t}throw n}},e=0,o=function(n){return n!=d&&n.constructor==w},$.prototype.setState=function(n,t){var i;i=this.__s!=d&&this.__s!=this.state?this.__s:this.__s=k({},this.state),"function"==typeof n&&(n=n(k({},i),this.props)),n&&k(i,n),n!=d&&this.__v&&(t&&this._sb.push(t),P(this))},$.prototype.forceUpdate=function(n){this.__v&&(this.__e=!0,n&&this.__h.push(n),P(this))},$.prototype.render=T,r=[],u="function"==typeof Promise?Promise.prototype.then.bind(Promise.resolve()):setTimeout,c=function(n,t){return n.__v.__b-t.__v.__b},j.__r=0,s=/(PointerCapture)$|Capture$/i,a=0,h=N(!1),p=N(!0),l=0,n.Component=$,n.Fragment=T,n.cloneElement=function(n,i,e){var o,r,f,u,c=k({},n.props);for(f in n.type&&n.type.defaultProps&&(u=n.type.defaultProps),i)"key"==f?o=i[f]:"ref"==f?r=i[f]:c[f]=i[f]===w&&u!=w?u[f]:i[f];return arguments.length>2&&(c.children=arguments.length>3?t.call(arguments,2):e),M(n.type,c,o||n.key,r||n.ref,d)},n.createContext=function(n){function t(n){var i,e;return this.getChildContext||(i=new Set,(e={})[t.__c]=this,this.getChildContext=function(){return e},this.componentWillUnmount=function(){i=d},this.shouldComponentUpdate=function(n){this.props.value!=n.value&&i.forEach(function(n){n.__e=!0,P(n)})},this.sub=function(n){i.add(n);var t=n.componentWillUnmount;n.componentWillUnmount=function(){i&&i.delete(n),t&&t.call(n)}}),n.children}return t.__c="__cC"+l++,t.__=n,t.Provider=t.__l=(t.Consumer=function(n,t){return n.children(t)}).contextType=t,t},n.createElement=S,n.createRef=function(){return{current:d}},n.h=S,n.hydrate=function n(t,i){Q(t,i,n)},n.isValidElement=o,n.options=i,n.render=Q,n.toChildArray=function n(t,i){return i=i||[],t==d||"boolean"==typeof t||(m(t)?t.some(function(t){n(t,i)}):i.push(t)),i}});//# sourceMappingURL=https://main.vscode-cdn.net/sourcemaps/e712547946e22d9e25f4b8d2c262da5f6862ac8b/node_modules/preact/dist/preact.umd.js.map

;!function(n,t){"object"==typeof exports&&"undefined"!=typeof module?t(exports,require("preact")):"function"==typeof define&&define.amd?define(["exports","preact"],t):t((n||self).preactHooks={},n.preact)}(this,function(n,t){var u,i,r,o,f=0,c=[],e=t.options,a=e.__b,v=e.__r,l=e.diffed,d=e.__c,s=e.unmount,p=e.__;function y(n,t){e.__h&&e.__h(i,n,f||t),f=0;var u=i.__H||(i.__H={__:[],__h:[]});return n>=u.__.length&&u.__.push({}),u.__[n]}function h(n){return f=1,m(j,n)}function m(n,t,r){var o=y(u++,2);if(o.t=n,!o.__c&&(o.__=[r?r(t):j(void 0,t),function(n){var t=o.__N?o.__N[0]:o.__[0],u=o.t(t,n);t!==u&&(o.__N=[u,o.__[1]],o.__c.setState({}))}],o.__c=i,!i.__f)){var f=function(n,t,u){if(!o.__c.__H)return!0;var i=o.__c.__H.__.filter(function(n){return!!n.__c});if(i.every(function(n){return!n.__N}))return!c||c.call(this,n,t,u);var r=o.__c.props!==n;return i.forEach(function(n){if(n.__N){var t=n.__[0];n.__=n.__N,n.__N=void 0,t!==n.__[0]&&(r=!0)}}),c&&c.call(this,n,t,u)||r};i.__f=!0;var c=i.shouldComponentUpdate,e=i.componentWillUpdate;i.componentWillUpdate=function(n,t,u){if(this.__e){var i=c;c=void 0,f(n,t,u),c=i}e&&e.call(this,n,t,u)},i.shouldComponentUpdate=f}return o.__N||o.__}function T(n,t){var r=y(u++,4);!e.__s&&g(r.__H,t)&&(r.__=n,r.u=t,i.__h.push(r))}function _(n,t){var i=y(u++,7);return g(i.__H,t)&&(i.__=n(),i.__H=t,i.__h=n),i.__}function b(){for(var n;n=c.shift();)if(n.__P&&n.__H)try{n.__H.__h.forEach(A),n.__H.__h.forEach(F),n.__H.__h=[]}catch(t){n.__H.__h=[],e.__e(t,n.__v)}}e.__b=function(n){i=null,a&&a(n)},e.__=function(n,t){n&&t.__k&&t.__k.__m&&(n.__m=t.__k.__m),p&&p(n,t)},e.__r=function(n){v&&v(n),u=0;var t=(i=n.__c).__H;t&&(r===i?(t.__h=[],i.__h=[],t.__.forEach(function(n){n.__N&&(n.__=n.__N),n.u=n.__N=void 0})):(t.__h.forEach(A),t.__h.forEach(F),t.__h=[],u=0)),r=i},e.diffed=function(n){l&&l(n);var t=n.__c;t&&t.__H&&(t.__H.__h.length&&(1!==c.push(t)&&o===e.requestAnimationFrame||((o=e.requestAnimationFrame)||x)(b)),t.__H.__.forEach(function(n){n.u&&(n.__H=n.u),n.u=void 0})),r=i=null},e.__c=function(n,t){t.some(function(n){try{n.__h.forEach(A),n.__h=n.__h.filter(function(n){return!n.__||F(n)})}catch(u){t.some(function(n){n.__h&&(n.__h=[])}),t=[],e.__e(u,n.__v)}}),d&&d(n,t)},e.unmount=function(n){s&&s(n);var t,u=n.__c;u&&u.__H&&(u.__H.__.forEach(function(n){try{A(n)}catch(n){t=n}}),u.__H=void 0,t&&e.__e(t,u.__v))};var q="function"==typeof requestAnimationFrame;function x(n){var t,u=function(){clearTimeout(i),q&&cancelAnimationFrame(t),setTimeout(n)},i=setTimeout(u,35);q&&(t=requestAnimationFrame(u))}function A(n){var t=i,u=n.__c;"function"==typeof u&&(n.__c=void 0,u()),i=t}function F(n){var t=i;n.__c=n.__(),i=t}function g(n,t){return!n||n.length!==t.length||t.some(function(t,u){return t!==n[u]})}function j(n,t){return"function"==typeof t?t(n):t}n.useCallback=function(n,t){return f=8,_(function(){return n},t)},n.useContext=function(n){var t=i.context[n.__c],r=y(u++,9);return r.c=n,t?(null==r.__&&(r.__=!0,t.sub(i)),t.props.value):n.__},n.useDebugValue=function(n,t){e.useDebugValue&&e.useDebugValue(t?t(n):n)},n.useEffect=function(n,t){var r=y(u++,3);!e.__s&&g(r.__H,t)&&(r.__=n,r.u=t,i.__H.__h.push(r))},n.useErrorBoundary=function(n){var t=y(u++,10),r=h();return t.__=n,i.componentDidCatch||(i.componentDidCatch=function(n,u){t.__&&t.__(n,u),r[1](n)}),[r[0],function(){r[1](void 0)}]},n.useId=function(){var n=y(u++,11);if(!n.__){for(var t=i.__v;null!==t&&!t.__m&&null!==t.__;)t=t.__;var r=t.__m||(t.__m=[0,0]);n.__="P"+r[0]+"-"+r[1]++}return n.__},n.useImperativeHandle=function(n,t,u){f=6,T(function(){if("function"==typeof n){var u=n(t());return function(){n(null),u&&"function"==typeof u&&u()}}if(n)return n.current=t(),function(){return n.current=null}},null==u?u:u.concat(n))},n.useLayoutEffect=T,n.useMemo=_,n.useReducer=m,n.useRef=function(n){return f=5,_(function(){return{current:n}},[])},n.useState=h});//# sourceMappingURL=https://main.vscode-cdn.net/sourcemaps/e712547946e22d9e25f4b8d2c262da5f6862ac8b/node_modules/preact/hooks/dist/hooks.umd.js.map

;!function(n,e){"object"==typeof exports&&"undefined"!=typeof module?e(exports,require("preact"),require("preact/hooks")):"function"==typeof define&&define.amd?define(["exports","preact","preact/hooks"],e):e((n||self).preactCompat={},n.preact,n.preactHooks)}(this,function(n,e,t){function r(n,e){for(var t in e)n[t]=e[t];return n}function u(n,e){for(var t in n)if("__source"!==t&&!(t in e))return!0;for(var r in e)if("__source"!==r&&n[r]!==e[r])return!0;return!1}function o(n,e){var r=e(),u=t.useState({t:{__:r,u:e}}),o=u[0].t,c=u[1];return t.useLayoutEffect(function(){o.__=r,o.u=e,i(o)&&c({t:o})},[n,r,e]),t.useEffect(function(){return i(o)&&c({t:o}),n(function(){i(o)&&c({t:o})})},[n]),r}function i(n){var e,t,r=n.u,u=n.__;try{var o=r();return!((e=u)===(t=o)&&(0!==e||1/e==1/t)||e!=e&&t!=t)}catch(n){return!0}}function c(n){n()}function f(n){return n}function l(){return[!1,c]}var a=t.useLayoutEffect;function s(n,e){this.props=n,this.context=e}function h(n,t){function r(n){var e=this.props.ref,r=e==n.ref;return!r&&e&&(e.call?e(null):e.current=null),t?!t(this.props,n)||!r:u(this.props,n)}function o(t){return this.shouldComponentUpdate=r,e.createElement(n,t)}return o.displayName="Memo("+(n.displayName||n.name)+")",o.prototype.isReactComponent=!0,o.__f=!0,o.type=n,o}(s.prototype=new e.Component).isPureReactComponent=!0,s.prototype.shouldComponentUpdate=function(n,e){return u(this.props,n)||u(this.state,e)};var d=e.options.__b;e.options.__b=function(n){n.type&&n.type.__f&&n.ref&&(n.props.ref=n.ref,n.ref=null),d&&d(n)};var v="undefined"!=typeof Symbol&&Symbol.for&&Symbol.for("react.forward_ref")||3911;function m(n){function e(e){var t=r({},e);return delete t.ref,n(t,e.ref||null)}return e.$$typeof=v,e.render=n,e.prototype.isReactComponent=e.__f=!0,e.displayName="ForwardRef("+(n.displayName||n.name)+")",e}var p=function(n,t){return null==n?null:e.toChildArray(e.toChildArray(n).map(t))},b={map:p,forEach:p,count:function(n){return n?e.toChildArray(n).length:0},only:function(n){var t=e.toChildArray(n);if(1!==t.length)throw"Children.only";return t[0]},toArray:e.toChildArray},y=e.options.__e;e.options.__e=function(n,e,t,r){if(n.then)for(var u,o=e;o=o.__;)if((u=o.__c)&&u.__c)return null==e.__e&&(e.__e=t.__e,e.__k=t.__k),u.__c(n,e);y(n,e,t,r)};var _=e.options.unmount;function g(n,e,t){return n&&(n.__c&&n.__c.__H&&(n.__c.__H.__.forEach(function(n){"function"==typeof n.__c&&n.__c()}),n.__c.__H=null),null!=(n=r({},n)).__c&&(n.__c.__P===t&&(n.__c.__P=e),n.__c.__e=!0,n.__c=null),n.__k=n.__k&&n.__k.map(function(n){return g(n,e,t)})),n}function S(n,e,t){return n&&t&&(n.__v=null,n.__k=n.__k&&n.__k.map(function(n){return S(n,e,t)}),n.__c&&n.__c.__P===e&&(n.__e&&t.appendChild(n.__e),n.__c.__e=!0,n.__c.__P=t)),n}function E(){this.__u=0,this.o=null,this.__b=null}function C(n){var e=n.__.__c;return e&&e.__a&&e.__a(n)}function x(n){var t,r,u;function o(o){if(t||(t=n()).then(function(n){r=n.default||n},function(n){u=n}),u)throw u;if(!r)throw t;return e.createElement(r,o)}return o.displayName="Lazy",o.__f=!0,o}function O(){this.i=null,this.l=null}e.options.unmount=function(n){var e=n.__c;e&&e.__R&&e.__R(),e&&32&n.__u&&(n.type=null),_&&_(n)},(E.prototype=new e.Component).__c=function(n,e){var t=e.__c,r=this;null==r.o&&(r.o=[]),r.o.push(t);var u=C(r.__v),o=!1,i=function(){o||(o=!0,t.__R=null,u?u(c):c())};t.__R=i;var c=function(){if(!--r.__u){if(r.state.__a){var n=r.state.__a;r.__v.__k[0]=S(n,n.__c.__P,n.__c.__O)}var e;for(r.setState({__a:r.__b=null});e=r.o.pop();)e.forceUpdate()}};r.__u++||32&e.__u||r.setState({__a:r.__b=r.__v.__k[0]}),n.then(i,i)},E.prototype.componentWillUnmount=function(){this.o=[]},E.prototype.render=function(n,t){if(this.__b){if(this.__v.__k){var r=document.createElement("div"),u=this.__v.__k[0].__c;this.__v.__k[0]=g(this.__b,r,u.__O=u.__P)}this.__b=null}var o=t.__a&&e.createElement(e.Fragment,null,n.fallback);return o&&(o.__u&=-33),[e.createElement(e.Fragment,null,t.__a?null:n.children),o]};var R=function(n,e,t){if(++t[1]===t[0]&&n.l.delete(e),n.props.revealOrder&&("t"!==n.props.revealOrder[0]||!n.l.size))for(t=n.i;t;){for(;t.length>3;)t.pop()();if(t[1]<t[0])break;n.i=t=t[2]}};function w(n){return this.getChildContext=function(){return n.context},n.children}function j(n){var t=this,r=n.h;if(t.componentWillUnmount=function(){e.render(null,t.v),t.v=null,t.h=null},t.h&&t.h!==r&&t.componentWillUnmount(),!t.v){for(var u=t.__v;null!==u&&!u.__m&&null!==u.__;)u=u.__;t.h=r,t.v={nodeType:1,parentNode:r,childNodes:[],__k:{__m:u.__m},contains:function(){return!0},insertBefore:function(n,e){this.childNodes.push(n),t.h.insertBefore(n,e)},removeChild:function(n){this.childNodes.splice(this.childNodes.indexOf(n)>>>1,1),t.h.removeChild(n)}}}e.render(e.createElement(w,{context:t.context},n.__v),t.v)}function k(n,t){var r=e.createElement(j,{__v:n,h:t});return r.containerInfo=t,r}(O.prototype=new e.Component).__a=function(n){var e=this,t=C(e.__v),r=e.l.get(n);return r[0]++,function(u){var o=function(){e.props.revealOrder?(r.push(u),R(e,n,r)):u()};t?t(o):o()}},O.prototype.render=function(n){this.i=null,this.l=new Map;var t=e.toChildArray(n.children);n.revealOrder&&"b"===n.revealOrder[0]&&t.reverse();for(var r=t.length;r--;)this.l.set(t[r],this.i=[1,0,this.i]);return n.children},O.prototype.componentDidUpdate=O.prototype.componentDidMount=function(){var n=this;this.l.forEach(function(e,t){R(n,t,e)})};var T="undefined"!=typeof Symbol&&Symbol.for&&Symbol.for("react.element")||60103,I=/^(?:accent|alignment|arabic|baseline|cap|clip(?!PathU)|color|dominant|fill|flood|font|glyph(?!R)|horiz|image(!S)|letter|lighting|marker(?!H|W|U)|overline|paint|pointer|shape|stop|strikethrough|stroke|text(?!L)|transform|underline|unicode|units|v|vector|vert|word|writing|x(?!C))[A-Z]/,N=/^on(Ani|Tra|Tou|BeforeInp|Compo)/,M=/[A-Z0-9]/g,A="undefined"!=typeof document,D=function(n){return("undefined"!=typeof Symbol&&"symbol"==typeof Symbol()?/fil|che|rad/:/fil|che|ra/).test(n)};function L(n,t,r){return null==t.__k&&(t.textContent=""),e.render(n,t),"function"==typeof r&&r(),n?n.__c:null}function F(n,t,r){return e.hydrate(n,t),"function"==typeof r&&r(),n?n.__c:null}e.Component.prototype.isReactComponent={},["componentWillMount","componentWillReceiveProps","componentWillUpdate"].forEach(function(n){Object.defineProperty(e.Component.prototype,n,{configurable:!0,get:function(){return this["UNSAFE_"+n]},set:function(e){Object.defineProperty(this,n,{configurable:!0,writable:!0,value:e})}})});var U=e.options.event;function V(){}function W(){return this.cancelBubble}function P(){return this.defaultPrevented}e.options.event=function(n){return U&&(n=U(n)),n.persist=V,n.isPropagationStopped=W,n.isDefaultPrevented=P,n.nativeEvent=n};var z,B={enumerable:!1,configurable:!0,get:function(){return this.class}},H=e.options.vnode;e.options.vnode=function(n){"string"==typeof n.type&&function(n){var t=n.props,r=n.type,u={},o=-1===r.indexOf("-");for(var i in t){var c=t[i];if(!("value"===i&&"defaultValue"in t&&null==c||A&&"children"===i&&"noscript"===r||"class"===i||"className"===i)){var f=i.toLowerCase();"defaultValue"===i&&"value"in t&&null==t.value?i="value":"download"===i&&!0===c?c="":"translate"===f&&"no"===c?c=!1:"o"===f[0]&&"n"===f[1]?"ondoubleclick"===f?i="ondblclick":"onchange"!==f||"input"!==r&&"textarea"!==r||D(t.type)?"onfocus"===f?i="onfocusin":"onblur"===f?i="onfocusout":N.test(i)&&(i=f):f=i="oninput":o&&I.test(i)?i=i.replace(M,"-$&").toLowerCase():null===c&&(c=void 0),"oninput"===f&&u[i=f]&&(i="oninputCapture"),u[i]=c}}"select"==r&&u.multiple&&Array.isArray(u.value)&&(u.value=e.toChildArray(t.children).forEach(function(n){n.props.selected=-1!=u.value.indexOf(n.props.value)})),"select"==r&&null!=u.defaultValue&&(u.value=e.toChildArray(t.children).forEach(function(n){n.props.selected=u.multiple?-1!=u.defaultValue.indexOf(n.props.value):u.defaultValue==n.props.value})),t.class&&!t.className?(u.class=t.class,Object.defineProperty(u,"className",B)):(t.className&&!t.class||t.class&&t.className)&&(u.class=u.className=t.className),n.props=u}(n),n.$$typeof=T,H&&H(n)};var q=e.options.__r;e.options.__r=function(n){q&&q(n),z=n.__c};var Z=e.options.diffed;e.options.diffed=function(n){Z&&Z(n);var e=n.props,t=n.__e;null!=t&&"textarea"===n.type&&"value"in e&&e.value!==t.value&&(t.value=null==e.value?"":e.value),z=null};var Y={ReactCurrentDispatcher:{current:{readContext:function(n){return z.__n[n.__c].props.value},useCallback:t.useCallback,useContext:t.useContext,useDebugValue:t.useDebugValue,useDeferredValue:f,useEffect:t.useEffect,useId:t.useId,useImperativeHandle:t.useImperativeHandle,useInsertionEffect:a,useLayoutEffect:t.useLayoutEffect,useMemo:t.useMemo,useReducer:t.useReducer,useRef:t.useRef,useState:t.useState,useSyncExternalStore:o,useTransition:l}}},$="18.3.1";function G(n){return e.createElement.bind(null,n)}function J(n){return!!n&&n.$$typeof===T}function K(n){return J(n)&&n.type===e.Fragment}function Q(n){return!!n&&!!n.displayName&&("string"==typeof n.displayName||n.displayName instanceof String)&&n.displayName.startsWith("Memo(")}function X(n){return J(n)?e.cloneElement.apply(null,arguments):n}function nn(n){return!!n.__k&&(e.render(null,n),!0)}function en(n){return n&&(n.base||1===n.nodeType&&n)||null}var tn=function(n,e){return n(e)},rn=function(n,e){return n(e)},un=e.Fragment,on=J,cn={useState:t.useState,useId:t.useId,useReducer:t.useReducer,useEffect:t.useEffect,useLayoutEffect:t.useLayoutEffect,useInsertionEffect:a,useTransition:l,useDeferredValue:f,useSyncExternalStore:o,startTransition:c,useRef:t.useRef,useImperativeHandle:t.useImperativeHandle,useMemo:t.useMemo,useCallback:t.useCallback,useContext:t.useContext,useDebugValue:t.useDebugValue,version:$,Children:b,render:L,hydrate:F,unmountComponentAtNode:nn,createPortal:k,createElement:e.createElement,createContext:e.createContext,createFactory:G,cloneElement:X,createRef:e.createRef,Fragment:e.Fragment,isValidElement:J,isElement:on,isFragment:K,isMemo:Q,findDOMNode:en,Component:e.Component,PureComponent:s,memo:h,forwardRef:m,flushSync:rn,unstable_batchedUpdates:tn,StrictMode:un,Suspense:E,SuspenseList:O,lazy:x,__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED:Y};Object.defineProperty(n,"Component",{enumerable:!0,get:function(){return e.Component}}),Object.defineProperty(n,"Fragment",{enumerable:!0,get:function(){return e.Fragment}}),Object.defineProperty(n,"createContext",{enumerable:!0,get:function(){return e.createContext}}),Object.defineProperty(n,"createElement",{enumerable:!0,get:function(){return e.createElement}}),Object.defineProperty(n,"createRef",{enumerable:!0,get:function(){return e.createRef}}),n.Children=b,n.PureComponent=s,n.StrictMode=un,n.Suspense=E,n.SuspenseList=O,n.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED=Y,n.cloneElement=X,n.createFactory=G,n.createPortal=k,n.default=cn,n.findDOMNode=en,n.flushSync=rn,n.forwardRef=m,n.hydrate=F,n.isElement=on,n.isFragment=K,n.isMemo=Q,n.isValidElement=J,n.lazy=x,n.memo=h,n.render=L,n.startTransition=c,n.unmountComponentAtNode=nn,n.unstable_batchedUpdates=tn,n.useDeferredValue=f,n.useInsertionEffect=a,n.useSyncExternalStore=o,n.useTransition=l,n.version=$,Object.keys(t).forEach(function(e){"default"===e||n.hasOwnProperty(e)||Object.defineProperty(n,e,{enumerable:!0,get:function(){return t[e]}})})});//# sourceMappingURL=https://main.vscode-cdn.net/sourcemaps/e712547946e22d9e25f4b8d2c262da5f6862ac8b/node_modules/preact/compat/dist/compat.umd.js.map

;!function(e,r){"object"==typeof exports&&"undefined"!=typeof module?r(exports,require("preact")):"function"==typeof define&&define.amd?define(["exports","preact"],r):r((e||self).jsxRuntime={},e.preact)}(this,function(e,r){var n=/["&<]/;function t(e){if(0===e.length||!1===n.test(e))return e;for(var r=0,t=0,o="",f="";t<e.length;t++){switch(e.charCodeAt(t)){case 34:f="&quot;";break;case 38:f="&amp;";break;case 60:f="&lt;";break;default:continue}t!==r&&(o+=e.slice(r,t)),o+=f,r=t+1}return t!==r&&(o+=e.slice(r,t)),o}var o=/acit|ex(?:s|g|n|p|$)|rph|grid|ows|mnc|ntw|ine[ch]|zoo|^ord|itera/i,f=0,i=Array.isArray;function u(e,n,t,o,i,u){n||(n={});var c,a,l=n;if("ref"in l)for(a in l={},n)"ref"==a?c=n[a]:l[a]=n[a];var p={type:e,props:l,key:t,ref:c,__k:null,__:null,__b:0,__e:null,__c:null,constructor:void 0,__v:--f,__i:-1,__u:0,__source:i,__self:u};if("function"==typeof e&&(c=e.defaultProps))for(a in c)void 0===l[a]&&(l[a]=c[a]);return r.options.vnode&&r.options.vnode(p),p}var c={},a=/[A-Z]/g;Object.defineProperty(e,"Fragment",{enumerable:!0,get:function(){return r.Fragment}}),e.jsx=u,e.jsxAttr=function(e,n){if(r.options.attr){var f=r.options.attr(e,n);if("string"==typeof f)return f}if(n=function(e){return null!==e&&"object"==typeof e&&"function"==typeof e.valueOf?e.valueOf():e}(n),"ref"===e||"key"===e)return"";if("style"===e&&"object"==typeof n){var i="";for(var u in n){var l=n[u];if(null!=l&&""!==l){var p="-"==u[0]?u:c[u]||(c[u]=u.replace(a,"-$&").toLowerCase()),s=";";"number"!=typeof l||p.startsWith("--")||o.test(p)||(s="px;"),i=i+p+":"+l+s}}return e+'="'+t(i)+'"'}return null==n||!1===n||"function"==typeof n||"object"==typeof n?"":!0===n?e:e+'="'+t(""+n)+'"'},e.jsxDEV=u,e.jsxEscape=function e(r){if(null==r||"boolean"==typeof r||"function"==typeof r)return null;if("object"==typeof r){if(void 0===r.constructor)return r;if(i(r)){for(var n=0;n<r.length;n++)r[n]=e(r[n]);return r}}return t(""+r)},e.jsxTemplate=function(e){var n=u(r.Fragment,{tpl:e,exprs:[].slice.call(arguments,1)});return n.key=n.__v,n},e.jsxs=u});//# sourceMappingURL=https://main.vscode-cdn.net/sourcemaps/e712547946e22d9e25f4b8d2c262da5f6862ac8b/node_modules/preact/jsx-runtime/dist/jsxRuntime.umd.js.map

;
const {preactCompat:R,preactHooks:H,jsxRuntime}=this
const modules={'react':R,'react-dom/client':{createRoot:el=>({render:v=>R.render(v,el)})},'react/jsx-runtime':jsxRuntime,'motion/react':{useReducedMotion:()=>matchMedia('(prefers-reduced-motion: reduce)').matches},zustand:{create:init=>{const subs=new Set();let value=init(p=>{value={...value,...p};subs.forEach(fn=>fn(value))},()=>value);return (selector=v=>v)=>{const [s,set]=H.useState(value);H.useLayoutEffect(()=>{subs.add(set);return ()=>subs.delete(set)},[]);return selector(s)}}}}
const files={}
function resolve(path){if(path.endsWith('.css'))return {};if(modules[path])return modules[path];if(!files[path])path+='/index';const obj=modules[path]={};files[path](obj,s=>resolve(s.startsWith('.')?new URL(s,'http://app/'+path).pathname.slice(1):s));return obj}
files["Home"]=(exports,require)=>{"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Home = Home;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const Headline_1 = require("./components/Headline");
const FrameScrubber_1 = require("./components/FrameScrubber");
const EdgeTicker_1 = require("./components/EdgeTicker");
const Mascot_1 = require("./components/Mascot");
const settings_1 = require("./stores/settings");
const media_1 = require("./lib/media");
const scope_1 = require("./lib/scope");
const motion_1 = require("./lib/motion");
const routes = ['home', 'library', 'study', 'view', 'report'];
const names = ['Home', 'Library', 'Study', 'Scope', 'Create'];
const titles = { home: 'THINK SCOPE', library: 'LIBRARY', study: 'STUDY', maize: 'MAIZE', sunflower: 'SUNFLOWER' };
const colors = { home: 'magenta', library: 'lemon', study: 'mint', report: 'gear' };
const cast = { home: 'tardi', library: 'pip', study: 'eugi', view: 'scopey', report: 'vox' };
function saved(key) {
    try {
        return localStorage.getItem('ts.' + key);
    }
    catch {
        return null;
    }
}
function store(key, value) {
    try {
        localStorage.setItem('ts.' + key, value);
    }
    catch { /* shared kiosk, session only */ }
}
function day(n = 0) {
    const d = new Date();
    d.setDate(d.getDate() - n);
    return [d.getFullYear(), d.getMonth() + 1, d.getDate()].join('-');
}
function historyDays() { return (saved('study-days') || '').split(',').filter(Boolean); }
function streak() {
    const list = historyDays(), offset = list.includes(day()) ? 0 : 1;
    let n = 0;
    while (n < list.length && list.includes(day(n + offset)))
        n++;
    return n;
}
function Home({ leave, ready }) {
    const [place, set] = (0, react_1.useState)('home'), [menu, show] = (0, react_1.useState)(false), [message, notify] = (0, react_1.useState)('');
    const [rider, ride] = (0, react_1.useState)('tardi');
    const [last, resume] = (0, react_1.useState)(saved('last') === 'maize' ? 'maize' : 'sunflower');
    const settings = (0, settings_1.useSettings)(), still = (0, motion_1.useStill)(), mascot = (0, Mascot_1.useMascot)();
    const wipe = (0, react_1.useRef)(null), timer = (0, react_1.useRef)(), motion = (0, react_1.useRef)();
    const skip = (0, react_1.useRef)();
    const count = streak();
    const status = settings.demo ? 'Demo mode · simulated connection' : ready ? 'Scope connected' : 'Scope is napping. The library is still open.';
    (0, react_1.useEffect)(() => { if (message) {
        const id = setTimeout(() => notify(''), 3800);
        return () => clearTimeout(id);
    } }, [message]);
    (0, react_1.useEffect)(() => () => { clearTimeout(timer.current); motion.current?.cancel(); }, []);
    (0, react_1.useEffect)(() => { document.documentElement.dataset.tsMascots = settings.mode; }, [settings.mode]);
    function go(key) {
        show(false);
        if (key === place)
            return;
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
                if (key === 'maize' || key === 'sunflower') {
                    store('last', key);
                    resume(key);
                    store('study-days', [...new Set([day(), ...historyDays()])].slice(0, 365).join(','));
                }
                set(key);
                document.getElementById('ts-root')?.scrollTo(0, 0);
            }
            else if (!(0, scope_1.openTool)(key, leave))
                notify('Connection changed. Try again.');
        };
        clearTimeout(timer.current);
        motion.current?.cancel();
        const layer = wipe.current;
        if (still || !layer?.animate) {
            commit();
            return;
        }
        ride(cast[key] || 'blobby');
        layer.style.background = 'var(--' + (colors[key] || 'night') + ')';
        const easing = 'cubic-bezier(.77,0,.18,1)';
        motion.current = layer.animate([{ transform: 'translateY(116%)', easing }, { transform: 'translateY(0)', offset: .75, easing }, { transform: 'translateY(-116%)' }], { duration: 600 });
        skip.current = () => { clearTimeout(timer.current); motion.current?.cancel(); commit(); };
        timer.current = window.setTimeout(commit, 450);
    }
    function card(id, daily = false) {
        return (0, jsx_runtime_1.jsxs)("button", { className: 'slide ' + (daily ? 'day' : ''), onClick: () => go(id), children: [(0, jsx_runtime_1.jsx)("span", { className: "photo", children: (0, jsx_runtime_1.jsx)("img", { src: (0, media_1.asset)('samples/' + id + '.webp'), alt: "Illustrated stem section" }) }), (0, jsx_runtime_1.jsx)("span", { className: "peel", "aria-hidden": "true", children: "\u2197" }), (0, jsx_runtime_1.jsxs)("span", { className: "caption", children: [(0, jsx_runtime_1.jsx)("small", { className: "mono", children: daily ? '( Slide of the day )' : '( Biology ) + ( T.S. )' }), (0, jsx_runtime_1.jsxs)("strong", { children: [id === 'maize' ? 'Maize' : 'Sunflower', " stem"] }), (0, jsx_runtime_1.jsx)("span", { className: "illustration", children: "Illustration" })] })] });
    }
    return (0, jsx_runtime_1.jsxs)("div", { className: still ? 'still' : '', onKeyDown: e => {
            if (e.key === 'Escape') {
                if (skip.current)
                    skip.current();
                else if (menu)
                    show(false);
                else if (place !== 'home')
                    go('home');
                else
                    leave();
            }
        }, children: [(0, jsx_runtime_1.jsxs)("header", { children: [(0, jsx_runtime_1.jsxs)("button", { className: "logo", "aria-label": "ThinkScope home", onClick: () => go('home'), children: ["THINKSC", (0, jsx_runtime_1.jsx)("span", {}), "PE"] }), (0, jsx_runtime_1.jsx)("nav", { className: "mono", "aria-label": "Main", children: routes.map((key, i) => (0, jsx_runtime_1.jsxs)("button", { "aria-current": place === key ? 'page' : undefined, onClick: () => go(key), children: ["( ", names[i], " )"] }, key)) }), (0, jsx_runtime_1.jsxs)("div", { className: "options", children: [(0, jsx_runtime_1.jsxs)("button", { className: 'badge ' + (ready || settings.demo ? 'awake' : ''), "aria-label": status, title: status, onClick: () => show(!menu), children: [settings.mode === 'off' ? 'Status' : (0, jsx_runtime_1.jsx)(Mascot_1.Mascot, { name: "scopey", size: 48, rest: false, expression: settings.demo ? 'happy' : ready ? 'idle' : 'sleepy' }), !ready && !settings.demo && settings.mode !== 'off' && (0, jsx_runtime_1.jsx)("b", { children: "zzz" })] }), (0, jsx_runtime_1.jsx)("button", { className: "mono", "aria-expanded": menu, onClick: () => show(!menu), children: "+ ( Menu )" })] }), menu && (0, jsx_runtime_1.jsxs)("section", { className: "popover", children: [(0, jsx_runtime_1.jsx)("p", { children: status }), (0, jsx_runtime_1.jsx)("button", { onClick: leave, children: "Return to OpenFlexure \u2197" }), (0, jsx_runtime_1.jsx)("button", { onClick: () => go('gallery'), children: "Saved microscope slides \u2197" }), (0, jsx_runtime_1.jsx)("button", { onClick: () => go('settings'), children: "Microscope settings \u2197" }), ['demo', 'low', 'reduce'].map((key, i) => (0, jsx_runtime_1.jsxs)("label", { children: [['Demo mode', 'Low power', 'Reduce motion'][i], (0, jsx_runtime_1.jsx)("input", { type: "checkbox", checked: settings[key], onChange: () => settings.toggle(key) })] }, key)), (0, jsx_runtime_1.jsxs)("label", { children: ["Mascots", (0, jsx_runtime_1.jsxs)("select", { value: settings.mode, onChange: e => settings.setMode(e.target.value), children: [(0, jsx_runtime_1.jsx)("option", { value: "full", children: "Full" }), (0, jsx_runtime_1.jsx)("option", { value: "quiet", children: "Quiet" }), (0, jsx_runtime_1.jsx)("option", { value: "off", children: "Off" })] })] })] })] }), (0, jsx_runtime_1.jsxs)("main", { className: "screen", children: [(0, jsx_runtime_1.jsx)(Headline_1.Headline, { title: titles[place] }), place === 'home' ? (0, jsx_runtime_1.jsxs)(jsx_runtime_1.Fragment, { children: [(0, jsx_runtime_1.jsxs)("section", { className: "panel home", children: [(0, jsx_runtime_1.jsx)(EdgeTicker_1.EdgeTicker, { words: "focus stain zoom label" }), (0, jsx_runtime_1.jsx)(FrameScrubber_1.FrameScrubber, {}), (0, jsx_runtime_1.jsxs)("div", { className: "intro", children: [(0, jsx_runtime_1.jsx)("div", { className: "mono", children: "( Biology ) + ( Class 11 )" }), (0, jsx_runtime_1.jsx)("p", { children: "Find the ring of vascular bundles in a sunflower stem. How does it compare with maize?" }), (0, jsx_runtime_1.jsxs)("button", { className: "pill", onClick: () => go('library'), children: ["Open library ", (0, jsx_runtime_1.jsx)("span", { children: "\u2197" })] })] }), card('sunflower', true)] }), (0, jsx_runtime_1.jsxs)("section", { className: "below", children: [(0, jsx_runtime_1.jsx)("div", { className: "mono", children: "( On the bench ) + ( Plant anatomy )" }), (0, jsx_runtime_1.jsxs)("div", { className: "shelf", children: [card('sunflower'), card('maize'), (0, jsx_runtime_1.jsxs)("button", { className: "dish", onClick: () => go('study'), children: [(0, jsx_runtime_1.jsx)(Mascot_1.Mascot, { name: "vox", size: 108, rest: false }), (0, jsx_runtime_1.jsx)("strong", { children: count ? count + '-day streak' : 'Start a streak' }), (0, jsx_runtime_1.jsx)("small", { children: "On this browser" })] }), (0, jsx_runtime_1.jsxs)("button", { className: "continue", onClick: () => go(last), children: [(0, jsx_runtime_1.jsxs)("span", { className: "mono", children: ["( ", saved('last') ? 'Continue' : 'Explore', " ) \u2197"] }), (0, jsx_runtime_1.jsxs)("strong", { children: [last === 'maize' ? 'Maize' : 'Sunflower', " stem"] })] })] })] })] }) :
                        (0, jsx_runtime_1.jsxs)("section", { className: 'panel preview ' + (colors[place] || 'night'), children: [(0, jsx_runtime_1.jsx)(EdgeTicker_1.EdgeTicker, { words: place === 'study' ? 'study label observe' : 'slides stain focus' }), (0, jsx_runtime_1.jsx)("aside", { children: (0, jsx_runtime_1.jsx)(Mascot_1.Mascot, { name: cast[place] || 'blobby', expression: mascot.reaction }) }), place === 'library' ? (0, jsx_runtime_1.jsxs)(jsx_runtime_1.Fragment, { children: [(0, jsx_runtime_1.jsxs)("div", { className: "examples", children: [card('sunflower'), card('maize')] }), (0, jsx_runtime_1.jsx)("button", { className: "pill", onClick: () => go('gallery'), children: "Saved microscope slides \u2197" })] }) :
                                    place === 'study' ? (0, jsx_runtime_1.jsxs)(jsx_runtime_1.Fragment, { children: [(0, jsx_runtime_1.jsx)("div", { className: "mono", children: "( Plant anatomy )" }), (0, jsx_runtime_1.jsx)("h2", { children: "Spot the pattern." }), (0, jsx_runtime_1.jsx)("p", { children: "Which stem has vascular bundles scattered through its ground tissue?" }), (0, jsx_runtime_1.jsxs)("div", { className: "choices", children: [(0, jsx_runtime_1.jsx)("button", { onClick: () => { mascot.react('sad'); notify('Look for a ring in sunflower. Try the other stem.'); }, children: "Sunflower" }), (0, jsx_runtime_1.jsx)("button", { onClick: () => { mascot.react('cheer'); notify('Correct. Maize has scattered vascular bundles.'); }, children: "Maize" })] }), (0, jsx_runtime_1.jsx)("button", { className: "pill", onClick: () => go('maize'), children: "Study maize" })] }) :
                                        (0, jsx_runtime_1.jsxs)(jsx_runtime_1.Fragment, { children: [(0, jsx_runtime_1.jsx)("img", { className: "sample", src: (0, media_1.asset)('samples/' + place + '.webp'), alt: place + ' stem in transverse section' }), (0, jsx_runtime_1.jsxs)("p", { children: [place === 'maize' ? 'Maize' : 'Sunflower', " stem, T.S. \u00B7 Illustration"] }), (0, jsx_runtime_1.jsx)("button", { className: "pill", onClick: () => go('library'), children: "Back to library" })] })] })] }, place), message && (0, jsx_runtime_1.jsx)("div", { role: "status", className: "notice", children: message }), (0, jsx_runtime_1.jsx)("div", { className: "assistant", children: (0, jsx_runtime_1.jsxs)("button", { className: "ask", onClick: () => go('ask-ai'), "aria-label": "Ask AI", title: "Ask AI", children: [(0, jsx_runtime_1.jsx)(Mascot_1.Mascot, { name: "tardi", expression: "thinking", size: 54, rest: false }), settings.mode === 'off' ? 'Ask AI' : (0, jsx_runtime_1.jsx)("small", { children: "?" })] }) }), (0, jsx_runtime_1.jsx)("div", { ref: wipe, className: "wipe", "aria-hidden": "true", onPointerDown: () => skip.current?.(), children: (0, jsx_runtime_1.jsx)(Mascot_1.Mascot, { name: rider, size: 85, rest: false }) })] });
}
}
files["main"]=(exports,require)=>{"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const jsx_runtime_1 = require("react/jsx-runtime");
const client_1 = require("react-dom/client");
const Home_1 = require("./Home");
const media_1 = require("./lib/media");
const scope_1 = require("./lib/scope");
const find = (id) => document.getElementById(id);
const banners = {
    view: 'blobby/idle', control: 'scopey/idle', 'slide-scan': 'eugi/idle', gallery: 'pip/idle',
    settings: 'cellie/idle', logging: 'vox/idle', about: 'tardi/happy', power: 'scopey/sleepy',
    'ask-ai': 'tardi/thinking', 'ask-ai-qr': 'pip/idle', report: 'vox/idle', measure: 'cellie/idle',
    stain: 'eugi/idle', osd: 'blobby/idle', 'zap-sketch': 'tardi/cheer'
};
function decorate() {
    for (const [key, art] of Object.entries(banners)) {
        const head = find(key + '-tab-content')?.querySelector('.pai-banner,.pai-head');
        if (!head || head.querySelector('.ts-friend'))
            continue;
        const img = new Image();
        img.className = 'ts-friend';
        img.alt = '';
        img.src = (0, media_1.asset)('characters/' + art + '.webp');
        img.onerror = () => { img.hidden = true; };
        head.prepend(img);
    }
}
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
    let rail = null, first = true, styled = false, lastReady = false, original = null;
    function leave() {
        host.hidden = true;
        if (original)
            original.inert = false;
        original = null;
        root.render(null);
        find('ts-home')?.focus({ preventScroll: true });
    }
    function render() {
        lastReady = !!(0, scope_1.enabled)('view');
        root.render((0, jsx_runtime_1.jsx)(Home_1.Home, { leave: leave, ready: lastReady }));
    }
    function open() {
        if (!styled || !host.hidden || document.querySelector('dialog[open],.uk-modal.uk-open'))
            return;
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
    const state = new MutationObserver(() => { if (!host.hidden && lastReady !== !!(0, scope_1.enabled)('view'))
        render(); });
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
            button.textContent = '( Home )';
            button.onclick = open;
            rail.prepend(button);
            state.disconnect();
            state.observe(rail, { subtree: true, childList: true, attributes: true, attributeFilter: ['class', 'aria-disabled', 'hidden'] });
        }
        const app = find('app-content');
        if (app && !host.isConnected)
            app.append(host);
        if (first && styled && app) {
            first = false;
            if (!location.search && ['', '#/', '#'].includes(location.hash))
                open();
        }
        decorate();
    }
    for (const type of ['keydown', 'keyup', 'keypress'])
        host.addEventListener(type, e => e.stopPropagation());
    style.onload = () => { styled = true; attach(); };
    style.onerror = () => { const button = find('ts-home'); if (button instanceof HTMLButtonElement) {
        button.disabled = true;
        button.title = 'Reload to retry loading Home';
    } };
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
files["components/FrameScrubber"]=(exports,require)=>{"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FrameScrubber = FrameScrubber;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const media_1 = require("../lib/media");
const motion_1 = require("../lib/motion");
const settings_1 = require("../stores/settings");
const Mascot_1 = require("./Mascot");
const url = (i) => (0, media_1.asset)('frames/f_' + String(i).padStart(3, '0') + '.webp');
function FrameScrubber() {
    const canvas = (0, react_1.useRef)(null), rotor = (0, react_1.useRef)(null);
    const [m, init] = (0, react_1.useState)();
    const [paused, pause] = (0, react_1.useState)(false), [apart, explode] = (0, react_1.useState)(false), [failed, fail] = (0, react_1.useState)(false);
    const low = (0, settings_1.useSettings)(s => s.low), still = (0, motion_1.useStill)(), tardi = (0, Mascot_1.useMascot)();
    const pos = (0, react_1.useRef)({ i: 0, origin: 0, x: 0, drag: false, hold: 0 });
    const draw = (0, react_1.useRef)(() => { });
    (0, react_1.useEffect)(() => { (0, media_1.metadata)().then(init).catch(() => fail(true)); }, []);
    (0, react_1.useEffect)(() => {
        if (!m)
            return;
        let active = true, visible = true, interval = 0, preload = 0;
        const images = new Map();
        const s = pos.current;
        function get(i) {
            let image = images.get(i);
            if (!image) {
                image = new Image();
                images.set(i, image);
                image.onload = () => { if (active && s.i === i)
                    paint(i); };
                image.src = url(i + (apart ? m.explodedOffset : 0));
            }
            return image;
        }
        function paint(n) {
            const i = (n % m.count + m.count) % m.count;
            s.i = i;
            const img = get(i);
            if (!img.naturalWidth)
                return;
            const ctx = canvas.current?.getContext('2d');
            if (ctx) {
                ctx.clearRect(0, 0, 800, 600);
                ctx.drawImage(img, 0, 0, 800, 600);
            }
            const a = 1.03 + i * Math.PI * 2 / m.count;
            rotor.current?.style.setProperty('--seat', (50 - (apart ? 4 : 6) * Math.sin(a)) + '%');
            rotor.current?.setAttribute('aria-valuenow', String(i));
        }
        draw.current = paint;
        function schedule() {
            clearInterval(interval);
            if (!visible || document.hidden || paused || still)
                return;
            interval = window.setInterval(() => {
                if (!s.drag && performance.now() > s.hold && !rotor.current?.matches(':focus-visible'))
                    paint(s.i + 1);
            }, 12000 / m.count);
        }
        function visibility(e) { visible = e.detail; schedule(); }
        window.addEventListener("bench-visibility", visibility);
        paint(s.i);
        schedule();
        if (!low) {
            let cursor = 0;
            const origin = s.i;
            preload = window.setInterval(() => {
                if (!visible || document.hidden)
                    return;
                get((origin + cursor++) % m.count);
                if (cursor >= m.count)
                    clearInterval(preload);
            }, 80);
        }
        document.addEventListener('visibilitychange', schedule);
        return () => { active = false; window.removeEventListener("bench-visibility", visibility); clearInterval(interval); clearInterval(preload); document.removeEventListener('visibilitychange', schedule); };
    }, [m, apart, still, low, paused]);
    const s = pos.current;
    function move(n) { s.hold = performance.now() + 2600; draw.current(n); }
    return (0, jsx_runtime_1.jsxs)("div", { className: "rig", children: [(0, jsx_runtime_1.jsxs)("div", { className: 'rotor ' + (apart ? 'apart' : ''), ref: rotor, role: "slider", "aria-label": "Rotate microscope", tabIndex: 0, "aria-valuemin": 0, "aria-valuemax": (m?.count ?? 1) - 1, "aria-valuenow": 0, onKeyDown: e => {
                    if (!m)
                        return;
                    const delta = { ArrowRight: 1, ArrowLeft: -1, Home: -s.i, End: m.count - 1 - s.i };
                    if (e.key in delta) {
                        e.preventDefault();
                        move(s.i + delta[e.key]);
                    }
                }, onPointerDown: e => { if (!m)
                    return; e.currentTarget.setPointerCapture(e.pointerId); s.drag = true; s.x = e.clientX; s.origin = s.i; tardi.react('wow'); }, onPointerMove: e => { if (m && s.drag)
                    move(s.origin + Math.round((e.clientX - s.x) * m.count / e.currentTarget.clientWidth)); }, onLostPointerCapture: () => { s.drag = false; s.hold = performance.now() + 2200; }, children: [(0, jsx_runtime_1.jsx)("div", { className: "ground" }), (0, jsx_runtime_1.jsx)("canvas", { ref: canvas, width: "800", height: "600", style: { backgroundImage: !m ? 'url(' + url(0) + ')' : undefined } }), (0, jsx_runtime_1.jsx)("span", { className: "rider", children: (0, jsx_runtime_1.jsx)(Mascot_1.Mascot, { name: "tardi", expression: tardi.reaction }) })] }), failed ? (0, jsx_runtime_1.jsx)("span", { children: "Rotation unavailable" }) : (0, jsx_runtime_1.jsxs)("div", { className: "rotateTools mono", children: [(0, jsx_runtime_1.jsx)("button", { "aria-label": "Rotate left", onClick: () => { move(s.i - 1); tardi.react('thinking'); }, children: "\u2190" }), (0, jsx_runtime_1.jsx)("span", { children: "( Drag to spin )" }), (0, jsx_runtime_1.jsx)("button", { "aria-label": "Rotate right", onClick: () => { move(s.i + 1); tardi.react('happy'); }, children: "\u2192" }), !still && (0, jsx_runtime_1.jsx)("button", { "aria-label": paused ? 'Play rotation' : 'Pause rotation', onClick: () => pause(!paused), children: paused ? 'Play' : 'Pause' }), (0, jsx_runtime_1.jsx)("button", { onClick: () => { explode(!apart); tardi.react(apart ? 'cheer' : 'wow'); }, children: apart ? 'Assemble' : 'Explode' })] })] });
}
}
files["components/Headline"]=(exports,require)=>{"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Headline = Headline;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
// Condensed hand-lettered fallback for the portable build. Each glyph uses a 50 × 100 em box.
const glyphs = {
    T: 'M1 1H49V19H35V100H15V19H1Z',
    H: 'M2 1H21V40H29V1H48V100H29V58H21V100H2Z',
    I: 'M2 1H21V100H2Z',
    N: 'M2 1H22L32 50V1H48V100H30L18 46V100H2Z',
    K: 'M2 1H21V41L31 1H51L36 48L52 100H31L21 58V100H2Z',
    S: 'M48 35H29V22Q29 16 25 16Q20 16 20 23C20 41 49 42 49 72Q49 101 25 101Q1 101 1 78V66H20V79Q20 85 25 85Q30 85 30 76C30 57 1 56 1 26Q1 0 25 0Q48 0 48 23Z',
    C: 'M49 41H29V23Q29 16 25 16Q20 16 20 23V78Q20 85 25 85Q29 85 29 78V58H49V76Q49 101 25 101Q1 101 1 76V25Q1 0 25 0Q49 0 49 25Z',
    O: 'M1 25Q1 0 25 0Q49 0 49 25V76Q49 101 25 101Q1 101 1 76ZM20 23V78Q20 85 25 85Q30 85 30 78V23Q30 16 25 16Q20 16 20 23Z',
    P: 'M2 1H26Q49 1 49 25V40Q49 64 26 64H21V100H2ZM21 18V47H24Q30 47 30 39V26Q30 18 24 18Z',
    E: 'M2 1H45V19H21V40H43V58H21V82H46V100H2Z'
};
function Headline({ title }) {
    const [loaded, set] = (0, react_1.useState)(false);
    (0, react_1.useEffect)(() => { document.fonts?.load('84px Anton').then(f => set(f.length > 0)).catch(() => { }); }, []);
    let x = 0;
    const letters = [...title].map((ch, i) => {
        const at = x;
        x += ch === 'I' ? 25 : ch === ' ' ? 14 : 52;
        return (0, jsx_runtime_1.jsx)("path", { transform: 'translate(' + at + ' 0)', fillRule: "evenodd", d: glyphs[ch] }, i);
    });
    return (0, jsx_runtime_1.jsx)("h1", { "aria-label": title, children: !loaded && title === 'THINK SCOPE' ? (0, jsx_runtime_1.jsx)("svg", { "aria-hidden": "true", viewBox: '0 0 ' + x + ' 101', preserveAspectRatio: "none", fill: "currentColor", children: letters }) :
            (0, jsx_runtime_1.jsx)("svg", { "aria-hidden": "true", viewBox: "0 0 1000 200", preserveAspectRatio: "none", children: (0, jsx_runtime_1.jsx)("text", { x: "0", y: "198", fontSize: 225, textLength: "1000", lengthAdjust: "spacingAndGlyphs", fill: "currentColor", children: title }) }) });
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
    return (0, jsx_runtime_1.jsxs)("span", { className: 'mascot ' + (quiet ? 'quiet' : ''), style: { width: size }, children: [(0, jsx_runtime_1.jsx)("span", { ref: ref, children: (0, jsx_runtime_1.jsx)("img", { draggable: false, src: src(face), onError: e => { if (face !== 'idle')
                        e.currentTarget.src = src('idle'); }, alt: name + ' · ' + face }) }), hint && (0, jsx_runtime_1.jsx)("span", { className: "bubble", children: hint })] });
}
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
files["lib/scope"]=(exports,require)=>{"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.enabled = enabled;
exports.openTool = openTool;
// Vue owns device operations and connection state. Navigation never simulates a hardware action.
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
