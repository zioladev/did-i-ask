var Et=()=>{};var _t=function(e){let t=[],n=0;for(let s=0;s<e.length;s++){let r=e.charCodeAt(s);r<128?t[n++]=r:r<2048?(t[n++]=r>>6|192,t[n++]=r&63|128):(r&64512)===55296&&s+1<e.length&&(e.charCodeAt(s+1)&64512)===56320?(r=65536+((r&1023)<<10)+(e.charCodeAt(++s)&1023),t[n++]=r>>18|240,t[n++]=r>>12&63|128,t[n++]=r>>6&63|128,t[n++]=r&63|128):(t[n++]=r>>12|224,t[n++]=r>>6&63|128,t[n++]=r&63|128)}return t},Rn=function(e){let t=[],n=0,s=0;for(;n<e.length;){let r=e[n++];if(r<128)t[s++]=String.fromCharCode(r);else if(r>191&&r<224){let i=e[n++];t[s++]=String.fromCharCode((r&31)<<6|i&63)}else if(r>239&&r<365){let i=e[n++],o=e[n++],a=e[n++],c=((r&7)<<18|(i&63)<<12|(o&63)<<6|a&63)-65536;t[s++]=String.fromCharCode(55296+(c>>10)),t[s++]=String.fromCharCode(56320+(c&1023))}else{let i=e[n++],o=e[n++];t[s++]=String.fromCharCode((r&15)<<12|(i&63)<<6|o&63)}}return t.join("")},se={byteToCharMap_:null,charToByteMap_:null,byteToCharMapWebSafe_:null,charToByteMapWebSafe_:null,ENCODED_VALS_BASE:"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789",get ENCODED_VALS(){return this.ENCODED_VALS_BASE+"+/="},get ENCODED_VALS_WEBSAFE(){return this.ENCODED_VALS_BASE+"-_."},HAS_NATIVE_SUPPORT:typeof atob=="function",encodeByteArray(e,t){if(!Array.isArray(e))throw Error("encodeByteArray takes an array as a parameter");this.init_();let n=t?this.byteToCharMapWebSafe_:this.byteToCharMap_,s=[];for(let r=0;r<e.length;r+=3){let i=e[r],o=r+1<e.length,a=o?e[r+1]:0,c=r+2<e.length,l=c?e[r+2]:0,f=i>>2,h=(i&3)<<4|a>>4,m=(a&15)<<2|l>>6,L=l&63;c||(L=64,o||(m=64)),s.push(n[f],n[h],n[m],n[L])}return s.join("")},encodeString(e,t){return this.HAS_NATIVE_SUPPORT&&!t?btoa(e):this.encodeByteArray(_t(e),t)},decodeString(e,t){return this.HAS_NATIVE_SUPPORT&&!t?atob(e):Rn(this.decodeStringToByteArray(e,t))},decodeStringToByteArray(e,t){this.init_();let n=t?this.charToByteMapWebSafe_:this.charToByteMap_,s=[];for(let r=0;r<e.length;){let i=n[e.charAt(r++)],a=r<e.length?n[e.charAt(r)]:0;++r;let l=r<e.length?n[e.charAt(r)]:64;++r;let h=r<e.length?n[e.charAt(r)]:64;if(++r,i==null||a==null||l==null||h==null)throw new Ae;let m=i<<2|a>>4;if(s.push(m),l!==64){let L=a<<4&240|l>>2;if(s.push(L),h!==64){let O=l<<6&192|h;s.push(O)}}}return s},init_(){if(!this.byteToCharMap_){this.byteToCharMap_={},this.charToByteMap_={},this.byteToCharMapWebSafe_={},this.charToByteMapWebSafe_={};for(let e=0;e<this.ENCODED_VALS.length;e++)this.byteToCharMap_[e]=this.ENCODED_VALS.charAt(e),this.charToByteMap_[this.byteToCharMap_[e]]=e,this.byteToCharMapWebSafe_[e]=this.ENCODED_VALS_WEBSAFE.charAt(e),this.charToByteMapWebSafe_[this.byteToCharMapWebSafe_[e]]=e,e>=this.ENCODED_VALS_BASE.length&&(this.charToByteMap_[this.ENCODED_VALS_WEBSAFE.charAt(e)]=e,this.charToByteMapWebSafe_[this.ENCODED_VALS.charAt(e)]=e)}}},Ae=class extends Error{constructor(){super(...arguments),this.name="DecodeBase64StringError"}},In=function(e){let t=_t(e);return se.encodeByteArray(t,!0)},Te=function(e){return In(e).replace(/\./g,"")},ne=function(e){try{return se.decodeString(e,!0)}catch(t){console.error("base64Decode failed: ",t)}return null};function P(e){return wt(void 0,e)}function wt(e,t){if(!(t instanceof Object))return t;switch(t.constructor){case Date:let n=t;return new Date(n.getTime());case Object:e===void 0&&(e={});break;case Array:e=[];break;default:return t}for(let n in t)!t.hasOwnProperty(n)||!vn(n)||(e[n]=wt(e[n],t[n]));return e}function vn(e){return e!=="__proto__"}function Y(){if(typeof self<"u")return self;if(typeof window<"u")return window;if(typeof global<"u")return global;throw new Error("Unable to locate global object.")}var Dn=()=>Y().__FIREBASE_DEFAULTS__,kn=()=>{if(typeof process>"u"||typeof process.env>"u")return;let e=process.env.__FIREBASE_DEFAULTS__;if(e)return JSON.parse(e)},Nn=()=>{if(typeof document>"u")return;let e;try{e=document.cookie.match(/__FIREBASE_DEFAULTS__=([^;]+)/)}catch{return}let t=e&&ne(e[1]);return t&&JSON.parse(t)},Ln=()=>{try{return Et()||Dn()||kn()||Nn()}catch(e){console.info(`Unable to get __FIREBASE_DEFAULTS__ due to: ${e}`);return}};var Ce=()=>Ln()?.config;var R=class{constructor(){this.reject=()=>{},this.resolve=()=>{},this.promise=new Promise((t,n)=>{this.resolve=t,this.reject=n})}wrapCallback(t){return(n,s)=>{n?this.reject(n):this.resolve(s),typeof t=="function"&&(this.promise.catch(()=>{}),t.length===1?t(n):t(n,s))}}};function J(){try{return typeof indexedDB=="object"}catch{return!1}}function St(){return new Promise((e,t)=>{try{let n=!0,s="validate-browser-context-for-indexeddb-analytics-module",r=self.indexedDB.open(s);r.onsuccess=()=>{r.result.close(),n||self.indexedDB.deleteDatabase(s),e(!0)},r.onupgradeneeded=()=>{n=!1},r.onerror=()=>{t(r.error?.message||"")}}catch(n){t(n)}})}var Pn="FirebaseError",I=class e extends Error{constructor(t,n,s){super(n),this.code=t,this.customData=s,this.name=Pn,Object.setPrototypeOf(this,e.prototype),Error.captureStackTrace&&Error.captureStackTrace(this,F.prototype.create)}},F=class{constructor(t,n,s){this.service=t,this.serviceName=n,this.errors=s}create(t,...n){let s=n[0]||{},r=`${this.service}/${t}`,i=this.errors[t],o=i?Mn(i,s):"Error",a=`${this.serviceName}: ${o} (${r}).`;return new I(r,a,s)}};function Mn(e,t){try{let n=0,s="";for(;n<e.length;){let r=e.indexOf("{$",n);if(r===-1){s+=e.substring(n);break}let i=e.indexOf("}",r+2);if(i===-1){s+=e.substring(n);break}let o=e.substring(r+2,i),a=t[o];s+=e.substring(n,r)+(a!=null?String(a):`<${o}?>`),n=i+1}return s}catch{return e}}function yt(e){return JSON.parse(e)}var xn=function(e){let t={},n={},s={},r="";try{let i=e.split(".");t=yt(ne(i[0])||""),n=yt(ne(i[1])||""),r=i[2],s=n.d||{},delete n.d}catch{}return{header:t,claims:n,data:s,signature:r}};var At=function(e){let t=xn(e).claims;return typeof t=="object"&&t.hasOwnProperty("iat")?t.iat:null};function re(e,t){if(e===t)return!0;let n=Object.keys(e),s=Object.keys(t);for(let r of n){if(!s.includes(r))return!1;let i=e[r],o=t[r];if(bt(i)&&bt(o)){if(!re(i,o))return!1}else if(i!==o)return!1}for(let r of s)if(!n.includes(r))return!1;return!0}function bt(e){return e!==null&&typeof e=="object"}var ui=14400*1e3;function ie(e){return e&&e._delegate?e._delegate:e}var _=class{constructor(t,n,s){this.name=t,this.instanceFactory=n,this.type=s,this.multipleInstances=!1,this.serviceProps={},this.instantiationMode="LAZY",this.onInstanceCreated=null}setInstantiationMode(t){return this.instantiationMode=t,this}setMultipleInstances(t){return this.multipleInstances=t,this}setServiceProps(t){return this.serviceProps=t,this}setInstanceCreatedCallback(t){return this.onInstanceCreated=t,this}};var B="[DEFAULT]";var Oe=class{constructor(t,n){this.name=t,this.container=n,this.component=null,this.instances=new Map,this.instancesDeferred=new Map,this.instancesOptions=new Map,this.onInitCallbacks=new Map}get(t){let n=this.normalizeInstanceIdentifier(t);if(!this.instancesDeferred.has(n)){let s=new R;if(this.instancesDeferred.set(n,s),this.isInitialized(n)||this.shouldAutoInitialize())try{let r=this.getOrInitializeService({instanceIdentifier:n});r&&s.resolve(r)}catch{}}return this.instancesDeferred.get(n).promise}getImmediate(t){let n=this.normalizeInstanceIdentifier(t?.identifier),s=t?.optional??!1;if(this.isInitialized(n)||this.shouldAutoInitialize())try{return this.getOrInitializeService({instanceIdentifier:n})}catch(r){if(s)return null;throw r}else{if(s)return null;throw Error(`Service ${this.name} is not available`)}}getComponent(){return this.component}setComponent(t){if(t.name!==this.name)throw Error(`Mismatching Component ${t.name} for Provider ${this.name}.`);if(this.component)throw Error(`Component for ${this.name} has already been provided`);if(this.component=t,!!this.shouldAutoInitialize()){if(Un(t))try{this.getOrInitializeService({instanceIdentifier:B})}catch{}for(let[n,s]of this.instancesDeferred.entries()){let r=this.normalizeInstanceIdentifier(n);try{let i=this.getOrInitializeService({instanceIdentifier:r});s.resolve(i)}catch{}}}}clearInstance(t=B){this.instancesDeferred.delete(t),this.instancesOptions.delete(t),this.instances.delete(t)}async delete(){let t=Array.from(this.instances.values());await Promise.all([...t.filter(n=>"INTERNAL"in n).map(n=>n.INTERNAL.delete()),...t.filter(n=>"_delete"in n).map(n=>n._delete())])}isComponentSet(){return this.component!=null}isInitialized(t=B){return this.instances.has(t)}getOptions(t=B){return this.instancesOptions.get(t)||{}}initialize(t={}){let{options:n={}}=t,s=this.normalizeInstanceIdentifier(t.instanceIdentifier);if(this.isInitialized(s))throw Error(`${this.name}(${s}) has already been initialized`);if(!this.isComponentSet())throw Error(`Component ${this.name} has not been registered yet`);let r=this.getOrInitializeService({instanceIdentifier:s,options:n});for(let[i,o]of this.instancesDeferred.entries()){let a=this.normalizeInstanceIdentifier(i);s===a&&o.resolve(r)}return r}onInit(t,n){let s=this.normalizeInstanceIdentifier(n),r=this.onInitCallbacks.get(s)??new Set;r.add(t),this.onInitCallbacks.set(s,r);let i=this.instances.get(s);return i&&t(i,s),()=>{r.delete(t)}}invokeOnInitCallbacks(t,n){let s=this.onInitCallbacks.get(n);if(s)for(let r of s)try{r(t,n)}catch{}}getOrInitializeService({instanceIdentifier:t,options:n={}}){let s=this.instances.get(t);if(!s&&this.component&&(s=this.component.instanceFactory(this.container,{instanceIdentifier:$n(t),options:n}),this.instances.set(t,s),this.instancesOptions.set(t,n),this.invokeOnInitCallbacks(s,t),this.component.onInstanceCreated))try{this.component.onInstanceCreated(this.container,t,s)}catch{}return s||null}normalizeInstanceIdentifier(t=B){return this.component?this.component.multipleInstances?t:B:t}shouldAutoInitialize(){return!!this.component&&this.component.instantiationMode!=="EXPLICIT"}};function $n(e){return e===B?void 0:e}function Un(e){return e.instantiationMode==="EAGER"}var oe=class{constructor(t){this.name=t,this.providers=new Map}addComponent(t){let n=this.getProvider(t.name);if(n.isComponentSet())throw new Error(`Component ${t.name} has already been registered with ${this.name}`);n.setComponent(t)}addOrOverwriteComponent(t){this.getProvider(t.name).isComponentSet()&&this.providers.delete(t.name),this.addComponent(t)}getProvider(t){if(this.providers.has(t))return this.providers.get(t);let n=new Oe(t,this);return this.providers.set(t,n),n}getProviders(){return Array.from(this.providers.values())}};var Fn=[],p;(function(e){e[e.DEBUG=0]="DEBUG",e[e.VERBOSE=1]="VERBOSE",e[e.INFO=2]="INFO",e[e.WARN=3]="WARN",e[e.ERROR=4]="ERROR",e[e.SILENT=5]="SILENT"})(p||(p={}));var Bn={debug:p.DEBUG,verbose:p.VERBOSE,info:p.INFO,warn:p.WARN,error:p.ERROR,silent:p.SILENT},Hn=p.INFO,Gn={[p.DEBUG]:"log",[p.VERBOSE]:"log",[p.INFO]:"info",[p.WARN]:"warn",[p.ERROR]:"error"},jn=(e,t,...n)=>{if(t<e.logLevel)return;let s=new Date().toISOString(),r=Gn[t];if(r)console[r](`[${s}]  ${e.name}:`,...n);else throw new Error(`Attempted to log a message with an invalid logType (value: ${t})`)},M=class{constructor(t){this.name=t,this._logLevel=Hn,this._logHandler=jn,this._userLogHandler=null,Fn.push(this)}get logLevel(){return this._logLevel}set logLevel(t){if(!(t in p))throw new TypeError(`Invalid value "${t}" assigned to \`logLevel\``);this._logLevel=t}setLogLevel(t){this._logLevel=typeof t=="string"?Bn[t]:t}get logHandler(){return this._logHandler}set logHandler(t){if(typeof t!="function")throw new TypeError("Value assigned to `logHandler` must be a function");this._logHandler=t}get userLogHandler(){return this._userLogHandler}set userLogHandler(t){this._userLogHandler=t}debug(...t){this._userLogHandler&&this._userLogHandler(this,p.DEBUG,...t),this._logHandler(this,p.DEBUG,...t)}log(...t){this._userLogHandler&&this._userLogHandler(this,p.VERBOSE,...t),this._logHandler(this,p.VERBOSE,...t)}info(...t){this._userLogHandler&&this._userLogHandler(this,p.INFO,...t),this._logHandler(this,p.INFO,...t)}warn(...t){this._userLogHandler&&this._userLogHandler(this,p.WARN,...t),this._logHandler(this,p.WARN,...t)}error(...t){this._userLogHandler&&this._userLogHandler(this,p.ERROR,...t),this._logHandler(this,p.ERROR,...t)}};var Vn=(e,t)=>t.some(n=>e instanceof n),Tt,Ct;function Wn(){return Tt||(Tt=[IDBDatabase,IDBObjectStore,IDBIndex,IDBCursor,IDBTransaction])}function zn(){return Ct||(Ct=[IDBCursor.prototype.advance,IDBCursor.prototype.continue,IDBCursor.prototype.continuePrimaryKey])}var Ot=new WeakMap,Ie=new WeakMap,Rt=new WeakMap,Re=new WeakMap,De=new WeakMap;function qn(e){let t=new Promise((n,s)=>{let r=()=>{e.removeEventListener("success",i),e.removeEventListener("error",o)},i=()=>{n(S(e.result)),r()},o=()=>{s(e.error),r()};e.addEventListener("success",i),e.addEventListener("error",o)});return t.then(n=>{n instanceof IDBCursor&&Ot.set(n,e)}).catch(()=>{}),De.set(t,e),t}function Kn(e){if(Ie.has(e))return;let t=new Promise((n,s)=>{let r=()=>{e.removeEventListener("complete",i),e.removeEventListener("error",o),e.removeEventListener("abort",o)},i=()=>{n(),r()},o=()=>{s(e.error||new DOMException("AbortError","AbortError")),r()};e.addEventListener("complete",i),e.addEventListener("error",o),e.addEventListener("abort",o)});Ie.set(e,t)}var ve={get(e,t,n){if(e instanceof IDBTransaction){if(t==="done")return Ie.get(e);if(t==="objectStoreNames")return e.objectStoreNames||Rt.get(e);if(t==="store")return n.objectStoreNames[1]?void 0:n.objectStore(n.objectStoreNames[0])}return S(e[t])},set(e,t,n){return e[t]=n,!0},has(e,t){return e instanceof IDBTransaction&&(t==="done"||t==="store")?!0:t in e}};function It(e){ve=e(ve)}function Yn(e){return e===IDBDatabase.prototype.transaction&&!("objectStoreNames"in IDBTransaction.prototype)?function(t,...n){let s=e.call(ae(this),t,...n);return Rt.set(s,t.sort?t.sort():[t]),S(s)}:zn().includes(e)?function(...t){return e.apply(ae(this),t),S(Ot.get(this))}:function(...t){return S(e.apply(ae(this),t))}}function Jn(e){return typeof e=="function"?Yn(e):(e instanceof IDBTransaction&&Kn(e),Vn(e,Wn())?new Proxy(e,ve):e)}function S(e){if(e instanceof IDBRequest)return qn(e);if(Re.has(e))return Re.get(e);let t=Jn(e);return t!==e&&(Re.set(e,t),De.set(t,e)),t}var ae=e=>De.get(e);function Dt(e,t,{blocked:n,upgrade:s,blocking:r,terminated:i}={}){let o=indexedDB.open(e,t),a=S(o);return s&&o.addEventListener("upgradeneeded",c=>{s(S(o.result),c.oldVersion,c.newVersion,S(o.transaction),c)}),n&&o.addEventListener("blocked",c=>n(c.oldVersion,c.newVersion,c)),a.then(c=>{i&&c.addEventListener("close",()=>i()),r&&c.addEventListener("versionchange",l=>r(l.oldVersion,l.newVersion,l))}).catch(()=>{}),a}var Xn=["get","getKey","getAll","getAllKeys","count"],Qn=["put","add","delete","clear"],ke=new Map;function vt(e,t){if(!(e instanceof IDBDatabase&&!(t in e)&&typeof t=="string"))return;if(ke.get(t))return ke.get(t);let n=t.replace(/FromIndex$/,""),s=t!==n,r=Qn.includes(n);if(!(n in(s?IDBIndex:IDBObjectStore).prototype)||!(r||Xn.includes(n)))return;let i=async function(o,...a){let c=this.transaction(o,r?"readwrite":"readonly"),l=c.store;return s&&(l=l.index(a.shift())),(await Promise.all([l[n](...a),r&&c.done]))[0]};return ke.set(t,i),i}It(e=>({...e,get:(t,n,s)=>vt(t,n)||e.get(t,n,s),has:(t,n)=>!!vt(t,n)||e.has(t,n)}));var Le=class{constructor(t){this.container=t}getPlatformInfoString(){return this.container.getProviders().map(n=>{if(Zn(n)){let s=n.getImmediate();return`${s.library}/${s.version}`}else return null}).filter(n=>n).join(" ")}};function Zn(e){return e.getComponent()?.type==="VERSION"}var Pe="@firebase/app",kt="0.16.7";var D=new M("@firebase/app"),es="@firebase/app-compat",ts="@firebase/analytics-compat",ns="@firebase/analytics",ss="@firebase/app-check-compat",rs="@firebase/app-check",is="@firebase/auth",os="@firebase/auth-compat",as="@firebase/crashlytics",cs="@firebase/database",ls="@firebase/data-connect",us="@firebase/database-compat",ds="@firebase/functions",fs="@firebase/functions-compat",hs="@firebase/installations",ps="@firebase/installations-compat",ms="@firebase/messaging",gs="@firebase/messaging-compat",Es="@firebase/performance",ys="@firebase/performance-compat",bs="@firebase/remote-config",_s="@firebase/remote-config-compat",ws="@firebase/storage",Ss="@firebase/storage-compat",As="@firebase/firestore",Ts="@firebase/ai",Cs="@firebase/firestore-compat",Os="firebase";var Me="[DEFAULT]",Rs={[Pe]:"fire-core",[es]:"fire-core-compat",[ns]:"fire-analytics",[ts]:"fire-analytics-compat",[rs]:"fire-app-check",[ss]:"fire-app-check-compat",[is]:"fire-auth",[os]:"fire-auth-compat",[as]:"fire-cls",[cs]:"fire-rtdb",[ls]:"fire-data-connect",[us]:"fire-rtdb-compat",[ds]:"fire-fn",[fs]:"fire-fn-compat",[hs]:"fire-iid",[ps]:"fire-iid-compat",[ms]:"fire-fcm",[gs]:"fire-fcm-compat",[Es]:"fire-perf",[ys]:"fire-perf-compat",[bs]:"fire-rc",[_s]:"fire-rc-compat",[ws]:"fire-gcs",[Ss]:"fire-gcs-compat",[As]:"fire-fst",[Cs]:"fire-fst-compat",[Ts]:"fire-vertex","fire-js":"fire-js",[Os]:"fire-js-all"};var ce=new Map,Is=new Map,xe=new Map;function Nt(e,t){try{e.container.addComponent(t)}catch(n){D.debug(`Component ${t.name} failed to register with FirebaseApp ${e.name}`,n)}}function x(e){let t=e.name;if(xe.has(t))return D.debug(`There were multiple attempts to register component ${t}.`),!1;xe.set(t,e);for(let n of ce.values())Nt(n,e);for(let n of Is.values())Nt(n,e);return!0}function le(e,t){let n=e.container.getProvider("heartbeat").getImmediate({optional:!0});return n&&n.triggerHeartbeat(),e.container.getProvider(t)}function xt(e){return e==null?!1:e.settings!==void 0}var vs={"no-app":"No Firebase App '{$appName}' has been created - call initializeApp() first","bad-app-name":"Illegal App name: '{$appName}'","duplicate-app":"Firebase App named '{$appName}' already exists with different {$mismatchedParam}. Existing: '{$oldValue}'. New: '{$newValue}'.","app-deleted":"Firebase App named '{$appName}' already deleted","server-app-deleted":"Firebase Server App has been deleted","no-options":"Need to provide options, when not being deployed to hosting via source.","invalid-app-argument":"firebase.{$appName}() takes either no argument or a Firebase App instance.","invalid-log-argument":"First argument to `onLog` must be null or a function.","idb-open":"Error thrown when opening IndexedDB. Original error: {$originalErrorMessage}.","idb-get":"Error thrown when reading from IndexedDB. Original error: {$originalErrorMessage}.","idb-set":"Error thrown when writing to IndexedDB. Original error: {$originalErrorMessage}.","idb-delete":"Error thrown when deleting from IndexedDB. Original error: {$originalErrorMessage}.","finalization-registry-not-supported":"FirebaseServerApp deleteOnDeref field defined but the JS runtime does not support FinalizationRegistry.","invalid-server-app-environment":"FirebaseServerApp is not for use in browser environments."},v=new F("app","Firebase",vs);var $e=class{constructor(t,n,s){this._isDeleted=!1,this._options={...t},this._config={...n},this._name=n.name,this._automaticDataCollectionEnabled=n.automaticDataCollectionEnabled,this._container=s,this.container.addComponent(new _("app",()=>this,"PUBLIC"))}get automaticDataCollectionEnabled(){return this.checkDestroyed(),this._automaticDataCollectionEnabled}set automaticDataCollectionEnabled(t){this.checkDestroyed(),this._automaticDataCollectionEnabled=t}get name(){return this.checkDestroyed(),this._name}get options(){return this.checkDestroyed(),this._options}get config(){return this.checkDestroyed(),this._config}get container(){return this._container}get isDeleted(){return this._isDeleted}set isDeleted(t){this._isDeleted=t}checkDestroyed(){if(this.isDeleted)throw v.create("app-deleted",{appName:this._name})}};function Be(e,t={}){let n=e;typeof t!="object"&&(t={name:t});let s={name:Me,automaticDataCollectionEnabled:!0,...t},r=s.name;if(typeof r!="string"||!r)throw v.create("bad-app-name",{appName:String(r)});if(n||(n=Ce()),!n)throw v.create("no-options");let i=ce.get(r);if(i)if(re(n,i.options)){if(re(s,i.config))return i;throw v.create("duplicate-app",{appName:r,mismatchedParam:"config",oldValue:JSON.stringify(i.config),newValue:JSON.stringify(s)})}else throw v.create("duplicate-app",{appName:r,mismatchedParam:"options",oldValue:JSON.stringify(i.options),newValue:JSON.stringify(n)});let o=new oe(r);for(let c of xe.values())o.addComponent(c);let a=new $e(n,s,o);return ce.set(r,a),a}function ue(e=Me){let t=ce.get(e);if(!t&&e===Me&&Ce())return Be();if(!t)throw v.create("no-app",{appName:e});return t}function A(e,t,n){let s=Rs[e]??e;n&&(s+=`-${n}`);let r=s.match(/\s|\//),i=t.match(/\s|\//);if(r||i){let o=[`Unable to register library "${s}" with version "${t}":`];r&&o.push(`library name "${s}" contains illegal characters (whitespace or "/")`),r&&i&&o.push("and"),i&&o.push(`version name "${t}" contains illegal characters (whitespace or "/")`),D.warn(o.join(" "));return}x(new _(`${s}-version`,()=>({library:s,version:t}),"VERSION"))}var Ds="firebase-heartbeat-database",ks=1,X="firebase-heartbeat-store",Ne=null;function $t(){return Ne||(Ne=Dt(Ds,ks,{upgrade:(e,t)=>{switch(t){case 0:try{e.createObjectStore(X)}catch(n){console.warn(n)}}}}).catch(e=>{throw v.create("idb-open",{originalErrorMessage:e.message})})),Ne}async function Ns(e){try{let n=(await $t()).transaction(X),s=await n.objectStore(X).get(Ut(e));return await n.done,s}catch(t){if(t instanceof I)D.warn(t.message);else{let n=v.create("idb-get",{originalErrorMessage:t?.message});D.warn(n.message)}}}async function Lt(e,t){try{let s=(await $t()).transaction(X,"readwrite");await s.objectStore(X).put(t,Ut(e)),await s.done}catch(n){if(n instanceof I)D.warn(n.message);else{let s=v.create("idb-set",{originalErrorMessage:n?.message});D.warn(s.message)}}}function Ut(e){return`${e.name}!${e.options.appId}`}var Ls=1024,Ps=30,Ue=class{constructor(t){this.container=t,this._heartbeatsCache=null;let n=this.container.getProvider("app").getImmediate();this._storage=new Fe(n),this._heartbeatsCachePromise=this._storage.read().then(s=>(this._heartbeatsCache=s,s))}async triggerHeartbeat(){try{let n=this.container.getProvider("platform-logger").getImmediate().getPlatformInfoString(),s=Pt();if(this._heartbeatsCache?.heartbeats==null&&(this._heartbeatsCache=await this._heartbeatsCachePromise,this._heartbeatsCache?.heartbeats==null)||this._heartbeatsCache.lastSentHeartbeatDate===s||this._heartbeatsCache.heartbeats.some(r=>r.date===s))return;if(this._heartbeatsCache.heartbeats.push({date:s,agent:n}),this._heartbeatsCache.heartbeats.length>Ps){let r=xs(this._heartbeatsCache.heartbeats);this._heartbeatsCache.heartbeats.splice(r,1)}return this._storage.overwrite(this._heartbeatsCache)}catch(t){D.warn(t)}}async getHeartbeatsHeader(){try{if(this._heartbeatsCache===null&&await this._heartbeatsCachePromise,this._heartbeatsCache?.heartbeats==null||this._heartbeatsCache.heartbeats.length===0)return"";let t=Pt(),{heartbeatsToSend:n,unsentEntries:s}=Ms(this._heartbeatsCache.heartbeats),r=Te(JSON.stringify({version:2,heartbeats:n}));return this._heartbeatsCache.lastSentHeartbeatDate=t,s.length>0?(this._heartbeatsCache.heartbeats=s,await this._storage.overwrite(this._heartbeatsCache)):(this._heartbeatsCache.heartbeats=[],this._storage.overwrite(this._heartbeatsCache)),r}catch(t){return D.warn(t),""}}};function Pt(){return new Date().toISOString().substring(0,10)}function Ms(e,t=Ls){let n=[],s=e.slice();for(let r of e){let i=n.find(o=>o.agent===r.agent);if(i){if(i.dates.push(r.date),Mt(n)>t){i.dates.pop();break}}else if(n.push({agent:r.agent,dates:[r.date]}),Mt(n)>t){n.pop();break}s=s.slice(1)}return{heartbeatsToSend:n,unsentEntries:s}}var Fe=class{constructor(t){this.app=t,this._canUseIndexedDBPromise=this.runIndexedDBEnvironmentCheck()}async runIndexedDBEnvironmentCheck(){return J()?St().then(()=>!0).catch(()=>!1):!1}async read(){if(await this._canUseIndexedDBPromise){let n=await Ns(this.app);return n?.heartbeats?n:{heartbeats:[]}}else return{heartbeats:[]}}async overwrite(t){if(await this._canUseIndexedDBPromise){let s=await this.read();return Lt(this.app,{lastSentHeartbeatDate:t.lastSentHeartbeatDate??s.lastSentHeartbeatDate,heartbeats:t.heartbeats})}else return}async add(t){if(await this._canUseIndexedDBPromise){let s=await this.read();return Lt(this.app,{lastSentHeartbeatDate:t.lastSentHeartbeatDate??s.lastSentHeartbeatDate,heartbeats:[...s.heartbeats,...t.heartbeats]})}else return}};function Mt(e){return Te(JSON.stringify({version:2,heartbeats:e})).length}function xs(e){if(e.length===0)return-1;let t=0,n=e[0].date;for(let s=1;s<e.length;s++)e[s].date<n&&(n=e[s].date,t=s);return t}function $s(e){x(new _("platform-logger",t=>new Le(t),"PRIVATE")),x(new _("heartbeat",t=>new Ue(t),"PRIVATE")),A(Pe,kt,e),A(Pe,kt,"esm2020"),A("fire-js","")}$s("");var Us="firebase",Fs="13.4.0";A(Us,Fs,"app");var je=new Map,Gt={activated:!1,tokenObservers:[]},Bs={initialized:!1,enabled:!1};function w(e){return je.get(e)||{...Gt}}function Hs(e,t){return je.set(e,t),je.get(e)}function he(){return Bs}var Gs="https://content-firebaseappcheck.googleapis.com/v1";var js="exchangeDebugToken",Ft={RETRIAL_MIN_WAIT:30*1e3,RETRIAL_MAX_WAIT:960*1e3},Ui=1440*60*1e3;var Ve=class{constructor(t,n,s,r,i){if(this.operation=t,this.retryPolicy=n,this.getWaitDuration=s,this.lowerBound=r,this.upperBound=i,this.pending=null,this.nextErrorWaitInterval=r,r>i)throw new Error("Proactive refresh lower bound greater than upper bound!")}start(){this.nextErrorWaitInterval=this.lowerBound,this.process(!0).catch(()=>{})}stop(){this.pending&&(this.pending.reject("cancelled"),this.pending=null)}isRunning(){return!!this.pending}async process(t){this.stop();try{this.pending=new R,this.pending.promise.catch(n=>{}),await Vs(this.getNextRun(t)),this.pending.resolve(),await this.pending.promise,this.pending=new R,this.pending.promise.catch(n=>{}),await this.operation(),this.pending.resolve(),await this.pending.promise,this.process(!0).catch(()=>{})}catch(n){this.retryPolicy(n)?this.process(!1).catch(()=>{}):this.stop()}}getNextRun(t){if(t)return this.nextErrorWaitInterval=this.lowerBound,this.getWaitDuration();{let n=this.nextErrorWaitInterval;return this.nextErrorWaitInterval*=2,this.nextErrorWaitInterval>this.upperBound&&(this.nextErrorWaitInterval=this.upperBound),n}}};function Vs(e){return new Promise(t=>{setTimeout(t,e)})}var Ws={"already-initialized":"You have already called initializeAppCheck() for FirebaseApp {$appName} with different options. To avoid this error, call initializeAppCheck() with the same options as when it was originally called. This will return the already initialized instance.","use-before-activation":"App Check is being used before initializeAppCheck() is called for FirebaseApp {$appName}. Call initializeAppCheck() before instantiating other Firebase services.","fetch-network-error":"Fetch failed to connect to a network. Check Internet connection. Original error: {$originalErrorMessage}.","fetch-parse-error":"Fetch client could not parse response. Original error: {$originalErrorMessage}.","fetch-status-error":"Fetch server returned an HTTP error status. HTTP status: {$httpStatus}.","storage-open":"Error thrown when opening storage. Original error: {$originalErrorMessage}.","storage-get":"Error thrown when reading from storage. Original error: {$originalErrorMessage}.","storage-set":"Error thrown when writing to storage. Original error: {$originalErrorMessage}.","recaptcha-error":"ReCAPTCHA error.","initial-throttle":"{$httpStatus} error. Attempts allowed again after {$time}",throttled:"Requests throttled due to previous {$httpStatus} error. Attempts allowed again after {$time}"},T=new F("appCheck","AppCheck",Ws);function jt(e){if(!w(e).activated)throw T.create("use-before-activation",{appName:e.name})}async function Vt({url:e,body:t},n){let s={"Content-Type":"application/json"},r=n.getImmediate({optional:!0});if(r){let h=await r.getHeartbeatsHeader();h&&(s["X-Firebase-Client"]=h)}let i={method:"POST",body:JSON.stringify(t),headers:s},o;try{o=await fetch(e,i)}catch(h){throw T.create("fetch-network-error",{originalErrorMessage:h?.message})}if(o.status!==200)throw T.create("fetch-status-error",{httpStatus:o.status});let a;try{a=await o.json()}catch(h){throw T.create("fetch-parse-error",{originalErrorMessage:h?.message})}let c=a.ttl.match(/^([\d.]+)(s)$/);if(!c||!c[2]||isNaN(Number(c[1])))throw T.create("fetch-parse-error",{originalErrorMessage:`ttl field (timeToLive) is not in standard Protobuf Duration format: ${a.ttl}`});let l=Number(c[1])*1e3,f=Date.now();return{token:a.token,expireTimeMillis:f+l,issuedAtTimeMillis:f}}function Wt(e,t){let{projectId:n,appId:s,apiKey:r}=e.options;return{url:`${Gs}/projects/${n}/apps/${s}:${js}?key=${r}`,body:{debug_token:t}}}var zs="firebase-app-check-database",qs=1,Q="firebase-app-check-store",zt="debug-token",de=null;function qt(){return de||(de=new Promise((e,t)=>{try{let n=indexedDB.open(zs,qs);n.onsuccess=s=>{e(s.target.result)},n.onerror=s=>{t(T.create("storage-open",{originalErrorMessage:s.target.error?.message}))},n.onupgradeneeded=s=>{let r=s.target.result;s.oldVersion===0&&r.createObjectStore(Q,{keyPath:"compositeKey"})}}catch(n){t(T.create("storage-open",{originalErrorMessage:n?.message}))}}),de)}function Ks(e){return Yt(Jt(e))}function Ys(e,t){return Kt(Jt(e),t)}function Js(e){return Kt(zt,e)}function Xs(){return Yt(zt)}async function Kt(e,t){let s=(await qt()).transaction(Q,"readwrite"),i=s.objectStore(Q).put({compositeKey:e,value:t});return new Promise((o,a)=>{i.onsuccess=c=>{o()},s.onerror=c=>{a(T.create("storage-set",{originalErrorMessage:c.target.error?.message}))}})}async function Yt(e){let n=(await qt()).transaction(Q,"readonly"),r=n.objectStore(Q).get(e);return new Promise((i,o)=>{r.onsuccess=a=>{let c=a.target.result;i(c?c.value:void 0)},n.onerror=a=>{o(T.create("storage-get",{originalErrorMessage:a.target.error?.message}))}})}function Jt(e){return`${e.options.appId}-${e.name}`}var $=new M("@firebase/app-check");async function Qs(e){if(J()){let t;try{t=await Ks(e)}catch(n){$.warn(`Failed to read token from IndexedDB. Error: ${n}`)}return t}}function He(e,t){return J()?Ys(e,t).catch(n=>{$.warn(`Failed to write token to IndexedDB. Error: ${n}`)}):Promise.resolve()}async function Zs(e){let t;try{t=await Xs()}catch{}if(t)return t;{let n=crypto.randomUUID(),s=`To use this token for app debugging, register it with your project.

Firebase App Check debug token: ${n}

`,r=e?.options.appId,i=e?.options.projectId;return i&&r?s+=`You can do so in the Firebase Console:
https://console.firebase.google.com/project/${i}/appcheck/apps?selectedAppId=${r}

Or using the Firebase CLI:
firebase appcheck:debugtokens:create ${n} --project ${i} --app ${r}

`:s+=`You will need to add it to your app's App Check settings in the Firebase Console for it to work.

`,s+=`Note: To keep your project secure, please revoke and delete this token using the
Firebase Console or the CLI (\`firebase appcheck:debugtokens:delete\`) when you finish debugging.

Warning: This debug token is a secret and should not be shared or uploaded to source code.

Debug Token Guide: https://firebase.google.com/docs/app-check/web/debug-provider
Firebase CLI install instructions: https://firebase.google.com/docs/cli
`,console.log(s),Js(n).catch(o=>$.warn(`Failed to persist debug token to IndexedDB. Error: ${o}`)),n}}function qe(){return he().enabled}async function Ke(){let e=he();if(e.enabled&&e.token)return e.token.promise;throw Error(`
            Can't get debug token in production mode.
        `)}function er(e){let t=Y(),n=he();if(n.initialized=!0,typeof t.FIREBASE_APPCHECK_DEBUG_TOKEN!="string"&&t.FIREBASE_APPCHECK_DEBUG_TOKEN!==!0)return;n.enabled=!0;let s=new R;n.token=s,typeof t.FIREBASE_APPCHECK_DEBUG_TOKEN=="string"?s.resolve(t.FIREBASE_APPCHECK_DEBUG_TOKEN):s.resolve(Zs(e))}var tr={error:"UNKNOWN_ERROR"};function nr(e){return se.encodeString(JSON.stringify(e),!1)}async function We(e,t=!1,n=!1){let s=e.app;jt(s);let r=w(s),i=r.token,o;if(i&&!V(i)&&(r.token=void 0,i=void 0),!i){let l=await r.cachedTokenPromise;l&&(V(l)?i=l:await He(s,void 0))}if(!t&&i&&V(i))return{token:i.token};let a=!1;if(qe())try{let l=await Ke();r.exchangeTokenPromise||(r.exchangeTokenPromise=Vt(Wt(s,l),e.heartbeatServiceProvider).finally(()=>{r.exchangeTokenPromise=void 0}),a=!0);let f=await r.exchangeTokenPromise;return await He(s,f),r.token=f,{token:f.token}}catch(l){return l.code==="appCheck/throttled"||l.code==="appCheck/initial-throttle"?$.warn(l.message):n&&$.error(l),Ge(l)}try{r.exchangeTokenPromise||(r.exchangeTokenPromise=r.provider.getToken().finally(()=>{r.exchangeTokenPromise=void 0}),a=!0),i=await w(s).exchangeTokenPromise}catch(l){l.code==="appCheck/throttled"||l.code==="appCheck/initial-throttle"?$.warn(l.message):n&&$.error(l),o=l}let c;return i?o?V(i)?c={token:i.token,internalError:o}:c=Ge(o):(c={token:i.token},r.token=i,await He(s,i)):c=Ge(o),a&&Zt(s,c),c}async function sr(e){let t=e.app;jt(t);let{provider:n}=w(t);if(qe()){let s=await Ke(),r=Wt(t,s);r.body.limited_use=!0;let{token:i}=await Vt(r,e.heartbeatServiceProvider);return{token:i}}else{let{token:s}=await n.getToken(!0);return{token:s}}}function Xt(e,t,n,s){let{app:r}=e,i=w(r),o={next:n,error:s,type:t};if(i.tokenObservers=[...i.tokenObservers,o],i.token&&V(i.token)){let a=i.token;Promise.resolve().then(()=>{n({token:a.token}),Bt(e)}).catch(()=>{})}i.cachedTokenPromise.then(()=>Bt(e))}function Qt(e,t){let n=w(e),s=n.tokenObservers.filter(r=>r.next!==t);s.length===0&&n.tokenRefresher&&n.tokenRefresher.isRunning()&&n.tokenRefresher.stop(),n.tokenObservers=s}function Bt(e){let{app:t}=e,n=w(t),s=n.tokenRefresher;s||(s=rr(e),n.tokenRefresher=s),!s.isRunning()&&n.isTokenAutoRefreshEnabled&&s.start()}function rr(e){let{app:t}=e;return new Ve(async()=>{let n=w(t),s;if(n.token?s=await We(e,!0):s=await We(e),s.error)throw s.error;if(s.internalError)throw s.internalError},()=>!0,()=>{let n=w(t);if(n.token){let s=n.token.issuedAtTimeMillis+(n.token.expireTimeMillis-n.token.issuedAtTimeMillis)*.5+3e5,r=n.token.expireTimeMillis-300*1e3;return s=Math.min(s,r),Math.max(0,s-Date.now())}else return 0},Ft.RETRIAL_MIN_WAIT,Ft.RETRIAL_MAX_WAIT)}function Zt(e,t){let n=w(e).tokenObservers;for(let s of n)try{s.type==="EXTERNAL"&&t.error!=null?s.error(t.error):s.next(t)}catch{}}function V(e){return e.expireTimeMillis-Date.now()>0}function Ge(e){return{token:nr(tr),error:e}}var ze=class{constructor(t,n){this.app=t,this.heartbeatServiceProvider=n}_delete(){let{tokenObservers:t}=w(this.app);for(let n of t)Qt(this.app,n.next);return Promise.resolve()}};function ir(e,t){return new ze(e,t)}function or(e){return{getToken:t=>We(e,t),getLimitedUseToken:()=>sr(e),addTokenListener:t=>Xt(e,"INTERNAL",t),removeTokenListener:t=>Qt(e.app,t)}}var ar="@firebase/app-check",cr="0.13.2";var fe=class e{constructor(t){this._customProviderOptions=t}async getToken(){let t=await this._customProviderOptions.getToken(),n=At(t.token),s=n!==null&&n<Date.now()&&n>0?n*1e3:Date.now();return{...t,issuedAtTimeMillis:s}}initialize(t){this._app=t}isEqual(t){return t instanceof e?this._customProviderOptions.getToken.toString()===t._customProviderOptions.getToken.toString():!1}};function en(e=ue(),t){e=ie(e);let n=le(e,"app-check");if(he().initialized||er(e),qe()&&Ke().then(r=>{console.log(`Firebase App Check debug token: ${r}`)}),n.isInitialized()){let r=n.getImmediate(),i=n.getOptions();if(i&&!!i.isTokenAutoRefreshEnabled==!!t.isTokenAutoRefreshEnabled&&i.provider?.isEqual(t.provider))return r;throw T.create("already-initialized",{appName:e.name})}let s=n.initialize({options:t});return lr(e,t.provider,t.isTokenAutoRefreshEnabled),w(e).isTokenAutoRefreshEnabled&&Xt(s,"INTERNAL",()=>{}),s}function lr(e,t,n=!1){let s=Hs(e,{...Gt});s.activated=!0,s.provider=t,s.cachedTokenPromise=Qs(e).then(r=>(r&&V(r)&&(s.token=r,Zt(e,{token:r.token})),r)),s.isTokenAutoRefreshEnabled=n&&e.automaticDataCollectionEnabled,!e.automaticDataCollectionEnabled&&n&&$.warn("`isTokenAutoRefreshEnabled` is true but `automaticDataCollectionEnabled` was set to false during `initializeApp()`. This blocks automatic token refresh."),s.provider.initialize(e)}var ur="app-check",Ht="app-check-internal";function dr(){x(new _(ur,e=>{let t=e.getProvider("app").getImmediate(),n=e.getProvider("heartbeat");return ir(t,n)},"PUBLIC").setInstantiationMode("EXPLICIT").setInstanceCreatedCallback((e,t,n)=>{e.getProvider(Ht).initialize()})),x(new _(Ht,e=>{let t=e.getProvider("app-check").getImmediate();return or(t)},"PUBLIC").setInstantiationMode("EXPLICIT")),A(ar,cr)}dr();var tn="@firebase/ai",Ze="3.1.0";var W="AI",fr="global",hr="firebasevertexai.googleapis.com",me="v1beta",nn=Ze,pr="gl-js",mr="hybrid",gr=180*1e3,Er="gemini-3.5-flash-lite";var d=class e extends I{constructor(t,n,s){let r=W,i=`${r}/${t}`,o=`${r}: ${n} (${i})`;super(t,o),this.code=t,this.customErrorData=s,Error.captureStackTrace&&Error.captureStackTrace(this,e),Object.setPrototypeOf(this,e.prototype),this.toString=()=>o}};var sn=["user","model","function","system"];var un={HARM_SEVERITY_NEGLIGIBLE:"HARM_SEVERITY_NEGLIGIBLE",HARM_SEVERITY_LOW:"HARM_SEVERITY_LOW",HARM_SEVERITY_MEDIUM:"HARM_SEVERITY_MEDIUM",HARM_SEVERITY_HIGH:"HARM_SEVERITY_HIGH",HARM_SEVERITY_UNSUPPORTED:"HARM_SEVERITY_UNSUPPORTED"};var y={STOP:"STOP",MAX_TOKENS:"MAX_TOKENS",SAFETY:"SAFETY",RECITATION:"RECITATION",OTHER:"OTHER",BLOCKLIST:"BLOCKLIST",PROHIBITED_CONTENT:"PROHIBITED_CONTENT",SPII:"SPII",MALFORMED_FUNCTION_CALL:"MALFORMED_FUNCTION_CALL",IMAGE_SAFETY:"IMAGE_SAFETY",IMAGE_PROHIBITED_CONTENT:"IMAGE_PROHIBITED_CONTENT",IMAGE_OTHER:"IMAGE_OTHER",NO_IMAGE:"NO_IMAGE",IMAGE_RECITATION:"IMAGE_RECITATION",LANGUAGE:"LANGUAGE",UNEXPECTED_TOOL_CALL:"UNEXPECTED_TOOL_CALL",TOO_MANY_TOOL_CALLS:"TOO_MANY_TOOL_CALLS",MISSING_THOUGHT_SIGNATURE:"MISSING_THOUGHT_SIGNATURE",MALFORMED_RESPONSE:"MALFORMED_RESPONSE"};var b={PREFER_ON_DEVICE:"prefer_on_device",ONLY_ON_DEVICE:"only_on_device",ONLY_IN_CLOUD:"only_in_cloud",PREFER_IN_CLOUD:"prefer_in_cloud"},U={ON_DEVICE:"on_device",IN_CLOUD:"in_cloud"};var u={ERROR:"error",REQUEST_ERROR:"request-error",RESPONSE_ERROR:"response-error",FETCH_ERROR:"fetch-error",SESSION_CLOSED:"session-closed",INVALID_CONTENT:"invalid-content",API_NOT_ENABLED:"api-not-enabled",ALREADY_INITIALIZED:"already-initialized",INVALID_SCHEMA:"invalid-schema",NO_API_KEY:"no-api-key",NO_APP_ID:"no-app-id",NO_MODEL:"no-model",NO_PROJECT_ID:"no-project-id",PARSE_FAILED:"parse-failed",UNSUPPORTED:"unsupported"};var N={AGENT_PLATFORM:"AGENT_PLATFORM",GOOGLE_AI:"GOOGLE_AI"};var ge=class{constructor(t){this.backendType=t}},G=class extends ge{constructor(){super(N.GOOGLE_AI)}_getModelPath(t,n){return`/${me}/projects/${t}/${n}`}_getTemplatePath(t,n){return`/${me}/projects/${t}/templates/${n}`}},Ee=class extends ge{constructor(t){super(N.AGENT_PLATFORM),this.location=fr,t&&(this.location=t)}_getModelPath(t,n){return`/${me}/projects/${t}/locations/${this.location}/${n}`}_getTemplatePath(t,n){return`/${me}/projects/${t}/locations/${this.location}/templates/${n}`}};function yr(e){if(e instanceof G)return`${W}/googleai`;if(e instanceof Ee)return`${W}/agentplatform/${e.location}`;throw new d(u.ERROR,`Invalid backend: ${JSON.stringify(e.backendType)}`)}function br(e){let t=e.split("/");if(t[0]!==W)throw new d(u.ERROR,`Invalid instance identifier, unknown prefix '${t[0]}'`);switch(t[1]){case"agentplatform":let s=t[2];if(!s)throw new d(u.ERROR,`Invalid instance identifier, unknown location '${e}'`);return new Ee(s);case"googleai":return new G;default:throw new d(u.ERROR,`Invalid instance identifier string: '${e}'`)}}var g=new M("@firebase/ai"),k;(function(e){e.UNAVAILABLE="unavailable",e.DOWNLOADABLE="downloadable",e.DOWNLOADING="downloading",e.AVAILABLE="available"})(k||(k={}));var dn={type:"text",languages:["en"]},Ye=[dn,{type:"image"}],Je=[dn],ye=class e{constructor(t,n,s){this.languageModelProvider=t,this.mode=n,this.downloadPromise=null,this.onDeviceParams={createOptions:{expectedInputs:Ye,expectedOutputs:Je}},s&&(this.onDeviceParams=s,this.onDeviceParams.createOptions?(this.onDeviceParams.createOptions.expectedInputs||(this.onDeviceParams.createOptions.expectedInputs=Ye),this.onDeviceParams.createOptions.expectedOutputs||(this.onDeviceParams.createOptions.expectedOutputs=Je)):this.onDeviceParams.createOptions={expectedInputs:Ye,expectedOutputs:Je})}async isAvailable(t){if(!this.mode)return g.debug("On-device inference unavailable because mode is undefined."),!1;if(this.mode===b.ONLY_IN_CLOUD)return g.debug('On-device inference unavailable because mode is "only_in_cloud".'),!1;let n=await this.languageModelProvider?.availability(this.onDeviceParams.createOptions);if(this.mode===b.ONLY_ON_DEVICE){if(n===k.UNAVAILABLE)throw new d(u.API_NOT_ENABLED,"Local LanguageModel API not available in this environment.");if(n===k.DOWNLOADABLE||n===k.DOWNLOADING){g.debug("Waiting for download of LanguageModel to complete.");try{await this.downloadPromise}catch(s){throw new d(u.ERROR,s.message)}return!0}return!0}return n!==k.AVAILABLE?(g.debug(`On-device inference unavailable because availability is "${n}".`),!1):e.isOnDeviceRequest(t)?!0:(g.debug("On-device inference unavailable because request is incompatible."),!1)}async generateContent(t){let n=await this.createSession(),s=await Promise.all(t.contents.map(e.toLanguageModelMessage)),r=await n.prompt(s,this.onDeviceParams.promptOptions);return e.toResponse(r)}async generateContentStream(t){let n=await this.createSession(),s=await Promise.all(t.contents.map(e.toLanguageModelMessage)),r=n.promptStreaming(s,this.onDeviceParams.promptOptions);return e.toStreamResponse(r)}async countTokens(t){throw new d(u.REQUEST_ERROR,"Count Tokens is not yet available for on-device model.")}static isOnDeviceRequest(t){if(t.contents.length===0)return g.debug("Empty prompt rejected for on-device inference."),!1;for(let n of t.contents){if(n.parts.some(s=>"functionResponse"in s))return g.debug("Content with a function response part rejected for on-device inference."),!1;for(let s of n.parts)if("inlineData"in s&&s.inlineData&&e.SUPPORTED_MIME_TYPES.indexOf(s.inlineData.mimeType)===-1)return g.debug(`Unsupported mime type "${s.inlineData.mimeType}" rejected for on-device inference.`),!1}return!0}async downloadIfAvailable(t){let n=await this.languageModelProvider?.availability(this.onDeviceParams.createOptions);return(n===k.DOWNLOADABLE||n===k.DOWNLOADING)&&this.download(t),n}download(t){if(this.downloadPromise)return;let n={...this.onDeviceParams.createOptions};n&&!n.monitor&&t&&(n.monitor=s=>{s.addEventListener("downloadprogress",r=>{t(r.loaded)})}),this.downloadPromise=this.languageModelProvider?.create(n).finally(()=>{this.downloadPromise=null})}static async toLanguageModelMessage(t){let n=await Promise.all(t.parts.map(e.toLanguageModelMessageContent));return{role:e.toLanguageModelMessageRole(t.role),content:n}}static async toLanguageModelMessageContent(t){if("text"in t&&typeof t.text=="string")return{type:"text",value:t.text};if("inlineData"in t&&t.inlineData){let s=await(await fetch(`data:${t.inlineData.mimeType};base64,${t.inlineData.data}`)).blob();return{type:"image",value:await createImageBitmap(s)}}throw new d(u.REQUEST_ERROR,"Processing of this Part type is not currently supported.")}static toLanguageModelMessageRole(t){return t==="model"?"assistant":"user"}async createSession(){if(!this.languageModelProvider)throw new d(u.UNSUPPORTED,"Chrome AI requested for unsupported browser version.");let t=await this.languageModelProvider.create(this.onDeviceParams.createOptions);return this.oldSession&&this.oldSession.destroy(),this.oldSession=t,t}static toResponse(t){return{json:async()=>({candidates:[{content:{parts:[{text:t}]}}]})}}static toStreamResponse(t){let n=new TextEncoder;return{body:t.pipeThrough(new TransformStream({transform(s,r){let i=JSON.stringify({candidates:[{content:{role:"model",parts:[{text:s}]}}]});r.enqueue(n.encode(`data: ${i}

`))}}))}}};ye.SUPPORTED_MIME_TYPES=["image/jpeg","image/png"];function _r(e,t,n){let r=(t||Y()).LanguageModel;if(r&&e)return new ye(r,e,n)}var et=class{constructor(t,n,s,r,i){this.app=t,this.backend=n,this.chromeAdapterFactory=i;let o=r?.getImmediate({optional:!0}),a=s?.getImmediate({optional:!0});this.auth=a||null,this.appCheck=o||null}_delete(){return Promise.resolve()}set options(t){this._options=t}get options(){return this._options}};function wr(e,{instanceIdentifier:t}){if(!t)throw new d(u.ERROR,"AIService instance identifier is undefined.");let n=br(t),s=e.getProvider("app").getImmediate(),r=e.getProvider("auth-internal"),i=e.getProvider("app-check-internal");return new et(s,n,r,i,_r)}function Sr(e){if(e.app?.options?.apiKey)if(e.app?.options?.projectId){if(!e.app?.options?.appId)throw new d(u.NO_APP_ID,'The "appId" field is empty in the local Firebase config. Firebase AI requires this field to contain a valid app ID.')}else throw new d(u.NO_PROJECT_ID,'The "projectId" field is empty in the local Firebase config. Firebase AI requires this field to contain a valid project ID.');else throw new d(u.NO_API_KEY,'The "apiKey" field is empty in the local Firebase config. Firebase AI requires this field to contain a valid API key.');let t={apiKey:e.app.options.apiKey,project:e.app.options.projectId,appId:e.app.options.appId,automaticDataCollectionEnabled:e.app.automaticDataCollectionEnabled,backend:e.backend};if(xt(e.app)&&e.app.settings.appCheckToken){let n=e.app.settings.appCheckToken;t.getAppCheckToken=()=>Promise.resolve({token:n})}else e.appCheck&&(e.options?.useLimitedUseAppCheckTokens?t.getAppCheckToken=()=>e.appCheck.getLimitedUseToken():t.getAppCheckToken=()=>e.appCheck.getToken());return e.auth&&(t.getAuthToken=()=>e.auth.getToken()),t}var tt=class e{constructor(t,n){this._apiSettings=Sr(t),this.model=e.normalizeModelName(n,this._apiSettings.backend.backendType)}static normalizeModelName(t,n){return n===N.GOOGLE_AI?e.normalizeGoogleAIModelName(t):e.normalizeVertexAIModelName(t)}static normalizeGoogleAIModelName(t){return`models/${t}`}static normalizeVertexAIModelName(t){let n;return t.includes("/")?t.startsWith("models/")?n=`publishers/google/${t}`:n=t:n=`publishers/google/models/${t}`,n}};var Ar="Timeout has expired.",Xe="AbortError",nt=class{constructor(t){this.params=t}toString(){let t=new URL(this.baseUrl);return t.pathname=this.pathname,t.search=this.queryParams.toString(),t.toString()}get pathname(){return this.params.templateId?`${this.params.apiSettings.backend._getTemplatePath(this.params.apiSettings.project,this.params.templateId)}:${this.params.task}`:`${this.params.apiSettings.backend._getModelPath(this.params.apiSettings.project,this.params.model)}:${this.params.task}`}get baseUrl(){return this.params.singleRequestOptions?.baseUrl??`https://${hr}`}get queryParams(){let t=new URLSearchParams;return this.params.stream&&t.set("alt","sse"),t}};function Tr(e){let t=[];return t.push(`${pr}/${nn}`),t.push(`fire/${nn}`),(e.params.apiSettings.inferenceMode===b.PREFER_ON_DEVICE||e.params.apiSettings.inferenceMode===b.PREFER_IN_CLOUD)&&t.push(mr),t.join(" ")}async function Cr(e){let t=new Headers;if(t.append("Content-Type","application/json"),t.append("x-goog-api-client",Tr(e)),t.append("x-goog-api-key",e.params.apiSettings.apiKey),e.params.apiSettings.automaticDataCollectionEnabled&&t.append("X-Firebase-Appid",e.params.apiSettings.appId),e.params.apiSettings.getAppCheckToken){let n=await e.params.apiSettings.getAppCheckToken();n&&(t.append("X-Firebase-AppCheck",n.token),n.error&&g.warn(`Unable to obtain a valid App Check token: ${n.error.message}`))}if(e.params.apiSettings.getAuthToken){let n=await e.params.apiSettings.getAuthToken();n&&t.append("Authorization",`Firebase ${n.accessToken}`)}return t}async function ot(e,t){let n=new nt(e),s,r=e.singleRequestOptions?.signal,i=e.singleRequestOptions?.timeout!=null&&e.singleRequestOptions.timeout>=0?e.singleRequestOptions.timeout:gr,o=new AbortController,a=setTimeout(()=>{o.abort(new DOMException(Ar,Xe)),g.debug(`Aborting request to ${n} due to timeout (${i}ms)`)},i),c=AbortSignal.any(r?[r,o.signal]:[o.signal]);if(r&&r.aborted)throw clearTimeout(a),new DOMException(r.reason??"Aborted externally before fetch",Xe);try{let l={method:"POST",headers:await Cr(n),signal:c,body:t};if(s=await fetch(n.toString(),l),!s.ok){let f="",h;try{let m=await s.json();f=m.error.message,m.error.details&&(f+=` ${JSON.stringify(m.error.details)}`,h=m.error.details)}catch{}throw s.status===403&&h&&h.some(m=>m.reason==="SERVICE_DISABLED")&&h.some(m=>m.links?.[0]?.description.includes("Google developers console API activation"))?new d(u.API_NOT_ENABLED,`The Firebase AI SDK requires the Firebase AI API ('firebasevertexai.googleapis.com') to be enabled in your Firebase project. Enable this API by visiting the Firebase Console at https://console.firebase.google.com/project/${n.params.apiSettings.project}/ailogic/ and clicking "Get started". If you enabled this API recently, wait a few minutes for the action to propagate to our systems and then retry.`,{status:s.status,statusText:s.statusText,errorDetails:h}):new d(u.FETCH_ERROR,`Error fetching from ${n}: [${s.status} ${s.statusText}] ${f}`,{status:s.status,statusText:s.statusText,errorDetails:h})}}catch(l){let f=l;throw l.code!==u.FETCH_ERROR&&l.code!==u.API_NOT_ENABLED&&l instanceof Error&&l.name!==Xe&&(f=new d(u.ERROR,`Error fetching from ${n.toString()}: ${l.message}`),f.stack=l.stack),f}finally{clearTimeout(a)}return s}function pe(e){if(e.candidates&&e.candidates.length>0){if(e.candidates.length>1&&g.warn(`This response had ${e.candidates.length} candidates. Returning text from the first candidate only. Access response.candidates directly to use the other candidates.`),hn(e.candidates[0]))throw new d(u.RESPONSE_ERROR,`Response error: ${H(e)}. Response body stored in error.response`,{response:e});return!0}else return!1}function C(e){return"type"in e&&e.type?e:e.text!==void 0?{...e,type:"text"}:e.inlineData!==void 0?{...e,type:"inlineData"}:e.functionCall!==void 0?{...e,type:"functionCall"}:e.functionResponse!==void 0?{...e,type:"functionResponse"}:e.fileData!==void 0?{...e,type:"fileData"}:e.executableCode!==void 0?{...e,type:"executableCode"}:e.codeExecutionResult!==void 0?{...e,type:"codeExecutionResult"}:e}function be(e,t=U.IN_CLOUD){if(e.candidates?.[0]&&!e.candidates[0].hasOwnProperty("index")&&(e.candidates[0].index=0),e.candidates)for(let s of e.candidates)s.content?.parts&&(s.content.parts=s.content.parts.map(C));let n=Or(e);return n.inferenceSource=t,n}function Or(e){return e.text=()=>{if(pe(e))return rn(e,t=>!("thought"in t&&t.thought));if(e.promptFeedback)throw new d(u.RESPONSE_ERROR,`Text not available. ${H(e)}`,{response:e});return""},e.thoughtSummary=()=>{if(pe(e)){let t=rn(e,n=>!!("thought"in n&&n.thought));return t===""?void 0:t}else if(e.promptFeedback)throw new d(u.RESPONSE_ERROR,`Thought summary not available. ${H(e)}`,{response:e})},e.inlineDataParts=()=>{if(pe(e))return Rr(e);if(e.promptFeedback)throw new d(u.RESPONSE_ERROR,`Data not available. ${H(e)}`,{response:e})},e.functionCalls=()=>{if(pe(e))return fn(e);if(e.promptFeedback)throw new d(u.RESPONSE_ERROR,`Function call not available. ${H(e)}`,{response:e})},e}function rn(e,t){let n=[];if(e.candidates?.[0].content?.parts)for(let s of e.candidates?.[0].content?.parts){let r=C(s);r.type==="text"&&t(r)&&n.push(r.text)}return n.length>0?n.join(""):""}function fn(e){if(!e)return;let t=[];if(e.candidates?.[0].content?.parts)for(let n of e.candidates?.[0].content?.parts){let s=C(n);s.type==="functionCall"&&t.push(s.functionCall)}if(t.length>0)return t}function Rr(e){let t=[];if(e.candidates?.[0].content?.parts)for(let n of e.candidates?.[0].content?.parts){let s=C(n);s.type==="inlineData"&&t.push(s)}if(t.length>0)return t}var Ir=[y.RECITATION,y.SAFETY,y.BLOCKLIST,y.PROHIBITED_CONTENT,y.SPII,y.MALFORMED_FUNCTION_CALL,y.IMAGE_SAFETY,y.IMAGE_PROHIBITED_CONTENT,y.IMAGE_OTHER,y.NO_IMAGE,y.IMAGE_RECITATION,y.LANGUAGE,y.UNEXPECTED_TOOL_CALL,y.TOO_MANY_TOOL_CALLS,y.MISSING_THOUGHT_SIGNATURE,y.MALFORMED_RESPONSE];function hn(e){return!!e.finishReason&&Ir.some(t=>t===e.finishReason)}function H(e){let t="";if((!e.candidates||e.candidates.length===0)&&e.promptFeedback)t+="Response was blocked",e.promptFeedback?.blockReason&&(t+=` due to ${e.promptFeedback.blockReason}`),e.promptFeedback?.blockReasonMessage&&(t+=`: ${e.promptFeedback.blockReasonMessage}`);else if(e.candidates?.[0]){let n=e.candidates[0];hn(n)&&(t+=`Candidate was blocked due to ${n.finishReason}`,n.finishMessage&&(t+=`: ${n.finishMessage}`))}return t}function at(e){if(e!=null){if(typeof e=="string")return{role:"system",parts:[{type:"text",text:e}]};if(e.type==="text"||"text"in e&&typeof e.text=="string")return{role:"system",parts:[P(C(e))]};if(e.parts){let t=e.parts.map(n=>P(C(n)));return e.role?{...e,parts:t}:{role:"system",parts:t}}}}function Z(e){let t=[];if(typeof e=="string")t=[{type:"text",text:e}];else for(let n of e)typeof n=="string"?t.push({type:"text",text:n}):t.push(P(C(n)));return vr(t)}function vr(e){let t={role:"user",parts:[]},n=!1,s=!1;for(let r of e)r.type==="functionResponse"||"functionResponse"in r?s=!0:n=!0,t.parts.push(r);if(n&&s)throw new d(u.INVALID_CONTENT,"Within a single message, FunctionResponse cannot be mixed with other type of Part in the request for sending chat message.");if(!n&&!s)throw new d(u.INVALID_CONTENT,"No Content is provided for sending chat message.");return t}function Qe(e){let t;if(e.contents){let n=e;t={...n,contents:n.contents.map(s=>({...s,parts:s.parts?s.parts.map(C):[]}))}}else t={contents:[Z(e)]};return e.systemInstruction&&(t.systemInstruction=at(e.systemInstruction)),t}function Dr(e){return e.parts&&Array.isArray(e.parts)?{...e,parts:e.parts.map(ct)}:e}function ct(e){let t;if("type"in e){let{type:n,...s}=e;t=s}else t=e;return t.functionResponse&&(t={...t,functionResponse:Dr(t.functionResponse)}),t}function lt(e){return e.parts?{...e,parts:e.parts.map(ct)}:e}function pn(e){return e==null||typeof e=="string"?e:"parts"in e&&Array.isArray(e.parts)?lt(e):ct(e)}function mn(e){let t={...e};return t.contents&&(t.contents=t.contents.map(lt)),t.systemInstruction&&(t.systemInstruction=pn(t.systemInstruction)),t}function kr(e){let t={...e};return t.contents&&(t.contents=t.contents.map(lt)),t.systemInstruction&&(t.systemInstruction=pn(t.systemInstruction)),t}function gn(e){if(e.safetySettings?.forEach(t=>{if(t.method)throw new d(u.UNSUPPORTED,"SafetySetting.method is not supported in the the Gemini Developer API. Please remove this property.")}),e.generationConfig?.topK){let t=Math.round(e.generationConfig.topK);t!==e.generationConfig.topK&&(g.warn("topK in GenerationConfig has been rounded to the nearest integer to match the format for requests to the Gemini Developer API."),e.generationConfig.topK=t)}return e}function ut(e){return{candidates:e.candidates?Lr(e.candidates):void 0,promptFeedback:e.promptFeedback?Pr(e.promptFeedback):void 0,usageMetadata:e.usageMetadata}}function Nr(e,t){return{generateContentRequest:{model:t,...e}}}function Lr(e){let t=[],n;return t&&e.forEach(s=>{let r;if(s.citationMetadata&&(r={citations:s.citationMetadata.citationSources}),s.safetyRatings&&(n=s.safetyRatings.map(o=>({...o,severity:o.severity??un.HARM_SEVERITY_UNSUPPORTED,probabilityScore:o.probabilityScore??0,severityScore:o.severityScore??0}))),s.content?.parts?.some(o=>"videoMetadata"in o&&o.videoMetadata))throw new d(u.UNSUPPORTED,"Part.videoMetadata is not supported in the Gemini Developer API. Please remove this property.");let i={index:s.index,content:s.content,finishReason:s.finishReason,finishMessage:s.finishMessage,safetyRatings:n,citationMetadata:r,groundingMetadata:s.groundingMetadata,urlContextMetadata:s.urlContextMetadata};t.push(i)}),t}function Pr(e){let t=[];return(e.safetyRatings??[]).forEach(s=>{t.push({category:s.category,probability:s.probability,severity:s.severity??un.HARM_SEVERITY_UNSUPPORTED,probabilityScore:s.probabilityScore??0,severityScore:s.severityScore??0,blocked:s.blocked})}),{blockReason:e.blockReason,safetyRatings:t,blockReasonMessage:e.blockReasonMessage}}var on=/^data\: (.*)(?:\n\n|\r\r|\r\n\r\n)/;async function Mr(e,t,n){let s=e.body.pipeThrough(new TextDecoderStream("utf8",{fatal:!0})),r=Fr(s),[i,o]=r.tee(),{response:a,firstValue:c}=await xr(o,t,n);return{stream:Ur(i,t,n),response:a,firstValue:c}}async function xr(e,t,n){let[s,r]=e.tee(),i=s.getReader(),{value:o}=await i.read();return{firstValue:o,response:$r(r,t,n)}}async function $r(e,t,n){let s=[],r=e.getReader();for(;;){let{done:i,value:o}=await r.read();if(i){let a=Br(s);return t.backend.backendType===N.GOOGLE_AI&&(a=ut(a)),be(a,n)}s.push(o)}}async function*Ur(e,t,n){let s=e.getReader();for(;;){let{value:r,done:i}=await s.read();if(i)break;let o;t.backend.backendType===N.GOOGLE_AI?o=be(ut(r),n):o=be(r,n);let a=o.candidates?.[0];!a?.content?.parts&&!a?.finishReason&&!a?.citationMetadata&&!a?.urlContextMetadata||(yield o)}}function Fr(e){let t=e.getReader();return new ReadableStream({start(s){let r="";return i();function i(){return t.read().then(({value:o,done:a})=>{if(a){if(r.trim()){s.error(new d(u.PARSE_FAILED,"Failed to parse stream"));return}s.close();return}r+=o;let c=r.match(on),l;for(;c;){try{l=JSON.parse(c[1])}catch{s.error(new d(u.PARSE_FAILED,`Error parsing JSON response: "${c[1]}`));return}s.enqueue(l),r=r.substring(c[0].length),c=r.match(on)}return i()})}}})}function Br(e){let n={promptFeedback:e[e.length-1]?.promptFeedback};for(let s of e)if(s.candidates)for(let r of s.candidates){let i=r.index||0;n.candidates||(n.candidates=[]),n.candidates[i]||(n.candidates[i]={index:r.index}),n.candidates[i].citationMetadata=r.citationMetadata,n.candidates[i].finishReason=r.finishReason,n.candidates[i].finishMessage=r.finishMessage,n.candidates[i].safetyRatings=r.safetyRatings,n.candidates[i].groundingMetadata=r.groundingMetadata;let o=r.urlContextMetadata;if(typeof o=="object"&&o!==null&&Object.keys(o).length>0&&(n.candidates[i].urlContextMetadata=o),r.content){if(!r.content.parts)continue;n.candidates[i].content||(n.candidates[i].content={role:r.content.role||"user",parts:[]});for(let a of r.content.parts){if("text"in a&&a.text==="")continue;if(Object.keys(a).length===0)throw new d(u.INVALID_CONTENT,"Part should have at least one property, but there are none. This is likely caused by a malformed response from the backend.");let c=C({...a});Object.keys(c).length>0&&n.candidates[i].content.parts.push(c)}}}return n}var Hr=[u.FETCH_ERROR,u.ERROR,u.API_NOT_ENABLED];async function En(e,t,n,s){if(!t)return{response:await s(),inferenceSource:U.IN_CLOUD};switch(t.mode){case b.ONLY_ON_DEVICE:if(await t.isAvailable(e))return{response:await n(),inferenceSource:U.ON_DEVICE};throw new d(u.UNSUPPORTED,"Inference mode is ONLY_ON_DEVICE, but an on-device model is not available.");case b.ONLY_IN_CLOUD:return{response:await s(),inferenceSource:U.IN_CLOUD};case b.PREFER_IN_CLOUD:try{return{response:await s(),inferenceSource:U.IN_CLOUD}}catch(r){if(r instanceof d&&Hr.includes(r.code)&&await t.isAvailable(e))return{response:await n(),inferenceSource:U.ON_DEVICE};throw r}case b.PREFER_ON_DEVICE:return await t.isAvailable(e)?{response:await n(),inferenceSource:U.ON_DEVICE}:{response:await s(),inferenceSource:U.IN_CLOUD};default:throw new d(u.ERROR,`Unexpected infererence mode: ${t.mode}`)}}async function Gr(e,t,n,s){return n=mn(n),e.backend.backendType===N.GOOGLE_AI&&(n=gn(n)),ot({task:"streamGenerateContent",model:t,apiSettings:e,stream:!0,singleRequestOptions:s},JSON.stringify(n))}async function yn(e,t,n,s,r){let i=await En(n,s,()=>s.generateContentStream(n),()=>Gr(e,t,n,r));return Mr(i.response,e,i.inferenceSource)}async function jr(e,t,n,s){return n=mn(n),e.backend.backendType===N.GOOGLE_AI&&(n=gn(n)),ot({model:t,task:"generateContent",apiSettings:e,stream:!1,singleRequestOptions:s},JSON.stringify(n))}async function bn(e,t,n,s,r){let i=await En(n,s,()=>s.generateContent(n),()=>jr(e,t,n,r)),o=await Vr(i.response,e);return{response:be(o,i.inferenceSource)}}async function Vr(e,t){let n=await e.json();return t.backend.backendType===N.GOOGLE_AI?ut(n):n}var an="SILENT_ERROR",cn=10,st=class{constructor(t,n,s){this.params=n,this.requestOptions=s,this._history=[],this._sendPromise=Promise.resolve(),this._apiSettings=t}async getHistory(){return await this._sendPromise,P(this._history).map(t=>({...t,parts:t.parts?t.parts.map(C):[]}))}async _sendMessage(t,n){let s={};await this._sendPromise;let r=[];return this._sendPromise=this._sendPromise.then(async()=>{let i,o=0,a=this.requestOptions?.maxSequentialFunctionCalls??cn;do{let c;if(i){o++;let h=await this._callFunctionsAsNeeded(i);c=Z(h)}else c=Z(t);let l=this._formatRequest(c,[...r]);r.push(c);let f=await this._callGenerateContent(l,n);if(f)if(s=f,i=this._getCallableFunctionCalls(f.response),f.response.candidates&&f.response.candidates.length>0){let h={parts:f.response.candidates?.[0].content.parts||[],role:f.response.candidates?.[0].content.role||"model"};r.push(P(h))}else{let h=H(f.response);h&&g.warn(`sendMessage() was unsuccessful. ${h}. Inspect response object for details.`)}else i=void 0}while(i&&o<a);i&&o>=a&&g.warn(`Automatic function calling exceeded the limit of ${a} function calls. Returning last model response.`)}),await this._sendPromise,this._history=this._history.concat(r),s}async _sendMessageStream(t,n){await this._sendPromise;let s=[],i=(async()=>{let o,a=0,c=this.requestOptions?.maxSequentialFunctionCalls??cn,l;do{let f;if(o){a++;let m=await this._callFunctionsAsNeeded(o);f=Z(m)}else f=Z(t);let h=this._formatRequest(f,[...s]);if(s.push(f),l=await this._callGenerateContentStream(h,n),o=this._getCallableFunctionCalls(l.firstValue),o&&l.firstValue&&l.firstValue.candidates&&l.firstValue.candidates.length>0){let m={...l.firstValue.candidates[0].content};m.role||(m.role="model"),s.push(m)}}while(o&&a<c);return o&&a>=c&&g.warn(`Automatic function calling exceeded the limit of ${c} function calls. Returning last model response.`),{stream:l.stream,response:l.response}})();return this._sendPromise=this._sendPromise.then(async()=>i).catch(o=>{throw new Error(an)}).then(o=>o.response).then(o=>{if(o.candidates&&o.candidates.length>0){this._history=this._history.concat(s);let a={...o.candidates[0].content};a.role||(a.role="model"),this._history.push(P(a))}else{let a=H(o);a&&g.warn(`sendMessageStream() was unsuccessful. ${a}. Inspect response object for details.`)}}).catch(o=>{o.message!==an&&o.name!=="AbortError"&&g.error(o)}),i}_getCallableFunctionCalls(t){let n=this.params?.tools?.find(r=>r.functionDeclarations);if(!n?.functionDeclarations)return;let s=fn(t);if(s){for(let r of s)if(!n.functionDeclarations?.some(o=>o.name===r.name&&typeof o.functionReference=="function"))return;return s}}async _callFunctionsAsNeeded(t){let n=[],s=[],r=this.params?.tools?.find(i=>i.functionDeclarations);if(r&&r.functionDeclarations){for(let o of t){let a=r.functionDeclarations.find(c=>c.name===o.name);if(a?.functionReference){let c=Promise.resolve(a.functionReference(o.args)).catch(l=>{let f=new d(u.ERROR,`Error in user-defined function "${a.name}": ${l.message}`);throw f.stack=l.stack,f});n.push({name:o.name,id:o.id,results:c}),s.push(c)}}await Promise.all(s);let i=[];for(let{name:o,id:a,results:c}of n){let l={name:o,response:await c};a&&(l.id=a),i.push({type:"functionResponse",functionResponse:l})}return i}else throw new d(u.REQUEST_ERROR,'No function declarations were provided in "tools".')}};var Wr=["text","inlineData","functionCall","functionResponse","thought","thoughtSignature"],zr={user:["text","inlineData","functionResponse"],function:["functionResponse"],model:["text","functionCall","thought","thoughtSignature"],system:["text"]},ln={user:["model"],function:["model"],model:["user","function"],system:[]};function qr(e){let t=null;for(let n of e){let{role:s,parts:r}=n;if(!t&&s!=="user")throw new d(u.INVALID_CONTENT,`First Content should be with role 'user', got ${s}`);if(!sn.includes(s))throw new d(u.INVALID_CONTENT,`Each item should include role field. Got ${s} but valid roles are: ${JSON.stringify(sn)}`);if(!Array.isArray(r))throw new d(u.INVALID_CONTENT,"Content should have 'parts' property with an array of Parts");if(r.length===0)throw new d(u.INVALID_CONTENT,"Each Content should have at least one part");let i={text:0,inlineData:0,functionCall:0,functionResponse:0,thought:0,thoughtSignature:0,fileData:0,executableCode:0,codeExecutionResult:0};for(let a of r){if(a.type)i[a.type]+=1;else for(let c of["text","inlineData","functionCall","functionResponse","fileData","executableCode","codeExecutionResult"])c in a&&(i[c]+=1);"thought"in a&&a.thought&&(i.thought+=1),"thoughtSignature"in a&&a.thoughtSignature&&(i.thoughtSignature+=1)}let o=zr[s];for(let a of Wr)if(!o.includes(a)&&i[a]>0)throw new d(u.INVALID_CONTENT,`Content with role '${s}' can't contain '${a}' part`);if(t&&!ln[s].includes(t.role))throw new d(u.INVALID_CONTENT,`Content with role '${s}' can't follow '${t.role}'. Valid previous roles: ${JSON.stringify(ln)}`);t=n}}var rt=class extends st{constructor(t,n,s,r,i){super(t,r,i),this.model=n,this.chromeAdapter=s,this.params=r,this.requestOptions=i,r?.history&&(qr(r.history),this._history=P(r.history)),this.params?.systemInstruction!=null&&(this.params={...this.params,systemInstruction:at(this.params.systemInstruction)})}_formatRequest(t,n){return{safetySettings:this.params?.safetySettings,generationConfig:this.params?.generationConfig,tools:this.params?.tools,toolConfig:this.params?.toolConfig,systemInstruction:this.params?.systemInstruction,contents:[...this._history,...n,t]}}_callGenerateContent(t,n){return bn(this._apiSettings,this.model,t,this.chromeAdapter,{...this.requestOptions,...n})}_callGenerateContentStream(t,n){return yn(this._apiSettings,this.model,t,this.chromeAdapter,{...this.requestOptions,...n})}async sendMessage(t,n){return this._sendMessage(t,n)}async sendMessageStream(t,n){return this._sendMessageStream(t,n)}};async function Kr(e,t,n,s){n=kr(n);let r="";if(e.backend.backendType===N.GOOGLE_AI){let o=Nr(n,t);r=JSON.stringify(o)}else r=JSON.stringify(n);return(await ot({model:t,task:"countTokens",apiSettings:e,stream:!1,singleRequestOptions:s},r)).json()}async function Yr(e,t,n,s,r){if(s?.mode===b.ONLY_ON_DEVICE)throw new d(u.UNSUPPORTED,"countTokens() is not supported for on-device models.");return Kr(e,t,n,r)}var it=class extends tt{constructor(t,n,s,r){super(t,n.model),this.chromeAdapter=r,this.generationConfig=n.generationConfig||{},Jr(this.generationConfig),this.safetySettings=n.safetySettings||[],this.tools=n.tools,this.toolConfig=n.toolConfig,this.systemInstruction=at(n.systemInstruction),this.requestOptions=s||{}}async initializeDeviceModel(t){if(!this.chromeAdapter||this.chromeAdapter.mode===b.ONLY_IN_CLOUD)return;if(await this.chromeAdapter.downloadIfAvailable(t)===k.UNAVAILABLE){let s=new d(u.API_NOT_ENABLED,"Local LanguageModel API not available in this environment.");if(this.chromeAdapter.mode===b.ONLY_ON_DEVICE)throw s;g.debug(s.message)}await this.chromeAdapter.downloadPromise}async generateContent(t,n){let s=Qe(t);return bn(this._apiSettings,this.model,{generationConfig:this.generationConfig,safetySettings:this.safetySettings,tools:this.tools,toolConfig:this.toolConfig,systemInstruction:this.systemInstruction,...s},this.chromeAdapter,{...this.requestOptions,...n})}async generateContentStream(t,n){let s=Qe(t),{stream:r,response:i}=await yn(this._apiSettings,this.model,{generationConfig:this.generationConfig,safetySettings:this.safetySettings,tools:this.tools,toolConfig:this.toolConfig,systemInstruction:this.systemInstruction,...s},this.chromeAdapter,{...this.requestOptions,...n});return{stream:r,response:i}}startChat(t){return new rt(this._apiSettings,this.model,this.chromeAdapter,{tools:this.tools,toolConfig:this.toolConfig,systemInstruction:this.systemInstruction,generationConfig:this.generationConfig,safetySettings:this.safetySettings,...t},this.requestOptions)}async countTokens(t,n){let s=Qe(t);return Yr(this._apiSettings,this.model,s,this.chromeAdapter,{...this.requestOptions,...n})}};function Jr(e){if(e.thinkingConfig?.thinkingBudget!=null&&e.thinkingConfig?.thinkingLevel)throw new d(u.UNSUPPORTED,"Cannot set both thinkingBudget and thinkingLevel in a config.");if(e.responseSchema!=null&&e.responseJsonSchema!=null)throw new d(u.UNSUPPORTED,"Cannot set both responseSchema and responseJsonSchema in a config.");if((e.responseSchema!=null||e.responseJsonSchema!=null)&&e.responseMimeType!=="application/json"&&e.responseMimeType!=="text/x.enum")throw new d(u.UNSUPPORTED,'responseMimeType must be set to "application/json" or "text/x.enum" if responseSchema or responseJsonSchema are set.')}var Xr="audio-processor",zi=`
  class AudioProcessor extends AudioWorkletProcessor {
    constructor(options) {
      super();
      this.targetSampleRate = options.processorOptions.targetSampleRate;
      // 'sampleRate' is a global variable available inside the AudioWorkletGlobalScope,
      // representing the native sample rate of the AudioContext.
      this.inputSampleRate = sampleRate;
    }

    /**
     * This method is called by the browser's audio engine for each block of audio data.
     * Input is a single input, with a single channel (input[0][0]).
     */
    process(inputs) {
      const input = inputs[0];
      if (input && input.length > 0 && input[0].length > 0) {
        const pcmData = input[0]; // Float32Array of raw audio samples.
        
        // Simple linear interpolation for resampling.
        const resampled = new Float32Array(Math.round(pcmData.length * this.targetSampleRate / this.inputSampleRate));
        const ratio = pcmData.length / resampled.length;
        for (let i = 0; i < resampled.length; i++) {
          resampled[i] = pcmData[Math.floor(i * ratio)];
        }

        // Convert Float32 (-1, 1) samples to Int16 (-32768, 32767)
        const resampledInt16 = new Int16Array(resampled.length);
        for (let i = 0; i < resampled.length; i++) {
          const sample = Math.max(-1, Math.min(1, resampled[i]));
          if (sample < 0) {
            resampledInt16[i] = sample * 32768;
          } else {
            resampledInt16[i] = sample * 32767;
          }
        }
        
        this.port.postMessage(resampledInt16);
      }
      // Return true to keep the processor alive and processing the next audio block.
      return true;
    }
  }

  // Register the processor with a name that can be used to instantiate it from the main thread.
  registerProcessor('${Xr}', AudioProcessor);
`;function _n(e=ue(),t){e=ie(e);let n=le(e,W),s=t?.backend??new G,r=yr(s),i=n.getImmediate({identifier:r}),o=i.options;if(o){let a=t?.useLimitedUseAppCheckTokens,c=!!o.useLimitedUseAppCheckTokens;if(a!=null&&!!a!==c)throw new d(u.ALREADY_INITIALIZED,`getAI() has already been called for app "${e.name}" and this backend with useLimitedUseAppCheckTokens: ${c}. This option cannot be changed after the AI instance has been initialized. Pass the desired options to the first getAI() call for this app and backend, or omit useLimitedUseAppCheckTokens to reuse the existing instance.`);return i}return i.options={useLimitedUseAppCheckTokens:t?.useLimitedUseAppCheckTokens??!1},i}var Qr=["mode","onDeviceParams","inCloudParams"];function wn(e,t,n){let s=t,r;if(s.mode){for(let a of Object.keys(t))Qr.includes(a)||g.warn(`When a hybrid inference mode is specified (mode is currently set to ${s.mode}), "${a}" cannot be configured at the top level. Configuration for in-cloud and on-device must be done separately in inCloudParams and onDeviceParams. Configuration values set outside of inCloudParams and onDeviceParams will be ignored.`);r=s.inCloudParams||{model:Er}}else r=t;if(!r.model)throw new d(u.NO_MODEL,"Must provide a model name. Example: getGenerativeModel({ model: 'my-model-name' })");let i=e.chromeAdapterFactory?.(s.mode,typeof window>"u"?void 0:window,s.onDeviceParams),o=new it(e,r,n,i);return o._apiSettings.inferenceMode=s.mode,o}function Zr(){x(new _(W,wr,"PUBLIC").setMultipleInstances(!0)),A(tn,Ze),A(tn,Ze,"esm2020")}Zr();var ei="gemini-3.5-flash-lite",ee=null,Tn="",pt=!1,Sn=new Map,_e=!1;async function z(e){if(_e){let t=new Error("A run is already in progress. Wait for it to finish.");throw t.code="busy",t}_e=!0;try{return await e()}finally{_e=!1}}function Zi(){return _e}function eo(e){let t=e.indexOf("{"),n=e.lastIndexOf("}");if(t<0||n<=t)throw new Error("No { \u2026 } block found in the config.");let s=e.slice(t,n+1);s=s.replace(/^\s*\/\/.*$/gm,""),s=s.replace(/([{,]\s*)([A-Za-z_$][\w$]*)\s*:/g,'$1"$2":'),s=s.replace(/'([^'\\]*)'/g,'"$1"'),s=s.replace(/,\s*}/g,"}");let r=JSON.parse(s);for(let i of["apiKey","projectId","appId"])if(!r[i])throw new Error(`Config is missing "${i}".`);return r}function to(){return!!ee}function no(){return Tn}function so(e,t){if(ee)return;let n=Be(e);t&&(self.FIREBASE_APPCHECK_DEBUG_TOKEN=t,en(n,{provider:new fe({getToken:()=>Promise.reject(new Error("Refraktor runs on the App Check debug token only."))}),isTokenAutoRefreshEnabled:!1}),pt=!0),ee=_n(n,{backend:new G}),Tn=e.projectId}function ro(){return pt}var q=b.ONLY_ON_DEVICE,ti=b.PREFER_ON_DEVICE;function K(e,t,n,s){if(!ee)throw new Error("Hybrid setup is not saved yet.");let r=e+"|"+t,i=Sn.get(r);if(!i){let o={mode:e,onDeviceParams:n?{promptOptions:{responseConstraint:n}}:{}};e!==q&&(o.inCloudParams={model:ei,generationConfig:s||{}}),i=wn(ee,o),Sn.set(r,i)}return i}var dt=class extends Error{constructor(t){super("Gemini Nano isn\u2019t available on this machine ("+t+"), so this request was not sent anywhere. Refraktor only reads your words on device."),this.code="device-unavailable",this.availability=t}};async function mt(){let e=await gt();if(e!=="available")throw new dt(e)}async function gt(){if(typeof self.LanguageModel>"u")return"no-prompt-api";try{return await self.LanguageModel.availability()}catch(e){return"error: "+(e.message||e)}}function io(e){return z(async()=>{await K(q,"__download__",null).initializeDeviceModel(n=>e&&e(n))})}function ni(e,t,n,s){let r=e.map(i=>`- ${i.name}: ${(i.description||"").replace(/\s+/g," ").trim()}`).join(`
`);return`You choose which tool a web page agent should call${n?` on ${n}`:""}.
Tools:
${r}

User request: ${t}

Answer with exactly one tool name from the list, the one that does what the user asked. If no tool on the list does what the user asked, answer ${s}.`}function si(e){let t="none";for(;e.includes(t);)t="_"+t;return t}function Cn(e){let t=(e||"").trim();try{let n=JSON.parse(t);typeof n=="string"&&(t=n)}catch{}return t.replace(/^["'`]+|["'`]+$/g,"").trim()}function oo(e,t,n){return z(async()=>{let s=e.map(m=>m.name);if(s.length===0)throw new Error("This page has no tools to pick from.");let r=si(s);await mt();let i=[...s,r],o=K(q,"pick:"+JSON.stringify(i),{type:"string",enum:i}),a=performance.now(),c=await o.generateContent(ni(e,t,n,r)),l=Math.round(performance.now()-a),f=c.response.text(),h=Cn(f);return{tool:s.includes(h)?h:null,none:h===r,raw:f,source:c.response.inferenceSource,ms:l}})}function ft(e){if(!e||typeof e!="object"||Array.isArray(e))return{type:"string"};let t={};for(let n of["type","description","enum","minimum","maximum","minLength","maxLength","minItems","maxItems"])n in e&&(t[n]=e[n]);if(Array.isArray(t.type)&&(t.type=t.type.find(n=>n!=="null")||"string"),e.properties&&typeof e.properties=="object"){t.type="object",t.properties={};for(let[n,s]of Object.entries(e.properties))t.properties[n]=ft(s);t.required=Array.isArray(e.required)?e.required.filter(n=>n in t.properties):[],t.additionalProperties=!1}return e.items&&(t.type="array",t.items=ft(e.items)),!t.type&&!t.enum&&(t.type="string"),t}function ao(e){let t=e&&e.inputSchema&&e.inputSchema.properties;return!!(t&&Object.keys(t).length>0)}function ri(e,t){return`A web page tool is about to be called.
Tool: ${e.name}: ${(e.description||"").replace(/\s+/g," ").trim()}
User request: ${t}

Return the tool's arguments as a JSON object. Take the values from the user's request. When a field has a fixed list of values, pick the one that matches what the user asked for.`}function co(e,t){return z(async()=>{let n=ft(e.inputSchema);await mt();let s=K(q,"args:"+e.name+":"+JSON.stringify(n),n),r=performance.now(),i=await s.generateContent(ri(e,t)),o=Math.round(performance.now()-r),a=i.response.text(),c=null;try{let l=JSON.parse(a);l&&typeof l=="object"&&!Array.isArray(l)&&(c=l)}catch{}return{args:c,raw:a,source:i.response.inferenceSource,ms:o}})}function lo(e,t){return(e&&e.inputSchema&&Array.isArray(e.inputSchema.required)?e.inputSchema.required:[]).filter(s=>t==null||t[s]===void 0||t[s]===null||t[s]==="")}function uo(){return z(async()=>{let e={promptApiInPanel:typeof self.LanguageModel<"u",availability:await gt(),source:null,ms:null,answer:null,error:null};if(e.availability!=="available")return e;try{let t=K(q,"gate",{type:"string",enum:["ready"]}),n=performance.now(),s=await t.generateContent("Reply with the single word: ready");e.ms=Math.round(performance.now()-n),e.source=s.response.inferenceSource,e.answer=Cn(s.response.text())}catch(t){e.error=t.message||String(t)}return e})}function ii(e,t){let n=e&&e.inputSchema&&e.inputSchema.properties||{},s=e&&e.inputSchema&&Array.isArray(e.inputSchema.required)?e.inputSchema.required:[];return Object.keys(t||{}).filter(r=>{if(s.includes(r))return!1;let i=t[r];return i==null||i===""?!1:r in n||Object.keys(n).length===0})}function An(e){let t=typeof e=="string"?e:JSON.stringify(e);return JSON.stringify(t.length>200?t.slice(0,200)+"\u2026":t)}function oi(e,t,n,s,r){let i=e.inputSchema&&e.inputSchema.properties||{},o=Object.keys(n).filter(c=>!s.includes(c)).map(c=>`${c}=${An(n[c])}`).join(", "),a=s.map(c=>{let l=r&&r[c]?`came from the user's ${r[c]}, not from what they said`:"filled in by the agent from the request",f=i[c]&&i[c].description?` The site says this field is: ${i[c].description}`:"";return`- ${c} = ${An(n[c])} (${l}).${f}`}).join(`
`);return`You check an AI agent's draft before it is sent to a website. Only what the user's request calls for should be sent.
The user asked: ${JSON.stringify(t)}
The agent is about to call: ${e.name}: ${(e.description||"").replace(/\s+/g," ").trim()}
`+(o?`Already decided: ${o}
`:"")+`Fields to check:
${a}

For each field to check, answer "needed" if the user asked for it, or if the request can't be done correctly without it. Otherwise answer "not_needed". Use the site's description of each field: if it says the field is needed for a value that is already decided, it is needed. A value that came from the user's saved details is not something they said: in its reason, name what in the request makes it needed or not (for example, they asked for delivery), and never say they gave or requested it. Right after each answer, give a one-sentence reason about that same field in the key named after it with "_why" added (for example address_why).`}function ai(e,t){let n=e+"_why";for(;t.has(n);)n="_"+n;return t.add(n),n}function fo(e,t,n,s){return z(async()=>{let r=ii(e,n);if(r.length===0)return{checked:[],verdicts:{},flagged:[],reason:"",raw:"",source:null,ms:0};await mt();let i=new Set(Object.keys(n)),o={},a={};for(let E of r)o[E]=ai(E,i),a[E]={type:"string",enum:["needed","not_needed"]},a[o[E]]={type:"string",maxLength:160};let c={type:"object",properties:a,required:Object.keys(a),additionalProperties:!1},l=K(q,"critic:"+JSON.stringify(c),c),f=performance.now(),h=await l.generateContent(oi(e,t,n,r,s)),m=Math.round(performance.now()-f),L=h.response.text(),O=null;try{O=JSON.parse(L)}catch{}let te={};for(let E of r){let j=O&&typeof O=="object"?O[E]:void 0;(j==="needed"||j==="not_needed")&&(te[E]=j)}if(Object.keys(te).length!==r.length){let E=new Error("The check gave an answer it couldn\u2019t read: "+JSON.stringify(L).slice(0,200));throw E.code="critic-unreadable",E}let we={};for(let E of r){let j=O&&typeof O[o[E]]=="string"?O[o[E]].trim():"";j&&(we[E]=j)}let Se=r.filter(E=>te[E]==="not_needed"),On=Se.length?Se:r;return{checked:r,verdicts:te,flagged:Se,reasons:we,reason:On.map(E=>we[E]).filter(Boolean).join(" "),raw:L,source:h.response.inferenceSource,ms:m}})}var ht=class extends Error{constructor(){super("On this machine Compare options would run in the cloud, and the cloud side needs a Firebase project with App Check. Add your own under On-device setup to try it. Nothing was sent."),this.code="needs-cloud-setup"}};function ho(e,t){return z(async()=>{if(!e||e.length===0)throw new Error("This page has no tools to read options from.");if(!pt&&await gt()!=="available")throw new ht;let n=e.map(o=>`- ${o.name}: ${(o.description||"").replace(/\s+/g," ").trim()}`).join(`
`),s=K(ti,"compare",null,{}),r=performance.now(),i=await s.generateContent(`Here is what the web page${t?` ${t}`:""} publishes about its tools:
${n}

In two short lines, compare the checkout options it describes (for example pickup and delivery): what each costs and how long it takes. Use only what the page says. If it lists no options, say so in one line.`);return{text:i.response.text().trim(),source:i.response.inferenceSource,ms:Math.round(performance.now()-r)}})}export{dt as DeviceUnavailable,ht as NeedsCloudSetup,q as PRIVATE,ti as PUBLIC,so as boot,ro as cloudReady,ho as compareOptions,ft as constraintFromSchema,fo as critique,gt as deviceAvailability,uo as deviceCheck,io as downloadDeviceModel,ii as fieldsToCheck,co as fillArgs,to as isReady,Zi as isRunning,lo as missingRequired,Cn as normalizePick,eo as parseConfig,oo as pickTool,no as readyProject,ao as toolTakesArgs};
/*! Bundled license information:

@firebase/util/dist/index.esm.js:
@firebase/util/dist/index.esm.js:
@firebase/util/dist/index.esm.js:
@firebase/util/dist/index.esm.js:
@firebase/util/dist/index.esm.js:
@firebase/util/dist/index.esm.js:
@firebase/util/dist/index.esm.js:
@firebase/util/dist/index.esm.js:
@firebase/util/dist/index.esm.js:
@firebase/util/dist/index.esm.js:
@firebase/logger/dist/esm/index.esm.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/util/dist/index.esm.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2022 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/util/dist/index.esm.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2021 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/util/dist/index.esm.js:
  (**
   * @license
   * Copyright 2022 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/util/dist/index.esm.js:
@firebase/component/dist/esm/index.esm.js:
@firebase/app/dist/esm/index.esm.js:
@firebase/app/dist/esm/index.esm.js:
@firebase/app/dist/esm/index.esm.js:
@firebase/app/dist/esm/index.esm.js:
  (**
   * @license
   * Copyright 2019 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/util/dist/index.esm.js:
firebase/app/dist/esm/index.esm.js:
@firebase/app-check/dist/esm/index.esm.js:
@firebase/app-check/dist/esm/index.esm.js:
@firebase/app-check/dist/esm/index.esm.js:
@firebase/app-check/dist/esm/index.esm.js:
@firebase/app-check/dist/esm/index.esm.js:
  (**
   * @license
   * Copyright 2020 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/util/dist/index.esm.js:
  (**
   * @license
   * Copyright 2021 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2025 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/util/dist/index.esm.js:
@firebase/ai/dist/esm/index.esm.js:
@firebase/ai/dist/esm/index.esm.js:
@firebase/ai/dist/esm/index.esm.js:
@firebase/ai/dist/esm/index.esm.js:
@firebase/ai/dist/esm/index.esm.js:
  (**
   * @license
   * Copyright 2025 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/app/dist/esm/index.esm.js:
  (**
   * @license
   * Copyright 2019 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2023 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/app/dist/esm/index.esm.js:
  (**
   * @license
   * Copyright 2021 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2019 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2026 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/app-check/dist/esm/index.esm.js:
@firebase/app-check/dist/esm/index.esm.js:
  (**
   * @license
   * Copyright 2021 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/ai/dist/esm/index.esm.js:
@firebase/ai/dist/esm/index.esm.js:
@firebase/ai/dist/esm/index.esm.js:
@firebase/ai/dist/esm/index.esm.js:
@firebase/ai/dist/esm/index.esm.js:
@firebase/ai/dist/esm/index.esm.js:
  (**
   * @license
   * Copyright 2024 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/ai/dist/esm/index.esm.js:
  (**
   * @license
   * Copyright 2024 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2025 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/ai/dist/esm/index.esm.js:
  (**
   * @license
   * Copyright 2025 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2024 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/ai/dist/esm/index.esm.js:
  (**
   * @license
   * Copyright 2026 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2024 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2025 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/ai/dist/esm/index.esm.js:
  (**
   * @license
   * Copyright 2026 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
*/
